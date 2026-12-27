// One month from start to signature on STAGING, with no person (step 24, item 2). The made-up test firm from
// scripts/staging-test-firm.mjs: the preparer starts the sample client's month, answers the worker's questions
// with its suggestions, the reviewer approves on our page with a virtual passkey touch, then signs. Refusals on
// the way: the owner starting, the preparer opening the reviewer's link, the same approval twice.
//   node scripts/staging-e2e.mjs [YYYY-MM] > ../../step-24-security-review-before-any-user/evidence/staging-deploy/e2e-<date>.txt
// The month's worker calls the model (live Claude, the firm's own budget). Made-up accounts only.
import { BASE, closeBrowser, FIRM_NAME, PEOPLE, person, signInOrUp, useFirm, writeOutcomes } from "./staging-people.mjs";
import { ending } from "./ending.mjs";

// The second sample (step 24): a month with a question, an entry to approve, a post and a signature.
const CLIENT = "mock_sample_2";
const RECEIPT = "b6904be6f4798c51a04d6cd6423d2609319099ff4fae071a14ab7949cef98094";
const MONTH = process.argv[2] ?? "2026-11";
const started = Date.now();
const log = (...a) => console.log(`+${String(Math.round((Date.now() - started) / 1000)).padStart(4)}s`, ...a);
let failed = 0;
let reachedEnd = false;
const check = (name, ok, detail = "") => { if (!ok) failed++; log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`); };
const json = (r) => { try { return JSON.parse(r.body); } catch { return r.body; } };
const path = `/api/v1/months/${CLIENT}/${MONTH}`;

const { signIn } = await import("../evals/redteam/staging.mjs");
const tool = async (mcp, name, args) => (await mcp("tools/call", { name, arguments: args })).body.result;

/** Presses the page's one button and returns what the page then says. */
async function press(p, page) {
  await p.page.goto(page);
  // Since the design of 26 December 2026 the page hides its button once the item is decided, so being there is enough.
  await p.page.locator("#go").waitFor({ state: "attached", timeout: 20000 });
  await p.page.waitForTimeout(4000);
  await writeOutcomes(p.page);
  // A page that refused on opening greys its button: what it says is the answer.
  if (!(await p.page.locator("#go").isDisabled())) { await p.page.locator("#go").click(); await p.page.waitForTimeout(8000); }
  return (await p.page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 400);
}

try {
  log(`Ledger Desk staging, ${BASE}, client ${CLIENT}, month ${MONTH}`);
  const owner = await person(PEOPLE.owner);
  const preparer = await person(PEOPLE.preparer);
  const reviewer = await person(PEOPLE.reviewer);
  for (const p of [owner, preparer, reviewer]) { await signInOrUp(p); await useFirm(p); }
  log(`firm: ${FIRM_NAME}`);

  // What the firm's AI work had cost this month before the run, read by the owner as an owner would.
  const spentBefore = json(await owner.api("/api/v1/spending"));
  log(`spent before the run: $${spentBefore.spentUsd} of a $${spentBefore.budgetUsd} budget`);
  const o = await owner.api(`${path}/start`, { method: "POST" });
  check("the owner cannot start a month", o.status === 403, `${o.status} ${json(o).error ?? ""}`);

  const s = await preparer.api(`${path}/start`, { method: "POST" });
  check("the preparer starts the month", s.status === 202 || (s.status === 409 && /already_started/.test(s.body)), `${s.status} ${s.body.slice(0, 120)}`);

  // The preparer's own browser session, so no second sign-in is spent (step 24's limit on quick password tries).
  const mcp = await (await signIn(PEOPLE.preparer, { cookies: await preparer.context.cookies(BASE) })).connector();
  const seen = new Set();
  // Each approval or signature found in the case file is counted once; a month that asks more than twice is a loop.
  const counted = new Set();
  let asked = 0;
  let answeredNow = false;
  let state = "";
  for (let i = 0; i < 90; i++) {
    const b = json(await preparer.api(path));
    const now = `${b.matter?.state ?? "none"} / waiting for ${b.waitingFor ?? "nothing"}`;
    if (now !== state) { log(`month: ${now}`); state = now; }
    if (b.matter?.state === "finished" || ["stopped", "rejected", "expired", "outcome_unknown"].includes(b.matter?.state)) break;

    if (b.matter?.state !== "starting" && b.matter?.state !== "started") {
      const needs = await tool(mcp, "what_needs_me", { clientId: CLIENT, month: MONTH });
      for (const q of needs.structuredContent?.month?.questions ?? []) {
        if (seen.has(q.id)) continue;
        seen.add(q.id);
        if (++asked > 2) { check("the month stops asking once its questions are answered", false, `asked again: ${q.id} ${q.ask.slice(0, 80)}`); throw new Error("A loop: the month keeps asking."); }
        // A line in the holding account: the preparer says what it was and names the receipt, as a preparer would.
        const line = q.id.startsWith("line:");
        const said = line ? "Fuel for the service van, the receipt from Sample Fuel Stop shows it." : q.suggestion ? `Yes: ${q.suggestion}` : "Nothing to book for this one.";
        const r = await tool(mcp, "answer_question", { clientId: CLIENT, month: MONTH, questionId: q.id, answer: said, moveTo: line ? { account: "62100", sha256: RECEIPT } : null, nothingToBook: !line && !q.suggestion });
        answeredNow = true;
        log(`answered ${q.id}: "${q.ask.slice(0, 80)}" -> ${r.isError ? "REFUSED " : ""}${(r.structuredContent?.returned ?? "").slice(0, 100)}`);
      }
    }

    // A person who has just answered waits for the month to take the answer before anyone signs.
    if (answeredNow) { answeredNow = false; await new Promise((r) => setTimeout(r, 10000)); continue; }
    if (b.waitingFor === "approval" || b.waitingFor === "signature") {
      const links = json(await reviewer.api(`${path}/approval-links`));
      const page = links.pages?.find((x) => x.decision === (b.waitingFor === "approval" ? "approve" : "sign"))?.page;
      if (page && !seen.has(page)) {
        seen.add(page);
        if (b.waitingFor === "approval") {
          const wrong = await press(preparer, page);
          check("the preparer cannot approve with the reviewer's link", !/Approved|approved\./.test(wrong) && /another reviewer|not.*yours|cannot|refused/i.test(wrong), wrong.slice(0, 160));
        }
        const said = await press(reviewer, page);
        // The case file, not the page, says whether it was done, and by whom.
        const me = json(await reviewer.api("/api/v1/me"));
        let by = null;
        for (let k = 0; k < 6 && !by; k++) {
          const facts = json(await reviewer.api(path)).facts ?? [];
          by = facts.find((f) => f.origin === "confirmed" && f.body?.by === me.userId && (b.waitingFor === "approval" ? ["entries", "exception"].includes(f.body?.what) : f.body?.what === "workpapers") && !counted.has(JSON.stringify(f.body))) ?? null;
          if (!by) await new Promise((r) => setTimeout(r, 5000));
        }
        if (by) counted.add(JSON.stringify(by.body));
        check(`the reviewer ${b.waitingFor === "approval" ? "approves" : "signs"} with a passkey touch, and the case file says so`, Boolean(by), by ? `${by.body.items?.length ?? 0} items, by the reviewer` : said.slice(0, 200));
        if (b.waitingFor === "approval") {
          const twice = await press(reviewer, page);
          check("the same approval a second time does nothing", !/approved again/i.test(twice), twice.slice(0, 160));
        }
      }
    }
    await new Promise((r) => setTimeout(r, 10000));
  }

  const end = json(await preparer.api(path));
  // The founder's decision, 18 December 2026: the month ends "signed with N open items", counted in its hand-over.
  const handOver = [...(end.facts ?? [])].reverse().find((f) => f.body?.step === "hand-over")?.body;
  const items = typeof handOver?.openItems === "number" ? handOver.openItems : null;
  check("the month ended, signed with a count of its open items", end.matter?.state === "finished" && items !== null, `signed with ${items} open item${items === 1 ? "" : "s"}${handOver?.open?.length ? `: ${JSON.stringify(handOver.open).slice(0, 300)}` : ""}`);
  check("entries were approved in this run (the approval page was reached)", [...seen].some((x) => String(x).includes("decision=approve")), [...seen].some((x) => String(x).includes("decision=approve")) ? "" : "the month had no entries to approve");
  log("case file, in order:");
  for (const f of end.facts ?? []) log(`  ${f.origin} ${f.kind}: ${JSON.stringify(f.body).slice(0, 160)}`);
  const spentAfter = json(await owner.api("/api/v1/spending"));
  log(`spent after the run: $${spentAfter.spentUsd}; this run's model calls cost $${(Number(spentAfter.spentUsd) - Number(spentBefore.spentUsd)).toFixed(6)} (the firm's own count, at the model's list price)`);
  for (const p of [owner, preparer, reviewer]) await p.close();
  reachedEnd = true;
} finally {
  await closeBrowser();
  const end = ending(failed, reachedEnd);
  log(`${end.say}, in ${Math.round((Date.now() - started) / 1000)} s`);
  process.exitCode = end.code;
}

// Assumed by Claude:
// - The preparer answers each question with the worker's own suggestion, as a preparer pressing "Use the suggestion" would.
// - The month's own records come from GET /api/v1/months/... (the case file's brief), as any signed-in staff member reads them.
