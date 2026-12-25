// Step 44: the reviewer's part of the staging showing, as the made-up reviewer of a made-up firm, in a real browser with their
// own sign-in and virtual passkey. Every press is one a real reviewer makes on /lessons. STAGING only; no model is called here.
//   LD_FIRM="Made-up Lesson Firm 1" node scripts/staging-lesson-show.mjs case    <folder>   adds a test case for each of the two suppliers
//   LD_FIRM="Made-up Lesson Firm 1" node scripts/staging-lesson-show.mjs approve <folder>   after the week's run: approves the fuel lesson, makes a release, starts its trial
//   LD_FIRM="Made-up Lesson Firm 1" node scripts/staging-lesson-show.mjs see     <folder>   asks what needs the reviewer in the open month
import { mkdirSync, writeFileSync } from "node:fs";
import { BASE, closeBrowser, PEOPLE, person, signInOrUp, TARGET, useFirm } from "./staging-people.mjs";

const [part, out] = process.argv.slice(2);
const CLIENT = "mock_sample_2";
if (TARGET !== "staging" || !["case", "approve", "see"].includes(part) || !out || !process.env.LD_FIRM) throw new Error('Usage: LD_FIRM="<made-up firm>" node scripts/staging-lesson-show.mjs case|approve|see <folder>. Staging only. Nothing was run.');
mkdirSync(out, { recursive: true });
const failures = [];
const check = (ok, what) => { console.log(`${ok ? "PASS" : "FAIL"} ${what}`); if (!ok) failures.push(what); return ok; };

try {
  const p = await person(PEOPLE.reviewer);
  await signInOrUp(p);
  const firm = await useFirm(p);
  const shot = (name) => p.page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  if (part === "see") {
    const { signIn } = await import("../evals/redteam/staging.mjs");
    const mcp = await (await signIn(PEOPLE.reviewer, { cookies: await p.context.cookies(BASE) })).connector();
    const call = async (name, args) => { const r = (await mcp("tools/call", { name, arguments: args })).body.result; return JSON.stringify(r ?? {}); };
    const month = process.env.LD_MONTH;
    if (!/^\d{4}-\d{2}$/.test(month ?? "")) throw new Error("Give the open month in LD_MONTH, as staging-lesson.sh printed it. Nothing was asked.");
    // The privacy filter may be asleep the first time, and then no suggestion shows. Asked again, three times at most, each one said.
    let said = "";
    for (let i = 1; i <= 3 && !said.includes("Suggestion from past months"); i += 1) { said = await call("what_needs_me", { clientId: CLIENT, month }); console.log(`asked ${i} time(s)`); }
    writeFileSync(`${out}/what-needs-me.json`, said.replace(/link=[A-Za-z0-9._%-]+/g, "link=<hidden>").replace(/[A-Za-z0-9._%+-]+@example\.test/g, "<made-up address>"));
    check(/Suggestion from past months: the reviewer filed lines like this to 62100/.test(said), `${month}: the fuel line is asked about with the suggestion of 62100`);
  } else {
    await p.page.goto(`${BASE}/lessons?firm=${encodeURIComponent(firm)}`);
    const box = p.page.locator("div.rounded-md.border", { has: p.page.getByText(CLIENT, { exact: true }) });
    await box.waitFor({ timeout: 30000 });
    if (part === "case") {
      // One for each supplier a lesson is expected on: without its own case a lesson is refused, however right it is.
      for (const [n, [about, line, account, kept]] of [["sample fuel stop", "SAMPLE FUEL STOP 0412 van", "62100", /Added, kept as: .*FUEL STOP|already/i], ["sample supply co", "SAMPLE SUPPLY CO 2291 bench", "51100", /Added, kept as: .*SUPPLY CO|already/i]].entries()) {
        if (!(await box.getByLabel("The bank line").isVisible())) await box.getByText("Add a test case").click();
        await box.getByLabel("Which supplier it is about").fill(about);
        await box.getByLabel("The bank line").fill(line);
        await box.getByLabel(/^Account number/).fill(account);
        await box.getByRole("button", { name: "Add this test case" }).click();
        check(await p.sees(kept, 60000), `the test case for ${about} is kept, with the supplier's name still in it`);
        await shot(`1-test-case-${n + 1}`);
      }
    } else {
      const lesson = box.locator("div.border-t", { hasText: /fuel.*62100/ }).filter({ has: p.page.getByRole("button", { name: /Approve this lesson/ }) });
      await shot("2-waiting");
      if (check(await lesson.first().waitFor({ timeout: 30000 }).then(() => true, () => false), "a fuel lesson passed its test and waits for the reviewer")) {
        await lesson.first().getByRole("button", { name: /Approve this lesson/ }).click();
        check(await p.sees(/Approved\. It is used once it is in a release/, 60000), "the reviewer approved it with a passkey");
        await p.page.getByRole("button", { name: /Put the approved lessons in a release/ }).click();
        check(await p.sees(/Release \d+ passed its check and can be tried/, 90000), "the release passed its check");
        await p.page.getByRole("button", { name: /Try release/ }).click();
        check(await p.sees(/Release \d+ is being tried/, 60000), "the trial started, with a passkey");
        await shot("3-being-tried");
      }
    }
  }
  await p.close();
} finally {
  await closeBrowser();
  if (failures.length) process.exitCode = 1;
}

// Assumed by Claude:
// - The reviewer here is made up, and Claude presses the buttons. It shows that the path works, and not that a real reviewer finds it useful.
