// Step 44: a person's own yes. The database's functions take a sign-off's ID and read the person from it (releases.sql). Only
// sign-in's own role can write one, for whoever the session belongs to; the Worker's records role can't, so it can't name anybody.
import type { BooksRef } from "../dsor/types";
import { matterIdFor } from "../month/ids";
import { sha256Hex } from "../search/hash";

/** A reviewer's test case: a bank line, and the account it belongs in. Null: nothing should be suggested for it. */
export interface NewCase { about: string; words: string; expected: string | null }
export type Act =
  | { act: "approve"; clientId: string; candidateId: string }
  | { act: "revoke"; clientId: string; memoryId: string }
  | { act: "case"; clientId: string; case: NewCase }
  | { act: "critical"; clientId: string; month: string }
  | { act: "make" }
  | { act: "try"; no: number; over: number }
  | { act: "promote"; no: number }
  | { act: "back"; no: number };

/** Exactly what is agreed to, as the database works it out again from what it is asked to do. */
export async function subjectOf(firmId: string, a: Act): Promise<string> {
  if (a.act === "approve") return a.candidateId;
  if (a.act === "revoke") return a.memoryId;
  if (a.act === "case") return sha256Hex(`${a.case.about}\n${a.case.words}\n${a.case.expected ?? ""}`);
  if (a.act === "critical") return matterIdFor({ firmId, clientId: a.clientId, month: a.month });
  if (a.act === "make") return "approved lessons";
  return a.act === "try" ? `${a.no} over ${a.over}` : String(a.no);
}

type AuthQuery = (text: string, params: unknown[]) => Promise<{ rows: Array<Record<string, unknown>> }>;
/** `credential`: the passkey that was checked for this act, where one is needed. The database refuses without it. */
export async function signOff(q: AuthQuery, o: { sessionId: string; firmId: string; act: Act; credential?: string }): Promise<string> {
  const { rows } = await q("SELECT lesson_sign($1, $2, $3, $4, $5, $6)::text AS id", [o.sessionId, o.firmId, o.act.act, "clientId" in o.act ? o.act.clientId : null, await subjectOf(o.firmId, o.act), o.credential ?? null]);
  return String(rows[0]!.id);
}

/** A case is kept only as the privacy filter leaves it, and the sign-off is for those words. */
export const addCase = (sql: { tx(books: BooksRef, fn: (q: (text: string, params?: unknown[]) => Promise<Record<string, unknown>[]>) => Promise<string>): Promise<string> }, books: BooksRef, o: { case: NewCase; yes: string }): Promise<string> =>
  sql.tx(books, async (q) => String((await q("SELECT lesson_case_add($1::uuid, $2, $3, $4) AS said", [o.yes, o.case.about, o.case.words, o.case.expected]))[0]!.said));

// Assumed by Claude:
// - Five minutes is enough between a yes and what it is for, the same as a passkey's own request (src/auth/step-up.ts).
