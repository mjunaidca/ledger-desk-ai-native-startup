// Step 25, item 4: runs the weekly report (src/usage/weekly-report.sql) and says it in words. Used by
// scripts/weekly-report-run.ts and by test/native/weekly-report.node.ts. It runs in a read-only transaction as
// usage_reporter, a role that reads the five usage tables and nothing else, never as the Worker's role.
// No imports from the rest of the product: the script bundles only this file.

/** What the report says when no activation rule is set (usage_activation_rule() returns null). The founder chose one on 19 December 2026. */
/** Step 26 (the founder's brief, 19 December 2026): the label on every rehearsal file, log row and report line. */
export const REHEARSAL_LABEL = "Rehearsal with an AI-played client, not a pilot";
export const ACTIVATION_NOT_CHOSEN = "activation: definition not chosen yet (founder decides in venture/docs/metrics.md)";

type Kind = "all" | "month_close" | "chat_turn" | "mcp_call";
export interface WeeklyReport {
  weekFrom: string;
  weekTo: string;
  activeFirms: number;
  /** firms: newly activated in the week; firmsToDate: activated by the week's end. Null while no rule is chosen. */
  activation: { rule: string | null; firms: number | null; firmsToDate: number | null; label: string };
  jobs: Record<Kind, number>;
  modelCalls: number;
  callsWithoutAJob: number;
  spendInWeek: Array<{ currency: string; all: string; counted: string }>;
  costPerJob: Array<{ currency: string; kind: Kind; jobs: number; cost: string; perJob: string | null }>;
  autonomy: { withOutcome: number; accepted: number; corrected: number; acceptedShare: string | null; reviewMinutesMedian: string | null; reviewMinutesMean: string | null; reviewMinutesUnknown: number; reviewUnder2: number; rules: string[] };
  jobsWithoutOutcome: number;
  retention: Array<{ cohort: string; firms: number; active: Array<{ week: string; firms: number }> }>;
  /** Firms the founder marked as their students' or friends' (read from the firm record when the report runs). */
  markedFirms: number;
  /** Jobs on the made-up sample clients in the week: shown, never counted. */
  sampleJobsLeftOut: number;
  /** Step 26: firms the founder marked as rehearsals (an AI-played client, never a pilot), left out of every number. */
  rehearsalFirms: number;
  /** Step 26: the rehearsal firms' jobs started in the week, left out. */
  rehearsalJobsLeftOut: number;
  /** Day 7 (the founder, 19 December 2026, change A the same day): entries in both the firm's first month-end week (the last 7 days of the month of its first job) and the 7 days after. */
  day7: { thisWeek: { measured: number; retained: number }; soFar: { measured: number; retained: number } };
  /** Day 30 (the founder, 19 December 2026): month two started by a person at the firm, with no nudge since month one. */
  day30: { thisWeek: number; soFar: number; afterANudge: number; bySystem: number; starterUnknown: number };
  /** The founder's change B (19 December 2026): activated firms with no activity of a person's in the 14 days before the week's end. Null when no activation rule is chosen. */
  quiet14Days: string[] | null;
}
/** The report twice, as the founder asked: every firm, and without the firms marked as students' or friends'. */
export interface WeeklyReports {
  all: WeeklyReport;
  withoutMarked: WeeklyReport;
}

/** A connection that can run one query at a time, such as a pg client. */
export interface ReportClient {
  query(text: string, params?: unknown[]): Promise<{ rows: Array<Record<string, unknown>> }>;
}

/** The Monday a week starts, checked. */
export function checkMonday(week: string): string {
  const day = /^\d{4}-\d{2}-\d{2}$/.test(week) ? new Date(`${week}T00:00:00Z`) : null;
  if (!day || Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== week) throw new Error(`"${week}" is not a date written as YYYY-MM-DD.`);
  if (day.getUTCDay() !== 1) throw new Error(`A week starts on a Monday; ${week} is not one.`);
  return week;
}
/** The Monday of the last week that has ended (in UTC) at `now`. */
export function lastFullWeek(now: Date): string {
  const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const sinceMonday = (day.getUTCDay() + 6) % 7;
  return new Date(day.getTime() - (sinceMonday + 7) * 86_400_000).toISOString().slice(0, 10);
}

/** Runs the report for the week starting `week`, read only, as usage_reporter: every firm, or without the marked ones. */
export async function runWeeklyReport(client: ReportClient, sql: string, week: string, leaveOutMarked = false): Promise<WeeklyReport> {
  return asReporter(client, week, async () => shape((await client.query(sql, [week, leaveOutMarked])).rows[0]?.report as Record<string, unknown>));
}

/** Both halves of the report in one read-only transaction, so they describe the same moment. */
export async function runWeeklyReports(client: ReportClient, sql: string, week: string): Promise<WeeklyReports> {
  return asReporter(client, week, () => runReportsNow(client, sql, week));
}

/**
 * Both halves inside a transaction the caller has opened and already switched to usage_reporter. Only the made-up run
 * on the dev branch uses this directly (scripts/made-up-hundred-jobs.ts), because its transaction is rolled back.
 */
export async function runReportsNow(client: ReportClient, sql: string, week: string): Promise<WeeklyReports> {
  checkMonday(week);
  return {
    all: shape((await client.query(sql, [week, false])).rows[0]?.report as Record<string, unknown>),
    withoutMarked: shape((await client.query(sql, [week, true])).rows[0]?.report as Record<string, unknown>),
  };
}

export async function asReporter<T>(client: ReportClient, week: string, fn: () => Promise<T>): Promise<T> {
  checkMonday(week);
  await client.query("BEGIN TRANSACTION READ ONLY");
  try {
    // Found on staging, 19 December 2026: through Neon's pooler a connection can arrive with row security switched off
    // by an earlier session. The report reads through the reporting role's policy, so it switches it on for itself.
    await client.query("SET LOCAL row_security = on");
    await client.query("SET LOCAL ROLE usage_reporter");
    const out = await fn();
    await client.query("COMMIT");
    return out;
  } catch (e) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw e;
  }
}

function shape(r: Record<string, any>): WeeklyReport {
  const rule = (r.activation?.rule as string | null) ?? null;
  const n = (x: unknown) => Number(x);
  return {
    weekFrom: r.week_from,
    weekTo: r.week_to,
    activeFirms: n(r.active_firms),
    activation: { rule, firms: rule === null ? null : n(r.activation.firms), firmsToDate: rule === null ? null : n(r.activation.firms_to_date), label: rule === null ? ACTIVATION_NOT_CHOSEN : `activation: ${rule}` },
    jobs: { all: n(r.jobs.all), month_close: n(r.jobs.month_close), chat_turn: n(r.jobs.chat_turn), mcp_call: n(r.jobs.mcp_call) },
    modelCalls: n(r.model_calls),
    callsWithoutAJob: n(r.calls_without_a_job),
    spendInWeek: (r.spend_in_week as any[]).map((s) => ({ currency: s.currency, all: s.all, counted: s.counted })),
    costPerJob: (r.cost_per_job as any[]).map((c) => ({ currency: c.currency, kind: c.kind, jobs: n(c.jobs), cost: c.cost, perJob: c.per_job ?? null })),
    autonomy: {
      withOutcome: n(r.autonomy.with_outcome), accepted: n(r.autonomy.accepted), corrected: n(r.autonomy.corrected),
      acceptedShare: r.autonomy.accepted_share ?? null, reviewMinutesMedian: r.autonomy.review_minutes_median ?? null,
      reviewMinutesMean: r.autonomy.review_minutes_mean ?? null, reviewMinutesUnknown: n(r.autonomy.review_minutes_unknown), reviewUnder2: n(r.autonomy.review_under_2), rules: r.autonomy.rules ?? [],
    },
    jobsWithoutOutcome: n(r.jobs_without_outcome),
    retention: (r.retention as any[]).map((c) => ({ cohort: c.cohort, firms: n(c.firms), active: (c.active as any[]).map((a) => ({ week: a.week, firms: n(a.firms) })) })),
    markedFirms: n(r.marked_firms),
    sampleJobsLeftOut: n(r.sample_jobs_left_out),
    rehearsalFirms: n(r.rehearsal_firms),
    rehearsalJobsLeftOut: n(r.rehearsal_jobs_left_out),
    day7: {
      thisWeek: { measured: n(r.day7.this_week.measured), retained: n(r.day7.this_week.retained) },
      soFar: { measured: n(r.day7.so_far.measured), retained: n(r.day7.so_far.retained) },
    },
    quiet14Days: r.quiet_14_days ?? null,
    day30: { thisWeek: n(r.day30.this_week), soFar: n(r.day30.so_far), afterANudge: n(r.day30.after_a_nudge), bySystem: n(r.day30.by_system), starterUnknown: n(r.day30.starter_unknown) },
  };
}

/** The report in plain words, for the founder's terminal. */
export function reportText(r: WeeklyReport): string {
  const out: string[] = [];
  out.push(`Ledger Desk weekly report: ${r.weekFrom} to ${r.weekTo} (UTC)`);
  out.push(`Active firms: ${r.activeFirms}`);
  out.push(r.activation.rule === null ? r.activation.label : `${r.activation.label}: ${r.activation.firms} firm(s) activated this week, ${r.activation.firmsToDate} so far`);
  const d7 = r.day7;
  out.push(`Day 7 (entries in both the firm's first month-end week, the last 7 days of the month of its first job, and the 7 days after): ${d7.thisWeek.retained} of ${d7.thisWeek.measured} firms whose week 2 ended this week; ${d7.soFar.retained} of ${d7.soFar.measured} so far`);
  const d30 = r.day30;
  out.push(`Day 30 (month two started by a person at the firm, no nudge since month one): ${d30.thisWeek} this week, ${d30.soFar} so far; not counted: ${d30.afterANudge} after a nudge, ${d30.bySystem} started by the system, ${d30.starterUnknown} starter not recorded`);
  const q = r.quiet14Days;
  out.push(`Activated firms quiet for 14 days (ask by hand: "busy, or not useful?"): ${q === null ? "no activation rule chosen" : q.length ? `${q.length}: ${q.join(", ")}` : "none"}`);
  out.push(`Jobs started: ${r.jobs.all} (month closes ${r.jobs.month_close}, chat turns ${r.jobs.chat_turn}, MCP calls ${r.jobs.mcp_call})`);
  out.push(`Model calls made: ${r.modelCalls}${r.callsWithoutAJob ? ` (${r.callsWithoutAJob} with no job row: a worker stopped before sending it)` : ""}`);
  for (const s of r.spendInWeek) out.push(`Spent on models: ${s.all} ${s.currency} (counted by the budget: ${s.counted} ${s.currency})`);
  if (r.costPerJob.length === 0) out.push("Cost per job: no model calls in this week's jobs");
  for (const c of r.costPerJob) out.push(`Cost per job, ${c.kind.replace("_", " ")}: ${c.perJob ?? "no jobs"} ${c.currency} (${c.cost} over ${c.jobs} job(s))`);
  const a = r.autonomy;
  out.push(a.withOutcome === 0
    ? "Accepted without correction: no job's outcome was decided this week"
    : `Accepted without correction: ${a.accepted} of ${a.withOutcome} (${a.acceptedShare}); corrected ${a.corrected}; rule ${a.rules.join(", ")}`);
  out.push(`Review minutes: median ${a.reviewMinutesMedian ?? "unknown"}, mean ${a.reviewMinutesMean ?? "unknown"}${a.reviewMinutesUnknown ? ` (${a.reviewMinutesUnknown} unknown)` : ""}`);
  out.push(`Reviewed in under 2 minutes (rubber stamp): ${a.reviewUnder2} of ${a.withOutcome}`);
  out.push(`This week's jobs with no outcome yet: ${r.jobsWithoutOutcome} (undecided, or they proposed no entry)`);
  out.push("Retention by weekly cohort (firms active each week):");
  for (const c of r.retention) out.push(`  ${c.cohort} (${c.firms}): ${c.active.map((w) => `${w.week} ${w.firms}`).join(", ")}`);
  out.push(`Sample clients' jobs left out this week: ${r.sampleJobsLeftOut}`);
  // Step 26: the words every rehearsal carries, so the report can never be read as counting a pilot.
  out.push(`Rehearsal firms left out of every number (${REHEARSAL_LABEL}): ${r.rehearsalFirms}, with ${r.rehearsalJobsLeftOut} jobs this week`);
  return out.join("\n");
}

/** Both halves in words: every firm, then the same without the firms marked as the founder's students' or friends'. */
export function bothReportsText(r: WeeklyReports): string {
  const head = `Without students' and friends' firms (${r.all.markedFirms} marked):`;
  if (r.all.markedFirms === 0) return `${reportText(r.all)}\n\n${head} none is marked, so the same as above.`;
  // The second half's first line repeats the week, so it is left out.
  return `${reportText(r.all)}\n\n${head}\n${reportText(r.withoutMarked).split("\n").slice(1).join("\n")}`;
}

// Assumed by Claude:
// - The connection's login is the dev branch's owner, which the migration made a member of usage_reporter. The
//   Worker's login is not a member and cannot run this.
// - Weeks are in UTC and start on Monday, the same as Postgres's date_trunc('week').
// - Day 30's "started by the system" covers the schedule and a start from outside (a web event); the case file
//   records a person's start only (src/month/start.ts).
// - Activation (the founder's rule, 19 December 2026) shows two numbers: firms newly activated in the week, and firms
//   activated by the week's end. The second was Claude's addition, so a quiet week does not read as no activation.
