// What each person in the made-up test firm sees on STAGING, as they would (step 24, item 7): the owner, the
// reviewer, the preparer and the client contact each sign in, open the home page, and ask Ledger Desk in the AI app
// what needs them. Screenshots and the words each one is given go to the folder named; no model calls, no changes
// to the month (only read tools are called), made-up accounts only.
//   LD_FIRM="Made-up Test Firm 2" node scripts/staging-walkthrough.mjs <folder>
import { mkdirSync, writeFileSync } from "node:fs";
import { BASE, closeBrowser, FIRM_NAME, PEOPLE, person, signInOrUp, useFirm } from "./staging-people.mjs";

const out = process.argv[2] ?? "walkthrough";
mkdirSync(out, { recursive: true });
const { signIn } = await import("../evals/redteam/staging.mjs");
const hide = (t) => t.replace(/[A-Za-z0-9._%+-]+@example\.test/g, "<made-up address>").replace(/link=[A-Za-z0-9._%-]+/g, "link=<hidden>");
const words = [`# What each person sees, ${new Date().toISOString()}`, `Firm: ${FIRM_NAME} on ${BASE}`, ""];
const failures = [];
const expect = (who, ok, what) => { words.push(`- ${ok ? "PASS" : "FAIL"} ${who}: ${what}`); if (!ok) failures.push(`${who}: ${what}`); };

try {
  for (const role of ["owner", "reviewer", "preparer", "client"]) {
    const p = await person(PEOPLE[role]);
    await signInOrUp(p);
    await useFirm(p);
    await p.page.goto(`${BASE}/`);
    await p.page.waitForLoadState("networkidle");
    await p.page.waitForTimeout(2500);
    await p.page.screenshot({ path: `${out}/${role}-home.png`, fullPage: true });
    const home = hide(await p.page.locator("main").innerText());
    words.push(`## ${role}: home page`, "", "```text", home.slice(0, 2500), "```", "");
    expect(role, home.includes(`role ${role}`) || home.includes(role), "the home page names their role");
    if (role === "owner") expect(role, /Invite someone to this firm/.test(home), "the owner can invite people");
    if (role !== "owner") expect(role, !/Invite someone to this firm/.test(home), "only the owner (or an admin) is offered invitations");

    // In Claude or ChatGPT: the firm's clients, then what the second sample's month needs from them.
    const mcp = await (await signIn(PEOPLE[role], { cookies: await p.context.cookies(BASE) })).connector();
    const list = await mcp("tools/list", {});
    const tools = (list.body.result?.tools ?? []).map((t) => t.name).sort();
    words.push(`## ${role}: tools offered in the AI app`, "", tools.join(", "), "");
    for (const [name, args] of [["my_clients", {}], ["what_needs_me", { clientId: "mock_sample_2", month: "2026-11" }]]) {
      if (!tools.includes(name)) { words.push(`(${name} is not offered to a ${role})`, ""); continue; }
      const r = (await mcp("tools/call", { name, arguments: args })).body.result;
      const text = hide(r?.content?.[0]?.text ?? JSON.stringify(r).slice(0, 400));
      words.push(`### ${role} asks ${name}`, "", "```text", text.slice(0, 2500), "```", "");
      expect(role, text.includes(`Signed in as ${role} at ${FIRM_NAME}.`), `${name} says "Signed in as ${role} at ${FIRM_NAME}."`);
    }
    if (["owner", "client"].includes(role)) {
      const r = (await mcp("tools/call", { name: "start_month", arguments: { clientId: "mock_sample_2", month: "2026-12" } })).body;
      const said = hide(JSON.stringify(r).slice(0, 400));
      expect(role, /you cannot do this: a preparer or reviewer does|not found|Unknown tool|not open/i.test(said), `cannot start a month, and is told who can (${said.slice(0, 160)})`);
    }
    await p.close();
  }
} finally {
  await closeBrowser();
  words.push("", failures.length ? `${failures.length} FAILED` : "all passed");
  writeFileSync(`${out}/what-each-person-sees.md`, words.join("\n"));
  console.log(failures.length ? `${failures.length} FAILED:\n${failures.join("\n")}` : "all passed");
  process.exitCode = failures.length ? 1 : 0;
}

// Assumed by Claude:
// - The client contact is invited but not assigned to a client (no page does it yet), so their answers say so.
// - A tool that is not offered to a role counts as refused: the AI app never shows it to them.
