// Step 25, item 3: the usage rows in Postgres. Written before src/usage/schema.sql and src/usage/postgres-usage.ts,
// and seen failing first. One row per model call, one per job, one per entry a job proposed, and the job's outcome
// once a person has decided; all of them only ever added to, behind the firm wall, with a client wall when a
// transaction names a client. Everything is made up: firms, clients, IDs and amounts.
import { readFileSync } from "node:fs";
import pg from "pg";
import { afterEach, describe, expect, it } from "vitest";
import { PARTS, setUpDatabase } from "../../src/db/dev-setup";
import { writeUsage } from "../../src/usage/postgres-usage";
import type { CallRow, JobRow, MonthSignedRow, UsageBatch } from "../../src/usage/usage";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
type Q = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;
const open: Db[] = [];
afterEach(async () => {
  for (const d of open.splice(0)) await d.close();
});
const read = (path: string) => readFileSync(decodeURIComponent(new URL(`../../${path}`, import.meta.url).pathname), "utf8");
const PART = "usage rows and the weekly report (step 25)";

const FIRM_A = "firm-usage-a";
const FIRM_B = "firm-usage-b";
const CLIENT_X = "client-x";
const CLIENT_Y = "client-y";

let n = 0;
/** A throwaway database with every part applied, the usage part among them. */
async function db(): Promise<{ d: Db; q: Q; setUp: () => Promise<string[]> }> {
  const d = await freshLedger();
  open.push(d);
  const q: Q = (text, params) => d.ownerPool.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  const names = { worker: `t_uw_${process.pid}_${++n}`, auth: `t_ua_${process.pid}_${n}` };
  const setUp = () => setUpDatabase(q, read, {}, names);
  return { d, q, setUp };
}

const job = (correlationId: string, clientId: string | null, over: Partial<JobRow> = {}): JobRow => ({ correlationId, kind: "chat_turn", clientId, month: clientId ? "2026-11" : null, what: null, startedAt: "2026-12-07T10:00:00.000Z", ...over });
const call = (callId: string, correlationId: string, clientId: string | null, cost = "0.020000", over: Partial<CallRow> = {}): CallRow => ({
  callId, correlationId, jobKind: "chat_turn", clientId, model: "claude-sonnet-5-5", provider: "anthropic", tokensIn: 1000, tokensOut: 200, cacheRead: 0, cacheWrite: 0,
  cost, currency: "USD", budgetMonth: "2026-12", counted: true, calledAt: "2026-12-07T10:00:01.000Z", ...over,
});
const batch = (over: Partial<UsageBatch>): UsageBatch => ({ jobs: [], calls: [], entries: [], outcomes: [], signed: [], ...over });
/** Activation (the founder's rule, 19 December 2026): one row per signed client month. */
const signedMonth = (firm: string, clientId: string, over: Partial<MonthSignedRow> = {}): MonthSignedRow => ({ correlationId: `${firm}-month-${clientId}`, clientId, month: "2026-11", signedAt: "2026-12-09T11:00:00.000Z", openItems: 0, selfConfirmed: false, sample: false, ...over });

/** Two firms, each with a row for two clients and one firm-level job (no client), written as each firm. */
async function twoFirms() {
  const w = await db();
  await w.setUp();
  for (const firm of [FIRM_A, FIRM_B]) {
    await writeUsage(w.d.records, firm, batch({
      jobs: [job(`${firm}-j1`, CLIENT_X), job(`${firm}-j2`, CLIENT_Y), job(`${firm}-j3`, null, { kind: "mcp_call", what: "my_clients" })],
      calls: [call(`${firm}-c1`, `${firm}-j1`, CLIENT_X), call(`${firm}-c2`, `${firm}-j2`, CLIENT_Y)],
      entries: [{ correlationId: `${firm}-j1`, proposalId: `${firm}-p1`, clientId: CLIENT_X, month: "2026-11" }],
      outcomes: [{ correlationId: `${firm}-j1`, clientId: CLIENT_X, outcome: "accepted", entries: 1, correctedEntries: 0, reviewMinutes: "12.50", decidedAt: "2026-12-08T09:00:00.000Z", rule: "default-2026-12-19", key: `${firm}-j1|accepted|1|0|12.50` }],
      signed: [signedMonth(firm, CLIENT_X), signedMonth(firm, CLIENT_Y, { openItems: 2, selfConfirmed: true })],
    }));
  }
  return w;
}
const TABLES = ["usage", "usage_jobs", "usage_job_entries", "usage_outcomes", "usage_months_signed"] as const;

describe("the usage part on a database that does not have it yet", () => {
  it("is added, each table under forced row-level security, and running again changes nothing", async () => {
    const { q, setUp } = await db();
    expect((await q("SELECT to_regclass('public.usage_jobs') AS t"))[0]?.t).toBeNull();
    expect(await setUp()).toContain(`${PART}: added`);
    for (const t of TABLES) {
      const [r] = await q("SELECT relrowsecurity AS on, relforcerowsecurity AS forced FROM pg_class WHERE oid = $1::regclass", [t]);
      expect(r, t).toEqual({ on: true, forced: true });
    }
    expect(await setUp()).toContain(`${PART}: already there`);
  });

  it("comes after every part before step 25, and just before step 25's second part", () => {
    // Was "is the last part" until step 25's second part (the founder's measures, 19 December 2026) came after it, and
    // at(-2) until step 26's parts came after both (19 December 2026). Now by position, so a later part changes nothing.
    const i = PARTS.findIndex((p) => p.name === PART);
    expect(i).toBe(PARTS.findIndex((p) => p.name === "roles as a list (step 24)") + 1);
    expect(PARTS[i + 1]?.file).toBe("src/usage/schema-2.sql");
  });
});

describe("the firm wall", () => {
  it("a firm reads only its own rows, in every usage table", async () => {
    const { d } = await twoFirms();
    for (const t of TABLES) {
      const a = await d.asAppOfFirm(`SELECT DISTINCT firm_id FROM ${t}`, [], FIRM_A);
      expect(a.ok, t).toBe(true);
      expect(a.rows!.map((r) => r.firm_id), t).toEqual([FIRM_A]);
    }
  });

  it("with no firm set, the Worker's role reads no row of any firm", async () => {
    const { d } = await twoFirms();
    for (const t of TABLES) expect((await d.asAppOfFirm(`SELECT count(*)::int AS n FROM ${t}`, [], undefined)).rows![0]!.n, t).toBe(0);
  });

  it("a firm cannot write a row in another firm's name", async () => {
    const { d } = await twoFirms();
    const r = await d.asAppOfFirm("INSERT INTO usage_jobs (firm_id, correlation_id, kind, client_id, month, what, started_at) VALUES ($1, 'x', 'chat_turn', NULL, NULL, NULL, now())", [FIRM_B], FIRM_A);
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/row-level security/);
  });
});

describe("the client wall", () => {
  it("a transaction that names a client sees only that client's rows, not another client's or the firm's own", async () => {
    const { d } = await twoFirms();
    for (const t of TABLES) {
      const r = await d.asApp(`SELECT DISTINCT client_id FROM ${t}`, [], { firmId: FIRM_A, clientId: CLIENT_X });
      expect(r.ok, t).toBe(true);
      expect(r.rows!.map((x) => x.client_id), t).toEqual([CLIENT_X]);
    }
  });

  it("a transaction that names a client cannot write a row for another client", async () => {
    const { d } = await twoFirms();
    const r = await d.asApp("INSERT INTO usage_jobs (firm_id, correlation_id, kind, client_id, month, what, started_at) VALUES ($1, 'y-job', 'chat_turn', $2, '2026-11', NULL, now())", [FIRM_A, CLIENT_Y], { firmId: FIRM_A, clientId: CLIENT_X });
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/row-level security/);
  });

  it("the firm's own transaction (no client named) sees all of its clients, as the door's records do", async () => {
    const { d } = await twoFirms();
    const r = await d.asAppOfFirm("SELECT client_id FROM usage_jobs ORDER BY client_id NULLS LAST", [], FIRM_A);
    expect(r.rows!.map((x) => x.client_id)).toEqual([CLIENT_X, CLIENT_Y, null]);
  });
});

describe("only ever added to", () => {
  it("the Worker's role cannot change or delete a row", async () => {
    const { d } = await twoFirms();
    for (const t of TABLES) {
      expect((await d.asAppOfFirm(`UPDATE ${t} SET firm_id = firm_id`, [], FIRM_A)).error, t).toMatch(/permission denied/);
      expect((await d.asAppOfFirm(`DELETE FROM ${t}`, [], FIRM_A)).error, t).toMatch(/permission denied/);
    }
  });

  it("not even the owner can change, delete or empty a table", async () => {
    const { q } = await twoFirms();
    for (const t of TABLES) {
      // CASCADE since step 37: billing points at the signed months, and Postgres refuses a plain TRUNCATE before our own guard.
      for (const text of [`UPDATE ${t} SET firm_id = firm_id`, `DELETE FROM ${t}`, `TRUNCATE ${t} CASCADE`]) {
        expect(await q(text).then(() => "changed", (e: Error) => e.message), text).toMatch(/IMMUTABLE/);
      }
    }
  });

  it("the same model call, job, entry or outcome written twice is one row", async () => {
    const { d, q } = await twoFirms();
    await writeUsage(d.records, FIRM_A, batch({
      jobs: [job(`${FIRM_A}-j1`, CLIENT_X, { startedAt: "2027-01-01T00:00:00.000Z" })],
      calls: [call(`${FIRM_A}-c1`, `${FIRM_A}-j1`, CLIENT_X, "9.990000")],
      entries: [{ correlationId: `${FIRM_A}-j1`, proposalId: `${FIRM_A}-p1`, clientId: CLIENT_X, month: "2026-11" }],
      outcomes: [{ correlationId: `${FIRM_A}-j1`, clientId: CLIENT_X, outcome: "accepted", entries: 1, correctedEntries: 0, reviewMinutes: "12.50", decidedAt: "2026-12-08T09:00:00.000Z", rule: "default-2026-12-19", key: `${FIRM_A}-j1|accepted|1|0|12.50` }],
      signed: [signedMonth(FIRM_A, CLIENT_X, { signedAt: "2027-01-01T00:00:00.000Z", openItems: 9 })],
    }));
    for (const t of TABLES) expect((await q(`SELECT count(*)::int AS n FROM ${t} WHERE firm_id = $1`, [FIRM_A]))[0]?.n, t).toBe(t === "usage_jobs" ? 3 : t === "usage" || t === "usage_months_signed" ? 2 : 1);
    // A month is signed once: the first row stands.
    expect((await q("SELECT open_items, signed_at = '2026-12-09T11:00:00Z'::timestamptz AS same FROM usage_months_signed WHERE firm_id = $1 AND client_id = $2", [FIRM_A, CLIENT_X]))[0]).toEqual({ open_items: 0, same: true });
    // The first one stands: a repeat does not move the job's start or change the call's cost.
    expect((await q("SELECT started_at = '2026-12-07T10:00:00Z'::timestamptz AS same FROM usage_jobs WHERE firm_id = $1 AND correlation_id = $2", [FIRM_A, `${FIRM_A}-j1`]))[0]?.same).toBe(true);
    expect((await q("SELECT cost::text AS c FROM usage WHERE firm_id = $1 AND call_id = $2", [FIRM_A, `${FIRM_A}-c1`]))[0]?.c).toBe("0.020000");
  });
});

describe("cost is an exact decimal with a currency code", () => {
  it("adds up to the millionth, with no floating point", async () => {
    const w = await db();
    await w.setUp();
    await writeUsage(w.d.records, FIRM_A, batch({ calls: ["0.100000", "0.200000", "0.000001"].map((c, i) => call(`c-${i}`, "j", CLIENT_X, c)) }));
    expect((await w.q("SELECT sum(cost)::text AS s FROM usage"))[0]?.s).toBe("0.300001");
  });

  it("refuses a negative cost, a cost finer than a millionth, a currency that is not a code and a negative count of tokens", async () => {
    const w = await db();
    await w.setUp();
    for (const bad of [call("n1", "j", CLIENT_X, "-0.010000"), call("n2", "j", CLIENT_X, "0.0000001"), call("n3", "j", CLIENT_X, "0.01", { currency: "dollars" }), call("n4", "j", CLIENT_X, "0.01", { tokensIn: -1 })]) {
      await expect(writeUsage(w.d.records, FIRM_A, batch({ calls: [bad] })), bad.callId).rejects.toThrow();
    }
  });

  it("the database refuses them too, without the writer's check, and an outcome that disagrees with its own count", async () => {
    const w = await db();
    await w.setUp();
    const cols = "firm_id, call_id, correlation_id, job_kind, client_id, model, provider, tokens_in, tokens_out, cache_read_tokens, cache_write_tokens, cost, currency, budget_month, counted, called_at";
    const neg = await w.d.asAppOfFirm(`INSERT INTO usage (${cols}) VALUES ($1, 'd1', 'j', 'chat_turn', NULL, 'm', 'p', 1, 1, 0, 0, -0.01, 'USD', '2026-12', true, now())`, [FIRM_A], FIRM_A);
    expect(neg.error).toMatch(/check constraint/);
    const cur = await w.d.asAppOfFirm(`INSERT INTO usage (${cols}) VALUES ($1, 'd2', 'j', 'chat_turn', NULL, 'm', 'p', 1, 1, 0, 0, 0.01, 'usd', '2026-12', true, now())`, [FIRM_A], FIRM_A);
    expect(cur.error).toMatch(/check constraint/);
    const disagrees = await w.d.asAppOfFirm("INSERT INTO usage_outcomes (firm_id, correlation_id, client_id, outcome, entries, corrected_entries, review_minutes, decided_at, rule, outcome_key) VALUES ($1, 'j', NULL, 'accepted', 2, 1, NULL, now(), 'r', 'k')", [FIRM_A], FIRM_A);
    expect(disagrees.error).toMatch(/check constraint/);
    const negative = await w.d.asAppOfFirm("INSERT INTO usage_months_signed (firm_id, client_id, month, correlation_id, signed_at, open_items, self_confirmed, sample) VALUES ($1, 'c', '2026-11', 'j', now(), -1, false, false)", [FIRM_A], FIRM_A);
    expect(negative.error).toMatch(/check constraint/);
  });
});

describe("the report's role", () => {
  async function asReporter(d: Db, text: string) {
    const c = await d.ownerPool.connect();
    try {
      await c.query("BEGIN");
      await c.query("SET LOCAL ROLE usage_reporter");
      return await c.query(text).then((r: { rows: unknown[] }) => ({ ok: true as const, rows: r.rows }), (e: Error) => ({ ok: false as const, error: e.message }));
    } finally {
      await c.query("ROLLBACK");
      c.release();
    }
  }

  it("reads every firm's usage rows, and cannot write one", async () => {
    const { d } = await twoFirms();
    const r = await asReporter(d, "SELECT DISTINCT firm_id FROM usage_jobs ORDER BY firm_id");
    expect(r).toEqual({ ok: true, rows: [{ firm_id: FIRM_A }, { firm_id: FIRM_B }] });
    expect((await asReporter(d, "INSERT INTO usage_jobs (firm_id, correlation_id, kind, started_at) VALUES ('f', 'c', 'chat_turn', now())")).ok).toBe(false);
  });

  it("cannot read the door's records, the case file or the ledger", async () => {
    const { d } = await twoFirms();
    for (const t of ["door_proposals", "door_decisions", "case_records", "matters", "ledger_entries"]) expect((await asReporter(d, `SELECT * FROM ${t}`)).ok, t).toBe(false);
  });

  // SET ROLE is checked against the login, so this logs in as the Worker does (a throwaway login, local server only).
  it("the Worker's login cannot become it, directly or through the app's role", async () => {
    const d = await freshLedger();
    open.push(d);
    if (!d.local) return;
    const q: Q = (text, params) => d.ownerPool.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
    const worker = `t_uwl_${process.pid}_${++n}`;
    await setUpDatabase(q, read, { worker: "test-only-usage-worker-pw" }, { worker, auth: `t_ual_${process.pid}_${n}` });
    const c = new pg.Client({ connectionString: d.connectionStringFor(worker), password: "test-only-usage-worker-pw" });
    await c.connect();
    try {
      const tryIt = (text: string) => c.query(text).then(() => "became it", (e: Error) => e.message);
      expect(await tryIt("SET ROLE usage_reporter")).toMatch(/permission denied/);
      expect(await tryIt("SET ROLE ledger_app; SET ROLE usage_reporter")).toMatch(/permission denied/);
      expect(await tryIt("SELECT count(*) FROM usage")).toMatch(/permission denied/);
    } finally {
      await c.end();
    }
  });
});

// Assumed by Claude:
// - The signed-months table is held to the same wall, append-only and repeat tests as the other four, by name in TABLES.
// - A transaction with no client named is the firm's own view, as the door's records are read today; the client wall here is a
//   database rule only for a transaction that names a client. No code in the Worker reads usage rows yet.
// - The owner on this throwaway server is a superuser and passes row-level security; the immutability is a trigger, which a
//   superuser does not pass, so the owner's tries above are refused by the trigger, as on Neon.
