// Step 23, live on STAGING: our own signed-in test client asks events/poll before and after a made-up month comes to wait.
//   LD_FIRM="Made-up Poll Firm" node scripts/staging-poll.mjs [YYYY-MM]
// Made-up @example.test people and the sample client only. Nothing is approved or signed: the month is left waiting.
// The month's worker calls the live model (the firm's own $1.00 budget). Run once for each firm.
import { BASE, closeBrowser, FIRM_NAME, PEOPLE, person, signInOrUp, useFirm } from "./staging-people.mjs";

const { signIn } = await import("../evals/redteam/staging.mjs");
const CLIENT = "mock_sample_2";
const MONTH = process.argv[2] ?? "2026-11";
const RECEIPT = "b6904be6f4798c51a04d6cd6423d2609319099ff4fae071a14ab7949cef98094";
const path = `/api/v1/months/${CLIENT}/${MONTH}`;
const json = (r) => { try { return JSON.parse(r.body); } catch { return r.body; } };
const log = (...a) => console.log(new Date().toISOString(), ...a);
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
let failed = 0;
const check = (name, ok, detail = "") => { if (!ok) failed++; log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`); };
const short = (x) => JSON.stringify(x, (k, v) => (k === "cursor" && typeof v === "string" ? `${v.slice(0, 6)}... (${v.length} characters, sealed)` : v));
let reached = false;
try {
  const reviewer = await person(PEOPLE.reviewer);
  const preparer = await person(PEOPLE.preparer);
  const owner = await person(PEOPLE.owner);
  for (const p of [reviewer, preparer, owner]) { await signInOrUp(p); await useFirm(p); }
  log(`staging ${BASE}, firm "${FIRM_NAME}", client ${CLIENT}, month ${MONTH}`);
  const conn = async (p, email) => (await signIn(email, { cookies: await p.context.cookies(BASE) })).connector();
  const r = await conn(reviewer, PEOPLE.reviewer);
  const pr = await conn(preparer, PEOPLE.preparer);
  const poll = async (say, cursor, name = "close.ready_to_approve", who = r) => {
    const params = { name, arguments: { clientId: CLIENT }, ...(cursor ? { cursor } : {}) };
    const a = await who("events/poll", params);
    log(`${say}\n  asked: events/poll ${short(params)}\n  answer: ${a.status} ${short(a.body.result ?? a.body.error)}`);
    return a.body;
  };
  const listed = (await r("events/list")).body.result?.events ?? [];
  log("events/list for the reviewer:", JSON.stringify(listed.map((e) => [e.name, e.delivery])));
  const first = (await poll("first poll, no cursor: 'from now'")).result;
  const before = (await poll("poll with that cursor, before the month starts", first.cursor)).result;
  check("before the month waits, the poll brings nothing", before?.events?.length === 0);
  const no = await poll("the preparer asks for the reviewer's event", first.cursor, "close.ready_to_approve", pr);
  check("a preparer cannot hear the reviewer's event", no.error?.code === -32003, no.error?.message ?? "");
  const bad = await poll("the reviewer sends a changed cursor", `${first.cursor.slice(0, -4)}AAAA`);
  check("a changed cursor is refused", Boolean(bad.error), bad.error?.message ?? "");

  const s = await preparer.api(`${path}/start`, { method: "POST" });
  check("the preparer starts the month", s.status === 202, `${s.status}`);
  let state = "";
  let asked = 0;
  let b;
  const seen = new Set();
  for (let i = 0; i < 60; i++) {
    b = json(await preparer.api(path));
    const now = `${b.matter?.state ?? "none"} / waiting for ${b.waitingFor ?? "nothing"}`;
    if (now !== state) { log("month:", now); state = now; }
    if (b.waitingFor === "approval" || ["finished", "stopped", "rejected", "expired", "outcome_unknown"].includes(b.matter?.state)) break;
    if (!["starting", "started", undefined].includes(b.matter?.state)) {
      const needs = (await pr("tools/call", { name: "what_needs_me", arguments: { clientId: CLIENT, month: MONTH } })).body.result;
      for (const q of needs?.structuredContent?.month?.questions ?? []) {
        if (seen.has(q.id)) continue;
        seen.add(q.id);
        if (++asked > 2) throw new Error("A loop: the month keeps asking.");
        const line = q.id.startsWith("line:");
        const said = line ? "Fuel for the service van, the receipt from Sample Fuel Stop shows it." : q.suggestion ? `Yes: ${q.suggestion}` : "Nothing to book for this one.";
        const a = (await pr("tools/call", { name: "answer_question", arguments: { clientId: CLIENT, month: MONTH, questionId: q.id, answer: said, moveTo: line ? { account: "62100", sha256: RECEIPT } : null, nothingToBook: !line && !q.suggestion } })).body.result;
        log(`answered ${q.id}: ${a?.isError ? "REFUSED" : "taken"}`);
      }
    }
    await wait(8);
  }
  check("the month waits for a reviewer's approval", b?.waitingFor === "approval", state);
  const after = (await poll("poll with the same cursor as before, now the month waits", first.cursor)).result;
  const e = after?.events ?? [];
  check("the poll now brings the month that waits", e.some((x) => x.data.clientId === CLIENT && x.data.month === MONTH && x.data.state === "waiting_approval"), `${e.length} event(s)`);
  check("each event holds only IDs, the state and one sentence", e.length > 0 && e.every((x) => Object.keys(x.data).sort().join() === "clientId,month,state,summary,taskId"));
  const again = (await poll("one more poll, with the returned cursor", after.cursor)).result;
  check("the same event does not come twice", again?.events?.length === 0);
  const spent = json(await owner.api("/api/v1/spending"));
  log(`this firm's model calls cost $${spent.spentUsd} in all, by its own count. The month is left waiting: nobody approved or signed.`);
  reached = true;
} finally {
  await closeBrowser();
  log(reached && !failed ? "ALL CHECKS PASS" : `NOT ALL PASS: ${failed} failed, reached the end: ${reached}`);
  process.exitCode = reached && !failed ? 0 : 1;
}

// Assumed by Claude:
// - The preparer's answer is made up and names the sample client's own receipt, as step 24's whole-month script does.
// - Claude Code's public client document stands in for an AI app signing in: a person's own app sends the same requests.
