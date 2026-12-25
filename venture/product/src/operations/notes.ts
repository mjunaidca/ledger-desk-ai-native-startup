// Step 46: the desk's messages that are about more than one case: the daily line, "there are more on the page" and the
// urgent ones named together. Each is kept before it is sent, with how the sending ended, so that a stop at any moment
// neither loses one nor sends the same one over and over.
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
export const AGAIN = "An earlier message like this may not have arrived.";

export function notesIn(sql: SqlStorage, now: () => number, send: (role: CompanyRole, text: string) => Promise<void>) {
  // state: kept (not sent yet), sending, yes, refused (it surely didn't arrive), unknown (nobody knows). `again`: the one repeat was used.
  sql.exec("CREATE TABLE IF NOT EXISTS operation_notes (key TEXT PRIMARY KEY, kind TEXT NOT NULL, who TEXT NOT NULL, cases TEXT NOT NULL, state TEXT NOT NULL, again INTEGER NOT NULL DEFAULT 0, since INTEGER NOT NULL, at INTEGER NOT NULL)");
  const read = (r: Row): Note => ({ key: String(r.key), kind: r.kind as NoteKind, who: r.who as CompanyRole, cases: JSON.parse(String(r.cases)) as number[], state: String(r.state) });
  const recent = "since > ? AND (state IN ('kept', 'refused') OR (state IN ('sending', 'unknown') AND again = 0))";
  /** When a note that isn't settled may be tried, or null when it is settled. */
  const due = (r: Row): number => (r.state === "kept" ? Number(r.at) : Number(r.at) + (r.state === "refused" ? TRY_AGAIN : CUT_OFF));
  return {
    /** Keeps a note to send. The same key again changes nothing. Call it in one step with what the note is about. */
    keep: (key: string, kind: NoteKind, role: CompanyRole, cases: number[] = []): void => void sql.exec("INSERT OR IGNORE INTO operation_notes (key, kind, who, cases, state, since, at) VALUES (?, ?, ?, ?, 'kept', ?, ?)", key, kind, role, JSON.stringify(cases), now(), now()),
    /** Whether such a note was kept for this role after `after`. */
    keptSince: (kind: NoteKind, role: CompanyRole, after: number): boolean => sql.exec("SELECT 1 FROM operation_notes WHERE kind = ? AND who = ? AND since > ? LIMIT 1", kind, role, after).toArray().length > 0,
    /** Sends what is due. `text` gives the words, or null when the note has nothing left to say. */
    async send(kinds: readonly NoteKind[], text: (n: Note) => string | null, taken: (n: Note) => void = () => {}): Promise<void> {
      for (const r of sql.exec<Row>(`SELECT * FROM operation_notes WHERE ${recent} ORDER BY since, key`, now() - DAY).toArray()) {
        const n = read(r);
        if (!kinds.includes(n.kind) || due(r) > now()) continue;
        const words = text(n);
        const unsure = r.state === "sending" || r.state === "unknown";
        // One step: of two runs at once only one gets it.
        if (!sql.exec("UPDATE operation_notes SET state = ?, again = ?, at = ? WHERE key = ? AND state = ? AND at = ?", words === null ? "dropped" : "sending", unsure ? 1 : r.again!, now(), n.key, r.state!, r.at!).rowsWritten || words === null) continue;
        let state = "yes";
        try {
          await send(n.who, unsure || r.again ? `${AGAIN}\n${words}` : words);
        } catch (e) {
          state = e instanceof NotDelivered ? "refused" : "unknown";
        }
        if (sql.exec("UPDATE operation_notes SET state = ?, at = ? WHERE key = ? AND state = 'sending'", state, now(), n.key).rowsWritten && state === "yes") taken(n);
      }
    },
    next: (): number[] => sql.exec<Row>(`SELECT * FROM operation_notes WHERE ${recent}`, now() - DAY).toArray().map((r) => Math.max(due(r), now())),
  };
}

// Assumed by Claude:
// - When nobody knows whether a message arrived, it comes once more and says so. The founder would rather read one twice than miss it.
// - A message that could not be sent for a day is given up: by then the next daily line names every case that is late.
