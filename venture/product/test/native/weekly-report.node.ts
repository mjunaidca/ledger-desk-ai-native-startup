// Step 25, item 4: the weekly report, run on fifty made-up jobs in a throwaway local Postgres
// (test/native/fixtures/usage-fifty-jobs.sql), checked against numbers worked out by hand in the comments.
// Written before src/usage/weekly-report.sql and src/usage/weekly-report.ts, and seen failing first.
// Never run on the dev branch (staging): that is done later, with the founder's approval.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { ACTIVATION_NOT_CHOSEN, lastFullWeek, reportText, runWeeklyReport } from "../../src/usage/weekly-report";
import { writeUsage } from "../../src/usage/postgres-usage";
import { OUTCOME_RULE } from "../../src/usage/outcome";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
type Q = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;
const open: Db[] = [];
afterEach(async () => {
  for (const d of open.splice(0)) await d.close();
});
const read = (path: string) => readFileSync(decodeURIComponent(new URL(`../../${path}`, import.meta.url).pathname), "utf8");
const REPORT_SQL = read("src/usage/weekly-report.sql");
const WEEK = "2026-12-07";

let n = 0;
async function seeded() {
  const d = await freshLedger();
  open.push(d);
  const q: Q = (text, params) => d.ownerPool.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  await setUpDatabase(q, read, {}, { worker: `t_rw_${process.pid}_${++n}`, auth: `t_ra_${process.pid}_${n}` });
  await q(read("test/native/fixtures/usage-fifty-jobs.sql"));
  return { d, q };
}
/** The report as the founder's script runs it: its own connection, read only, as usage_reporter. */
async function report(d: Db, week = WEEK) {
  const client = await d.ownerPool.connect();
  try {
    return await runWeeklyReport(client, REPORT_SQL, week);
  } finally {
    client.release();
  }
}

describe("the weekly report on fifty made-up jobs", () => {
  it("the seed is fifty jobs", async () => {
    const { q } = await seeded();
    expect((await q("SELECT count(*)::int AS n FROM usage_jobs"))[0]!.n).toBe(50);
  });

  it("counts the week's firms, jobs and model calls", async () => {
    const { d } = await seeded();
    const r = await report(d);
    expect([r.weekFrom, r.weekTo]).toEqual(["2026-12-07T00:00:00Z", "2026-12-14T00:00:00Z"]);
    // alder, cedar and dogwood worked in the week; birch stopped the week of 23 November; elm began on 14 December.
    expect(r.activeFirms).toBe(3);
    // alder 3 + 5 + 2, cedar 2 + 4 + 2, dogwood 1 + 3 + 2.
    expect(r.jobs).toEqual({ all: 24, month_close: 6, chat_turn: 12, mcp_call: 6 });
    // 6 month closes x 4 calls + 12 chat turns x 1 + the one call whose job row never arrived. Not alder's call on 15 December.
    expect(r.modelCalls).toBe(37);
    expect(r.callsWithoutAJob).toBe(1);
  });

  it("money spent in the week, and cost per job, in exact decimals", async () => {
    const { d } = await seeded();
    const r = await report(d);
    // Spent: 24 x 0.05 + 12 x 0.01 + 0.005 = 1.325000; counted by the budget: less the one refused call (0.05).
    expect(r.spendInWeek).toEqual([{ currency: "USD", all: "1.325000", counted: "1.275000" }]);
    // The week's jobs, whenever their calls were made: 1.200000 + 0.030000 (alder's call on 15 December) + 0.120000.
    // 1.350000 / 24 = 0.056250; month closes 1.230000 / 6 = 0.205000; chat 0.120000 / 12 = 0.010000; MCP calls use no model of ours.
    expect(r.costPerJob).toEqual([
      { currency: "USD", kind: "all", jobs: 24, cost: "1.350000", perJob: "0.056250" },
      { currency: "USD", kind: "month_close", jobs: 6, cost: "1.230000", perJob: "0.205000" },
      { currency: "USD", kind: "chat_turn", jobs: 12, cost: "0.120000", perJob: "0.010000" },
      { currency: "USD", kind: "mcp_call", jobs: 6, cost: "0.000000", perJob: "0.000000" },
    ]);
  });

  it("the share of jobs accepted without correction: the newest outcome of each job decided in the week", async () => {
    const { d } = await seeded();
    const r = await report(d);
    // Decided in the week: alder's 3 months, cedar's 2 (the second's newest row is corrected), alder's and cedar's
    // first chat turns, and alder's chat from the week before. birch's (25 November) is not the week's.
    // Accepted 6 of 8 = 0.7500. Minutes known for 7: 10, 15, 30, 45, 60, 90, 120: median 45.00, mean 370 / 7 = 52.86.
    expect(r.autonomy).toEqual({ withOutcome: 8, accepted: 6, corrected: 2, acceptedShare: "0.7500", reviewMinutesMedian: "45.00", reviewMinutesMean: "52.86", reviewMinutesUnknown: 1, rules: ["default-2026-12-19"] });
    // 24 of the week's jobs less the 7 with an outcome: the rest are undecided, or proposed nothing.
    expect(r.jobsWithoutOutcome).toBe(17);
  });

  // Codex's review of step 25 (19 December 2026): rows written in one transaction shared written_at, so the newest
  // outcome was picked by its key's text, and "corrected" sorts after "accepted" whatever happened first.
  it("two outcomes of one job sent together: the newer one counts, whatever its text", async () => {
    const { d } = await seeded();
    const before = (await report(d)).autonomy;
    const outcome = (outcome: "accepted" | "corrected", at: string) => ({
      correlationId: "order-job", clientId: null, outcome, entries: 1, correctedEntries: outcome === "accepted" ? 0 : 1, reviewMinutes: null,
      decidedAt: at, rule: OUTCOME_RULE, key: ["order-job", OUTCOME_RULE, outcome, 1, outcome === "accepted" ? 0 : 1, "none"].join("|"),
    });
    await writeUsage(d.records, "firm-order", {
      jobs: [{ correlationId: "order-job", kind: "chat_turn", clientId: null, month: null, what: null, startedAt: `${WEEK}T09:00:00.000Z` }],
      calls: [], entries: [], signed: [],
      // Oldest first, as the coordinator sends them: corrected at 10:00, then accepted at 11:00.
      outcomes: [outcome("corrected", `${WEEK}T10:00:00.000Z`), outcome("accepted", `${WEEK}T11:00:00.000Z`)],
    });
    const after = (await report(d)).autonomy;
    expect(after.accepted - before.accepted).toBe(1);
    expect(after.corrected - before.corrected).toBe(0);
  });

  it("two outcomes of one job sent together with the same decision time: the one sent later counts", async () => {
    const { d } = await seeded();
    const before = (await report(d)).autonomy;
    const at = `${WEEK}T10:00:00.000Z`;
    const outcome = (outcome: "accepted" | "corrected") => ({
      correlationId: "order-job-2", clientId: null, outcome, entries: 1, correctedEntries: outcome === "accepted" ? 0 : 1, reviewMinutes: null,
      decidedAt: at, rule: OUTCOME_RULE, key: ["order-job-2", OUTCOME_RULE, outcome, 1, outcome === "accepted" ? 0 : 1, "none"].join("|"),
    });
    await writeUsage(d.records, "firm-order", {
      jobs: [{ correlationId: "order-job-2", kind: "chat_turn", clientId: null, month: null, what: null, startedAt: `${WEEK}T09:00:00.000Z` }],
      calls: [], entries: [], signed: [], outcomes: [outcome("corrected"), outcome("accepted")],
    });
    const after = (await report(d)).autonomy;
    expect(after.accepted - before.accepted).toBe(1);
    expect(after.corrected - before.corrected).toBe(0);
  });

  it("two outcomes of one job written at the same moment: the one decided later counts", async () => {
    const { d, q } = await seeded();
    const before = (await report(d)).autonomy;
    await q("BEGIN");
    await q("SELECT set_config('app.firm_id', 'firm-order', true)");
    await q("INSERT INTO usage_jobs (firm_id, correlation_id, kind, started_at) VALUES ('firm-order', 'order-job-3', 'chat_turn', $1::timestamptz)", [`${WEEK}T09:00:00.000Z`]);
    for (const [outcome, decided] of [["accepted", "11:00"], ["corrected", "10:00"]] as const) {
      const fixed = outcome === "accepted" ? 0 : 1;
      await q(
        `INSERT INTO usage_outcomes (firm_id, correlation_id, outcome, entries, corrected_entries, decided_at, rule, outcome_key, written_at)
         VALUES ('firm-order', 'order-job-3', $1, 1, $2, $3::timestamptz, $4, $5, $6::timestamptz)`,
        [outcome, fixed, `${WEEK}T${decided}:00.000Z`, OUTCOME_RULE, ["order-job-3", OUTCOME_RULE, outcome, 1, fixed, "none"].join("|"), `${WEEK}T12:00:00.000Z`],
      );
    }
    await q("COMMIT");
    const after = (await report(d)).autonomy;
    expect(after.accepted - before.accepted).toBe(1);
    expect(after.corrected - before.corrected).toBe(0);
  });

  it("retention by weekly cohort, up to the report's week", async () => {
    const { d } = await seeded();
    const r = await report(d);
    expect(r.retention).toEqual([
      { cohort: "2026-11-23", firms: 2, active: [{ week: "2026-11-23", firms: 2 }, { week: "2026-11-30", firms: 1 }, { week: "2026-12-07", firms: 1 }] },
      { cohort: "2026-11-30", firms: 1, active: [{ week: "2026-11-30", firms: 1 }, { week: "2026-12-07", firms: 1 }] },
      { cohort: "2026-12-07", firms: 1, active: [{ week: "2026-12-07", firms: 1 }] },
    ]);
  });

  // The founder's rule (19 December 2026): a firm is activated when its first client month is prepared, approved and
  // signed by its reviewer. Signed with open items counts; so does a self-confirmed reviewer's signature.
  const RULE = "first client month signed (founder, 19 December 2026; a month signed with open items counts, and so does a self-confirmed reviewer's signature)";

  it("activation is the founder's rule: firms whose first client month was signed in the week, and how many so far", async () => {
    const { d } = await seeded();
    const r = await report(d);
    // This week: dogwood (open items and a self-confirmed reviewer count). Not alder (its first was the week before),
    // not cedar (approved, never signed), not birch (only the made-up sample), not elm (after the week).
    // So far, to the week's end: alder and dogwood.
    expect(r.activation).toEqual({ rule: RULE, firms: 1, firmsToDate: 2, label: `activation: ${RULE}` });
    expect(reportText(r)).toContain("activation: first client month signed (founder, 19 December 2026");
    // The week before: alder's first signature was in it.
    expect((await report(d, "2026-11-30")).activation).toMatchObject({ firms: 1, firmsToDate: 1 });
  });

  it("with no rule, activation says it is not chosen and gives no number", async () => {
    const { d, q } = await seeded();
    await q(`CREATE OR REPLACE FUNCTION usage_activation_rule() RETURNS text LANGUAGE sql STABLE AS $$ SELECT NULL::text $$`);
    const r = await report(d);
    expect(r.activation).toEqual({ rule: null, firms: null, firmsToDate: null, label: ACTIVATION_NOT_CHOSEN });
    expect(ACTIVATION_NOT_CHOSEN).toBe("activation: definition not chosen yet (founder decides in venture/docs/metrics.md)");
    expect(reportText(r)).toContain(ACTIVATION_NOT_CHOSEN);
  });

  it("the activation rule is one swappable piece: replacing its two functions changes the report and nothing else", async () => {
    const { d, q } = await seeded();
    const before = await report(d);
    // A stand-in rule for this test only, not a choice: seven or more jobs started in the window.
    await q(`CREATE OR REPLACE FUNCTION usage_activation_rule() RETURNS text LANGUAGE sql STABLE AS $$ SELECT 'test only: seven or more jobs in the week'::text $$`);
    await q(`CREATE OR REPLACE FUNCTION usage_activated_firms(from_at timestamptz, to_at timestamptz) RETURNS SETOF text LANGUAGE sql STABLE AS $$
      SELECT firm_id FROM usage_jobs WHERE started_at >= from_at AND started_at < to_at GROUP BY firm_id HAVING count(*) >= 7 $$`);
    const after = await report(d);
    // In the week: alder 10 and cedar 8 jobs; dogwood 6. Since the start: alder 10 + 5 + 5 = 20, birch 5, cedar 8 + 5 = 13, dogwood 6.
    expect(after.activation).toEqual({ rule: "test only: seven or more jobs in the week", firms: 2, firmsToDate: 2, label: "activation: test only: seven or more jobs in the week" });
    expect({ ...after, activation: null }).toEqual({ ...before, activation: null });
  });

  it("runs as the reporting role, read only: it cannot write, and it cannot read the door's records", async () => {
    const { d } = await seeded();
    const client = await d.ownerPool.connect();
    try {
      const write = await runWeeklyReport(client, "INSERT INTO usage_jobs (firm_id, correlation_id, kind, started_at) VALUES ('f', 'x', 'chat_turn', $1::date) RETURNING json_build_object() AS report", WEEK).then(() => "wrote", (e: Error) => e.message);
      expect(write).toMatch(/read-only transaction|permission denied/);
      const door = await runWeeklyReport(client, "SELECT json_build_object('n', (SELECT count(*) FROM door_proposals), 'week', $1::date) AS report", WEEK).then(() => "read", (e: Error) => e.message);
      expect(door).toMatch(/permission denied/);
    } finally {
      client.release();
    }
  });

  // Codex's review of step 25 (19 December 2026): the test above passes without READ ONLY, because the reporting role
  // has no INSERT grant either. This one looks inside the report's own transaction.
  it("the report's own transaction is read only", async () => {
    const { d } = await seeded();
    const client = await d.ownerPool.connect();
    let readOnly: unknown;
    const watched = {
      query: async (text: string, params?: unknown[]) => {
        if (text === REPORT_SQL) readOnly = (await client.query("SHOW transaction_read_only")).rows[0].transaction_read_only;
        return client.query(text, params);
      },
    };
    try {
      await runWeeklyReport(watched as unknown as Parameters<typeof runWeeklyReport>[0], REPORT_SQL, WEEK);
    } finally {
      client.release();
    }
    expect(readOnly).toBe("on");
  });

  // Found on staging, 19 December 2026: through Neon's pooler a connection can arrive with row security switched off by
  // an earlier session (a backup's count). Postgres then refuses every query the walls apply to. The report switches it
  // on for its own transaction, so the state the pooler hands it never matters.
  it("works on a connection that arrives with row security switched off", async () => {
    const { d } = await seeded();
    const client = await d.ownerPool.connect();
    try {
      await client.query("SET row_security = off");
      const r = await runWeeklyReport(client, REPORT_SQL, WEEK);
      expect(r.jobs.all).toBeGreaterThan(0);
      expect((await client.query("SHOW row_security")).rows[0].row_security).toBe("off");
    } finally {
      await client.query("RESET row_security");
      client.release();
    }
  });

  it("refuses a week that does not start on a Monday, and the default week is the last full one", async () => {
    const { d } = await seeded();
    await expect(report(d, "2026-12-08")).rejects.toThrow(/Monday/);
    expect(lastFullWeek(new Date("2026-12-19T12:00:00Z"))).toBe("2026-12-07");
    expect(lastFullWeek(new Date("2026-12-14T00:00:00Z"))).toBe("2026-12-07");
    expect(lastFullWeek(new Date("2026-12-13T23:59:59Z"))).toBe("2026-11-30");
  });
});

// Assumed by Claude:
// - The activation rule's words are checked in full here, so a change to them is seen in review.
// - The test's superuser stands in for the dev branch's owner, the role the migration made a member of usage_reporter.
