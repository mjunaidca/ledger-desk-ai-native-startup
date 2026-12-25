// A reviewer's yes to a lesson that passed, and taking one back (steps 43 and 44). `yes` is the ID of a sign-off that sign-in wrote
// for the signed-in person (signoff.ts): the database reads the person from it, so nothing here can say who approved.
import type { RecordsConnection } from "../db/records-connection";
import type { BooksRef } from "../dsor/types";
import type { Clean } from "../privacy/clean";
import { type Embedder, vectorText } from "../search/embed";
import { sha256Hex } from "../search/hash";
import { runGate } from "./gate";
import { hiddenIn } from "./read-back";

export interface ApproveDeps { sql: Pick<RecordsConnection, "ledger" | "learning">; embedder: Embedder; clean: Clean }

/** The database checks the person, the pass and that the pass still holds. The same lesson approved twice is one lesson. */
export async function approveLesson(deps: ApproveDeps, books: BooksRef, o: { candidateId: string; yes: string }): Promise<string> {
  const [c] = await deps.sql.ledger.tx(books, (q) => q("SELECT lesson, EXISTS (SELECT 1 FROM lesson_gate_reports r WHERE r.candidate_id = c.candidate_id) AS tested, EXISTS (SELECT 1 FROM memory m WHERE m.candidate_id = c.candidate_id) AS known FROM lesson_candidates c WHERE candidate_id = $1::uuid", [o.candidateId]));
  if (!c) throw new Error("LESSON_NOT_PASSED: there is no such lesson for this client.");
  const lesson = String(c.lesson);
  const wanted = c.tested && !c.known && (await mayBeKept(deps, books, o.candidateId, lesson));
  // Only a lesson that is about to be kept goes to the embeddings model. Any other goes to the database without a vector: it refuses
  // with its own reason, or names the lesson it has already. It keeps none without a vector.
  const [v] = wanted ? await deps.embedder.embed([lesson]) : [];
  const [vector, model, sha] = v ? [vectorText(v), deps.embedder.model, await sha256Hex(lesson)] : [null, null, null];
  return deps.sql.ledger.tx(books, async (q) => String((await q("SELECT lesson_approve_signed($1::uuid, $2::uuid, $3, $4, $5)::text AS id", [o.yes, o.candidateId, vector, model, sha]))[0]!.id));
}

/** Whether it passes today. The cases, the other lessons and the filter itself may have changed since it passed. No model is asked. */
async function mayBeKept(deps: ApproveDeps, books: BooksRef, candidateId: string, lesson: string): Promise<boolean> {
  // A filter that can't answer is said as that, wherever it is asked, and never as a fault of ours.
  const clean: Clean = async (use, text) => {
    const c = await deps.clean(use, text).catch(() => null);
    if (!c?.ok) throw new Error("LESSON_NOT_CHECKED: the privacy filter could not read this lesson or its test cases");
    return c;
  };
  const again = (anew: boolean) => runGate({ sql: deps.sql, clean, judge: () => Promise.reject(new Error("No judge is asked at an approval.")) }, books, candidateId, "approval", anew);
  const { result } = await again(false);
  if (result !== "passed") return false;
  // A pass that still holds is not tried again, so the filter that read the lesson then may be an older one.
  if ((await hiddenIn(clean, lesson)).length) {
    // The finding is kept as a new try, a no. From then on the page shows neither the lesson nor the judge's words about it.
    await again(true);
    throw new Error("LESSON_UNCLEAN: the privacy filter found something in this lesson");
  }
  return true;
}

export const revokeLesson = (deps: { sql: Pick<RecordsConnection, "ledger"> }, books: BooksRef, o: { memoryId: string; yes: string }): Promise<string> =>
  deps.sql.ledger.tx(books, async (q) => String((await q("SELECT lesson_revoke_signed($1::uuid, $2::uuid) AS said", [o.yes, o.memoryId]))[0]!.said));

// Assumed by Claude:
// - A lesson that passed under an older filter and that today's filter would change is refused at the yes, and that no is final, as every no of the gate is.
