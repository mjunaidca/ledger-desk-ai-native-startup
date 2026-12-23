// Step 33: the activity log, the monthly access list and the clean-up, over the Worker's own connection. Every rule
// (who may read, what may be written, what has expired) is the database's (src/controls/schema.sql); this only asks.
import type { RecordsConnection } from "../db/records-connection";
import type { AccessReview, ActivityRow, Noted } from "./types";

export type { AccessReview, ActivityRow, Noted };

type Tx = Pick<RecordsConnection, "tx">;
const PAGE = 50;
const text = (v: unknown) => (v === null || v === undefined ? null : String(v));
/** The database refuses anyone but the firm's owner; that is an answer (null), and any other error is not. */
const ownerOnly = async <T>(ask: () => Promise<T>): Promise<T | null> => {
  try {
    return await ask();
  } catch (e) {
    if (String((e as Error)?.message).startsWith("OWNER_ONLY")) return null;
    throw e;
  }
};

export function activityLog(sql: Tx) {
  return {
    /** Kept before the thing is shown. If it cannot be kept this throws, and nothing is shown. */
    async note(firmId: string, n: Noted): Promise<void> {
      await sql.tx(firmId, (q) => q("SELECT activity_note($1, $2, $3, $4)", [n.who, n.what, n.clientId ?? null, n.about ?? null]));
    },
    /** One page, newest first, for the firm's owner. Null for anyone else. `older` asks for the next page. */
    async page(firmId: string, who: string, o: { everything: boolean; before?: string }): Promise<{ rows: ActivityRow[]; older?: string } | null> {
      const [at, id] = o.before?.split("|") ?? [];
      return ownerOnly(async () => {
        const got = await sql.tx<Array<Record<string, unknown>>>(firmId, (q) => q("SELECT * FROM activity_page($1, $2, $3::timestamptz, $4, $5)", [who, o.everything, at ?? null, id ?? null, PAGE + 1]));
        const rows = got.slice(0, PAGE).map((r): ActivityRow => ({ id: String(r.id), source: String(r.source) as ActivityRow["source"], at: String(r.at), who: text(r.who), what: String(r.what), clientId: text(r.client_id), about: text(r.about), detail: text(r.detail) }));
        const last = rows.at(-1);
        return { rows, ...(got.length > PAGE && last ? { older: `${last.at}|${last.id}` } : {}) };
      });
    },
  };
}
/**
 * A kept file, for a tool to show. `by` is the person (or the AI preparer) who opens it: kept in the firm's log before
 * the bytes are handed over, and if that fails this throws and nothing is shown. Null for a second part of one opening.
 */
export const notedFile = (firmId: string, note: ActivityLog["note"], read: (clientId: string, name: string) => Promise<Uint8Array | null>) =>
  async (clientId: string, name: string, by: string | null): Promise<Uint8Array | null> => {
    const bytes = await read(clientId, name);
    if (bytes && by !== null) await note(firmId, { who: by, what: "opened_document", clientId, about: name });
    return bytes;
  };
export type ActivityLog = ReturnType<typeof activityLog>;
/** The shape `older` has, so a page's address can carry nothing else. */
export const BEFORE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z\|[a-z]{3,8}:[0-9a-f-]{1,40}$/;

export function accessReviews(sql: Tx) {
  return {
    /** Makes this month's list for one firm; false when it is there already. */
    make: async (firmId: string): Promise<boolean> => (await sql.tx<Array<Record<string, unknown>>>(firmId, (q) => q("SELECT access_review_make() AS made")))[0]?.made === true,
    async latest(firmId: string, who: string): Promise<AccessReview | null> {
      return ownerOnly(async () => {
        const [r] = await sql.tx<Array<Record<string, unknown>>>(firmId, (q) => q("SELECT * FROM access_review_latest($1)", [who]));
        if (!r) return null;
        return { month: String(r.month), madeAt: String(r.made_at), people: r.people as AccessReview["people"], keys: r.keys as AccessReview["keys"], confirmed: r.confirmed_by ? { by: String(r.confirmed_by), at: String(r.confirmed_at) } : null };
      });
    },
    confirm: async (firmId: string, who: string, month: string): Promise<"confirmed" | "already" | "no_list" | "not_owner"> =>
      String((await sql.tx<Array<Record<string, unknown>>>(firmId, (q) => q("SELECT access_review_confirm($1, $2) AS r", [who, month])))[0]?.r) as "confirmed",
  };
}
export type AccessReviews = ReturnType<typeof accessReviews>;

/** Deletes what has expired and answers how many rows went from each table. The database holds the limits. */
export async function cleanUp(sql: Pick<RecordsConnection, "noFirm">): Promise<Record<string, number>> {
  const [r] = await sql.noFirm<Array<Record<string, unknown>>>((q) => q("SELECT retention_run() AS counts"));
  return r?.counts as Record<string, number>;
}

// Assumed by Claude:
// - Fifty rows a page.
