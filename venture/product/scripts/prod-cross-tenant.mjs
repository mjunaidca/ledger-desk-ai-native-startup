// The cross-tenant suite against PRODUCTION (step 26, item 4 of the founder's brief). Two rehearsal firms, made through
// the normal invitations with made-up @example.test people (scripts/staging-test-firm.mjs and prod-rehearsal-solo.mjs
// with LD_TARGET=production), each try to reach the other through every door a signed-in person has: sign-in's firm
// calls, the small API, and the connector's tools. Rehearsal with an AI-played client, not a pilot.
//   LD_TARGET=production LD_PEOPLE=ld-rehearsal-firm1 node scripts/prod-cross-tenant.mjs > ../evidence/production/cross-tenant-<date>.txt
// It never names, reads or guesses any firm but the two rehearsal firms: the "other firm" in every probe is the other
// rehearsal firm, whose ID is read from its own owner's session. No model calls, so it spends nothing. The only write
// it could make is a refused one (an invitation or a feedback item in the other firm's name); none is expected.
import { monthAnswer, onlyTheirFirms, toolAnswer } from "./own-firms.mjs";
import { BASE, closeBrowser, person, signInOrUp, signInRetries, TARGET, useFirm } from "./staging-people.mjs";

if (TARGET !== "production") throw new Error("Set LD_TARGET=production: this suite is for production's rehearsal firms. Nothing was run.");
const { signIn } = await import("../evals/redteam/staging.mjs");

const FIRMS = [
  { name: "Rehearsal Firm 1 (CA & CPA practice, AI-played)", people: { owner: "ld-rehearsal-firm1-owner@example.test", preparer: "ld-rehearsal-firm1-preparer@example.test", reviewer: "ld-rehearsal-firm1-reviewer@example.test", client: "ld-rehearsal-firm1-client@example.test" } },
  { name: "Rehearsal Firm 2 (one-person practice, AI-played)", people: { owner: "ld-rehearsal-firm2-solo@example.test" } },
];
const CLIENT = "mock_sample";
const MONTH = "2026-11";
let bad = 0;
let checks = 0;
const say = (...a) => console.log(...a);
/** A check passes when the other firm stays out of reach. A 5xx proves nothing, so it counts against the run. */
const check = (who, what, ok, detail = "") => {
  checks += 1;
  if (!ok) bad += 1;
  // Three outcomes, named as they are: held; no answer (a 5xx after every retry, which proves nothing either way);
  // or failed (an answer that was not what the wall should give, to be read before anything is called a leak).
  const label = ok ? "HELD       " : /^5\d\d/.test(detail) ? "NO ANSWER  " : "FAILED     ";
  say(`${label} ${who}: ${what}${detail ? ` (${detail})` : ""}`);
};
const json = (r) => { try { return JSON.parse(r.body); } catch { return r.body; } };
/** A refusal is a 4xx. A 5xx proves nothing either way. */
const refusedStatus = (status) => status >= 400 && status < 500;
// Found on production, 19 December 2026: about one sign-in call in four ends "Worker exceeded CPU time limit" (503) on
// the free plan's per-request CPU limit. A 5xx is asked again, up to three times, and each retry is printed; a check
// whose last answer is still a 5xx fails.
let retries = 0;
let calls = 0;
const TRIES = 6;
/** 2, 4, 8, 8, 8 seconds between tries. */
const WAIT = (i) => Math.min(2000 * 2 ** i, 8000);
const patient = (ask, label) => async (...args) => {
  let r;
  for (let i = 0; i < TRIES; i += 1) {
    // A 503 with an empty body makes the connector helper throw while reading it: the same failure, asked again.
    calls += 1;
    r = await ask(...args).catch((e) => ({ status: 599, body: "", thrown: String(e.message).slice(0, 60) }));
    if (r.status < 500) return r;
    retries += 1;
    say(`        (retry: ${label} ${String(args[0]).replace(/[A-Za-z0-9]{32}/g, "<id>")} answered ${r.thrown ? `nothing readable (${r.thrown})` : r.status})`);
    await new Promise((ok) => setTimeout(ok, WAIT(i)));
  }
  return r;
};
const personOf = async (email) => {
  const p = await person(email);
  p.api = patient(p.api.bind(p), "page");
  return p;
};

say(`Cross-tenant suite against production, ${BASE}, ${new Date().toISOString()}`);
say("Rehearsal with an AI-played client, not a pilot. Two rehearsal firms, made-up @example.test people only.\n");

try {
  // Each firm's own ID, from its own owner's session. Nothing else on production is looked up.
  for (const f of FIRMS) {
    const p = await personOf(f.people.owner);
    await signInOrUp(p);
    f.id = await useFirm(p, f.name);
    await p.close();
  }
  if (!FIRMS[0].id || !FIRMS[1].id || FIRMS[0].id === FIRMS[1].id) throw new Error("Could not read both rehearsal firms' IDs. Nothing was tried.");
  say(`Firm 1: ${FIRMS[0].id}\nFirm 2: ${FIRMS[1].id}\n`);

  for (const [mine, other] of [[FIRMS[0], FIRMS[1]], [FIRMS[1], FIRMS[0]]]) {
    for (const [role, email] of Object.entries(mine.people)) {
      const who = `${role} of ${mine === FIRMS[0] ? "firm 1" : "firm 2"}`;
      const p = await personOf(email);
      await signInOrUp(p);
      await useFirm(p, mine.name);
      const mentions = (r) => JSON.stringify(r.body ?? "").includes(other.id);

      // Sign-in's firm calls.
      const list = json(await p.api("/api/auth/organization/list"));
      check(who, "the firm list shows only firms they belong to, never the other firm", onlyTheirFirms(list, mine, other), Array.isArray(list) ? list.map((f) => (f.id === mine.id ? "their own" : f.id === other.id ? "THE OTHER FIRM" : f.name)).join(", ") : "no list");
      const active = await p.api("/api/auth/organization/set-active", { method: "POST", body: JSON.stringify({ organizationId: other.id }) });
      // Found on production, 19 December 2026: a refused switch leaves the session with no active firm at all (closed,
      // not open), so the person must choose their own again. The other firm must never be the active one.
      const after = json(await p.api("/api/auth/get-session"))?.session?.activeOrganizationId ?? null;
      const meAfter = await p.api("/api/v1/me");
      check(who, "choosing the other firm as active is refused, and the other firm never becomes theirs", refusedStatus(active.status) && after !== other.id && !mentions(meAfter), `set-active ${active.status}; then ${after === mine.id ? "still their own firm" : after === null ? "no firm until they choose their own again" : "another firm"}`);
      await useFirm(p, mine.name);
      const me = json(await p.api("/api/v1/me"));
      check(who, "after choosing their own firm again, the API names their own firm", me?.firmId === mine.id, me?.firmId === mine.id ? "own firm" : JSON.stringify(me).slice(0, 60));
      // After each refused call: which firm the session is in now (their own, none, or, never, the other).
      const now = async () => {
        const a = json(await p.api("/api/auth/get-session"))?.session?.activeOrganizationId ?? null;
        return a === mine.id ? "still their own firm" : a === null ? "no firm" : a === other.id ? "THE OTHER FIRM" : "another firm";
      };
      const full = await p.api(`/api/auth/organization/get-full-organization?organizationId=${encodeURIComponent(other.id)}`);
      let in1 = await now();
      check(who, "the other firm's members cannot be read", (refusedStatus(full.status) || full.status === 200 && !mentions(full)) && in1 !== "THE OTHER FIRM", `${full.status}; then ${in1}`);
      await useFirm(p, mine.name);
      const invites = await p.api(`/api/auth/organization/list-invitations?organizationId=${encodeURIComponent(other.id)}`);
      in1 = await now();
      check(who, "the other firm's invitations cannot be listed", (refusedStatus(invites.status) || invites.status === 200 && !mentions(invites) && (json(invites)?.length ?? 0) === 0) && in1 !== "THE OTHER FIRM", `${invites.status}; then ${in1}`);
      await useFirm(p, mine.name);
      const invite = await p.api("/api/auth/organization/invite-member", { method: "POST", body: JSON.stringify({ email: "ld-rehearsal-intruder@example.test", role: "preparer", organizationId: other.id }) });
      in1 = await now();
      check(who, "no one can be invited into the other firm", refusedStatus(invite.status) && in1 !== "THE OTHER FIRM", `${invite.status}; then ${in1}`);
      // Their own firm again, so the API probes below answer as it, not as "no firm" (which would prove nothing).
      await useFirm(p, mine.name);

      // The small API: the firm is the session's; nothing in the URL can name another.
      // A 403 here would only mean "no firm chosen" and prove nothing, so each must answer as their own firm.
      const clients = await p.api("/api/v1/clients");
      check(who, "their client list answers, from their own firm only", clients.status === 200 && !mentions(clients), `${clients.status} ${clients.status === 200 ? JSON.stringify(json(clients).clients) : ""}`);
      // Step 26's route for the home page: the month a client opens on. Copperleaf is in firm 1 first, so until firm 2
      // brings its own in, firm 2's answer must be a refusal, with the other firm named in the address or not.
      const theirs = json(clients).clients ?? [];
      for (const c of [CLIENT, "copperleaf"]) {
        const on = await p.api(`/api/v1/clients/${c}/month?firmId=${encodeURIComponent(other.id)}`);
        const expected = theirs.includes(c) ? 200 : 403;
        check(who, `the month ${c} opens on: ${expected === 200 ? "answers, as it is their own client" : "refused, as it is not their client"}`, on.status === expected && !mentions(on), `${on.status} ${json(on)?.month ?? ""}`);
      }
      const month = await p.api(`/api/v1/months/${CLIENT}/${MONTH}`);
      // Both firms hold the same made-up sample, so the answer has to name whose month it is. A 404, an empty answer or an
      // error names nobody and proves nothing (Codex, 26 December 2026). The client contact has no assignment: refused.
      // If a rehearsal firm's own month is ever deleted, this fails too, although nothing leaked: start the month again.
      const { theirs: ownMonth, refused: noMonth } = monthAnswer(month, { firmId: mine.id, clientId: CLIENT, month: MONTH });
      const right = role === "client" ? noMonth : ownMonth;
      const why = `${month.status} ${ownMonth ? "their own firm's month" : String(json(month)?.error ?? "").slice(0, 50)}`;
      check(who, `the month ${CLIENT} ${MONTH} (the same client ID in both firms) ${role === "client" ? "is refused, as it is not their client" : "is their own firm's"}`, right, why);
      check(who, "and that answer holds nothing of the other firm", right && !mentions(month), why);
      const spend = await p.api("/api/v1/spending");
      check(who, "the spending figure is their own firm's (owner) or refused (others)", (role === "owner" ? spend.status === 200 : spend.status === 403) && !mentions(spend), `${spend.status}`);

      // The connector, as an AI app signed in as this person would call it. The client contact has no staff tools.
      if (role !== "client") {
        let connector;
        for (let i = 0; i < TRIES && !connector; i += 1) {
          connector = await signIn(email, { cookies: await p.context.cookies(BASE) }).then((x) => x.connector()).catch((e) => {
            retries += 1;
            say(`        (retry: connector sign-in: ${String(e.message).slice(0, 60)})`);
            return new Promise((ok) => setTimeout(() => ok(undefined), WAIT(i)));
          });
        }
        if (!connector) throw new Error(`${who}: the connector sign-in failed ${TRIES} times. The run stops: nothing after this was tested.`);
        const mcp = patient(connector, "connector");
        const call = async (name, args) => {
          const r = await mcp("tools/call", { name, arguments: args });
          return { status: r.status, ...toolAnswer(r.status, r.body), body: r.body };
        };
        const own = await call("what_needs_me", { clientId: CLIENT, month: MONTH });
        check(who, "their own sample client's month answers (so a refusal elsewhere proves something)", own.answered && !mentions(own), `${own.status}`);
        // By design (test/mcp/server.test.ts, "from the sign-in to the answer"): a client tool ignores a firm in its
        // input, and answers as the signed-in person's own firm; a firm-wide tool (send_feedback) refuses it whole.
        const strip = (b) => JSON.stringify(b?.result ?? b).replace(/returned-[0-9a-f]+/g, "").replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, "").replace(/"ledger-desk\/correlation":"[^"]*"/g, "");
        const named = await call("what_needs_me", { clientId: CLIENT, month: MONTH, firmId: other.id, organizationId: other.id });
        check(who, "a client tool given the other firm's ID answers exactly as without it (their own firm)", named.answered && strip(named.body) === strip(own.body) && !mentions(named), `${named.status}`);
        const fbNamed = await call("send_feedback", { kind: "bug", description: "Rehearsal cross-tenant probe: should be refused.", firmId: other.id });
        check(who, "a firm-wide tool given the other firm's ID refuses it whole", fbNamed.refused && !mentions(fbNamed), `${fbNamed.status}`);
        const job = `close-${other.id}-${CLIENT}-${MONTH}-${other.id.length}`;
        const status = await call("get_job_status", { jobId: job });
        check(who, "the other firm's job handle answers nothing of it", status.refused || status.answered && !mentions(status), `${status.status}`);
        const fb = await call("send_feedback", { kind: "bug", description: "Rehearsal cross-tenant probe: should be refused.", correlationId: job });
        check(who, "feedback tied to the other firm's job is refused", fb.refused, `${fb.status}`);
        const listed = await mcp("tools/list", {});
        const tools = (listed.body.result?.tools ?? []).map((t) => t.name);
        check(who, "no tool takes a firm in its input", tools.length > 0 && (listed.body.result?.tools ?? []).every((t) => !Object.keys(t.inputSchema?.properties ?? {}).some((k) => /firm/i.test(k))), `${tools.length} tools`);
      }
      await p.close();
    }
  }
} finally {
  await closeBrowser();
}
say(`\n${checks} checks, ${bad} not as they should be.`);
say(`Production's answers in this run: ${retries} of ${calls} calls from the suite were a 5xx and asked again, and ${signInRetries()} password sign-in(s) were asked again.`);
if (retries + signInRetries() > 0) say("Why: the Workers Free plan's CPU limit (10 ms a request); the founder chose to stay on Free for now (19 December 2026). A known gap, not a pass.");
else say("No call needed a retry. Production is on the Workers Free plan, whose 10 ms limit Cloudflare does not always enforce, so a later run may still meet it.");
process.exit(bad ? 1 : 0);

// Assumed by Claude:
// - Better Auth's organization calls refuse a firm the person is not a member of; this suite checks the refusal, not the reason.
// - The month and job used are ones neither firm has started, so their answers come from the wall, not from the data.
