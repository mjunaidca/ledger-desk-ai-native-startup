// Step 46: the desk's messages that are about more than one case: the daily line, "there are more on the page" and the
// urgent ones named together. Each is kept before it is sent, with how the sending ended, so that a stop at any moment
// can never send the same one twice. When nobody knows whether one arrived, it is not sent again: its cases have reminders of
// their own, and the next daily line says that the one before may not have arrived.
import { NotDelivered } from "../brief/brief";
import type { CompanyRole } from "./case";

/** Longer than sending a message takes. One still marked as being sent after this was cut off. */
export const CUT_OFF = 5 * 60_000;
/** A message that was refused is tried again after this. */
export const TRY_AGAIN = 5 * 60_000;
const DAY = 24 * 60 * 60_000;
type Row = Record<string, SqlStorageValue>;
export type NoteKind = "day" | "more" | "urgent";
export interface Note { key: string; kind: NoteKind; who: CompanyRole; cases: number[]; state: string }

export function notesIn(sql: SqlStorage, now: () => number, send: (role: CompanyRole, text: string) => Promise<void>) {
  // state: kept (not sent yet), sending, yes, refused (it surely didn't arrive), unknown (nobody knows, so never again).
  sql.exec("CREATE TABLE IF NOT EXISTS operation_notes (key TEXT PRIMARY KEY, kind TEXT NOT NULL, who TEXT NOT NULL, cases TEXT NOT NULL, state TEXT NOT NULL, since INTEGER NOT NULL, at INTEGER NOT NULL)");
  const read = (r: Row): Note => ({ key: String(r.key), kind: r.kind as NoteKind, who: r.who as CompanyRole, cases: JSON.parse(String(r.cases)) as number[], state: String(r.state) });
  const recent = "since > ? AND state IN ('kept', 'refused')";
  /** When a note that isn't settled may be tried, or null when it is settled. */
  const due = (r: Row): number => (r.state === "kept" ? Number(r.at) : Number(r.at) + TRY_AGAIN);
  return {
    /** Keeps a note to send. The same key again changes nothing. Call it in one step with what the note is about. */
    keep: (key: string, kind: NoteKind, role: CompanyRole, cases: number[] = []): void => void sql.exec("INSERT OR IGNORE INTO operation_notes (key, kind, who, cases, state, since, at) VALUES (?, ?, ?, ?, 'kept', ?, ?)", key, kind, role, JSON.stringify(cases), now(), now()),
    state: (key: string): string | null => { const r = sql.exec<Row>("SELECT state FROM operation_notes WHERE key = ?", key).toArray()[0]; return r ? String(r.state) : null; },
    /** Whether such a note was kept for this role after `after`. */
    keptSince: (kind: NoteKind, role: CompanyRole, after: number): boolean => sql.exec("SELECT 1 FROM operation_notes WHERE kind = ? AND who = ? AND since > ? LIMIT 1", kind, role, after).toArray().length > 0,
    /** The newest note of this kind before `key`, with when its sending ended. */
    before: (kind: NoteKind, key: string): { state: string; at: number } | null => {
      const r = sql.exec<Row>("SELECT state, at FROM operation_notes WHERE kind = ? AND key < ? ORDER BY key DESC LIMIT 1", kind, key).toArray()[0];
      return r ? { state: String(r.state), at: Number(r.at) } : null;
    },
    /** Sends what is due. `text` gives the words, or null when the note has nothing left to say. `ended` hears how each sending ended. */
    async send(kinds: readonly NoteKind[], text: (n: Note) => string | null, ended: (n: Note, how: "yes" | "unknown") => void = () => {}): Promise<void> {
      // Cut off while it was being sent: it may have left, so it is over.
      for (const r of sql.exec<Row>("SELECT * FROM operation_notes WHERE state = 'sending' AND at <= ?", now() - CUT_OFF).toArray())
        if (kinds.includes(r.kind as NoteKind) && sql.exec("UPDATE operation_notes SET state = 'unknown' WHERE key = ? AND state = 'sending'", r.key!).rowsWritten) ended(read(r), "unknown");
      for (const r of sql.exec<Row>(`SELECT * FROM operation_notes WHERE ${recent} ORDER BY since, key`, now() - DAY).toArray()) {
        const n = read(r);
        if (!kinds.includes(n.kind) || due(r) > now()) continue;
        const words = text(n);
        // One step: of two runs at once only one gets it.
        if (!sql.exec("UPDATE operation_notes SET state = ?, at = ? WHERE key = ? AND state = ? AND at = ?", words === null ? "dropped" : "sending", now(), n.key, r.state!, r.at!).rowsWritten || words === null) continue;
        let state: "yes" | "refused" | "unknown" = "yes";
        try {
          await send(n.who, words);
        } catch (e) {
          state = e instanceof NotDelivered ? "refused" : "unknown";
        }
        if (sql.exec("UPDATE operation_notes SET state = ?, at = ? WHERE key = ? AND state = 'sending'", state, now(), n.key).rowsWritten && state !== "refused") ended(n, state);
      }
    },
    next: (): number[] => sql.exec<Row>(`SELECT * FROM operation_notes WHERE ${recent}`, now() - DAY).toArray().map((r) => Math.max(due(r), now())),
  };
}

// Assumed by Claude:
// - When nobody knows whether a message arrived, it is not sent again. The case's own reminder and the next daily line cover it.
// - A message that could not be sent for a day is given up: by then the next daily line names every case that is late.
