// Step 25 (the founder's Done when): the weekly report on 100 made-up jobs (scripts/made-up-hundred-jobs.ts), in a
// throwaway local Postgres. Every number below is worked out by hand from the seed's comments. The same seed runs on the
// dev branch, rolled back. Honestly: this test was written just after the seed, not before it, so it passed on its first
// run. Its guards were broken on purpose instead (19 December 2026), each caught: the sample's chat counted as a
// client's (5 tests failed), the run committing instead of rolling back (2 failed), and the firm set once instead of
// before each firm's rows, which an owner the walls hold would be refused (4 failed).
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { bothReportsText, runWeeklyReports } from "../../src/usage/weekly-report";
import { MADE_UP_WEEK, madeUpReportRolledBack, seedHundredJobs } from "../../scripts/made-up-hundred-jobs";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
type Q = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;
const open: Db[] = [];
afterEach(async () => {
  for (const d of open.splice(0)) await d.close();
});
const read = (path: string) => readFileSync(decodeURIComponent(new URL(`../../${path}`, import.meta.url).pathname), "utf8");

let n = 0;
async function db() {
  const d = await freshLedger();
  open.push(d);
  const q: Q = (text, params) => d.ownerPool.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  await setUpDatabase(q, read, {}, { worker: `t_hw_${process.pid}_${++n}`, auth: `t_ha_${process.pid}_${n}` });
  return { d, q };
}
/** Stricter than the dev branch's owner (which has BYPASSRLS): it can write, never pass a wall. So the seed sets each firm itself. */
async function neonLikeOwner(q: Q): Promise<string> {
  const role = `t_hundred_owner_${process.pid}_${++n}`;
  await q(`CREATE ROLE ${role} NOLOGIN NOSUPERUSER NOBYPASSRLS`);
  await q(`GRANT SELECT, INSERT ON door_firms, usage_jobs, usage, usage_job_entries, usage_outcomes, usage_months_signed, usage_nudges TO ${role}`);
  await q(`GRANT usage_reporter TO ${role} WITH SET TRUE`);
  return role;
}
async function seededAsNeonOwner() {
  const w = await db();
  const role = await neonLikeOwner(w.q);
  const c = await w.d.ownerPool.connect();
  try {
    await c.query("BEGIN");
    await c.query(`SET LOCAL ROLE ${role}`);
    const r = await seedHundredJobs(c);
    await c.query("COMMIT");
    return { ...w, seeded: r };
  } finally {
    c.release();
  }
}
async function reports(d: Db) {
  const c = await d.ownerPool.connect();
  try {
    return await runWeeklyReports(c, read("src/usage/weekly-report.sql"), MADE_UP_WEEK);
  } finally {
    c.release();
  }
}

// ----- worked out by hand from the seed (scripts/made-up-hundred-jobs.ts) -----
// Every firm: chat-4 (8 Dec), chat-5 (9 Dec), mcp-1..3 (9-11 Dec) and month-2 (10 Dec) are in the week: 6 jobs x 10 = 60,
// less firm 9's chat-5 on the sample client = 59 (month closes 10, chat turns 19, MCP calls 30).
// Calls in the week: 19 chat turns x 1 at $0.010000 = $0.190000; 10 month closes x 4 at $0.050000 = $2.000000. 59 calls, $2.190000.
// Cost per job: $2.190000 / 59 = $0.0371186... = 0.037119. Month close $2.000000 / 10 = 0.200000; chat turn 0.190000 / 19 = 0.010000.
// Outcomes decided in the week: month-1 of each firm: 8 accepted, 2 corrected. Review minutes 1.5 x 3, 30 x 7:
//   median 30.00, mean (4.5 + 210) / 10 = 21.45, under 2 minutes: 3.
// Activation: firms 1-7 first signed on 8 Dec. Day 7: all 10 firms' week 2 ended 8 Dec; firms 1-6 had entries in both.
// Day 30: firms 1-5 (person, no nudge; firm 1's nudge was before month one), firm 6 after a nudge, 7 the system, 8 unknown.
// Day 7 (change A, the month-end week): every firm's first job is 24 Nov, so week 1 is 24 to 30 Nov and week 2 is 1 to
//   7 Dec, measured from 8 Dec. The same firms as under the rule it replaced: month one's entries 25 Nov, chat-3's 2 Dec.
// Without firms 3 and 10 (marked): 47 jobs (8, 15, 24); calls 15 x $0.01 + 32 x $0.05 = $1.750000; $1.75 / 47 = 0.0372340... = 0.037234;
//   outcomes 7 accepted, 1 corrected (0.8750), review 1.5 x 2, 30 x 6: median 30.00, mean 183 / 8 = 22.875 = 22.88, under 2: 2.
const ALL = {
  weekFrom: "2026-12-07T00:00:00Z", weekTo: "2026-12-14T00:00:00Z",
  activeFirms: 10, markedFirms: 2, sampleJobsLeftOut: 1,
  jobs: { all: 59, month_close: 10, chat_turn: 19, mcp_call: 30 },
  modelCalls: 59, callsWithoutAJob: 0,
  spendInWeek: [{ currency: "USD", all: "2.190000", counted: "2.190000" }],
  costPerJob: [
    { currency: "USD", kind: "all", jobs: 59, cost: "2.190000", perJob: "0.037119" },
    { currency: "USD", kind: "month_close", jobs: 10, cost: "2.000000", perJob: "0.200000" },
    { currency: "USD", kind: "chat_turn", jobs: 19, cost: "0.190000", perJob: "0.010000" },
    { currency: "USD", kind: "mcp_call", jobs: 30, cost: "0.000000", perJob: "0.000000" },
  ],
  autonomy: { withOutcome: 10, accepted: 8, corrected: 2, acceptedShare: "0.8000", reviewMinutesMedian: "30.00", reviewMinutesMean: "21.45", reviewMinutesUnknown: 0, reviewUnder2: 3, rules: ["default-2026-12-19"] },
  jobsWithoutOutcome: 59,
  activation: { firms: 7, firmsToDate: 7 },
  day7: { thisWeek: { measured: 10, retained: 6 }, soFar: { measured: 10, retained: 6 } },
  day30: { thisWeek: 5, soFar: 5, afterANudge: 1, bySystem: 1, starterUnknown: 1 },
  // Firms 1 to 7 activated on 8 Dec, and every firm did something on 9 to 11 Dec: none is quiet.
  quiet14Days: [],
  retention: [{ cohort: "2026-11-23", firms: 10, active: [{ week: "2026-11-23", firms: 10 }, { week: "2026-11-30", firms: 10 }, { week: "2026-12-07", firms: 10 }] }],
};
const WITHOUT_MARKED = {
  ...ALL,
  activeFirms: 8,
  jobs: { all: 47, month_close: 8, chat_turn: 15, mcp_call: 24 },
  modelCalls: 47,
  spendInWeek: [{ currency: "USD", all: "1.750000", counted: "1.750000" }],
  costPerJob: [
    { currency: "USD", kind: "all", jobs: 47, cost: "1.750000", perJob: "0.037234" },
    { currency: "USD", kind: "month_close", jobs: 8, cost: "1.600000", perJob: "0.200000" },
    { currency: "USD", kind: "chat_turn", jobs: 15, cost: "0.150000", perJob: "0.010000" },
    { currency: "USD", kind: "mcp_call", jobs: 24, cost: "0.000000", perJob: "0.000000" },
  ],
  autonomy: { withOutcome: 8, accepted: 7, corrected: 1, acceptedShare: "0.8750", reviewMinutesMedian: "30.00", reviewMinutesMean: "22.88", reviewMinutesUnknown: 0, reviewUnder2: 2, rules: ["default-2026-12-19"] },
  jobsWithoutOutcome: 47,
  activation: { firms: 6, firmsToDate: 6 },
  day7: { thisWeek: { measured: 8, retained: 5 }, soFar: { measured: 8, retained: 5 } },
  day30: { thisWeek: 4, soFar: 4, afterANudge: 1, bySystem: 1, starterUnknown: 1 },
  retention: [{ cohort: "2026-11-23", firms: 8, active: [{ week: "2026-11-23", firms: 8 }, { week: "2026-11-30", firms: 8 }, { week: "2026-12-07", firms: 8 }] }],
};
const { activation: _a, ...ALL_REST } = ALL;
const { activation: _b, ...WITHOUT_REST } = WITHOUT_MARKED;

describe("the weekly report on 100 made-up jobs", () => {
  it("the seed is 100 jobs over ten made-up firms, written by an owner the walls hold", async () => {
    const { q, seeded } = await seededAsNeonOwner();
    expect(seeded.jobs).toBe(100);
    expect(await q("SELECT count(*)::int AS jobs, count(DISTINCT firm_id)::int AS firms FROM usage_jobs")).toEqual([{ jobs: 100, firms: 10 }]);
  });

  it("every number, every firm, as worked out by hand", async () => {
    const { d } = await seededAsNeonOwner();
    const r = await reports(d);
    expect(r.all).toMatchObject(ALL_REST);
    expect(r.all.activation).toMatchObject(ALL.activation);
  });

  it("every number without the firms marked as students' or friends' (firms 3 and 10)", async () => {
    const { d } = await seededAsNeonOwner();
    const r = await reports(d);
    expect(r.withoutMarked).toMatchObject(WITHOUT_REST);
    expect(r.withoutMarked.activation).toMatchObject(WITHOUT_MARKED.activation);
  });

  it("the two numbers checked by hand on the dev branch read as they should", async () => {
    const { d } = await seededAsNeonOwner();
    const text = bothReportsText(await reports(d));
    expect(text).toContain("Jobs started: 59 (month closes 10, chat turns 19, MCP calls 30)");
    expect(text).toContain("Cost per job, all: 0.037119 USD (2.190000 over 59 job(s))");
  });
});

describe("the rolled-back run on the dev branch", () => {
  it("gives the same report and leaves nothing behind", async () => {
    const { d, q } = await db();
    const c = await d.ownerPool.connect();
    let out: Awaited<ReturnType<typeof madeUpReportRolledBack>>;
    try {
      out = await madeUpReportRolledBack(c, read);
    } finally {
      c.release();
    }
    expect(out.jobs).toBe(100);
    expect(out.partAddedInside).toBe(false);
    expect(out.reports.all).toMatchObject(ALL_REST);
    expect(out.reports.withoutMarked).toMatchObject(WITHOUT_REST);
    expect(out.leftAfter).toBe(0);
    for (const t of ["usage_jobs", "usage", "usage_job_entries", "usage_outcomes", "usage_months_signed", "usage_nudges", "door_firms"]) {
      expect((await q(`SELECT count(*)::int AS n FROM ${t}`))[0]!.n, t).toBe(0);
    }
  });

  it("on a branch with only the first usage part (as staging has now), adds the second inside the transaction, and that goes too", async () => {
    const { d, q } = await db();
    // Take the second part away again, to stand for the dev branch before it is added.
    await q(`DROP TABLE usage_nudges; DROP POLICY usage_report_reads_marks ON door_firms;
             ALTER TABLE door_firms DROP COLUMN student_or_friend; ALTER TABLE usage_jobs DROP COLUMN started_by; ALTER TABLE usage_job_entries DROP COLUMN proposed_at`);
    const c = await d.ownerPool.connect();
    let out: Awaited<ReturnType<typeof madeUpReportRolledBack>>;
    try {
      out = await madeUpReportRolledBack(c, read);
    } finally {
      c.release();
    }
    expect(out.partAddedInside).toBe(true);
    expect(out.reports.all).toMatchObject(ALL_REST);
    expect(out.leftAfter).toBe(0);
    expect((await q("SELECT to_regclass('public.usage_nudges') AS t"))[0]!.t).toBeNull();
    expect((await q("SELECT count(*)::int AS n FROM information_schema.columns WHERE table_name = 'door_firms' AND column_name = 'student_or_friend'"))[0]!.n).toBe(0);
  });
});

// Assumed by Claude:
// - toMatchObject is used so the activation rule's words, checked in full in weekly-report.node.ts, are not repeated here.
