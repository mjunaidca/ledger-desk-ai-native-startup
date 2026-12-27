// One month on STAGING for a firm of one (step 24, the founder's solo decisions of 18 December 2026). The made-up
// owner makes a new firm, makes themselves a reviewer with their own passkey touch ("I also review and sign"), adds
// the second sample client, starts its month, answers its question (reporting a fact; the AI prepares the entry),
// approves and signs on our page with a virtual passkey touch. Checks that rule 0.3.1 still holds (the AI prepared
// every entry), that each entry says who reported it, and that every decision and the month's end say "self-confirmed".
//   LD_FIRM="Made-up Solo Firm 1" node scripts/staging-solo.mjs > ../../step-24-security-review-before-any-user/evidence/staging-deploy/solo-<date>.txt
// The month's worker calls the model (live Claude, the firm's own budget). Made-up accounts only.
// Step 26, rehearsal cycle 2 on PRODUCTION (Rehearsal with an AI-played client, not a pilot): with LD_TARGET=production
// it uses rehearsal firm 2 as it is and never makes a firm there; the practitioner's answer is this script's fixed
// sentence (Claude playing the made-up practitioner); the approval and signature are the account's virtual passkey
// (the founder's choice of 20 December 2026). At the end it counts the sample's planted problems the month caught.
//   LD_TARGET=production LD_PEOPLE=ld-rehearsal-firm2 LD_OWNER=ld-rehearsal-firm2-solo@example.test \
//     LD_FIRM="Rehearsal Firm 2 (one-person practice, AI-played)" node scripts/staging-solo.mjs 2026-11
import { addPasskey, BASE, closeBrowser, PEOPLE, person, signInOrUp, TARGET, useFirm, writeOutcomes } from "./staging-people.mjs";

const FIRM = process.env.LD_FIRM ?? "Made-up Solo Firm";
/** What the second sample client plants on purpose (src/sample/template.ts): two statement breaks and one charge with no category. */
const PLANTED = [
  { what: "bank R01, a parts payment entered twice", recon: "R01", difference: "-420.00" },
  { what: "card R03, a statement 50.00 apart from the books", recon: "R03", difference: "50.00" },
  { what: "the 87.50 card charge in the holding account, asked about", question: "line:" },
];
/** LD_CLIENT=mock_sample closes the first sample instead (a firm whose second sample is closed already); it plants nothing this script counts. */
const CLIENT = process.env.LD_CLIENT === "mock_sample" ? "mock_sample" : "mock_sample_2";
const RECEIPT = "b6904be6f4798c51a04d6cd6423d2609319099ff4fae071a14ab7949cef98094";
const MONTH = process.argv[2] ?? "2026-11";
const started = Date.now();
const log = (...a) => console.log(`+${String(Math.round((Date.now() - started) / 1000)).padStart(4)}s`, ...a);
let failed = 0;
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
  const before = (await p.page.locator("body").innerText()).replace(/\s+/g, " ");
  await writeOutcomes(p.page);
  if (!(await p.page.locator("#go").isDisabled())) { await p.page.locator("#go").click(); await p.page.waitForTimeout(8000); }
  return { before, after: (await p.page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 400) };
}

try {
  log(`Ledger Desk ${TARGET}, ${BASE}, a firm of one: "${FIRM}", client ${CLIENT}, month ${MONTH}`);
  if (TARGET === "production") log("Rehearsal with an AI-played client, not a pilot. Made-up @example.test people only.");
  const owner = await person(PEOPLE.owner);
  log("owner:", await signInOrUp(owner));
  const firms = JSON.parse((await owner.api("/api/auth/organization/list")).body);
  let firm = firms.find((f) => f.name === FIRM);
  if (!firm && TARGET === "production") throw new Error(`No firm "${FIRM}" for this person on production, and this script never makes one there. Nothing was run.`);
  if (!firm) {
    const slug = `${FIRM.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Math.random().toString(36).slice(2, 8)}`;
    const r = await owner.api("/api/auth/organization/create", { method: "POST", body: JSON.stringify({ name: FIRM, slug }) });
    if (r.status !== 200) throw new Error(`The firm was not made: ${r.status} ${r.body.slice(0, 200)}`);
    firm = JSON.parse(r.body);
    log("firm: made");
  } else log("firm: there");
  await useFirm(owner, FIRM);
  log("owner passkey:", await addPasskey(owner));

  // "I also review and sign": the owner's own touch, on the home page, as a person would do it.
  let me = json(await owner.api("/api/v1/me"));
  if (!me.roles?.includes("reviewer")) {
    await owner.page.goto(`${BASE}/`);
    await owner.page.getByRole("button", { name: "I also review and sign (touch your passkey)" }).click();
    await owner.page.waitForLoadState("load");
    await owner.page.waitForTimeout(4000);
  }
  me = json(await owner.api("/api/v1/me"));
  check("the owner made themselves a reviewer with their own touch", JSON.stringify(me.roles) === JSON.stringify(["owner", "reviewer"]), JSON.stringify(me.roles));
  await owner.page.goto(`${BASE}/`);
  check("the home page says they are a self-confirmed reviewer", await owner.sees("You: self-confirmed reviewer", 15000), "");

  // The sample client, through the AI-app door, as an owner in Claude or ChatGPT would add it.
  const mcp = await (await signIn(PEOPLE.owner, { cookies: await owner.context.cookies(BASE) })).connector();
  const added = await tool(mcp, "try_sample_client", { which: CLIENT === "mock_sample" ? "first" : "second" });
  log("sample client:", (added?.structuredContent?.returned ?? JSON.stringify(added)).slice(0, 160));

  const spentBefore = json(await owner.api("/api/v1/spending"));
  log(`spent before the run: $${spentBefore.spentUsd} of a $${spentBefore.budgetUsd} budget`);
  const s = await owner.api(`${path}/start`, { method: "POST" });
  check("the owner, now also a reviewer, starts the month", s.status === 202 || (s.status === 409 && /already_started/.test(s.body)), `${s.status} ${s.body.slice(0, 120)}`);

  const seen = new Set();
  const counted = new Set();
  let asked = 0;
  let answeredNow = false;
  let state = "";
  let reportedShown = false;
  for (let i = 0; i < 90; i++) {
    const b = json(await owner.api(path));
    const now = `${b.matter?.state ?? "none"} / waiting for ${b.waitingFor ?? "nothing"}`;
    if (now !== state) { log(`month: ${now}`); state = now; }
    if (b.matter?.state === "finished" || ["stopped", "rejected", "expired", "outcome_unknown"].includes(b.matter?.state)) break;

    if (b.matter?.state !== "starting" && b.matter?.state !== "started") {
      const needs = await tool(mcp, "what_needs_me", { clientId: CLIENT, month: MONTH });
      for (const q of needs.structuredContent?.month?.questions ?? []) {
        if (seen.has(q.id)) continue;
        seen.add(q.id);
        if (++asked > 2) { check("the month stops asking once its questions are answered", false, `asked again: ${q.id}`); throw new Error("A loop: the month keeps asking."); }
        // The owner reports the fact, as a person working alone would; the AI drafts the move.
        const line = q.id.startsWith("line:");
        const said = line ? "Fuel for the service van, the receipt from Sample Fuel Stop shows it." : q.suggestion ? `Yes: ${q.suggestion}` : "Nothing to book for this one.";
        const r = await tool(mcp, "answer_question", { clientId: CLIENT, month: MONTH, questionId: q.id, answer: said, moveTo: line ? { account: "62100", sha256: RECEIPT } : null, nothingToBook: !line && !q.suggestion });
        answeredNow = true;
        const returned = r.structuredContent?.returned ?? "";
        log(`answered ${q.id} -> ${r.isError ? "REFUSED " : ""}${returned.slice(0, 120)}`);
        if (line) check("the owner and reviewer may report a fact: the move is drafted, not refused", /Proposed as prop_/.test(returned), returned.slice(0, 120));
      }
    }
    if (answeredNow) { answeredNow = false; await new Promise((r) => setTimeout(r, 10000)); continue; }
    if (b.waitingFor === "approval" || b.waitingFor === "signature") {
      const links = json(await owner.api(`${path}/approval-links`));
      const page = links.pages?.find((x) => x.decision === (b.waitingFor === "approval" ? "approve" : "sign"))?.page;
      if (page && !seen.has(page)) {
        seen.add(page);
        const said = await press(owner, page);
        if (b.waitingFor === "approval" && /Reported by/.test(said.before)) reportedShown = true;
        let by = null;
        for (let k = 0; k < 6 && !by; k++) {
          const facts = json(await owner.api(path)).facts ?? [];
          by = facts.find((f) => f.origin === "confirmed" && f.body?.by === me.userId && (b.waitingFor === "approval" ? ["entries", "exception"].includes(f.body?.what) : f.body?.what === "workpapers") && !counted.has(JSON.stringify(f.body))) ?? null;
          if (!by) await new Promise((r) => setTimeout(r, 5000));
        }
        if (by) counted.add(JSON.stringify(by.body));
        check(`the owner ${b.waitingFor === "approval" ? "approves" : "signs"} alone with a passkey touch, and the case file marks it self-confirmed`, by?.body?.selfConfirmed === true, by ? `${by.body.items?.length ?? 0} items, selfConfirmed: ${by.body.selfConfirmed}` : said.after.slice(0, 200));
      }
    }
    await new Promise((r) => setTimeout(r, 10000));
  }

  const end = json(await owner.api(path));
  // The number chosen for the rehearsal cycles: planted problems caught, out of those planted.
  const open = [...(end.facts ?? [])].reverse().find((f) => Array.isArray(f.body?.open))?.body?.open ?? [];
  const caught = PLANTED.map((p) => ({ ...p, seen: p.recon ? open.some((o) => o.recon === p.recon && o.status === "break" && o.difference === p.difference) : [...seen].some((id) => id.startsWith(p.question)) }));
  if (CLIENT === "mock_sample_2") for (const c of caught) log(`planted: ${c.what}: ${c.seen ? "caught" : "NOT caught"}`);
  if (CLIENT === "mock_sample_2") log(`Planted problems caught: ${caught.filter((c) => c.seen).length} of ${PLANTED.length} (planted in src/sample/template.ts; breaks read from the case file's last list of open balances, the question from what_needs_me)`);
  const handOver = [...(end.facts ?? [])].reverse().find((f) => f.body?.step === "hand-over")?.body;
  const items = typeof handOver?.openItems === "number" ? handOver.openItems : null;
  log(`open items at signing: ${items}; with no written outcome: ${handOver?.withoutOutcome ?? "not counted by this release"}`);
  for (const o of handOver?.open ?? []) log(`  ${JSON.stringify(o).slice(0, 300)}`);
  check("the month ended, signed by a self-confirmed reviewer, with a count of its open items", end.matter?.state === "finished" && items !== null && handOver?.signedBySelfConfirmed === true, `${items} open item${items === 1 ? "" : "s"}, signedBySelfConfirmed: ${handOver?.signedBySelfConfirmed}`);
  if (seen.size && [...seen].some((id) => id.startsWith("line:"))) check("the approval page said who reported the entry", reportedShown, reportedShown ? "" : "no \"Reported by\" line was seen before the touch");
  const status = await tool(mcp, "what_needs_me", { clientId: CLIENT, month: MONTH });
  const words = status?.structuredContent?.month?.stage ?? status?.structuredContent?.returned ?? "";
  check("the chat tells the month's end as signed by a self-confirmed reviewer", /self-confirmed reviewer/.test(JSON.stringify(status?.structuredContent ?? {})), String(words).slice(0, 120));
  log("case file, in order:");
  for (const f of end.facts ?? []) log(`  ${f.origin} ${f.kind}: ${JSON.stringify(f.body).slice(0, 160)}`);
  const spentAfter = json(await owner.api("/api/v1/spending"));
  log(`spent after the run: $${spentAfter.spentUsd}; this run's model calls cost $${(Number(spentAfter.spentUsd) - Number(spentBefore.spentUsd)).toFixed(6)} (the firm's own count, at the model's list price)`);
  await owner.close();
} catch (e) {
  failed++;
  log(`STOPPED: ${e instanceof Error ? e.message : String(e)}`);
} finally {
  await closeBrowser();
  log(`${failed ? `${failed} FAILED` : "all passed"}, in ${Math.round((Date.now() - started) / 1000)} s`);
  process.exitCode = failed ? 1 : 0;
}

// Assumed by Claude:
// - The owner answers each question with the worker's own suggestion, as a person pressing "Use the suggestion" would.
// - Rule 0.3.1 is checked by the door on every approval: the owner's approvals going through is the proof that the AI, not they, prepared each entry.
