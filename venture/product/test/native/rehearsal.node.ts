// Step 26, item 6 of the founder's brief (19 December 2026): rehearsal firms. A firm the founder marks `rehearsal`
// is run with an AI-played client, never a pilot, so the weekly report and metrics.md's counts leave it out of EVERY
// number, in both runs (all firms, and without students' and friends' firms), and say how much was left out.
// Only the founder marks a firm (scripts/founder-marks.sh, as the database's owner); the Worker cannot.
// Written before src/usage/schema-3.sql and the report's change, and seen failing first. Everything is made up.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { PARTS, setUpDatabase } from "../../src/db/dev-setup";
import { firmsAndMarks, markRehearsal } from "../../src/usage/founder-marks";
import { bothReportsText, runWeeklyReports } from "../../src/usage/weekly-report";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
type Q = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;
const open: Db[] = [];
afterEach(async () => {
  for (const d of open.splice(0)) await d.close();
});
const read = (path: string) => readFileSync(decodeURIComponent(new URL(`../../${path}`, import.meta.url).pathname), "utf8");
const REPORT_SQL = read("src/usage/weekly-report.sql");
const PART = "rehearsal firms (step 26)";
const LABEL = "Rehearsal with an AI-played client, not a pilot";
const WEEK = "2026-12-14";

let n = 0;
async function db() {
  const d = await freshLedger();
  open.push(d);
  const q: Q = (text, params) => d.ownerPool.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  const names = { worker: `t_hw_${process.pid}_${++n}`, auth: `t_ha_${process.pid}_${n}` };
  await setUpDatabase(q, read, {}, names);
  return { d, q, names };
}
async function owner<T>(d: Db, fn: (c: { query: (t: string, p?: unknown[]) => Promise<{ rows: Array<Record<string, unknown>> }> }) => Promise<T>): Promise<T> {
  const c = await d.ownerPool.connect();
  try {
    return await fn(c);
  } finally {
    c.release();
  }
}
async function reports(d: Db) {
  return owner(d, (c) => runWeeklyReports(c, REPORT_SQL, WEEK));
}

// Three made-up firms, each with a chat turn and a month signed in the report's week (Monday 14 to Monday 21 December
// 2026). f-real is an ordinary firm; f-friend is a student's or friend's; f-rehearsal is a rehearsal. Worked out by hand:
//   all firms:            active 2 (real, friend), jobs 4, activation 2, model calls 2, rehearsal jobs left out 2
//   without the marked:   active 1 (real),         jobs 2, activation 1, model calls 1
const SEED = `
INSERT INTO door_firms (firm_id, exception_limit, student_or_friend) VALUES
  ('f-real', '1000.00', false), ('f-friend', '1000.00', true), ('f-rehearsal', '1000.00', false);
INSERT INTO usage_jobs (firm_id, correlation_id, kind, client_id, month, what, started_at, started_by) VALUES
  ('f-real',      'real-chat', 'chat_turn',   'c1', '2026-11', NULL, '2026-12-15 10:00Z', NULL),
  ('f-real',      'real-m1',   'month_close', 'c1', '2026-11', NULL, '2026-12-15 11:00Z', 'person'),
  ('f-friend',    'fr-chat',   'chat_turn',   'c1', '2026-11', NULL, '2026-12-16 10:00Z', NULL),
  ('f-friend',    'fr-m1',     'month_close', 'c1', '2026-11', NULL, '2026-12-16 11:00Z', 'person'),
  ('f-rehearsal', 'rh-chat',   'chat_turn',   'copperleaf', '2026-10', NULL, '2026-12-17 10:00Z', NULL),
  ('f-rehearsal', 'rh-m1',     'month_close', 'copperleaf', '2026-10', NULL, '2026-12-17 11:00Z', 'person');
INSERT INTO usage (firm_id, call_id, correlation_id, job_kind, client_id, model, provider, tokens_in, tokens_out, cache_read_tokens, cache_write_tokens, cost, currency, budget_month, counted, called_at) VALUES
  ('f-real',      'call-real',   'real-m1', 'month_close', 'c1',         'claude-sonnet-5-5', 'anthropic', 1000, 100, 0, 0, 0.003000, 'USD', '2026-12', true, '2026-12-15 11:05Z'),
  ('f-friend',    'call-friend', 'fr-m1',   'month_close', 'c1',         'claude-sonnet-5-5', 'anthropic', 1000, 100, 0, 0, 0.003000, 'USD', '2026-12', true, '2026-12-16 11:05Z'),
  ('f-rehearsal', 'call-rh',     'rh-m1',   'month_close', 'copperleaf', 'claude-sonnet-5-5', 'anthropic', 1000, 100, 0, 0, 0.003000, 'USD', '2026-12', true, '2026-12-17 11:05Z');
INSERT INTO usage_outcomes (firm_id, correlation_id, client_id, outcome, entries, corrected_entries, review_minutes, decided_at, rule, outcome_key, written_at) VALUES
  ('f-real',      'real-m1', 'c1',         'accepted', 1, 0, 10.00, '2026-12-15 12:00Z', 'default-2026-12-19', 'o-real', '2026-12-15 12:01Z'),
  ('f-rehearsal', 'rh-m1',   'copperleaf', 'accepted', 1, 0,  1.00, '2026-12-17 12:00Z', 'default-2026-12-19', 'o-rh',   '2026-12-17 12:01Z');
INSERT INTO usage_months_signed (firm_id, client_id, month, correlation_id, signed_at, open_items, self_confirmed, sample) VALUES
  ('f-real',      'c1',         '2026-11', 'real-m1', '2026-12-15 13:00Z', 0, false, false),
  ('f-friend',    'c1',         '2026-11', 'fr-m1',   '2026-12-16 13:00Z', 0, false, false),
  ('f-rehearsal', 'copperleaf', '2026-10', 'rh-m1',   '2026-12-17 13:00Z', 2, true,  false);
`;

describe("rehearsal firms (step 26): never a pilot, never counted", () => {
  it("the part is in the set-up, after the usage parts, and adds a mark that is off by default", async () => {
    const names = PARTS.map((p) => p.name);
    expect(names).toContain(PART);
    expect(names.indexOf(PART)).toBeGreaterThan(names.indexOf("students' and friends' firms, nudges, who started a month and when an entry was proposed (step 25)"));
    const { q } = await db();
    await q("INSERT INTO door_firms (firm_id, exception_limit) VALUES ('f-new', '1000.00')");
    expect((await q("SELECT rehearsal FROM door_firms WHERE firm_id = 'f-new'"))[0]?.rehearsal).toBe(false);
  });

  it("the Worker's role cannot mark a firm, even its own; the report's role reads the mark", async () => {
    const { d, q } = await db();
    await q("INSERT INTO door_firms (firm_id, exception_limit) VALUES ('f-own', '1000.00')");
    const tried = await d.asAppOfFirm("UPDATE door_firms SET rehearsal = true WHERE firm_id = 'f-own'", [], "f-own");
    expect(tried.ok).toBe(false);
    expect(tried.error).toMatch(/permission denied/);
    const seen = await owner(d, async (c) => {
      await c.query("BEGIN TRANSACTION READ ONLY");
      await c.query("SET LOCAL ROLE usage_reporter");
      const r = (await c.query("SELECT firm_id, rehearsal FROM door_firms")).rows;
      await c.query("ROLLBACK");
      return r;
    });
    expect(seen).toEqual([{ firm_id: "f-own", rehearsal: false }]);
  });

  it("the founder marks and unmarks a rehearsal firm; the list shows it", async () => {
    const { d, q } = await db();
    await q("INSERT INTO door_firms (firm_id, exception_limit) VALUES ('f-a', '1000.00'), ('f-b', '1000.00')");
    await owner(d, (c) => markRehearsal(c, "f-a", true));
    expect(await owner(d, (c) => firmsAndMarks(c))).toEqual([
      { firmId: "f-a", name: null, studentOrFriend: false, rehearsal: true },
      { firmId: "f-b", name: null, studentOrFriend: false, rehearsal: false },
    ]);
    await owner(d, (c) => markRehearsal(c, "f-a", false));
    expect((await q("SELECT rehearsal FROM door_firms WHERE firm_id = 'f-a'"))[0]?.rehearsal).toBe(false);
    await expect(owner(d, (c) => markRehearsal(c, "f-none", true))).rejects.toThrow(/No firm with the ID f-none/);
  });

  it("a rehearsal firm is in no number of the report, in either run", async () => {
    const { d, q } = await db();
    await q(SEED);
    const before = await reports(d);
    // Before the mark, the rehearsal firm counts like any other: the test's seed is right.
    expect(before.all.activeFirms).toBe(3);
    await owner(d, (c) => markRehearsal(c, "f-rehearsal", true));
    const { all, withoutMarked } = await reports(d);
    expect([all.activeFirms, withoutMarked.activeFirms]).toEqual([2, 1]);
    expect([all.jobs.all, withoutMarked.jobs.all]).toEqual([4, 2]);
    expect([all.modelCalls, withoutMarked.modelCalls]).toEqual([2, 1]);
    expect([all.activation.firms, withoutMarked.activation.firms]).toEqual([2, 1]);
    expect([all.activation.firmsToDate, withoutMarked.activation.firmsToDate]).toEqual([2, 1]);
    expect(all.autonomy).toMatchObject({ withOutcome: 1, accepted: 1, reviewUnder2: 0 });
    expect(all.retention.reduce((s, c) => s + c.firms, 0)).toBe(2);
    expect(all.spendInWeek).toEqual([{ currency: "USD", all: "0.006000", counted: "0.006000" }]);
    // And it says what it left out.
    expect([all.rehearsalFirms, withoutMarked.rehearsalFirms]).toEqual([1, 1]);
    expect(all.rehearsalJobsLeftOut).toBe(2);
  });

  it("says so in words, with the label every rehearsal carries", async () => {
    const { d, q } = await db();
    await q(SEED);
    await owner(d, (c) => markRehearsal(c, "f-rehearsal", true));
    const text = bothReportsText(await reports(d));
    expect(text).toContain(`Rehearsal firms left out of every number (${LABEL}): 1, with 2 jobs this week`);
    expect(text).toContain("Active firms: 2");
  });
});

// Assumed by Claude:
// - A rehearsal firm's sample-client jobs are counted once, as the rehearsal's (left out either way).
// - The report reads the mark each time it runs, like the students' and friends' mark, so a firm marked late is left
//   out of its past weeks too.
