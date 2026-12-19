// Step 25, item 4: runs the weekly report (src/usage/weekly-report.sql) and says it in words. Used by
// scripts/weekly-report-run.ts and by test/native/weekly-report.node.ts. It runs in a read-only transaction as
// usage_reporter, a role that reads the five usage tables and nothing else, never as the Worker's role.
// No imports from the rest of the product: the script bundles only this file.

/** What the report says when no activation rule is set (usage_activation_rule() returns null). The founder chose one on 19 December 2026. */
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
  autonomy: { withOutcome: number; accepted: number; corrected: number; acceptedShare: string | null; reviewMinutesMedian: string | null; reviewMinutesMean: string | null; reviewMinutesUnknown: number; rules: string[] };
  jobsWithoutOutcome: number;
  retention: Array<{ cohort: string; firms: number; active: Array<{ week: string; firms: number }> }>;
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

/** Runs the report for the week starting `week`, read only, as usage_reporter. */
export async function runWeeklyReport(client: ReportClient, sql: string, week: string): Promise<WeeklyReport> {
  checkMonday(week);
  await client.query("BEGIN TRANSACTION READ ONLY");
  try {
    // Found on staging, 19 December 2026: through Neon's pooler a connection can arrive with row security switched off
    // by an earlier session. The report reads through the reporting role's policy, so it switches it on for itself.
    await client.query("SET LOCAL row_security = on");
    await client.query("SET LOCAL ROLE usage_reporter");
    const row = (await client.query(sql, [week])).rows[0];
    await client.query("COMMIT");
    return shape(row?.report as Record<string, unknown>);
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
      reviewMinutesMean: r.autonomy.review_minutes_mean ?? null, reviewMinutesUnknown: n(r.autonomy.review_minutes_unknown), rules: r.autonomy.rules ?? [],
    },
    jobsWithoutOutcome: n(r.jobs_without_outcome),
    retention: (r.retention as any[]).map((c) => ({ cohort: c.cohort, firms: n(c.firms), active: (c.active as any[]).map((a) => ({ week: a.week, firms: n(a.firms) })) })),
  };
}

/** The report in plain words, for the founder's terminal. */
export function reportText(r: WeeklyReport): string {
  const out: string[] = [];
  out.push(`Ledger Desk weekly report: ${r.weekFrom} to ${r.weekTo} (UTC)`);
  out.push(`Active firms: ${r.activeFirms}`);
  out.push(r.activation.rule === null ? r.activation.label : `${r.activation.label}: ${r.activation.firms} firm(s) activated this week, ${r.activation.firmsToDate} so far`);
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
  out.push(`This week's jobs with no outcome yet: ${r.jobsWithoutOutcome} (undecided, or they proposed no entry)`);
  out.push("Retention by weekly cohort (firms active each week):");
  for (const c of r.retention) out.push(`  ${c.cohort} (${c.firms}): ${c.active.map((w) => `${w.week} ${w.firms}`).join(", ")}`);
  return out.join("\n");
}

// Assumed by Claude:
// - The connection's login is the dev branch's owner, which the migration made a member of usage_reporter. The
//   Worker's login is not a member and cannot run this.
// - Weeks are in UTC and start on Monday, the same as Postgres's date_trunc('week').
// - Activation (the founder's rule, 19 December 2026) shows two numbers: firms newly activated in the week, and firms
//   activated by the week's end. The second was Claude's addition, so a quiet week does not read as no activation.
