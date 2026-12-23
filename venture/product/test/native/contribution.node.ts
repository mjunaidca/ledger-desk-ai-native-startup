// Step 36: the contribution statement's rows, read from a throwaway Postgres as usage_reporter.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { reconcile, statement, statementText, usd, type StatementInput } from "../../reports/contribution";
import { loadMonth } from "../../reports/load";
import { setUpDatabase } from "../../src/db/dev-setup";
import { SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID } from "../../src/sample/template";
import { freshLedger } from "./harness.mjs";

type Q = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;
const open: Array<Awaited<ReturnType<typeof freshLedger>>> = [];
afterEach(async () => { for (const d of open.splice(0)) await d.close(); });
const read = (path: string) => readFileSync(decodeURIComponent(new URL(`../../${path}`, import.meta.url).pathname), "utf8");
const SQL = read("src/usage/contribution.sql");
let n = 0;

async function seeded() {
  const d = await freshLedger();
  open.push(d);
  const q: Q = (t, p) => d.ownerPool.query(t, p).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  await setUpDatabase(q, read, {}, { worker: `t_cw_${process.pid}_${++n}`, auth: `t_ca_${process.pid}_${n}` });
  // Two made-up firms. The second is marked as a rehearsal.
  for (const [firm, rehearsal] of [["firm-a", false], ["firm-b", true]] as const) {
    await q("INSERT INTO door_firms (firm_id, exception_limit, rehearsal) VALUES ($1, '500.00', $2)", [firm, rehearsal]);
  }
  const call = (firm: string, client: string, id: string, at: string, cost: string) => q(
    `INSERT INTO usage (firm_id, call_id, correlation_id, job_kind, client_id, model, provider, tokens_in, tokens_out, cache_read_tokens, cache_write_tokens, cost, currency, budget_month, counted, called_at, worker, activity)
     VALUES ($1, $3, $3, 'month_close', $2, 'claude-sonnet-5-5', 'anthropic', 1, 1, 0, 0, $5, 'USD', '2026-12', true, $4, 'close', 'prepare_month')`, [firm, client, id, at, cost]);
  const job = (firm: string, client: string, id: string, at: string) => q("INSERT INTO usage_jobs (firm_id, correlation_id, kind, client_id, month, started_at) VALUES ($1, $3, 'month_close', $2, '2026-11', $4)", [firm, client, id, at]);
  const sign = (firm: string, client: string, sample: boolean) => q("INSERT INTO usage_months_signed (firm_id, client_id, month, correlation_id, signed_at, open_items, self_confirmed, sample) VALUES ($1, $2, '2026-11', 'x', '2026-12-05T00:00Z', 0, false, $3)", [firm, client, sample]);
  // The month's edges, UTC: the first instant is in, the next month's first instant is out.
  await call("firm-a", "client-1", "a1", "2026-12-01T00:00:00Z", "0.10");
  await call("firm-a", "client-1", "a2", "2026-12-31T23:59:59Z", "0.20");
  await call("firm-a", "client-1", "a3", "2027-01-01T00:00:00Z", "5");
  await call("firm-a", "client-1", "a4", "2026-11-30T23:59:59Z", "7");
  await call("firm-a", SAMPLE_CLIENT_ID, "s1", "2026-12-02T00:00:00Z", "0.40");
  await call("firm-a", SAMPLE_WORK_CLIENT_ID, "s2", "2026-12-02T00:00:00Z", "0.80");
  await call("firm-b", "client-1", "b1", "2026-12-02T00:00:00Z", "1.60");
  await job("firm-a", "client-1", "a1", "2026-12-01T00:00:00Z");
  await job("firm-b", "client-1", "b1", "2026-12-02T00:00:00Z");
  await sign("firm-a", "client-1", false);
  await sign("firm-a", SAMPLE_CLIENT_ID, true);
  await sign("firm-b", "client-1", false);
  return { d, q };
}
async function load(d: Awaited<ReturnType<typeof freshLedger>>, scope: "pilot" | "rehearsal") {
  const c = await d.ownerPool.connect();
  try { return await loadMonth(c, SQL, "2026-12", scope); } finally { c.release(); }
}
const costs = { price: { perSignedMonth: "25", basis: "planned" as const }, direct: { runtime: "0", privacyFilter: "0", database: "0", support: "0", paymentFees: "0" }, running: { plans: "0", learningNotInRows: "0" }, firmReview: { workedMinutes: null, hourly: null } };
const inputs = (rows: Awaited<ReturnType<typeof load>>, scope: StatementInput["scope"]): StatementInput => ({ month: "2026-12", scope, currency: "USD", ...rows, ...costs });

describe("a month's rows from the database", () => {
  it("a pilot statement has the real firm's month only", async () => {
    const { d } = await seeded();
    const s = statement(inputs(await load(d, "pilot"), "pilot"));
    // 0.10 + 0.20: not the calls a second outside the month, the samples or the rehearsal firm. One month at $25.
    expect([s.pilotFirms, s.signedMonths, usd(s.total.models), usd(s.total.revenue)]).toEqual([1, 1, "0.30", "25.00"]);
    expect(statementText(s)).not.toMatch(/firm-a|client-1/);
  });
  it("a rehearsal statement has the rehearsal firm only, and says it is not a pilot", async () => {
    const { d } = await seeded();
    const s = statement(inputs(await load(d, "rehearsal"), "rehearsal"));
    expect([s.pilotFirms, usd(s.total.models)]).toEqual([0, "1.60"]);
    expect(statementText(s)).toMatch(/NOT A PILOT/);
  });
  it("the bill is compared with every row, samples and rehearsals too", async () => {
    const { d } = await seeded();
    // 0.30 + 0.40 + 0.80 + 1.60 = 3.10.
    expect(reconcile((await load(d, "pilot")).calls, [{ provider: "anthropic", amount: "3.10" }], {})[0]).toMatchObject({ percent: "0.0", status: "agrees" });
  });
});

describe("each run is on record", () => {
  it("writes who and which month before it reads", async () => {
    const { d, q } = await seeded();
    await load(d, "rehearsal");
    const rows = await q("SELECT ran_by = session_user AS me, report, month, scope FROM report_runs");
    expect(rows).toEqual([{ me: true, report: "contribution", month: "2026-12", scope: "rehearsal" }]);
  });
  it("reads nothing when the run cannot be written down", async () => {
    const { d, q } = await seeded();
    await q("REVOKE INSERT (report, month, scope) ON report_runs FROM usage_reporter");
    const asked: string[] = [];
    const c = await d.ownerPool.connect();
    try {
      await expect(loadMonth({ query: (t, p) => { asked.push(t); return c.query(t, p); } }, SQL, "2026-12", "pilot")).rejects.toThrow(/permission denied/);
    } finally { c.release(); }
    expect(asked).not.toContain(SQL);
  });
  it("a run's row is never changed, and the Worker cannot see or add one", async () => {
    const { d, q } = await seeded();
    await load(d, "pilot");
    await expect(q("UPDATE report_runs SET month = '2026-01'")).rejects.toThrow(/IMMUTABLE/);
    await expect(q("DELETE FROM report_runs")).rejects.toThrow(/IMMUTABLE/);
    for (const t of ["SELECT 1 FROM report_runs", "INSERT INTO report_runs (report, month, scope) VALUES ('contribution', '2026-12', 'pilot')"]) {
      expect((await d.asAppOfFirm(t, [], "firm-a")).ok).toBe(false);
    }
  });
});
