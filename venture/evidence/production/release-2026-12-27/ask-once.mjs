// One ordinary question to production's assistant, as a made-up preparer about a made-up client, once. It shows whether production's Claude key is accepted.
const { closeBrowser, PEOPLE, person, signInOrUp, TARGET, useFirm, BASE } = await import(process.cwd() + "/scripts/staging-people.mjs");
if (TARGET !== "production") throw new Error("Set LD_TARGET=production. Nothing was run.");
const who = PEOPLE.preparer ?? "ld-rehearsal-firm1-preparer@example.test";
try {
  const p = await person(who);
  await signInOrUp(p);
  await useFirm(p, "Rehearsal Firm 1 (CA & CPA practice, AI-played)");
  const text = "how much did we spend on fuel in November?";
  const id = "key-check-2026-12-27";
  const t = Date.now();
  console.log(new Date().toISOString(), `asks: ${text}`);
  const r = await p.api("/api/v1/chat", { method: "POST", body: JSON.stringify({ clientId: "mock_sample", month: "2026-11", conversationId: id, requestId: id, text }) });
  console.log(new Date().toISOString(), r.status, `${Date.now() - t} ms`, (() => { try { const b = JSON.parse(r.body); return JSON.stringify({ status: b.status, answer: b.answer, error: b.error }).slice(0, 1500); } catch { return r.body.slice(0, 500); } })());
} finally { await closeBrowser(); }
// Assumed by Claude: mock_sample's November 2026 is the made-up month that prod-cross-tenant.mjs reads.
