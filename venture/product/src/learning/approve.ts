// A reviewer's yes to a lesson that passed, and taking one back (steps 43 and 44). `yes` is the ID of a sign-off that sign-in wrote
// for the signed-in person (signoff.ts): the database reads the person from it, so nothing here can say who approved.
import type { RecordsConnection } from "../db/records-connection";
import type { BooksRef } from "../dsor/types";
import type { Clean } from "../privacy/clean";
import { type Embedder, vectorText } from "../search/embed";
import { sha256Hex } from "../search/hash";
import { keepUnclean, runGate } from "./gate";
import { hiddenIn } from "./read-back";

export interface ApproveDeps { sql: Pick<RecordsConnection, "ledger" | "learning">; embedder: Embedder; clean: Clean }

/** The database checks the person, the pass and that the pass still holds. The same lesson approved twice is one lesson. */
export async function approveLesson(deps: ApproveDeps, books: BooksRef, o: { candidateId: string; yes: string }): Promise<string> {
  const [c] = await deps.sql.ledger.tx(books, (q) => q("SELECT lesson, EXISTS (SELECT 1 FROM lesson_gate_reports r WHERE r.candidate_id = c.candidate_id) AS tested, EXISTS (SELECT 1 FROM memory m WHERE m.candidate_id = c.candidate_id) AS known FROM lesson_candidates c WHERE candidate_id = $1::uuid", [o.candidateId]));
  if (!c) throw new Error("LESSON_NOT_PASSED: there is no such lesson for this client.");
  const lesson = String(c.lesson);
  if (c.tested && !c.known) await readAgain(deps, books, o.candidateId, lesson);
  const save = (vector: string | null, model: string | null, sha: string | null) =>
    deps.sql.ledger.tx(books, async (q) => String((await q("SELECT lesson_approve_signed($1::uuid, $2::uuid, $3, $4, $5)::text AS id", [o.yes, o.candidateId, vector, model, sha]))[0]!.id));
  // Asked first without a vector, so the database gives every refusal it has before the lesson goes to the embeddings model. It
  // names a lesson it has already. One it would keep it can't keep without a vector, and that alone sends the lesson on; the yes is
  // then unused, because the whole transaction went back. The second call checks everything again.
  try {
    return await save(null, null, null);
  } catch (e) {
    if (!onlyTheVectorIsMissing(e)) throw e;
  }
  const [v] = await deps.embedder.embed([lesson]);
  return save(vectorText(v!), deps.embedder.model, await sha256Hex(lesson));
}
/** Postgres: a value that may not be empty is empty, and it is the lesson's vector. */
const onlyTheVectorIsMissing = (e: unknown) => {
  const { code, table, column } = e as { code?: string; table?: string; column?: string };
  return code === "23502" && table === "memory" && column === "embedding";
};

/** Tries it on today's cases and reads it through today's filter; both may have changed since it passed. No model is asked. A no is kept, and the database then refuses the lesson. */
async function readAgain(deps: ApproveDeps, books: BooksRef, candidateId: string, lesson: string): Promise<void> {
  // A filter that can't answer is said as that, wherever it is asked, and never as a fault of ours.
  const clean: Clean = async (use, text) => {
    const c = await deps.clean(use, text).catch(() => null);
    if (!c?.ok) throw new Error("LESSON_NOT_CHECKED: the privacy filter could not read this lesson or its test cases");
    return c;
  };
  const { result } = await runGate({ sql: deps.sql, clean, judge: () => Promise.reject(new Error("No judge is asked at an approval.")) }, books, candidateId, "approval");
  if (result !== "passed") return;
  // A pass that still holds is not tried again, so the filter that read the lesson then may be an older one.
  const hidden = await hiddenIn(clean, lesson);
  if (!hidden.length) return;
  // This finding itself is kept, as a no. The filter is not asked for it again: it may be down by then.
  await keepUnclean(deps.sql, books, candidateId, hidden);
  throw new Error("LESSON_UNCLEAN: the privacy filter found something in this lesson");
}

export const revokeLesson = (deps: { sql: Pick<RecordsConnection, "ledger"> }, books: BooksRef, o: { memoryId: string; yes: string }): Promise<string> =>
  deps.sql.ledger.tx(books, async (q) => String((await q("SELECT lesson_revoke_signed($1::uuid, $2::uuid) AS said", [o.yes, o.memoryId]))[0]!.said));

// Assumed by Claude:
// - A lesson that passed under an older filter and that today's filter would change is refused at the yes, and that no is final, as every no of the gate is.
