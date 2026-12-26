// Step 47: the sandbox firm over real Postgres with every part production has: off by default, made new each night, only
// made-up books in it, and a visitor who can reach nothing else and change nothing.
import { readFileSync } from "node:fs";
import pg from "pg";
import { afterEach, describe, expect, it } from "vitest";
import { type ApiDeps, apiV1 } from "../../src/api/v1";
import { createAuth } from "../../src/auth/auth";
import { FIRM_ROLES, may } from "../../src/auth/roles";
import { resolveCaller } from "../../src/auth/tenant";
import { setUpDatabase } from "../../src/db/dev-setup";
import { type RecordsConnection, recordsOver } from "../../src/db/records-connection";
import { nativeLedgerAdapter } from "../../src/dsor/adapters";
import { createDoor } from "../../src/dsor/door";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { explainBalance } from "../../src/prove/explain";
import { admittedRules } from "../../src/rules/admitted";
import { lastMonth, SAMPLE_WORK_CLIENT_ID, sampleClient, sampleWorkClient } from "../../src/sample/template";
import { SANDBOX_SHUT, VISITOR_ONLY_LOOKS, visitorMay, VISITORS_A_DAY, VISITS_AN_ADDRESS } from "../../src/sandbox/enter";
import { PERSON_TOOLS, runTool, type ToolContext } from "../../src/tools/index";
import { resetSandbox, runSandbox } from "../../src/sandbox/reset";
import { testClean } from "../privacy/kit";
import { suggesterOver } from "../../src/learning/suggest";
import { answerMcp, type Connection } from "../../src/mcp/server";
import { PREPARER } from "../kit";
import { look, makeYesterdays, plan } from "../../scripts/staging-sandbox-yesterday";
import { freshLedger } from "./harness.mjs";

type Row = Record<string, unknown>;
type Pool = { query(text: string, params?: unknown[]): Promise<{ rows: Row[] }>; end(): Promise<void> };
type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Array<{ db: Db; pool: Pool; records: RecordsConnection }> = [];
afterEach(async () => { for (const o of open.splice(0)) { await o.pool.end(); await o.records.close(); await o.db.close(); } });
const read = (f: string) => readFileSync(decodeURIComponent(new URL(`../../${f}`, import.meta.url).pathname), "utf8");
const BASE = "https://ledger.test";
// Logins are shared by every database in the test's Postgres, so this file drops and makes only its own (a drop of "ledger_worker" broke another file's test on 26 December 2026).
const WORKER = `t_sbw_${process.pid}`;
const today = () => `sandbox-${new Date().toISOString().slice(0, 10)}`;

async function world() {
  const db = await freshLedger();
  const q = (t: string, p?: unknown[]): Promise<Row[]> => db.ownerPool.query(t, p).then((r: { rows: Row[] }) => r.rows);
  await q("DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ledger_auth_login') THEN CREATE ROLE ledger_auth_login LOGIN NOINHERIT; END IF; END $$");
  await q(`DROP ROLE IF EXISTS ${WORKER}`);
  await setUpDatabase(q, read, { worker: "test-only-not-a-real-password" }, { worker: WORKER, auth: "ledger_auth_login" });
  // The Worker's own login, as it connects in production.
  const records = recordsOver(db.connectionStringFor(WORKER));
  await q("GRANT ledger_auth TO ledger_auth_login WITH INHERIT FALSE, SET TRUE");
  const pool: Pool = new pg.Pool({ connectionString: db.connectionStringFor("ledger_auth_login"), max: 4, options: "-c role=ledger_auth" });
  open.push({ db, pool, records });
  // The rules that make a visitor's place are the product's own; sign-up is open here only to make another firm.
  const auth = createAuth({ database: pool as never, secret: "test-only-auth-secret-not-a-real-one-0123456789", baseURL: BASE, openSignUp: { on: true } });
  let n = 0;
  const call = (path: string, o: { cookie?: string; body?: unknown; get?: boolean; ip?: string } = {}) =>
    auth.handler(new Request(`${BASE}/api/auth${path}`, { method: o.get ? "GET" : "POST", headers: { origin: BASE, "content-type": "application/json", "cf-connecting-ip": o.ip ?? `10.7.${(n += 1) >> 8}.${n & 255}`, ...(o.cookie ? { cookie: o.cookie } : {}) }, ...(o.get ? {} : { body: JSON.stringify(o.body ?? {}) }) }));
  const cookieOf = (r: Response) => r.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  const store = postgresStore(records);
  return {
    db, records, q, pool, auth, call, store,
    on: () => q("UPDATE sandbox_switch SET open = true"),
    reset: () => resetSandbox(records, new Date()),
    enter: async () => { const r = await call("/sandbox/enter"); if (!r.ok) throw new Error(await r.text()); return cookieOf(r); },
    who: (cookie: string) => resolveCaller(auth, new Headers({ cookie }), store),
    cookieOf,
  };
}
type World = Awaited<ReturnType<typeof world>>;
/** Moves today's sandbox and its visitors a day back, as if made last night. Only a test may: the walls are off for the moment it takes. */
async function lastNight(w: World) {
  const y = `sandbox-${new Date(Date.now() - 24 * 3600_000).toISOString().slice(0, 10)}`;
  const c = await (w.db.ownerPool as unknown as { connect(): Promise<{ query(t: string, p?: unknown[]): Promise<{ rows: Row[] }>; release(): void }> }).connect();
  try {
    await c.query("BEGIN");
    await c.query("SET LOCAL session_replication_role = replica");
    const tables = (await c.query("SELECT c.table_name AS t, c.column_name AS f FROM information_schema.columns c JOIN information_schema.tables b USING (table_schema, table_name) WHERE c.table_schema = 'public' AND b.table_type = 'BASE TABLE' AND c.column_name IN ('firm_id', 'organizationId', 'activeOrganizationId')")).rows;
    for (const { t, f } of tables) await c.query(`UPDATE "${String(t)}" SET "${String(f)}" = $1 WHERE "${String(f)}" = $2`, [y, today()]);
    await c.query(`UPDATE "organization" SET id = $1, slug = $1, "createdAt" = now() - interval '24 hours' WHERE id = $2`, [y, today()]);
    await c.query(`UPDATE "member" SET id = $1 WHERE id = $2`, [y, today()]);
    await c.query("UPDATE sandbox_switch SET ready = $1", [y]);
    for (const [t, f] of [["user", "id"], ["member", "userId"], ["session", "userId"], ["door_members", "user_id"], ["door_assignments", "user_id"]]) await c.query(`UPDATE "${t}" SET "${f}" = replace("${f}", $1, $2) WHERE "${f}" LIKE 'visitor-%'`, [today().slice(8), y.slice(8)]);
    await c.query("COMMIT");
  } finally { c.release(); }
  return y;
}
const firms = (w: World) => w.q(`SELECT id FROM "organization" WHERE id LIKE 'sandbox-%' ORDER BY id`).then((r) => r.map((x) => x.id));

describe("the switch", () => {
  it("is off until the founder turns it on: the nightly run makes nothing and nobody can walk in", async () => {
    const w = await world();
    expect(await w.reset()).toBe("off");
    expect(await firms(w)).toEqual([]);
    const r = await w.call("/sandbox/enter");
    expect([r.status, ((await r.json()) as Row).code]).toEqual([404, "SANDBOX_SHUT"]);
    expect(await w.q(`SELECT id FROM "user"`)).toEqual([]);
  });
  it("the Worker's logins cannot turn it on or read it", async () => {
    const w = await world();
    await expect(w.pool.query("UPDATE sandbox_switch SET open = true")).rejects.toThrow(/permission denied/);
    await expect(w.records.noFirm((q) => q("UPDATE sandbox_switch SET open = true"))).rejects.toThrow(/permission denied/);
  });
  it("turned off, it lets nobody in and ends every visit at that moment, before any run", async () => {
    const w = await world();
    await w.on(); await w.reset();
    const v = await w.enter();
    await w.q("UPDATE sandbox_switch SET open = false");
    const r = await w.call("/sandbox/enter");
    expect([r.status, ((await r.json()) as Row).code]).toEqual([404, "SANDBOX_SHUT"]);
    expect(await w.who(v)).toMatchObject({ ok: false, reason: SANDBOX_SHUT });
    // Nobody half made is left behind.
    expect(await w.q(`SELECT count(*)::int AS n FROM "user" WHERE id LIKE 'visitor-%'`)).toEqual([{ n: 1 }]);
  });
  it("turned off again, the next run ends every visit", async () => {
    const w = await world();
    await w.on(); await w.reset();
    const v = await w.enter();
    await w.q("UPDATE sandbox_switch SET open = false");
    expect(await w.reset()).toBe("off");
    expect(await w.q(`SELECT count(*)::int AS n FROM "user" WHERE id LIKE 'visitor-%'`)).toEqual([{ n: 0 }]);
    // So turning it on again brings no old visit back.
    await w.on();
    expect((await w.who(v)).ok).toBe(false);
  });
  it("turned off and on again before any run, no old visit comes back, and new people can walk in", async () => {
    const w = await world();
    await w.on(); await w.reset();
    const v = await w.enter();
    await w.q("UPDATE sandbox_switch SET open = false");
    await w.on();
    expect((await w.who(v)).ok).toBe(false);
    const fresh = await w.enter();
    expect((await w.who(fresh)).ok).toBe(true);
    // Saying "on" to a sandbox that is on already ends nobody's visit.
    await w.on();
    expect((await w.who(fresh)).ok).toBe(true);
  });
});

// Staging's stand-in for a night (26 December 2026): the sandbox gets yesterday's date, and the product's own run does the rest.
describe("a sandbox given yesterday's date, for staging", () => {
  const morning = new Date(`${new Date().toISOString().slice(0, 10)}T11:00:00Z`);
  it("lets a visitor in, and the next real run makes a new one, checks it and signs the visitor out", async () => {
    const w = await world();
    const c = await (w.db.ownerPool as unknown as { connect(): Promise<{ query(t: string, p?: unknown[]): Promise<{ rows: Row[] }>; release(): void }> }).connect();
    const q = (t: string, p?: unknown[]) => c.query(t, p).then((r) => r.rows);
    try {
      const { firmId } = await makeYesterdays(q, morning);
      expect(firmId < today()).toBe(true);
      // Made on paper at 11:00 less 21 hours; the database reads its own clock, so the test sets the age it would have.
      await q(`UPDATE "organization" SET "createdAt" = now() - interval '21 hours' WHERE id = $1`, [firmId]);
      const v = await w.enter();
      expect(await w.who(v)).toMatchObject({ ok: true, caller: { firmId, roles: ["viewer"] } });
      expect(await look(q)).toMatchObject({ open: true, ready: firmId, visitors_signed_in: 1, newest_first: [{ id: firmId, clients: 2, balances_checked: 0 }] });
      // A second time, or once the real one is there, it changes nothing.
      await expect(makeYesterdays(q, morning)).rejects.toThrow(/already there/);

      expect(await w.reset()).toBe("made");
      expect((await w.who(v)).ok).toBe(false);
      const after = await look(q);
      expect(after).toMatchObject({ open: true, ready: today(), visitors_signed_in: 0, newest_first: [{ id: today(), clients: 2, visitors: [] }, { id: firmId, visitors: [] }] });
      expect(Number((after.newest_first as Row[])[0]!.balances_checked)).toBeGreaterThan(0);
      expect(await w.who(await w.enter())).toMatchObject({ ok: true, caller: { firmId: today() } });
      await expect(makeYesterdays(q, morning)).rejects.toThrow(/already there/);
      expect(await firms(w)).toEqual([firmId, today()]);
    } finally { c.release(); }
  });
  it("refuses when no run would renew it in time", () => {
    expect(plan(new Date("2026-12-26T11:00:00Z"))).toEqual({ firmId: "sandbox-2026-12-25", nextRun: "2026-12-26T12:00:00.000Z", shutsAt: "2026-12-26T17:00:00.000Z" });
    expect(() => plan(new Date("2026-12-26T18:30:00Z"))).toThrow(/No scheduled run is left/);
    expect(() => plan(new Date("2026-12-26T04:00:00Z"))).toThrow(/less than 6 hours/);
  });
});

describe("the nightly reset", () => {
  it("makes one firm with the two made-up clients; a second run the same night, or two at once, changes nothing", async () => {
    const w = await world();
    await w.on();
    // Two copies of the Worker, each with its own connection.
    const other = recordsOver(w.db.connectionStringFor(WORKER));
    try {
      expect((await Promise.all([w.reset(), resetSandbox(other, new Date())])).sort()).toEqual(["made", "there"]);
    } finally { await other.close(); }
    expect(await w.reset()).toBe("there");
    expect(await firms(w)).toEqual([today()]);
    expect((await w.q("SELECT client_id, settings->>'sample' AS made_up FROM door_clients WHERE firm_id = $1 ORDER BY 1", [today()]))).toEqual([{ client_id: "mock_sample", made_up: "true" }, { client_id: "mock_sample_2", made_up: "true" }]);
    expect(await w.q("SELECT DISTINCT client_id FROM ledger_entries WHERE firm_id = $1 ORDER BY 1", [today()])).toHaveLength(2);
  });
  it("checks both clients' balances against their made-up statements, so a visitor finds what agrees and what does not", async () => {
    const w = await world();
    await w.on(); await w.reset();
    const month = lastMonth(new Date());
    const p = await w.who(await w.enter());
    if (!p.ok) throw new Error("not let in");
    const door = createDoor({ store: w.store, adapterFor: () => nativeLedgerAdapter(w.records.ledger), rules: admittedRules(), linkSecret: "test-only-link-secret-not-a-real-key", now: () => new Date() });
    const said = await explainBalance({ door, store: w.store }, p.caller, { clientId: SAMPLE_WORK_CLIENT_ID, month, recon: null }, false);
    if (!said.ok) throw new Error(said.say);
    expect(said.balances.map((b) => b.say).join(" ")).toMatch(/420\.00/);
    const papers = await w.q("SELECT client_id, count(*)::int AS n, count(DISTINCT body->>'recon')::int AS recons, min(body->>'preparedBy') AS by FROM door_workpapers WHERE firm_id = $1 GROUP BY 1 ORDER BY 1", [today()]);
    expect(papers.map((r) => [r.client_id, r.by])).toEqual([["mock_sample", "ai-mock_sample"], ["mock_sample_2", "ai-mock_sample_2"]]);
    // Run again the same night: nothing is checked a second time.
    await w.reset();
    expect(await w.q("SELECT count(*)::int AS n FROM door_workpapers WHERE firm_id = $1", [today()])).toEqual([{ n: papers.reduce((n, r) => n + Number(r.n), 0) }]);
  });
  it("the next night there is a new firm, yesterday's visitors are gone, and their sessions open nothing", async () => {
    const w = await world();
    await w.on(); await w.reset();
    const v = await w.enter();
    const old = await lastNight(w);
    // Until the night's run, yesterday's sandbox is still the one people walk into.
    const late = await w.who(v);
    expect(late.ok && late.caller.firmId).toBe(old);
    expect(await w.reset()).toBe("made");
    expect((await w.who(v)).ok).toBe(false);
    expect(await w.q(`SELECT 1 FROM "user" WHERE id LIKE 'visitor-%'`)).toEqual([]);
    expect(await w.q("SELECT user_id FROM door_members WHERE firm_id = $1 AND user_id LIKE 'visitor-%'", [old])).toEqual([]);
    const fresh = await w.who(await w.enter());
    expect(fresh.ok && fresh.caller.firmId).toBe(today());
  });
  it("a night that was missed shuts the door instead of showing an old sandbox", async () => {
    const w = await world();
    await w.on(); await w.reset(); await lastNight(w);
    const y = `visitor-${new Date(Date.now() - 24 * 3600_000).toISOString().slice(0, 10)}-1`;
    const welcome = async () => (await w.q("SELECT sandbox_welcomes($1) AS yes", [y]))[0]?.yes;
    expect(await welcome()).toBe(true);
    await w.q(`UPDATE "organization" SET "createdAt" = now() - interval '28 hours' WHERE id LIKE 'sandbox-%'`);
    expect((await w.call("/sandbox/enter")).status).toBe(404);
    // The same hour ends the visits that are open.
    expect(await welcome()).toBe(false);
  });
  it("takes no visitor until both clients' balances are checked, so nobody finds books with nothing said about them", async () => {
    const w = await world();
    await w.on();
    const { rows: a, settings: as } = sampleClient(new Date());
    const { rows: b, settings: bs } = sampleWorkClient(new Date());
    // The night's run stopped between making the firm and checking its balances.
    await w.records.noFirm((q) => q("SELECT sandbox_reset($1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb)", [a, as, b, bs].map((x) => JSON.stringify(x))));
    const r = await w.call("/sandbox/enter");
    expect([r.status, ((await r.json()) as Row).code]).toEqual([404, "SANDBOX_SHUT"]);
    expect(await w.q(`SELECT id FROM "user" WHERE id LIKE 'visitor-%'`)).toEqual([]);
    // The next scheduled run, whichever it is, finishes the night.
    await runSandbox({ RECORDS_DB: { connectionString: w.db.connectionStringFor(WORKER) } } as never);
    expect((await w.who(await w.enter())).ok).toBe(true);
  });
  it("a check that failed keeps it shut and can be tried again at once", async () => {
    const w = await world();
    await w.on();
    const ledger = { tx: async () => { throw new Error("made-up fault"); } };
    await expect(resetSandbox({ ...w.records, ledger } as never, new Date())).rejects.toThrow();
    expect((await w.call("/sandbox/enter")).status).toBe(404);
    expect(await w.reset()).toBe("there");
    expect((await w.call("/sandbox/enter")).status).toBe(200);
  });
  it("two runs at the same moment check each balance once", async () => {
    const w = await world();
    await w.on();
    const other = recordsOver(w.db.connectionStringFor(WORKER));
    try { await Promise.all([w.reset(), resetSandbox(other, new Date())]); } finally { await other.close(); }
    expect(await w.q("SELECT client_id, body->>'recon' AS recon FROM door_workpapers WHERE firm_id = $1 GROUP BY 1, 2 HAVING count(*) > 1", [today()])).toEqual([]);
  });
  it("a night that fails half way leaves no half-made firm", async () => {
    const w = await world();
    await w.on();
    await expect(w.records.noFirm((q) => q("SELECT sandbox_reset('{}', '{}', '{}', '{}')"))).rejects.toThrow(/SAMPLE_BAD_MONTH/);
    expect(await firms(w)).toEqual([]);
    expect(await w.reset()).toBe("made");
  });
  it("the scheduled jobs leave sandboxes alone, and still see every other firm", async () => {
    const w = await world();
    await w.on(); await w.reset();
    await w.q(`INSERT INTO "organization" (id, name, slug, "createdAt") VALUES ('org-real', 'Alder', 'alder', now())`);
    const listed = await w.records.noFirm((q) => q("SELECT id FROM firms_for_schedule() AS id"));
    expect((listed as Row[]).map((r) => r.id)).toEqual(["org-real"]);
  });
});

describe("what could stop the night's run, or half finish it", () => {
  it("nobody can hold the name or the email the reset needs", async () => {
    const w = await world();
    await w.on();
    await expect(w.pool.query(`INSERT INTO "organization" (id, name, slug, "createdAt") VALUES ('org-x', 'X', $1, now())`, [today()])).rejects.toThrow(/SANDBOX/);
    await expect(w.pool.query(`INSERT INTO "user" (id, name, email, "emailVerified") VALUES ('u-x', 'P', 'Host@sandbox.invalid', false)`)).rejects.toThrow(/SANDBOX/);
    expect(await w.reset()).toBe("made");
  });
  it("a run that stopped after some of the balances is finished by the next", async () => {
    const w = await world();
    await w.on(); await w.reset();
    const recons = () => w.q("SELECT body->>'recon' AS r FROM door_workpapers WHERE firm_id = $1 AND client_id = $2 ORDER BY 1", [today(), SAMPLE_WORK_CLIENT_ID]).then((r) => r.map((x) => x.r));
    const whole = await recons();
    expect(whole.length).toBeGreaterThan(2);
    // As if it had stopped after the first one.
    await w.q("ALTER TABLE door_workpapers DISABLE TRIGGER USER");
    await w.q("DELETE FROM door_workpapers WHERE firm_id = $1 AND client_id = $2 AND body->>'recon' <> $3", [today(), SAMPLE_WORK_CLIENT_ID, whole[0]]);
    await w.q("ALTER TABLE door_workpapers ENABLE TRIGGER USER");
    await w.q("UPDATE sandbox_switch SET ready = NULL, checking_since = NULL");
    await w.reset();
    expect(await recons()).toEqual(whole);
  });
  it("a visit ends after its next day, also when no run comes; and only the newest sandbox takes visitors", async () => {
    const w = await world();
    await w.on(); await w.reset();
    const v = await w.enter();
    await lastNight(w);
    expect((await w.who(v)).ok).toBe(true);
    expect((await w.q("SELECT sandbox_welcomes('visitor-' || to_char(now() AT TIME ZONE 'UTC' - interval '2 days', 'YYYY-MM-DD') || '-1') AS yes"))[0]).toEqual({ yes: false });
    const y = new Date(Date.now() - 24 * 3600_000).toISOString().slice(0, 10);
    // Tonight's is made and not checked yet, so yesterday's is still the last one that was ready.
    await expect(resetSandbox({ ...w.records, ledger: { tx: async () => { throw new Error("made-up fault"); } } } as never, new Date())).rejects.toThrow();
    expect(await w.q("SELECT ready FROM sandbox_switch")).toEqual([{ ready: `sandbox-${y}` }]);
    await w.pool.query(`INSERT INTO "user" (id, name, email, "emailVerified") VALUES ($1, 'Visitor', 'late@sandbox.invalid', false)`, [`visitor-${y}-9`]);
    await expect(w.pool.query(`INSERT INTO "member" (id, "organizationId", "userId", role, "createdAt") VALUES ('late', $1, $2, 'viewer', now())`, [`sandbox-${y}`, `visitor-${y}-9`])).rejects.toThrow(/SANDBOX_OFF/);
  });
});

describe("a visitor", () => {
  it("has only the tools that look: none that costs a model call or keeps their words, however it is called", async () => {
    const w = await world();
    await w.on(); await w.reset();
    const p = await w.who(await w.enter());
    if (!p.ok) throw new Error("not let in");
    const seen = PERSON_TOOLS.map((t) => t.name).filter((t) => may(p.caller.roles, t as never) && visitorMay(p.caller.userId, t));
    expect(seen.sort()).toEqual(["ask_books", "explain_balance", "what_needs_me"]);
    let kept = 0;
    const ctx = { store: w.store, caller: p.caller, speaker: p.caller, feedback: { add: async () => { kept++; return { id: "f", createdAt: "now" }; }, job: async () => null }, clean: async (_: string, t: string) => ({ ok: true, text: t }), search: async () => { kept++; return { outcome: "none", passages: [] }; } } as unknown as ToolContext;
    for (const def of PERSON_TOOLS.filter((t) => ["send_feedback", "search_documents"].includes(t.name))) {
      expect(may(p.caller.roles, def.name as never), def.name).toBe(true); // A viewer of a real firm may.
      expect((await runTool(def, ctx, def.name === "send_feedback" ? { kind: "praise", description: "typed words" } : { clientId: SAMPLE_WORK_CLIENT_ID, question: "What is due?" })).text, def.name).toContain(VISITOR_ONLY_LOOKS);
    }
    expect(kept).toBe(0);
  });
  it("looks at everything through an AI app and changes nothing: only the door's record of the look is added", async () => {
    const w = await world();
    await w.on(); await w.reset();
    const p = await w.who(await w.enter());
    if (!p.ok) throw new Error("not let in");
    const month = lastMonth(new Date());
    const door = createDoor({ store: w.store, adapterFor: () => nativeLedgerAdapter(w.records.ledger), rules: admittedRules(), linkSecret: "test-only-link-secret-not-a-real-key", now: () => new Date() });
    let paid = 0;
    const suggest = suggesterOver({ sql: w.records.ledger, clean: testClean, embedder: () => ({ model: "test", threshold: 0.5, embed: async () => { paid++; return []; } }) as never });
    const c = {
      clean: testClean, person: p.caller, store: w.store, door, rulebookVersion: admittedRules().version, linkSecret: "test-only-link-secret-not-a-real-key", origin: BASE, now: () => new Date(), suggest,
      desk: (clientId: string, m: string) => ({ about: { firmId: p.caller.firmId, clientId, month: m }, desk: { openLink: async () => null, openPages: async () => [], brief: async () => null, takesEntries: async () => ({ ok: true }), entryArrived: async () => "told" } }),
      matter: async () => null, file: async () => null, startMonth: async () => ({ started: false, reason: "not_allowed" }), log: () => undefined,
    } as unknown as Connection;
    const ask = async (name: string, args: object) => {
      const res = await answerMcp(new Request(`${BASE}/mcp`, { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-11-25" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }) }), c);
      const text = await res!.text();
      const { result } = JSON.parse(text.startsWith("{") ? text : text.split("\n").find((l) => l.startsWith("data: {"))!.slice(6)) as { result?: { isError?: boolean } };
      expect([name, result && !result.isError], text.slice(0, 300)).toEqual([name, true]);
    };
    const counts = async () => {
      const tables = (await w.q("SELECT table_name AS t FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY 1")).map((r) => String(r.t));
      return Object.fromEntries(await Promise.all(tables.map(async (t) => [t, Number((await w.q(`SELECT count(*) AS n FROM "${t}"`))[0]!.n)] as const)));
    };
    const before = await counts();
    await ask("my_clients", {});
    for (const clientId of ["mock_sample", SAMPLE_WORK_CLIENT_ID]) {
      await ask("what_needs_me", { clientId, month });
      await ask("explain_balance", { clientId, month, recon: null });
    }
    await ask("show_dashboard", { parts: [{ part: "status_board", show: "month_progress", month, clients: null }] });
    const after = await counts();
    expect(Object.keys(after).filter((t) => after[t] !== before[t])).toEqual(["door_decisions"]);
    expect(paid).toBe(0);
  });
  it("is shown only those tools by the connector", async () => {
    const w = await world();
    await w.on(); await w.reset();
    const p = await w.who(await w.enter());
    if (!p.ok) throw new Error("not let in");
    const { longWorkFirm, NEW, rpc } = await import("../long-work/kit");
    const f = await longWorkFirm();
    const as = (userId: string) => ({ ...f.connection({ ...PREPARER, userId, roles: ["viewer"] }) });
    const shownTo = async (userId: string) => ((await rpc(as(userId), "tools/list", {}, NEW)).result.tools as Array<{ name: string }>).map((t) => t.name);
    const names = await shownTo(p.caller.userId);
    expect(names).toContain("ask_books");
    expect(names).not.toContain("send_feedback");
    expect(names).not.toContain("search_documents");
    expect(await shownTo("u-real")).toContain("send_feedback");
    // Nor may their app leave an address with us for events.
    const subscribe = async (userId: string) => (await rpc(as(userId), "events/subscribe", {}, NEW)).error?.code;
    expect(await subscribe(p.caller.userId)).toBe(-32601);
    expect(await subscribe("u-real")).not.toBe(-32601);
  });
  it("is asked nothing, is a viewer of the made-up clients only, and may write nothing", async () => {
    const w = await world();
    await w.on(); await w.reset();
    const p = await w.who(await w.enter());
    if (!p.ok) throw new Error("not let in");
    expect(p.caller).toMatchObject({ firmId: today(), roles: ["viewer"], kind: "human" });
    expect(await w.q("SELECT client_id FROM door_assignments WHERE firm_id = $1 AND user_id = $2 ORDER BY 1", [today(), p.caller.userId])).toEqual([{ client_id: "mock_sample" }, { client_id: "mock_sample_2" }]);
    for (const act of ["start_month", "draft_entry", "answer_question", "send_document", "approve", "sign", "invite_member", "change_settings", "import_month", "add_document", "write_skill", "stop_switch_on"] as const) expect(may(p.caller.roles, act), act).toBe(false);
    expect(FIRM_ROLES).toContain("viewer");
    expect((await w.q(`SELECT email FROM "user" WHERE id = $1`, [p.caller.userId]))[0]?.email).toMatch(/^visitor-[0-9a-f-]{36}@sandbox\.invalid$/);
  });
  it("cannot open or join a firm, add a sign-in, change their name or invite anyone: sign-in refuses", async () => {
    const w = await world();
    await w.on(); await w.reset();
    const cookie = await w.enter();
    for (const [path, body] of [["/organization/create", { name: "Mine", slug: "mine" }], ["/organization/accept-invitation", { invitationId: "x" }], ["/organization/invite-member", { email: "a@b.example", role: "viewer" }], ["/organization/leave", { organizationId: today() }], ["/update-user", { name: "typed words" }], ["/change-email", { newEmail: "a@b.example" }], ["/change-password", { newPassword: "made-up-password-123", currentPassword: "x" }], ["/passkey-guard/begin", { act: "add-passkey" }], ["/delete-user", {}]] as const) {
      const r = await w.call(path, { cookie, body });
      expect([path, r.status, ((await r.json().catch(() => ({}))) as Row).code]).toEqual([path, 403, "VISITOR_ONLY_LOOKS"]);
    }
  });
  it("cannot reach another firm: not by switching to it, and the database refuses a place in it", async () => {
    const w = await world();
    await w.on(); await w.reset();
    await w.q(`INSERT INTO "organization" (id, name, slug, "createdAt") VALUES ('org-real', 'Alder', 'alder', now())`);
    const cookie = await w.enter();
    const p = await w.who(cookie);
    if (!p.ok) throw new Error("not let in");
    expect((await w.call("/organization/set-active", { cookie, body: { organizationId: "org-real" } })).ok).toBe(false);
    const after = await w.who(cookie);
    expect(!after.ok || after.caller.firmId === today()).toBe(true);
    const place = (firm: string, user: string, role: string) => w.pool.query(`INSERT INTO "member" (id, "organizationId", "userId", role, "createdAt") VALUES (gen_random_uuid()::text, $1, $2, $3, now())`, [firm, user, role]);
    await expect(place("org-real", p.caller.userId, "viewer")).rejects.toThrow(/SANDBOX/);
  });
  it("and no account of anyone else's can be put in a sandbox, no role raised, and no sandbox made by hand", async () => {
    const w = await world();
    await w.on(); await w.reset();
    await w.enter();
    await w.pool.query(`INSERT INTO "user" (id, name, email, "emailVerified") VALUES ('u-1', 'P', 'p@example.test', false)`);
    const refused = async (sql: string, p: unknown[] = []) => expect(w.pool.query(sql, p), sql).rejects.toThrow(/SANDBOX/);
    await refused(`INSERT INTO "member" (id, "organizationId", "userId", role, "createdAt") VALUES ('m', $1, 'u-1', 'viewer', now())`, [today()]);
    await refused(`UPDATE "member" SET role = 'owner' WHERE "userId" LIKE 'visitor-%'`);
    await refused(`INSERT INTO "organization" (id, name, slug, "createdAt") VALUES ('sandbox-2099-01-01', 'x', 'x', now())`);
    await refused(`INSERT INTO "invitation" (id, "organizationId", email, role, status, "expiresAt", "inviterId") VALUES ('i', $1, 'p@example.test', 'viewer', 'pending', now() + interval '1 day', 'u-1')`, [today()]);
    await refused(`UPDATE "user" SET name = 'typed words' WHERE id LIKE 'visitor-%'`);
    for (const who of [`visitor-${today().slice(8)}-1`, "sandbox-host"]) {
      await refused(`INSERT INTO "account" (id, "accountId", "providerId", "userId", password, "updatedAt") VALUES ('a', 'a', 'credential', $1, 'x', now())`, [who]);
      await refused(`INSERT INTO "passkey" (id, "publicKey", "userId", "credentialID", counter, "deviceType", "backedUp") VALUES ('k', 'x', $1, 'x', 0, 'x', false)`, [who]);
    }
  });
  it("cannot use our own chat, which runs the model on our key", async () => {
    const w = await world();
    await w.on(); await w.reset();
    const cookie = await w.enter();
    let asked = 0;
    const api = apiV1({ origin: BASE, caller: (h: Headers) => resolveCaller(w.auth, h, w.store), assigned: w.store.assigned, chat: async () => { asked++; return { status: "done", answer: "" }; } } as unknown as ApiDeps);
    const r = await api.handle(new Request(`${BASE}/api/v1/chat`, { method: "POST", headers: { cookie, origin: BASE, "content-type": "application/json" }, body: JSON.stringify({ clientId: SAMPLE_WORK_CLIENT_ID, month: lastMonth(new Date()), conversationId: "c1", requestId: "r1", text: "How does the month stand?" }) }));
    expect([r?.status, asked]).toEqual([403, 0]);
    // Nor link a phone, which would keep a real person's number.
    const link = await api.handle(new Request(`${BASE}/api/v1/channels/confirm`, { method: "POST", headers: { cookie, origin: BASE, "content-type": "application/json" }, body: JSON.stringify({ channel: "whatsapp", code: "123456" }) }));
    expect([link?.status, ((await link!.json()) as Row).error]).toEqual([403, VISITOR_ONLY_LOOKS]);
    expect((await api.handle(new Request(`${BASE}/api/v1/me`, { headers: { cookie } })))?.status).toBe(200);
  });
  it("two people at the same moment get two visits, and the day's limit holds", async () => {
    const w = await world();
    await w.on(); await w.reset();
    const both = await Promise.all([w.enter(), w.enter()]);
    const [a, b] = await Promise.all(both.map(w.who));
    expect(a?.ok && b?.ok && a.caller.userId !== b.caller.userId).toBe(true);
    await w.q(`INSERT INTO "user" (id, name, email, "emailVerified") SELECT 'visitor-' || $1 || '-' || n, 'Visitor', 'v' || n || '@sandbox.invalid', false FROM generate_series(3, $2::int) n`, [today().slice(8), VISITORS_A_DAY]);
    const r = await w.call("/sandbox/enter");
    expect([r.status, ((await r.json()) as Row).code]).toEqual([429, "SANDBOX_FULL"]);
  });
  it("one address cannot take the day's places in a burst", async () => {
    const w = await world();
    await w.on(); await w.reset();
    const got = [];
    for (let i = 0; i < VISITS_AN_ADDRESS + 2; i++) got.push((await w.call("/sandbox/enter", { ip: "10.9.9.9" })).status);
    expect(got).toEqual([...Array(VISITS_AN_ADDRESS).fill(200), 429, 429]);
  });
});

// Assumed by Claude:
// - "Made last night" is made by moving the rows' dates, because the reset takes its day from the database's own clock only.
