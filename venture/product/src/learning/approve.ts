// Step 43: a reviewer's yes to a lesson that passed, and taking one back. The database does both, as lesson_approver, a role that
// no login of ours holds (schema.sql): nothing in the running product can approve a lesson. Step 44 gives the role out together
// with the page that records the signed-in reviewer's own yes, and must take `by` from that sign-in, never from a request.
import type { RecordsConnection } from "../db/records-connection";
import type { LedgerSql } from "../dsor/adapters/native-postgres";
import type { BooksRef } from "../dsor/types";
import type { Clean } from "../privacy/clean";
import { type Embedder, vectorText } from "../search/embed";
import { sha256Hex } from "../search/hash";
import { runGate } from "./gate";

export interface ApproveDeps { sql: Pick<RecordsConnection, "ledger" | "learning">; approver: LedgerSql; embedder: Embedder; clean: Clean }

/** The database checks the person, the pass and that the pass still holds. The same yes twice is one lesson. */
export async function approveLesson(deps: ApproveDeps, books: BooksRef, o: { candidateId: string; by: string }): Promise<string> {
  const [c] = await deps.sql.ledger.tx(books, (q) => q("SELECT lesson, EXISTS (SELECT 1 FROM lesson_gate_reports r WHERE r.candidate_id = c.candidate_id) AS tested, EXISTS (SELECT 1 FROM memory m WHERE m.candidate_id = c.candidate_id) AS known FROM lesson_candidates c WHERE candidate_id = $1::uuid", [o.candidateId]));
  if (!c) throw new Error("LESSON_NOT_PASSED: there is no such lesson for this client.");
  // The cases or the other lessons may have changed since it passed, so the code checks run again first. No model is asked.
  if (c.tested && !c.known) await runGate({ sql: deps.sql, clean: deps.clean, judge: () => Promise.reject(new Error("No judge is asked at an approval.")) }, books, o.candidateId, "approval");
  const lesson = String(c.lesson);
  const [v] = await deps.embedder.embed([lesson]);
  const sha = await sha256Hex(lesson);
  return deps.approver.tx(books, async (q) => String((await q("SELECT lesson_approve($1, $2::uuid, $3, $4, $5)::text AS id", [o.by, o.candidateId, vectorText(v!), deps.embedder.model, sha]))[0]!.id));
}

export const revokeLesson = (deps: Pick<ApproveDeps, "approver">, books: BooksRef, o: { memoryId: string; by: string }): Promise<string> =>
  deps.approver.tx(books, async (q) => String((await q("SELECT lesson_revoke($1, $2::uuid) AS said", [o.by, o.memoryId]))[0]!.said));

// Assumed by Claude:
// - None.
