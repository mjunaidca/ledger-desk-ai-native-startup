// Step 25 (the founder's Done when): the weekly report on 100 made-up jobs. MADE-UP DATA ONLY: ten invented firms
// ("made-up-firm-01" to "-10"), invented clients, amounts at src/prices.ts's claude-sonnet-5-5 list price ($2 in,
// $10 out per million tokens). No model is called; the "model calls" are rows written here.
// Used by test/native/hundred-jobs.node.ts (every number checked by hand) and by scripts/made-up-report-on-dev.sh,
// which writes them on the dev branch inside one transaction and rolls it back, so nothing stays.
//
// The report's week: Monday 2026-12-07 to Monday 2026-12-14 (UTC). Every firm i (1 to 10) has ten jobs, at hour 9 + i:
//   chat-1 24 Nov (its first job), chat-2 26 Nov, month-1 25 Nov (October, client a, started by a person),
//   chat-3 2 Dec, chat-4 8 Dec, chat-5 9 Dec, mcp-1 9 Dec, mcp-2 10 Dec, mcp-3 11 Dec, month-2 10 Dec.
//   month-2: firms 1-6 November (started by a person), 7 November (the system), 8 November (starter not recorded),
//            9 and 10 October for client b (the same month again: no month two).
//   Firm 9's chat-5 is on the made-up sample client: left out of every number.
//   Calls: one per chat turn ($0.010000: 4,000 in + 200 out), four per month close ($0.050000 each: 20,000 in + 1,000
//   out), none for an MCP call (a tool call calls no model).
//   Entries: month-1 proposes 2 on 25 Nov (week 1); chat-3 proposes 1 on 2 Dec (week 2) for firms 1-6; month-2 2 on 10 Dec.
//   Outcomes: month-1 decided 8 Dec 12:00, accepted for firms 1-8 and corrected for 9 and 10; review 1.5 minutes for
//   firms 1-3 (rubber stamps), 30 for the rest. chat-3's outcomes were decided on 2 Dec (not the week's).
//   Signed: month-1 of firms 1-7 on 8 Dec (firm 2 with an open item, firm 5 by a self-confirmed reviewer); firm 9's sample.
//   Nudges: firm 6 on 3 Dec (between its months); firm 1 on 20 Nov (before month one: not a nudge for month two).
//   Marked as the founder's students' or friends': firms 3 and 10.
import type { OwnerClient } from "../src/usage/founder-marks";
import { runReportsNow, type WeeklyReports } from "../src/usage/weekly-report";

export const MADE_UP_WEEK = "2026-12-07";
export const MADE_UP_PREFIX = "made-up-firm-";
const RULE = "default-2026-12-19";
const at = (day: string, hour: number, minute = 0) => `${day}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00.000Z`;

/** Writes the 100 jobs. Call inside a transaction: each firm is set before its rows, so an owner the walls hold can write them too. */
export async function seedHundredJobs(c: OwnerClient): Promise<{ jobs: number }> {
  let jobs = 0;
  for (let i = 1; i <= 10; i++) {
    const firm = `${MADE_UP_PREFIX}${String(i).padStart(2, "0")}`;
    const h = 9 + i;
    const a = "made-up-client-a";
    await c.query("SELECT set_config('app.firm_id', $1, true)", [firm]);
    await c.query("INSERT INTO door_firms (firm_id, exception_limit, student_or_friend) VALUES ($1, '1000.00', $2)", [firm, i === 3 || i === 10]);

    const job = async (name: string, kind: string, client: string, month: string | null, startedAt: string, startedBy: string | null = null, what: string | null = null) => {
      await c.query(
        "INSERT INTO usage_jobs (firm_id, correlation_id, kind, client_id, month, what, started_at, started_by) VALUES ($1, $2, $3, $4, $5, $6, $7::timestamptz, $8)",
        [firm, `${firm}-${name}`, kind, client, month, what, startedAt, startedBy],
      );
      jobs++;
    };
    const call = async (name: string, n: number, kind: string, client: string, calledAt: string, tokensIn: number, tokensOut: number, cost: string) => {
      await c.query(
        `INSERT INTO usage (firm_id, call_id, correlation_id, job_kind, client_id, model, provider, tokens_in, tokens_out, cache_read_tokens, cache_write_tokens, cost, currency, budget_month, counted, called_at)
         VALUES ($1, $2, $3, $4, $5, 'claude-sonnet-5-5', 'anthropic', $6, $7, 0, 0, $8::numeric, 'USD', to_char($9::timestamptz AT TIME ZONE 'UTC', 'YYYY-MM'), true, $9::timestamptz)`,
        [firm, `${firm}-${name}:c${n}`, `${firm}-${name}`, kind, client, tokensIn, tokensOut, cost, calledAt],
      );
    };
    const entry = (name: string, p: string, client: string, month: string, proposedAt: string) =>
      c.query("INSERT INTO usage_job_entries (firm_id, correlation_id, proposal_id, client_id, month, proposed_at) VALUES ($1, $2, $3, $4, $5, $6::timestamptz)", [firm, `${firm}-${name}`, `${firm}-${p}`, client, month, proposedAt]);

    // Chat turns: one model call each, a minute after the turn starts.
    const chats: Array<[string, string]> = [["chat-1", "2026-11-24"], ["chat-2", "2026-11-26"], ["chat-3", "2026-12-02"], ["chat-4", "2026-12-08"], ["chat-5", "2026-12-09"]];
    for (const [name, day] of chats) {
      const client = i === 9 && name === "chat-5" ? "mock_sample" : a;
      await job(name, "chat_turn", client, "2026-11", at(day, h));
      await call(name, 1, "chat_turn", client, at(day, h, 1), 4000, 200, "0.010000");
    }
    // MCP calls: no model call.
    for (const [name, day] of [["mcp-1", "2026-12-09"], ["mcp-2", "2026-12-10"], ["mcp-3", "2026-12-11"]] as const) {
      await job(name, "mcp_call", a, "2026-11", at(day, h, 30), null, "what_needs_me");
    }
    // Month closes: four model calls each.
    await job("month-1", "month_close", a, "2026-10", at("2026-11-25", h), "person");
    const second = i <= 8 ? { client: a, month: "2026-11", by: i <= 6 ? "person" : i === 7 ? "system" : null } : { client: "made-up-client-b", month: "2026-10", by: "person" };
    await job("month-2", "month_close", second.client, second.month, at("2026-12-10", h), second.by);
    for (const [name, day, client] of [["month-1", "2026-11-25", a], ["month-2", "2026-12-10", second.client]] as const) {
      for (let n = 1; n <= 4; n++) await call(name, n, "month_close", client, at(day, h, n), 20000, 1000, "0.050000");
    }

    // Entries the AI proposed, when they were proposed.
    await entry("month-1", "p-m1-1", a, "2026-10", at("2026-11-25", h, 5));
    await entry("month-1", "p-m1-2", a, "2026-10", at("2026-11-25", h, 5));
    if (i <= 6) await entry("chat-3", "p-c3-1", a, "2026-11", at("2026-12-02", h, 1));
    await entry("month-2", "p-m2-1", second.client, second.month, at("2026-12-10", h, 5));
    await entry("month-2", "p-m2-2", second.client, second.month, at("2026-12-10", h, 5));

    // Outcomes. month-1's in the week; chat-3's the week before.
    const accepted = i <= 8;
    await c.query(
      `INSERT INTO usage_outcomes (firm_id, correlation_id, client_id, outcome, entries, corrected_entries, review_minutes, decided_at, rule, outcome_key, written_at)
       VALUES ($1, $2, $3, $4, 2, $5, $6::numeric, $7::timestamptz, $8, $9, $10::timestamptz)`,
      [firm, `${firm}-month-1`, a, accepted ? "accepted" : "corrected", accepted ? 0 : 1, i <= 3 ? "1.50" : "30.00", at("2026-12-08", 12), RULE, `${firm}-o-m1`, at("2026-12-08", 12, 1)],
    );
    if (i <= 6) {
      await c.query(
        `INSERT INTO usage_outcomes (firm_id, correlation_id, client_id, outcome, entries, corrected_entries, review_minutes, decided_at, rule, outcome_key, written_at)
         VALUES ($1, $2, $3, 'accepted', 1, 0, 10.00, $4::timestamptz, $5, $6, $7::timestamptz)`,
        [firm, `${firm}-chat-3`, a, at("2026-12-02", h, 30), RULE, `${firm}-o-c3`, at("2026-12-02", h, 31)],
      );
    }
    // Signed client months (activation), and firm 9's sample month (never counted).
    if (i <= 7) {
      await c.query(
        "INSERT INTO usage_months_signed (firm_id, client_id, month, correlation_id, signed_at, open_items, self_confirmed, sample) VALUES ($1, $2, '2026-10', $3, $4::timestamptz, $5, $6, false)",
        [firm, a, `${firm}-month-1`, at("2026-12-08", 13), i === 2 ? 1 : 0, i === 5],
      );
    }
    if (i === 9) {
      await c.query("INSERT INTO usage_months_signed (firm_id, client_id, month, correlation_id, signed_at, open_items, self_confirmed, sample) VALUES ($1, 'mock_sample', '2026-11', $2, $3::timestamptz, 0, false, true)", [firm, `${firm}-sample-month`, at("2026-12-09", 13)]);
    }
    // The founder's nudges.
    if (i === 6) await c.query("INSERT INTO usage_nudges (firm_id, nudged_at) VALUES ($1, $2::timestamptz)", [firm, at("2026-12-03", 9)]);
    if (i === 1) await c.query("INSERT INTO usage_nudges (firm_id, nudged_at) VALUES ($1, $2::timestamptz)", [firm, at("2026-11-20", 9)]);
  }
  return { jobs };
}

/**
 * On the dev branch: one transaction that adds step 25's second part if the branch lacks it, writes the 100 made-up
 * jobs, runs the weekly report both ways as usage_reporter, and is ROLLED BACK, so nothing stays. Then, in a new
 * read-only transaction, counts any made-up firm's rows left (it must be none).
 */
export async function madeUpReportRolledBack(c: OwnerClient, read: (path: string) => string): Promise<{ partAddedInside: boolean; jobs: number; reports: WeeklyReports; leftAfter: number }> {
  let out: { partAddedInside: boolean; jobs: number; reports: WeeklyReports } | undefined;
  await c.query("BEGIN");
  try {
    await c.query("SET LOCAL row_security = on");
    const there = (await c.query("SELECT to_regclass('public.usage_nudges') IS NOT NULL AS there")).rows[0]?.there === true;
    if (!there) await c.query(read("src/usage/schema-2.sql"));
    const { jobs } = await seedHundredJobs(c);
    await c.query("SELECT set_config('app.firm_id', '', true)");
    await c.query("SET LOCAL ROLE usage_reporter");
    const reports = await runReportsNow(c, read("src/usage/weekly-report.sql"), MADE_UP_WEEK);
    out = { partAddedInside: !there, jobs, reports };
  } finally {
    // Always: the made-up rows, and the part if it was added here, never stay.
    await c.query("ROLLBACK");
  }
  await c.query("BEGIN TRANSACTION READ ONLY");
  let leftAfter: number;
  try {
    await c.query("SET LOCAL row_security = on");
    await c.query("SET LOCAL ROLE usage_reporter");
    leftAfter = Number((await c.query(`SELECT (SELECT count(*) FROM usage_jobs WHERE firm_id LIKE '${MADE_UP_PREFIX}%') + (SELECT count(*) FROM usage WHERE firm_id LIKE '${MADE_UP_PREFIX}%') AS n`)).rows[0]?.n);
  } finally {
    await c.query("ROLLBACK");
  }
  return { ...out!, leftAfter };
}

// Assumed by Claude:
// - The week before 2026-12-14 holds no real usage row on the dev branch: the usage tables were added there on
//   19 December 2026, so the report for 2026-12-07 shows the made-up jobs alone.
// - Adding the second part inside the rolled-back transaction holds a lock on door_firms, usage_jobs and
//   usage_job_entries for the few seconds the run takes. Staging has no users.
