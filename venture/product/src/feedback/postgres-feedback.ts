// Step 26, item 3: feedback items in Postgres (src/feedback/schema.sql), each call in one transaction as the app's role,
// with the firm set for it (src/db/records-connection.ts). No statement here names the firm: the database fills it in
// from app.firm_id, and the wall refuses any row of another firm.
import type { RecordsSql } from "../dsor/records/postgres-store";
import { FEEDBACK_LIST_MOST, type FeedbackItem, type FeedbackKind, type FeedbackStore } from "./feedback";

const iso = (v: unknown) => new Date(v as string | Date).toISOString();

export function postgresFeedback(sql: Pick<RecordsSql, "tx">): FeedbackStore {
  return {
    async job(firmId, correlationId) {
      // Inside the firm's wall: another firm's job reads as no job at all.
      const rows = await sql.tx(firmId, (q) => q("SELECT client_id FROM usage_jobs WHERE correlation_id = $1", [correlationId]));
      if (!rows.length) return null;
      const c = rows[0]!.client_id;
      return { clientId: c === null || c === undefined ? null : String(c) };
    },
    async add(firmId, item) {
      const [r] = await sql.tx(firmId, (q) =>
        q("INSERT INTO feedback_items (kind, correlation_id, description) VALUES ($1, $2, $3) RETURNING id::text AS id, created_at", [item.kind, item.correlationId, item.description]),
      );
      return { id: String(r!.id), createdAt: iso(r!.created_at) };
    },
    async list(firmId, most = FEEDBACK_LIST_MOST) {
      const limit = Math.max(1, Math.min(Math.trunc(most), FEEDBACK_LIST_MOST));
      const rows = await sql.tx(firmId, (q) => q("SELECT id::text AS id, firm_id, kind, correlation_id, description, created_at FROM feedback_items ORDER BY created_at DESC, id DESC LIMIT $1", [limit]));
      return rows.map((r): FeedbackItem => ({
        id: String(r.id),
        firmId: String(r.firm_id),
        kind: String(r.kind) as FeedbackKind,
        correlationId: r.correlation_id === null ? null : String(r.correlation_id),
        description: String(r.description),
        createdAt: iso(r.created_at),
      }));
    },
  };
}

// Assumed by Claude:
// - A usage job is written by the firm's coordinator a moment after the call it counts (src/month/coordinator.ts
//   sendUsage), or later when the database could not be reached; until then its ID is not found here.
