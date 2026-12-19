// Step 26, item 3: the founder's weekly read of the feedback items (src/feedback/schema.sql), every firm's, grouped by
// kind. Used by scripts/feedback-week-run.ts and test/native/feedback.node.ts. Like the weekly report it runs in a
// read-only transaction as usage_reporter, with row security switched on for itself, and never as the Worker's role.
// No item says who sent it, so there is no name to print.
import { checkMonday, REHEARSAL_LABEL, type ReportClient } from "../usage/weekly-report";
import { FEEDBACK_KINDS, type FeedbackKind } from "./feedback";

export interface FeedbackWeek {
  weekFrom: string;
  weekTo: string;
  /** `rehearsal`: the firm is marked as an AI-played rehearsal (step 26), so its words are never read as a real firm's. */
  items: Array<{ kind: FeedbackKind; firmId: string; rehearsal: boolean; correlationId: string | null; description: string; createdAt: string }>;
}

/** The items created in the week starting `week` (a Monday, UTC), in the order of FEEDBACK_KINDS and then by time. */
export async function runFeedbackWeek(client: ReportClient, week: string): Promise<FeedbackWeek> {
  checkMonday(week);
  await client.query("BEGIN TRANSACTION READ ONLY");
  try {
    // As the weekly report found on staging (19 December 2026): through Neon's pooler a connection can arrive with row
    // security off. The read goes through the report role's policy, so it switches it on for itself.
    await client.query("SET LOCAL row_security = on");
    await client.query("SET LOCAL ROLE usage_reporter");
    const { rows } = await client.query(
      `SELECT i.kind, i.firm_id, coalesce(f.rehearsal, false) AS rehearsal, i.correlation_id, i.description, i.created_at
         FROM feedback_items i LEFT JOIN door_firms f ON f.firm_id = i.firm_id
        WHERE i.created_at >= ($1::date)::timestamp AT TIME ZONE 'UTC' AND i.created_at < ($1::date + 7)::timestamp AT TIME ZONE 'UTC'
        ORDER BY array_position($2::text[], i.kind), i.created_at, i.id`,
      [week, [...FEEDBACK_KINDS]],
    );
    await client.query("COMMIT");
    const to = new Date(Date.parse(`${week}T00:00:00Z`) + 7 * 86_400_000).toISOString().slice(0, 10);
    return {
      weekFrom: week,
      weekTo: to,
      items: rows.map((r) => ({
        kind: String(r.kind) as FeedbackKind,
        firmId: String(r.firm_id),
        rehearsal: r.rehearsal === true,
        correlationId: r.correlation_id === null ? null : String(r.correlation_id),
        description: String(r.description),
        createdAt: new Date(r.created_at as string | Date).toISOString(),
      })),
    };
  } catch (e) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw e;
  }
}

/** The week in words. Each item's words are printed as a quoted string, so a line break or a control code in them stays on one line. */
export function feedbackWeekText(w: FeedbackWeek): string {
  const rehearsals = w.items.filter((i) => i.rehearsal).length;
  const out = [`Feedback for the week ${w.weekFrom} to ${w.weekTo} (UTC, the second date not included): ${w.items.length} ${w.items.length === 1 ? "item" : "items"}${rehearsals ? `, ${rehearsals} of them from rehearsal firms` : ""}.`];
  for (const kind of FEEDBACK_KINDS) {
    const of = w.items.filter((i) => i.kind === kind);
    out.push("", `${kind} (${of.length})`);
    for (const i of of) out.push(`  ${i.createdAt}  firm ${i.firmId}, ${i.correlationId ? `job ${i.correlationId}` : "no job"}: ${JSON.stringify(i.description)}${i.rehearsal ? ` [${REHEARSAL_LABEL}]` : ""}`);
  }
  return out.join("\n");
}

// Assumed by Claude:
// - The week is Monday to Monday in UTC, as the weekly report's (src/usage/weekly-report.ts lastFullWeek).
// - The founder reads firm IDs, not names: a firm's name is on sign-in's own records, which this role cannot read.
