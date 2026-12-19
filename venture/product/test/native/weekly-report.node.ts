// Step 25, item 4: the weekly report, run on fifty made-up jobs in a throwaway local Postgres
// (test/native/fixtures/usage-fifty-jobs.sql), checked against numbers worked out by hand in the comments.
// Written before src/usage/weekly-report.sql and src/usage/weekly-report.ts, and seen failing first.
// Never run on the dev branch (staging): that is done later, with the founder's approval.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { ACTIVATION_NOT_CHOSEN, bothReportsText, lastFullWeek, reportText, runWeeklyReport, runWeeklyReports } from "../../src/usage/weekly-report";
import { SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID } from "../../src/sample/template";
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
    expect(r.autonomy).toEqual({ withOutcome: 8, accepted: 6, corrected: 2, acceptedShare: "0.7500", reviewMinutesMedian: "45.00", reviewMinutesMean: "52.86", reviewMinutesUnknown: 1, reviewUnder2: 0, rules: ["default-2026-12-19"] });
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
      const write = await runWeeklyReport(client, "INSERT INTO usage_jobs (firm_id, correlation_id, kind, started_at) SELECT 'f', 'x', 'chat_turn', $1::date WHERE $2::boolean IS NOT NULL RETURNING json_build_object() AS report", WEEK).then(() => "wrote", (e: Error) => e.message);
      expect(write).toMatch(/read-only transaction|permission denied/);
      const door = await runWeeklyReport(client, "SELECT json_build_object('n', (SELECT count(*) FROM door_proposals), 'week', $1::date, 'leave_out', $2::boolean) AS report", WEEK).then(() => "read", (e: Error) => e.message);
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

  // The founder's change B (19 December 2026): after 14 days with no activity from an activated firm, the founder asks
  // one question by hand ("busy, or not useful?"). The report names the activated firms with no activity of a person's
  // (a job not started by the system, or a month signed) in the 14 days before the week's end. In the fifty-job seed:
  // alder (activated 1 Dec) last chatted 15 Dec, dogwood last signed 11 Dec, elm chatted 14 Dec and signed 15 Dec;
  // cedar and birch were never activated.
  it("names the activated firms quiet for 14 days, as of the week's end", async () => {
    const { d } = await seeded();
    // To 21 Dec: everyone activated was active since 7 Dec.
    expect((await report(d, "2026-12-14")).quiet14Days).toEqual([]);
    // To 28 Dec: dogwood's last activity, 11 Dec, is before 14 Dec. alder's (15 Dec) and elm's (15 Dec) are not.
    expect((await report(d, "2026-12-21")).quiet14Days).toEqual(["firm-sample-dogwood"]);
    // To 4 January: all three activated firms are quiet since 21 Dec.
    const r = await report(d, "2026-12-28");
    expect(r.quiet14Days).toEqual(["firm-sample-alder", "firm-sample-dogwood", "firm-sample-elm"]);
    expect(reportText(r)).toContain('Activated firms quiet for 14 days (ask by hand: "busy, or not useful?"): 3: firm-sample-alder, firm-sample-dogwood, firm-sample-elm');
  });

  it("refuses a week that does not start on a Monday, and the default week is the last full one", async () => {
    const { d } = await seeded();
    await expect(report(d, "2026-12-08")).rejects.toThrow(/Monday/);
    expect(lastFullWeek(new Date("2026-12-19T12:00:00Z"))).toBe("2026-12-07");
    expect(lastFullWeek(new Date("2026-12-14T00:00:00Z"))).toBe("2026-12-07");
    expect(lastFullWeek(new Date("2026-12-13T23:59:59Z"))).toBe("2026-11-30");
  });
});

// ----- the founder's picks of 19 December 2026 (metrics.md and the decision log) -----
// Day 7: entries the AI proposed in both days 1 to 7 and days 8 to 14 from the firm's first job.
// Day 30: month two (a later calendar month than the firm's first month close) started by a person at the firm, with no
//   nudge of the founder's recorded between month one's start and month two's.
// Students' and friends' firms: in the totals, and shown apart. The sample clients: never counted, anywhere.
// Rubber stamp: a job reviewed in under 2 minutes.
// Seven made-up firms, worked out by hand below. The report's week: Monday 2026-12-14 to Monday 2026-12-21 (UTC).
const WEEK_2 = "2026-12-14";
const PICKS_SEED = `
INSERT INTO door_firms (firm_id, exception_limit, student_or_friend) VALUES
  ('f-oak', '1000.00', false), ('f-pine', '1000.00', false), ('f-ash', '1000.00', true), ('f-yew', '1000.00', false),
  ('f-fir', '1000.00', false), ('f-larch', '1000.00', false), ('f-elder', '1000.00', false);
INSERT INTO usage_jobs (firm_id, correlation_id, kind, client_id, month, what, started_at, started_by) VALUES
  -- oak: first job 1 Dec 10:00. Month one (Nov) 1 Dec, month two (Dec) 15 Dec, both started by a person.
  ('f-oak',   'oak-chat',   'chat_turn',   'c1', '2026-11', NULL, '2026-12-01 10:00Z', NULL),
  ('f-oak',   'oak-m1',     'month_close', 'c1', '2026-11', NULL, '2026-12-01 11:00Z', 'person'),
  ('f-oak',   'oak-m2',     'month_close', 'c1', '2026-12', NULL, '2026-12-15 09:00Z', 'person'),
  -- pine: first job 2 Dec 10:00. Month two 16 Dec by a person, after a nudge on 10 Dec.
  ('f-pine',  'pine-chat',  'chat_turn',   'c1', '2026-11', NULL, '2026-12-02 10:00Z', NULL),
  ('f-pine',  'pine-m1',    'month_close', 'c1', '2026-11', NULL, '2026-12-02 11:00Z', 'person'),
  ('f-pine',  'pine-m2',    'month_close', 'c1', '2026-12', NULL, '2026-12-16 09:00Z', 'person'),
  -- ash (a student's or friend's firm): first job 3 Dec 10:00. Month two 17 Dec by a person, no nudge.
  ('f-ash',   'ash-chat',   'chat_turn',   'c1', '2026-11', NULL, '2026-12-03 10:00Z', NULL),
  ('f-ash',   'ash-m1',     'month_close', 'c1', '2026-11', NULL, '2026-12-03 11:00Z', 'person'),
  ('f-ash',   'ash-m2',     'month_close', 'c1', '2026-12', NULL, '2026-12-17 09:00Z', 'person'),
  -- yew: first job 20 Nov 10:00. Month two (Nov) 5 Dec, started by the schedule.
  ('f-yew',   'yew-chat',   'chat_turn',   'c1', '2026-10', NULL, '2026-11-20 10:00Z', NULL),
  ('f-yew',   'yew-m1',     'month_close', 'c1', '2026-10', NULL, '2026-11-20 11:00Z', 'person'),
  ('f-yew',   'yew-m2',     'month_close', 'c1', '2026-11', NULL, '2026-12-05 09:00Z', 'system'),
  -- fir: first job 12 Dec. Two clients' November: the same month, so no month two.
  ('f-fir',   'fir-chat',   'chat_turn',   'c1', '2026-11', NULL, '2026-12-12 10:00Z', NULL),
  ('f-fir',   'fir-m1',     'month_close', 'c1', '2026-11', NULL, '2026-12-12 11:00Z', 'person'),
  ('f-fir',   'fir-m1b',    'month_close', 'c2', '2026-11', NULL, '2026-12-13 11:00Z', 'person'),
  -- larch: months written before the starter was recorded (started_by unknown). First job 25 Nov 10:00; month two 14 Dec.
  ('f-larch', 'larch-m1',   'month_close', 'c1', '2026-10', NULL, '2026-11-25 10:00Z', NULL),
  ('f-larch', 'larch-m2',   'month_close', 'c1', '2026-11', NULL, '2026-12-14 01:00Z', NULL),
  -- elder: only the made-up sample client. Never counted, anywhere; its month two in the week is "left out".
  ('f-elder', 'elder-chat', 'chat_turn',   '${SAMPLE_CLIENT_ID}',      '2026-11', NULL, '2026-12-01 10:00Z', NULL),
  ('f-elder', 'elder-m1',   'month_close', '${SAMPLE_CLIENT_ID}',      '2026-11', NULL, '2026-12-01 11:00Z', 'person'),
  ('f-elder', 'elder-m2',   'month_close', '${SAMPLE_WORK_CLIENT_ID}', '2026-12', NULL, '2026-12-15 09:00Z', 'person');
-- Entries the AI proposed, at the time proposed.
INSERT INTO usage_job_entries (firm_id, correlation_id, proposal_id, client_id, month, proposed_at) VALUES
  ('f-oak',   'oak-m1',     'p-oak-1',   'c1', '2026-11', '2026-12-03 10:00Z'),
  ('f-oak',   'oak-m1',     'p-oak-2',   'c1', '2026-11', '2026-12-10 10:00Z'),
  ('f-pine',  'pine-m1',    'p-pine-1',  'c1', '2026-11', '2026-12-03 10:00Z'),
  ('f-ash',   'ash-m1',     'p-ash-1',   'c1', '2026-11', '2026-12-11 10:00Z'),
  ('f-yew',   'yew-m1',     'p-yew-1',   'c1', '2026-10', '2026-11-21 10:00Z'),
  ('f-yew',   'yew-m1',     'p-yew-2',   'c1', '2026-10', '2026-11-28 10:00Z'),
  ('f-larch', 'larch-m1',   'p-larch-1', 'c1', '2026-10', '2026-11-27 10:00Z'),
  ('f-larch', 'larch-m1',   'p-larch-2', 'c1', '2026-10', '2026-12-01 12:00Z'),
  ('f-elder', 'elder-m1',   'p-elder-1', '${SAMPLE_CLIENT_ID}', '2026-11', '2026-12-02 10:00Z'),
  ('f-elder', 'elder-m1',   'p-elder-2', '${SAMPLE_CLIENT_ID}', '2026-11', '2026-12-09 10:00Z');
-- The founder's nudges. oak's on 30 Nov came before its month one, so it is not a nudge for month two.
INSERT INTO usage_nudges (firm_id, nudged_at) VALUES ('f-oak', '2026-11-30 09:00Z'), ('f-pine', '2026-12-10 09:00Z'), ('f-yew', '2026-11-19 09:00Z');
-- Outcomes decided in the week: oak 1.5 minutes and ash 0.75 (rubber stamps), pine 30; elder's is the sample's.
INSERT INTO usage_outcomes (firm_id, correlation_id, client_id, outcome, entries, corrected_entries, review_minutes, decided_at, rule, outcome_key, written_at) VALUES
  ('f-oak',   'oak-m1',   'c1', 'accepted',  2, 0,  1.50, '2026-12-14 12:00Z', 'default-2026-12-19', 'k-oak',   '2026-12-14 12:01Z'),
  ('f-pine',  'pine-m1',  'c1', 'corrected', 1, 1, 30.00, '2026-12-15 12:00Z', 'default-2026-12-19', 'k-pine',  '2026-12-15 12:01Z'),
  ('f-ash',   'ash-m1',   'c1', 'accepted',  1, 0,  0.75, '2026-12-16 12:00Z', 'default-2026-12-19', 'k-ash',   '2026-12-16 12:01Z'),
  ('f-elder', 'elder-m1', '${SAMPLE_CLIENT_ID}', 'accepted', 2, 0, 1.00, '2026-12-15 12:00Z', 'default-2026-12-19', 'k-elder', '2026-12-15 12:01Z');
INSERT INTO usage_months_signed (firm_id, client_id, month, correlation_id, signed_at, open_items, self_confirmed, sample) VALUES
  ('f-oak',   'c1', '2026-11', 'oak-m1',   '2026-12-14 13:00Z', 0, false, false),
  ('f-ash',   'c1', '2026-11', 'ash-m1',   '2026-12-16 13:00Z', 0, false, false),
  ('f-elder', '${SAMPLE_CLIENT_ID}', '2026-11', 'elder-m1', '2026-12-15 13:00Z', 0, false, true);
`;
async function picksSeeded() {
  const d = await freshLedger();
  open.push(d);
  const q: Q = (text, params) => d.ownerPool.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  await setUpDatabase(q, read, {}, { worker: `t_rw_${process.pid}_${++n}`, auth: `t_ra_${process.pid}_${n}` });
  await q(PICKS_SEED);
  return { d, q };
}
async function both(d: Db, week = WEEK_2) {
  const client = await d.ownerPool.connect();
  try {
    return await runWeeklyReports(client, REPORT_SQL, week);
  } finally {
    client.release();
  }
}

describe("the weekly report: the founder's measures of 19 December 2026", () => {
  it("the report names the same sample clients as the product", () => {
    expect([SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID]).toEqual(["mock_sample", "mock_sample_2"]);
    for (const id of [SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID]) expect(REPORT_SQL).toContain(`'${id}'`);
  });

  it("the sample clients are never counted: not as activity, a job, an outcome, an entry or a signed month", async () => {
    const { d } = await picksSeeded();
    const { all } = await both(d);
    // Active in the week: oak (15 Dec), pine (16), ash (17), larch (14). Not fir (12 and 13 Dec), yew (5 Dec), elder (sample).
    expect(all.activeFirms).toBe(4);
    expect(all.jobs).toEqual({ all: 4, month_close: 4, chat_turn: 0, mcp_call: 0 });
    // elder's month two on the sample, in the week: shown apart, never counted.
    expect(all.sampleJobsLeftOut).toBe(1);
  });

  // The founder's change A (19 December 2026): Day 7 counts from the firm's first month-end week, not its first job.
  // Week 1 is the last 7 days of the calendar month of the firm's first job; week 2 is the first 7 days of the next.
  // Seen failing first against the rule it replaces (which gave 3 and 1 this week, 5 and 2 so far).
  it("Day 7: entries in both the firm's first month-end week and the week after it", async () => {
    const { d } = await picksSeeded();
    const { all, withoutMarked } = await both(d);
    // yew (first job 20 Nov) and larch (25 Nov): week 1 is 24 to 30 Nov, week 2 is 1 to 7 Dec, measured from 8 Dec, the
    // week before the report's. yew: 28 Nov, nothing in week 2 (under the old rule its 21 and 28 Nov counted).
    // larch: 27 Nov and 1 Dec, retained (under the old rule both fell in its first 7 days).
    // oak, pine, ash and fir started in December: week 2 is 1 to 7 January, not measured yet. elder: the sample.
    expect(all.day7).toEqual({ thisWeek: { measured: 0, retained: 0 }, soFar: { measured: 2, retained: 1 } });
    expect(withoutMarked.day7).toEqual({ thisWeek: { measured: 0, retained: 0 }, soFar: { measured: 2, retained: 1 } });
  });

  it("Day 7 from the month-end week: the edges of the two weeks, and a firm marked as a student's or friend's", async () => {
    const { d, q } = await picksSeeded();
    // December's last 7 days are 25 to 31 Dec; the week after is 1 to 7 January. Measured in the week of 4 January.
    await q(`INSERT INTO usage_job_entries (firm_id, correlation_id, proposal_id, client_id, month, proposed_at) VALUES
      ('f-oak',  'oak-m2',  'p-oak-3',  'c1', '2026-12', '2026-12-28 10:00Z'), ('f-oak',  'oak-m2',  'p-oak-4',  'c1', '2026-12', '2027-01-04 10:00Z'),
      ('f-ash',  'ash-m2',  'p-ash-3',  'c1', '2026-12', '2026-12-25 00:00Z'), ('f-ash',  'ash-m2',  'p-ash-4',  'c1', '2026-12', '2027-01-07 23:59Z'),
      ('f-pine', 'pine-m2', 'p-pine-3', 'c1', '2026-12', '2026-12-24 23:59Z'), ('f-pine', 'pine-m2', 'p-pine-4', 'c1', '2027-01', '2027-01-03 10:00Z'),
      ('f-fir',  'fir-m1',  'p-fir-3',  'c1', '2026-11', '2026-12-31 23:59Z'), ('f-fir',  'fir-m1',  'p-fir-4',  'c1', '2026-11', '2027-01-08 00:00Z')`);
    const { all, withoutMarked } = await both(d, "2027-01-04");
    // oak: 28 Dec and 4 Jan, retained. ash: the first minute of week 1 and the last of week 2, retained.
    // pine: a minute before week 1, so week 1 is empty. fir: week 2's entry is a minute after it ended.
    // So far: also yew (not retained) and larch (retained).
    expect(all.day7).toEqual({ thisWeek: { measured: 4, retained: 2 }, soFar: { measured: 6, retained: 3 } });
    // Without ash, the one marked firm.
    expect(withoutMarked.day7).toEqual({ thisWeek: { measured: 3, retained: 1 }, soFar: { measured: 5, retained: 2 } });
  });

  // The founder's change B (19 December 2026): who to ask "busy, or not useful?". A person's activity is a job not
  // started by the system (a chat turn, a tool call, a month a person started or one written before the starter was
  // recorded) or a client month signed; never the made-up sample clients.
  it("quiet for 14 days: only a person's activity counts, never the schedule's or the sample's", async () => {
    const { d, q } = await picksSeeded();
    // The week of 4 January ends 11 January; quiet means nothing from 28 Dec.
    await q(`INSERT INTO usage_jobs (firm_id, correlation_id, kind, client_id, month, what, started_at, started_by) VALUES
      ('f-oak', 'oak-m3-system', 'month_close', 'c1', '2027-01', NULL, '2027-01-01 06:00Z', 'system'),
      ('f-oak', 'oak-sample',    'chat_turn',   '${SAMPLE_CLIENT_ID}', '2026-12', NULL, '2027-01-03 10:00Z', NULL),
      ('f-fir', 'fir-chat-jan',  'chat_turn',   'c1', '2026-12', NULL, '2027-01-02 10:00Z', NULL),
      ('f-ash', 'ash-chat-late', 'chat_turn',   'c1', '2027-01', NULL, '2027-01-12 10:00Z', NULL);
      INSERT INTO usage_months_signed (firm_id, client_id, month, correlation_id, signed_at, open_items, self_confirmed, sample) VALUES
      ('f-fir', 'c1', '2026-11', 'fir-m1', '2026-12-20 10:00Z', 0, false, false),
      ('f-yew', 'c1', '2026-11', 'yew-m2', '2026-12-30 10:00Z', 0, false, false)`);
    const { all, withoutMarked } = await both(d, "2027-01-04");
    // Activated by 11 January: oak, ash, fir, yew (elder only on the sample). oak: last a person's month two on 15 Dec;
    // the schedule's month and the sample chat do not count. ash: 17 Dec. fir: a chat turn on 2 Jan. yew: signed 30 Dec.
    // pine and larch did nothing since either, but were never activated, so the question is not theirs.
    // ash's chat on 12 January is after the week's end: the report does not see it.
    expect(all.quiet14Days).toEqual(["f-ash", "f-oak"]);
    expect(withoutMarked.quiet14Days).toEqual(["f-oak"]);
    // Activity at the first moment of the 14 days counts.
    await q("INSERT INTO usage_jobs (firm_id, correlation_id, kind, client_id, month, what, started_at) VALUES ('f-oak', 'oak-edge', 'chat_turn', 'c1', '2026-12', NULL, '2026-12-28 00:00Z')");
    expect((await both(d, "2027-01-04")).all.quiet14Days).toEqual(["f-ash"]);
  });

  it("Day 30: month two started by a person, with no nudge recorded since month one started", async () => {
    const { d } = await picksSeeded();
    const { all, withoutMarked } = await both(d);
    // oak (15 Dec; its nudge on 30 Nov was before month one) and ash (17 Dec): both in the week.
    // pine: a nudge on 10 Dec, between its months. yew: started by the schedule. larch: starter not recorded.
    // fir: two clients' November, so no month two.
    expect(all.day30).toEqual({ thisWeek: 2, soFar: 2, afterANudge: 1, bySystem: 1, starterUnknown: 1 });
    expect(withoutMarked.day30).toEqual({ thisWeek: 1, soFar: 1, afterANudge: 1, bySystem: 1, starterUnknown: 1 });
  });

  it("a nudge between the two months stops month two counting, and only that firm's", async () => {
    const { d, q } = await picksSeeded();
    await q("INSERT INTO usage_nudges (firm_id, nudged_at) VALUES ('f-oak', '2026-12-12 09:00Z')");
    const { all } = await both(d);
    expect(all.day30).toEqual({ thisWeek: 1, soFar: 1, afterANudge: 2, bySystem: 1, starterUnknown: 1 });
  });

  it("rubber stamps: jobs reviewed in under 2 minutes", async () => {
    const { d } = await picksSeeded();
    const { all, withoutMarked } = await both(d);
    // oak 1.50 and ash 0.75 of oak, pine and ash. elder's 1.00 is the sample's.
    expect(all.autonomy).toMatchObject({ withOutcome: 3, accepted: 2, corrected: 1, reviewUnder2: 2 });
    expect(withoutMarked.autonomy).toMatchObject({ withOutcome: 2, accepted: 1, corrected: 1, reviewUnder2: 1 });
  });

  it("students' and friends' firms: in the totals, and shown apart; the mark is read when the report runs", async () => {
    const { d, q } = await picksSeeded();
    const { all, withoutMarked } = await both(d);
    expect([all.markedFirms, withoutMarked.markedFirms]).toEqual([1, 1]);
    expect([all.activeFirms, withoutMarked.activeFirms]).toEqual([4, 3]);
    // Activation this week: oak and ash (elder's is the sample's). Without ash: oak.
    expect([all.activation.firms, withoutMarked.activation.firms]).toEqual([2, 1]);
    expect([all.activation.firmsToDate, withoutMarked.activation.firmsToDate]).toEqual([2, 1]);
    // Marked later: the past weeks follow, because the report reads the mark each time it runs.
    await q("UPDATE door_firms SET student_or_friend = true WHERE firm_id = 'f-oak'");
    const later = await both(d);
    expect(later.withoutMarked.markedFirms).toBe(2);
    expect(later.withoutMarked.activation.firms).toBe(0);
    expect(later.all.activation.firms).toBe(2);
  });

  it("says it all in words, with the totals and then the same without students' and friends' firms", async () => {
    const { d } = await picksSeeded();
    const text = bothReportsText(await both(d));
    expect(text).toContain("Day 7 (entries in both the firm's first month-end week, the last 7 days of the month of its first job, and the 7 days after): 0 of 0 firms whose week 2 ended this week; 1 of 2 so far");
    expect(text).toContain('Activated firms quiet for 14 days (ask by hand: "busy, or not useful?"): none');
    expect(text).toContain("Day 30 (month two started by a person at the firm, no nudge since month one): 2 this week, 2 so far; not counted: 1 after a nudge, 1 started by the system, 1 starter not recorded");
    expect(text).toContain("Reviewed in under 2 minutes (rubber stamp): 2 of 3");
    expect(text).toContain("Sample clients' jobs left out this week: 1");
    expect(text).toContain("Without students' and friends' firms (1 marked):");
    expect(text.indexOf("Without students' and friends' firms")).toBeGreaterThan(text.indexOf("Active firms: 4"));
  });
});

// Assumed by Claude:
// - The activation rule's words are checked in full here, so a change to them is seen in review.
// - The test's superuser stands in for the dev branch's owner, the role the migration made a member of usage_reporter.
