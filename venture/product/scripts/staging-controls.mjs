// Step 33 on STAGING, with made-up people and firms only: the owner's activity log, the monthly access list, another
// firm, and the clean-up. Asks no model but search's (well under a cent). Prints IDs, names of made-up people and counts.
//   node scripts/staging-controls.mjs
// The 03:00 run makes the lists. So as not to wait for it, this calls the same database function, as the role
// that owns it (the function runs as that role whoever calls it), for two made-up firms; and it runs the clean-up inside a transaction that is rolled back.
import { readFileSync } from "node:fs";
import pg from "pg";
import { signIn } from "../evals/redteam/staging.mjs";

const FIRMS = ["Made-up Test Firm 10", "Made-up Test Firm 29B"];
let wrong = 0;
const check = (what, ok, more = "") => { if (!ok) wrong += 1; console.log(`${ok ? "ok   " : "WRONG"} ${what}${more ? `: ${more}` : ""}`); };

const url = readFileSync(".dev.vars", "utf8").split("\n").find((l) => l.startsWith("DATABASE_URL=")).slice(13).replace(/^"|"$/g, "");
const db = new pg.Client({ connectionString: url });
await db.connect();
const q = async (t, p) => (await db.query(t, p)).rows;
if ((await q("SELECT current_setting('neon.branch_id', true) AS b"))[0].b !== "br-steep-glitter-aw94ew1n") throw new Error("Not staging's branch. Nothing was run.");
const asKeeper = async (firm, text) => {
  await q("BEGIN");
  try { await q("SET LOCAL ROLE activity_keeper"); await q("SELECT set_config('app.firm_id', $1, true)", [firm]); const r = await q(text); await q("COMMIT"); return r; } catch (e) { await q("ROLLBACK"); throw e; }
};

const get = async (p, path) => { const r = await p.ask(path); return { status: r.status, body: await r.json().catch(() => ({})) }; };
const confirm = async (p, body) => { const r = await p.post("/api/v1/access/confirm", body); return { status: r.status, body: await r.json().catch(() => ({})) }; };
const choose = async (p, id) => { const r = await p.post("/api/auth/organization/set-active", { organizationId: id }); if (r.status !== 200) throw new Error(`choose the firm: ${r.status}`); };

try {
  const owner = await signIn("ld-test-owner@example.test");
  const reviewer = await signIn("ld-test-reviewer@example.test");
  const firms = await (await owner.ask("/api/auth/organization/list")).json();
  const [a, b] = FIRMS.map((n) => firms.find((f) => f.name === n).id);
  await choose(reviewer, a);
  await choose(owner, a);
  const me = (await (await reviewer.ask("/api/auth/get-session")).json()).user.id;

  // 1. The reviewer searches and opens a document through an AI app's door, in firm A.
  const [doc] = await q("SELECT d.client_id, d.sha256 FROM door_documents d JOIN door_assignments x ON x.firm_id = d.firm_id AND x.client_id = d.client_id AND x.user_id = $2 WHERE d.firm_id = $1 AND d.sha256 IS NOT NULL ORDER BY d.sha256 LIMIT 1", [a, me]);
  const mcp = await reviewer.connector(a);
  const call = async (name, args) => (await mcp("tools/call", { name, arguments: args })).body.result;
  if (!doc) check("firm A has a document to open", false);
  else {
    const r = await call("open_document", { clientId: doc.client_id, month: "2026-11", sha256: doc.sha256 });
    console.log(`      open_document said: ${JSON.stringify(r?.structuredContent?.returned ?? r).slice(0, 110)}`);
    // The filter's container may be asleep: until it answers, the search is refused, and nothing is searched or logged.
    let s;
    for (let i = 0; i < 12; i++) {
      s = await call("search_documents", { clientId: doc.client_id, question: "can we buy a drill?" });
      if (!/not answering/.test(JSON.stringify(s))) break;
      await new Promise((r) => setTimeout(r, 8000));
    }
    console.log(`      search_documents said: ${JSON.stringify(s?.structuredContent?.returned ?? s).slice(0, 110)}`);
  }

  // 2. The owner's log in A, then in B.
  const pageA = await get(owner, "/api/v1/activity?all=1");
  const rows = pageA.body.rows ?? [];
  check("the owner reads firm A's log", pageA.status === 200, `${rows.length} rows on the first page`);
  check("it has the reviewer starting work in the firm", rows.some((r) => r.what === "entered" && r.who === me));
  check("it has the reviewer opening that document, by name and fingerprint", rows.some((r) => r.what === "opened_document" && r.who === me && r.about === doc?.sha256 && r.clientId === doc?.client_id));
  check("it has the reviewer's search, without the question", rows.some((r) => r.what === "searched" && r.who === me) && !JSON.stringify(rows).includes("drill"));
  check("it has the door's own decisions too", rows.some((r) => r.source === "door"));
  check("no email address in it", !/@/.test(JSON.stringify(rows)));

  check("the reviewer gets nothing: the log", (await get(reviewer, "/api/v1/activity")).status === 403);
  check("the reviewer gets nothing: the list", (await get(reviewer, "/api/v1/access")).status === 403);
  const outside = { ask: (p) => fetch(new URL(p, "https://ledger-desk-staging.mr-junaid-ca.workers.dev")) };
  check("someone signed out gets nothing", (await get(outside, "/api/v1/activity")).status === 401);

  // 3. The lists, made by the function the 03:00 run calls.
  for (const f of [a, b]) console.log(`      list made for one firm: ${(await asKeeper(f, "SELECT access_review_make() AS made"))[0].made}`);
  const listA = await get(owner, "/api/v1/access");
  check("the owner sees firm A's list, with each person's roles and clients", listA.status === 200 && listA.body.firmId === a && listA.body.review?.people.length >= 3, `${listA.body.review?.people.length} people`);
  const month = listA.body.review?.month;

  await choose(owner, b);
  const pageB = await get(owner, `/api/v1/activity?all=1&firmId=${a}`);
  const idsA = new Set(rows.map((r) => r.id));
  check("in firm B, asking for firm A by name, the log is B's own: no row of A's", pageB.status === 200 && !pageB.body.rows.some((r) => idsA.has(r.id)) && !pageB.body.rows.some((r) => r.about === doc?.sha256), `${pageB.body.rows?.length} rows`);
  check("the list left open for A cannot be confirmed from B", (await confirm(owner, { month, firmId: a })).status === 409);
  const listB = await get(owner, "/api/v1/access");
  check("and B's list is still not confirmed", listB.body.firmId === b && listB.body.review?.confirmed === null);
  await choose(owner, a);
  check("the owner confirms A's list", (await confirm(owner, { month, firmId: a })).body.confirmed === true);
  check("a second press changes nothing", (await confirm(owner, { month, firmId: a })).body.already === true);
  check("the reviewer cannot confirm", (await confirm(reviewer, { month, firmId: a })).status === 403);
  check("the confirmation is in the log", (await get(owner, "/api/v1/activity")).body.rows?.some((r) => r.what === "access_confirmed" && r.about === month));

  // 4. Changing the log, as the database's owner, is refused.
  for (const t of ["UPDATE activity_log SET who = 'x'", "DELETE FROM activity_log"]) {
    await q("BEGIN"); const said = await q(t).then(() => "allowed", (e) => e.message); await q("ROLLBACK");
    check(`refused, even for the database's owner: ${t.split(" ")[0]}`, /IMMUTABLE/.test(said));
  }

  // 5. The clean-up, rolled back: what it would delete tonight, and that the firms' own records do not move.
  const kept = ["activity_log", "access_reviews", "door_documents", "door_decisions", "door_members", "case_records", "ledger_entries", "member", "user"];
  const count = async () => Object.fromEntries(await Promise.all(kept.map(async (t) => [t, Number((await q(`SELECT count(*) AS n FROM "${t}"`))[0].n)])));
  const before = await count();
  await q("BEGIN");
  try {
    await q("SET LOCAL ROLE retention_cleaner");
    const [{ r }] = await q("SELECT retention_run() AS r");
    await q("RESET ROLE");
    const after = await count();
    console.log(`      the clean-up would delete: ${JSON.stringify(r)}`);
    check("no book, document, approval, case file, person or log row goes", JSON.stringify(before) === JSON.stringify(after), JSON.stringify(after));
  } finally { await q("ROLLBACK"); }
} finally {
  await db.end();
}
console.log(`\n${wrong} not as they should be.`);
process.exitCode = wrong ? 1 : 0;

// Assumed by Claude:
// - Calling the list's own database function shows the same list the 03:00 run makes; that run itself is read the day after.
