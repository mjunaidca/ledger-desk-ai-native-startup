// Step 23, live on STAGING: one signed notice to a receiver outside our own network, its answer lost once, the repeat dropped.
//   LD_FIRM="Made-up Webhook Firm" node scripts/staging-webhook.mjs [YYYY-MM]
// Needs WEBHOOKS on for staging, and cloudflared for a temporary public address to this computer. Made-up people and the
// sample client only. Nothing is approved or signed. The month's worker calls the live model (a few cents).
import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { BASE, closeBrowser, FIRM_NAME, PEOPLE, person, signInOrUp, useFirm } from "./staging-people.mjs";
import { receiver } from "./webhook-receiver.mjs";

const { signIn } = await import("../evals/redteam/staging.mjs");
const CLIENT = "mock_sample_2";
const MONTH = process.argv[2] ?? "2026-11";
const RECEIPT = "b6904be6f4798c51a04d6cd6423d2609319099ff4fae071a14ab7949cef98094";
const NAME = "close.ready_to_approve";
const path = `/api/v1/months/${CLIENT}/${MONTH}`;
const json = (r) => { try { return JSON.parse(r.body); } catch { return r.body; } };
const log = (...a) => console.log(new Date().toISOString(), ...a);
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
let failed = 0;
const check = (name, ok, detail = "") => { if (!ok) failed++; log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`); };
const secret = `whsec_${randomBytes(32).toString("base64")}`;
const r = receiver({ secret, log: (s) => log("receiver:", s) });
let tunnel;
let end;
let reached = false;
try {
  await new Promise((ok) => r.server.listen(0, "127.0.0.1", ok));
  tunnel = spawn("cloudflared", ["tunnel", "--no-autoupdate", "--url", `http://127.0.0.1:${r.server.address().port}`], { stdio: ["ignore", "ignore", "pipe"] });
  const host = await new Promise((ok, no) => {
    let text = "";
    tunnel.stderr.on("data", (d) => { text += d; const m = /https:\/\/((?!api\.)[a-z0-9-]+\.trycloudflare\.com)/.exec(text); if (m) ok(m[1]); });
    tunnel.on("error", no);
    setTimeout(() => no(new Error("No public address in 40 seconds.")), 40000).unref();
  });
  // Asked for too early, "no such name" is remembered for minutes, here and at Cloudflare. So the name gets time first, and an address nobody can reach stops the run.
  await wait(25);
  let up = false;
  for (let i = 0; i < 20 && !up; i++) { const a = await fetch(`https://${host}/in`, { method: "POST", body: "{}" }).then((x) => x.status, (e) => e.cause?.code ?? e.message); up = a === 401; if (!up) { log(`not reachable yet: ${a}`); await wait(5); } }
  if (!up) throw new Error("The temporary address can't be reached, so nothing was asked of staging.");
  log(`the receiver stands at a temporary public address (*.trycloudflare.com)`);
  const reviewer = await person(PEOPLE.reviewer);
  const preparer = await person(PEOPLE.preparer);
  for (const p of [reviewer, preparer]) { await signInOrUp(p); await useFirm(p); }
  log(`staging ${BASE}, firm "${FIRM_NAME}", client ${CLIENT}, month ${MONTH}`);
  const conn = async (p, email) => (await signIn(email, { cookies: await p.context.cookies(BASE) })).connector();
  const rv = await conn(reviewer, PEOPLE.reviewer);
  const pr = await conn(preparer, PEOPLE.preparer);
  const delivery = { mode: "webhook", url: `https://${host}/in`, secret };
  const sub = (await rv("events/subscribe", { name: NAME, arguments: { clientId: CLIENT }, delivery, cursor: null })).body;
  check("the reviewer's app is subscribed, after our check was echoed", Boolean(sub.result?.id) && r.seen.some((x) => x.what === "check"), sub.error?.message ?? sub.result?.id);
  if (!sub.result?.id) throw new Error("Not subscribed: stopped before the month, so nothing was spent.");
  end = () => rv("events/unsubscribe", { name: NAME, arguments: { clientId: CLIENT }, delivery });
  const s = await preparer.api(`${path}/start`, { method: "POST" });
  check("the preparer starts the month", s.status === 202, `${s.status}`);
  let state = "";
  let asked = 0;
  const seen = new Set();
  const repeated = () => r.seen.some((x) => x.what === "repeat");
  let waiting = false;
  for (let i = 0; i < 45 && !(waiting && repeated() && r.acted.size >= 2); i++) {
    const b = json(await preparer.api(path));
    const now = `${b.matter?.state ?? "none"} / waiting for ${b.waitingFor ?? "nothing"}`;
    if (now !== state) { log("month:", now); state = now; }
    waiting = b.waitingFor === "approval";
    if (["finished", "stopped", "rejected", "expired", "outcome_unknown"].includes(b.matter?.state)) break;
    if (!waiting && !["starting", "started", undefined].includes(b.matter?.state)) {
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
  const told = [...r.acted.values()];
  check("the waiting month was posted to the receiver, signed", told.some((m) => m.data?.clientId === CLIENT && m.data.month === MONTH && m.data.state === "waiting_approval"), `${told.length} notice(s)`);
  check("each notice holds only IDs, the state and one sentence", told.length > 0 && told.every((m) => Object.keys(m.data).sort().join() === "clientId,month,state,summary,taskId"));
  check("the lost answer brought the same notice again, with the same ID, and it acted once", repeated() && r.seen.filter((x) => x.what === "acted").length === r.acted.size);
  const gone = await end();
  end = undefined;
  check("the address is removed", !gone.body.error);
  reached = true;
} finally {
  await end?.().catch(() => log("the address could not be removed: remove it by hand"));
  await closeBrowser();
  tunnel?.kill();
  r.server.close();
  log(reached && !failed ? "ALL CHECKS PASS" : `NOT ALL PASS: ${failed} failed, reached the end: ${reached}`);
  process.exitCode = reached && !failed ? 0 : 1;
}

// Assumed by Claude:
// - The temporary address is Cloudflare's own free one for tests: made-up IDs and one sentence pass through it, nothing else.
// - The receiver answers 500 after it has acted, which is what a lost answer looks like from our side.
