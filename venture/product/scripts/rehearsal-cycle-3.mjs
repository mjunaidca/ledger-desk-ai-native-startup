// Step 26, rehearsal cycle 3 (Rehearsal with an AI-played client, not a pilot): the same Copperleaf October in a
// one-person practice, after the change heard in cycle 1 (the home page opens on the month that waits). The package
// comes in with scripts/rehearsal-import.mjs (upload, confirm-package, start); this script does the rest:
//
//   firm   STAGING ONLY: makes the made-up firm of one, with its passkey and its self-confirmed reviewer
//   look   opens the home page as its reviewer and counts the actions to reach the signing page; signs nothing
//   page   the same look, then opens the signing page and reads what it asks and says; signs nothing
//   sign   the same look, then signs with the made-up account's virtual passkey (the founder's pick for firm 2) and
//          reads the case file: planted breaks caught, open items left at signing
//
// Staging:    LD_FIRM="Made-up Solo Firm N" node scripts/rehearsal-cycle-3.mjs look
// Production: LD_TARGET=production LD_PEOPLE=ld-rehearsal-firm2 LD_OWNER=ld-rehearsal-firm2-solo@example.test \
//               LD_FIRM="Rehearsal Firm 2 (one-person practice, AI-played)" node scripts/rehearsal-cycle-3.mjs look
// Made-up @example.test people only. No database writes of its own.
import { addPasskey, BASE, closeBrowser, FIRM_NAME, PEOPLE, person, signInOrUp, TARGET, useFirm, writeOutcomes } from "./staging-people.mjs";

const CLIENT = "copperleaf";
const MONTH = "2026-10";
/** The answer key (venture/evidence/rehearsals/copperleaf/answer-key.md). */
const PLANTED = [["R01", "45.00"], ["R03", "212.77"], ["R04", "311.27"]];
/**
 * What the reviewer (played by Claude in this rehearsal) writes for each open item, from what the page shows and not
 * from the answer key (step 26, heard in cycle 2).
 */
const WORDS = {
  R01: "Bank and books differ by 45.00: ask the client for the bill behind it and correct it in November.",
  R03: "A 212.77 card charge is missing from the books: ask for the receipt, then draft it in November.",
  R04: "The lender's statement is 311.27 higher: ask the client for the lender's interest figure.",
  "14900": "Six customer payments: ask the client which account each belongs to, INV-4215 first, as its amount is on two lines.",
};
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const json = (r) => { try { return JSON.parse(r.body); } catch { return r.body; } };
const move = process.argv[2];
if (!["firm", "look", "page", "sign"].includes(move ?? "")) throw new Error("Say which move: firm, look, page or sign. Nothing was run.");
if (TARGET === "production" ? !FIRM_NAME.startsWith("Rehearsal Firm 2") : !FIRM_NAME.startsWith("Made-up Solo Firm")) throw new Error(`Not a firm for this script on ${TARGET}: "${FIRM_NAME}". Nothing was run.`);
if (TARGET === "production" && move === "firm") throw new Error("On production rehearsal firm 2 is there already. Nothing was run.");
log(`Rehearsal with an AI-played client, not a pilot. ${TARGET}: ${BASE}, firm "${FIRM_NAME}", move ${move}.`);

try {
  const solo = await person(PEOPLE.owner);
  log("the one-person practice:", await signInOrUp(solo));

  if (move === "firm") {
    const firms = json(await solo.api("/api/auth/organization/list"));
    if (firms.some((f) => f.name === FIRM_NAME)) log("firm: there");
    else {
      const slug = `${FIRM_NAME.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Math.random().toString(36).slice(2, 8)}`;
      const r = await solo.api("/api/auth/organization/create", { method: "POST", body: JSON.stringify({ name: FIRM_NAME, slug }) });
      if (r.status !== 200) throw new Error(`The firm was not made: ${r.status} ${r.body.slice(0, 200)}`);
      log("firm: made");
    }
    await useFirm(solo);
    log("passkey:", await addPasskey(solo));
    if (!json(await solo.api("/api/v1/me")).roles?.includes("reviewer")) {
      await solo.page.goto(`${BASE}/`);
      await solo.page.getByRole("button", { name: "I also review and sign (touch your passkey)" }).click();
      await solo.page.waitForLoadState("load");
      await solo.page.waitForTimeout(4000);
    }
    log("roles:", JSON.stringify(json(await solo.api("/api/v1/me")).roles));
  } else {
    await useFirm(solo);
    const path = `/api/v1/months/${CLIENT}/${MONTH}`;
    let brief = json(await solo.api(path));
    for (let i = 0; i < 30 && brief.matter?.state !== "waiting_signature" && brief.matter?.state !== "finished"; i++) {
      await new Promise((r) => setTimeout(r, 10000));
      brief = json(await solo.api(path));
    }
    log(`month: ${brief.matter?.state ?? "none"}, waiting for ${brief.waitingFor ?? "nothing"}`);
    if (brief.matter?.state !== "waiting_signature") throw new Error("The month does not wait for a signature. Nothing more was run.");

    // The measure: what a reviewer sees on opening the home page, and the fewest actions from there to the signing page.
    await solo.page.goto(`${BASE}/`);
    const field = solo.page.locator(`#month-${CLIENT}`);
    const open = solo.page.locator("div.rounded-md.border").filter({ has: field }).getByRole("link", { name: "Open the signing page" });
    await field.waitFor({ timeout: 20000 });
    await solo.page.waitForTimeout(6000);
    const opened = await field.inputValue();
    const atOnce = (await open.count()) > 0;
    let actions = 0;
    if (!atOnce) {
      await field.fill(MONTH);
      actions++;
      await open.waitFor({ timeout: 20000 });
    }
    const link = await open.getAttribute("href");
    actions++;
    log(`home page: opened ${CLIENT} on ${opened}; the signing page offered at once: ${atOnce ? "yes" : "no"}`);
    log(`actions from the home page to the signing page, at the fewest: ${actions}${atOnce ? " (press \"Open the signing page\")" : ` (type ${MONTH}; press "Open the signing page")`}`);

    let empty = false;
    if (move === "sign" || move === "page") {
      await open.click();
      await solo.page.locator("#go").waitFor({ timeout: 20000 });
      await solo.page.waitForTimeout(4000);
      log("signing page:", new URL(solo.page.url()).pathname === new URL(link, BASE).pathname ? "reached from the home page's own link" : "NOT the page the link named");
      const asked = await solo.page.locator("#handed-over ~ div li").allInnerTexts();
      const named = asked.filter((t) => /\(INV-\d+\)/.test(t));
      log(`open questions on the page: ${asked.length}; they name an invoice: ${named.length}; of those, the page says where else the books name it: ${named.filter((t) => /INV-\d+ is also on line|nothing in this month's books names INV-/.test(t)).length}`);
      for (const t of asked) log(`  ${t.slice(0, 420)}`);
      empty = await solo.page.locator("#go").isDisabled();
      log(`with nothing written about any open item, the Sign button is ${empty ? "off" : "ON"}; boxes to write in: ${await solo.page.locator('textarea[id^="outcome-"]').count()}`);
    }
    if (move === "sign") {
      // The month's own refusal: the same passkey touch, sent without the outcomes, past the page's boxes.
      if (await solo.page.locator('textarea[id^="outcome-"]').count()) {
        const past = await solo.page.evaluate(async () => {
          const q = new URLSearchParams(location.search);
          const body = { link: new URLSearchParams(location.hash.slice(1)).get("link") ?? q.get("link"), decision: q.get("decision") };
          const post = async (step, extra) => { const r = await fetch(`/approve/${step}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, ...extra }) }); return { status: r.status, body: await r.json() }; };
          const begun = await post("begin", {});
          const publicKey = PublicKeyCredential.parseRequestOptionsFromJSON(begun.body.options);
          const touch = (await navigator.credentials.get({ publicKey })).toJSON();
          const done = await post("finish", { touch });
          return `${done.status} ${done.body.error ?? JSON.stringify(done.body)}`;
        });
        log(`a press sent without the outcomes, past the page: ${past}`);
        const still = json(await solo.api(path)).matter?.state;
        log(`the month after it: ${still}`);
        if (!empty) throw new Error("The Sign button was on with nothing written. Stopped.");
        if (!past.startsWith("409 An open item has no written outcome") || still !== "waiting_signature") throw new Error("The month took a signature with no outcomes. Stopped.");
        await solo.page.reload();
        await solo.page.locator("#go").waitFor({ timeout: 20000 });
        await solo.page.waitForTimeout(6000);
      }
      const wrote = await writeOutcomes(solo.page, WORDS);
      log(wrote.boxes ? `boxes for what happens to each open item: ${wrote.boxes}; the button was ${wrote.offBefore ? "off" : "ON"} before they were filled and ${wrote.offAfter ? "OFF" : "on"} after` : "the page asks for no outcome of any open item");
      if (await solo.page.locator("#go").isDisabled()) throw new Error(`The page does not let them sign: ${(await solo.page.locator("body").innerText()).slice(0, 400)}`);
      await solo.page.locator("#go").click();
      for (let i = 0; i < 12 && brief.matter?.state !== "finished"; i++) {
        await new Promise((r) => setTimeout(r, 5000));
        brief = json(await solo.api(path));
      }
      const facts = brief.facts ?? [];
      const signed = facts.find((f) => f.origin === "confirmed" && f.body?.what === "workpapers")?.body;
      const end = [...facts].reverse().find((f) => f.body?.step === "hand-over")?.body;
      log(`month: ${brief.matter?.state}; signed: ${signed ? `${signed.items.length} balances, self-confirmed: ${signed.selfConfirmed === true}` : "NOT in the case file"}`);
      const breaks = (end?.open ?? []).filter((o) => o.status === "break");
      const caught = PLANTED.filter(([recon, by]) => breaks.some((b) => b.recon === recon && b.difference === by));
      log(`planted breaks caught: ${caught.length} of ${PLANTED.length} (${PLANTED.map(([r, d]) => `${r} ${d}`).join(", ")})`);
      log(`open items left at signing: ${end?.openItems ?? "not counted"}; with no written outcome: ${end?.withoutOutcome ?? end?.openItems ?? "not counted"}`);
      for (const o of end?.open ?? []) log(`  ${JSON.stringify(o)}`);
      const money = json(await solo.api("/api/v1/spending"));
      log(`the firm's model spend, its own count: $${money.spentUsd} of $${money.budgetUsd}`);
      if (brief.matter?.state !== "finished" || caught.length !== PLANTED.length) process.exitCode = 1;
    }
  }
  await solo.close();
} finally {
  await closeBrowser();
}

// Assumed by Claude:
// - "Actions" are what a person must do: typing a month is one, pressing a button is one. In cycle 1 the founder also
//   pressed Check, so theirs was three; the page asks again by itself once a whole month is typed, so two is the fewest.
