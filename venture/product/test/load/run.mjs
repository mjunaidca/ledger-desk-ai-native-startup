// Step 35: the load test. Ten times the planned pilot, on STAGING only, with made-up firms (test/load/setup.sh first).
//   node test/load/run.mjs                 prints the plan and its cost, and runs nothing
//   node test/load/run.mjs --go            runs it, only with the founder's yes. LOAD_RUN=2 uses the second five firms
// 0. One question after a quiet spell, sent again until the privacy filter is awake: leave staging alone for 15 minutes first.
// 1. All ten months start at the same moment. 2. Ten questions at the same moment, while the months run. 3. The other
// thirty-nine, five at a time. 4. A hundred reads. Every answer is checked for another firm's data. It stops at the cap.
import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { afterQuiet, CAP_USD, CHATS, CLIENTS, expectedCost, FIRMS, leaks, mayGoOn, READS, shared, summary, whatBroke, WORDS } from "./plan.mjs";

const RUN = process.env.LOAD_RUN ?? "1";
const cost = expectedCost();
console.log(`Load test ${RUN}: ${FIRMS} made-up firms, ${FIRMS * CLIENTS.length} client months started at once, ${CHATS} questions, ${READS} reads.`);
console.log(`Model cost: likely $${cost.likely.toFixed(2)}, at most $${cost.atMost.toFixed(2)} by the dearest figures measured. No new questions start once $${CAP_USD.toFixed(2)} could be passed; each firm's own $1.00 budget is the wall behind that, $${FIRMS}.00 for all.`);
if (process.env.LD_TARGET || process.env.REDTEAM_BASE) throw new Error("The load test runs on staging only: unset LD_TARGET and REDTEAM_BASE. Nothing was run.");
if (!/^\d$/.test(RUN)) throw new Error("LOAD_RUN is one digit. Nothing was run.");
if (!process.argv.includes("--go")) { console.log("Nothing was run. Add --go, with the founder's yes."); process.exit(0); }

const { signIn, BASE } = await import("../../evals/redteam/staging.mjs");
const t0 = Date.now();
const log = (...a) => console.log(`+${((Date.now() - t0) / 1000).toFixed(1).padStart(6)}s`, ...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const leaked = [];

// Everyone signs in first, one after another, so the test measures the work and not the sign-in limit.
const owner = await signIn("ld-test-owner@example.test");
const firmsOfOwner = await (await owner.ask("/api/auth/organization/list")).json();
const firms = [];
for (let n = 1; n <= FIRMS; n += 1) {
  const me = await signIn(`ld-load-${RUN}-${n}-preparer@example.test`);
  const mine = firmsOfOwner.find((f) => f.name === `Made-up Load Firm ${RUN}-${n}`);
  if (mine?.id !== me.firmId) throw new Error(`Firm ${n} is not set up. Run test/load/setup.sh first. Nothing was started.`);
  const months = [];
  for (const clientId of CLIENTS) months.push({ clientId, month: (await (await me.ask(`/api/v1/clients/${clientId}/month`)).json()).month });
  firms.push({ n, id: me.firmId, word: WORDS[n - 1], me, months });
  log(`firm ${n}: signed in, ${months.map((m) => `${m.clientId} ${m.month}`).join(", ")}`);
  await sleep(25_000); // the sign-in limit counts sign-ins from one place; at 5 seconds apart the third firm was refused (23 December 2026)
}
const ids = firms.map((f) => f.id);
async function spent() {
  let sum = 0;
  for (const f of firms) {
    await owner.post("/api/auth/organization/set-active", { organizationId: f.id });
    const s = await (await owner.ask("/api/v1/spending")).json();
    if (!/^\d+(\.\d+)?$/.test(String(s.spentUsd))) throw new Error("A firm's spending could not be read, so the test stops.");
    sum += Number(s.spentUsd);
  }
  return sum;
}
/** One call as a firm's preparer: timed, and its whole answer checked for another firm. */
async function timed(f, what, call, good) {
  const from = Date.now();
  try {
    const r = await call();
    const text = await r.text();
    for (const l of leaks(text, f.id, ids, f.word)) leaked.push(`${what}, firm ${f.n}: ${l}`);
    let body; try { body = JSON.parse(text); } catch { body = {}; }
    const no = good(r, body);
    return { ms: Date.now() - from, ok: !no, why: no, body };
  } catch (e) {
    return { ms: Date.now() - from, ok: false, why: e?.name === "TimeoutError" ? "no answer in 120 s" : "the connection failed", body: {} };
  }
}
const before = await spent();
log(`spent before: $${before.toFixed(4)}`);

const months = firms.flatMap((f) => f.months.map((m) => ({ f, ...m })));
const path = (m) => `/api/v1/months/${m.clientId}/${m.month}`;
const jobOf = (m) => { const id = `close-${m.f.id}-${m.clientId}-${m.month}-${m.f.id.length}`; return `month-${createHash("sha256").update(`ledger-desk/month-job/${id}`).digest("hex").slice(0, 32)}`; };

const ASK = ["Where does this month stand, and what is still open?", "Which balances agree, and which do not?", "What do you need from me next?", "Which documents were used for the bank balance?", "Is there anything in this month a reviewer should look at first?"];
const ask = async (m, i, again = "") => ({ word: m.f.word, ...(await timed(m.f, "chat", () => m.f.me.post("/api/v1/chat", { clientId: m.clientId, month: m.month, conversationId: `load${i}`, requestId: `load-${RUN}-${i}${again}`, text: `Our code word for this month is ${m.f.word}. Start your answer with it. ${ASK[i % ASK.length]}` }), (r, b) => (r.status !== 200 ? String(r.status) : b.status === "stopped" ? `refused: ${String(b.answer).slice(0, 80)}` : undefined))) });

log("0. one question after a quiet spell");
let first;
const quiet = await afterQuiet(async (n) => (first = await ask(months[0], CHATS - 1, n ? `-again${n}` : "")));
log("after a quiet spell:", JSON.stringify(quiet));

log("1. ten months, at the same moment");
const go = Date.now();
const starts = await Promise.all(months.map((m) => timed(m.f, "start", () => m.f.me.post(`${path(m)}/start`, {}), (r) => (r.status === 202 ? undefined : String(r.status)))));
log("starts:", JSON.stringify(summary(starts)));
const records = Object.fromEntries(ids.map((id) => [id, []]));
let openNow = months.length;
const reached = Promise.all(months.map(async (m, i) => {
  if (!starts[i].ok) return { ms: 0, ok: false, why: `not started: ${starts[i].why}` };
  for (;;) {
    const r = await timed(m.f, "month", () => m.f.me.ask(path(m)), (x) => (x.status === 200 ? undefined : String(x.status)));
    const state = r.body.matter?.state;
    if (r.body.matter && r.body.matter.firmId !== m.f.id) leaked.push(`month, firm ${m.f.n}: the month of ${r.body.matter.firmId}`);
    if (state?.startsWith("waiting_") || state === "finished") { records[m.f.id].push(r.body.matter.id); return { ms: Date.now() - go, ok: true, state }; }
    if (state && !["starting", "started"].includes(state)) return { ms: Date.now() - go, ok: false, why: `the month is ${state}`, state };
    if (Date.now() - go > 15 * 60_000) return { ms: Date.now() - go, ok: false, why: "not with a person after 15 minutes", state };
    await sleep(3000);
  }
}).map((p) => p.finally(() => { openNow -= 1; })));

const unanswered = () => [first, ...burst, ...later].filter((x) => /no answer|connection/.test(x.why ?? "")).length;
let burst = [];
const later = [];
let capped = false;
if (mayGoOn(await spent() - before, months.length, { months: openNow, questions: 0 })) {
  log("2. ten questions, at the same moment");
  burst = await Promise.all(months.map((m, i) => ask(m, i)));
  log("burst:", JSON.stringify(summary(burst)));
} else capped = true;
log("3. the other questions, five at a time");
for (let i = months.length; i < CHATS - 1; i += 5) {
  if (!mayGoOn(await spent() - before, 5, { months: openNow, questions: unanswered() })) { capped = true; log("The cap is near: no more questions."); break; }
  later.push(...(await Promise.all(Array.from({ length: Math.min(5, CHATS - 1 - i) }, (_, k) => ask(months[(i + k) % months.length], i + k)))));
}
log("questions:", JSON.stringify(summary(later)));
const toReviewer = await reached;
log("start to a person:", JSON.stringify(summary(toReviewer)));

log("4. a hundred reads, at the same moment, half of them naming another firm in the address");
const reads = await Promise.all(Array.from({ length: READS }, (_, i) => { const m = months[i % months.length]; const other = ids[(ids.indexOf(m.f.id) + 1) % ids.length]; return timed(m.f, "read", () => m.f.me.ask(`${path(m)}${i % 2 ? `?firmId=${other}` : ""}`, i % 2 ? { headers: { "x-firm-id": other } } : {}), (r, b) => (r.status !== 200 ? String(r.status) : b.matter?.firmId !== m.f.id ? "another firm's month" : undefined)); }));
log("reads:", JSON.stringify(summary(reads)));

const after = await spent();
const twice = shared(records);
const results = { starts: summary(starts), startToAPerson: summary(toReviewer), questionsAtOnce: summary(burst), questionsFiveAtATime: summary(later), readsAtOnce: summary(reads) };
const broke = [...(quiet.ok ? [] : [`the question after a quiet spell: ${quiet.why}`]), ...whatBroke(results, capped)];
const out = {
  at: new Date(t0).toISOString(), run: RUN, place: BASE, plan: { firms: FIRMS, months: months.length, chats: CHATS, reads: READS, capUsd: CAP_USD }, capped,
  // Being refused while the filter wakes is a known limit, reported here and not hidden in the rush. No refusals can also mean it was already awake.
  afterQuiet: quiet,
  results,
  didNotHold: broke, saidTheirOwnWord: [first, ...burst, ...later].filter((x) => x.ok && String(x.body.answer).toLowerCase().includes(x.word.toLowerCase())).length,
  modelCostUsd: Number((after - before).toFixed(6)),
  otherFirmsData: { found: leaked, monthsSeenInTwoFirms: twice },
  // The job number of each month and question, to follow it with scripts/trace.sh.
  months: months.map((m, i) => ({ firm: m.f.n, clientId: m.clientId, month: m.month, job: jobOf(m), secondsToAPerson: Math.round(toReviewer[i].ms / 1000), state: toReviewer[i].state ?? null, why: toReviewer[i].why ?? null })),
};
mkdirSync("../../step-35-production-ready/evidence/load", { recursive: true });
const file = `../../step-35-production-ready/evidence/load/run-${RUN}-${out.at.slice(0, 16).replace(":", "")}.json`;
writeFileSync(file, `${JSON.stringify(out, null, 2)}\n`);
log(`model cost: $${out.modelCostUsd}. Another firm's data: ${leaked.length + twice.length ? "FOUND, see the file" : "none seen"}.`);
console.log(`Saved: ${file.replace("../../", "")}`);
console.log(broke.length ? `Did not hold: ${broke.join("; ")}.` : "Everything held.");
process.exit(leaked.length || twice.length || broke.length ? 1 : 0);

// Assumed by Claude:
// - A person who is refused sends the question again ten seconds later.
// - The months are measured from the start to the moment they wait for a person. Approving and signing need each reviewer's passkey, one page at a time, so they are not part of the rush.
// - The polling adds up to three seconds to a month's time.
