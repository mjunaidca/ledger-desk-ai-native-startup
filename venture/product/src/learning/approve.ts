// A reviewer's yes to a lesson that passed, and taking one back (steps 43 and 44). `yes` is the ID of a sign-off that sign-in wrote
// for the signed-in person (signoff.ts): the database reads the person from it, so nothing here can say who approved.
import type { RecordsConnection } from "../db/records-connection";
import type { BooksRef } from "../dsor/types";
import type { Clean } from "../privacy/clean";
import { type Embedder, vectorText } from "../search/embed";
import { sha256Hex } from "../search/hash";
import { takeTurn } from "./ask-once";
import { runGate } from "./gate";

export interface ApproveDeps { sql: Pick<RecordsConnection, "ledger" | "learning">; embedder: Embedder; clean: Clean; /** How often, and how long, one approval looks for the lesson another is keeping. */ waits?: { everyMs: number; forMs: number } }
const WAITS = { everyMs: 500, forMs: 10_000 };

/** The database checks the person, the pass and that the pass still holds. The same lesson approved twice is one lesson. */
export async function approveLesson(deps: ApproveDeps, books: BooksRef, o: { candidateId: string; yes: string }): Promise<string> {
  const [c] = await deps.sql.ledger.tx(books, (q) => q("SELECT lesson, EXISTS (SELECT 1 FROM lesson_gate_reports r WHERE r.candidate_id = c.candidate_id) AS tested, EXISTS (SELECT 1 FROM memory m WHERE m.candidate_id = c.candidate_id) AS known FROM lesson_candidates c WHERE candidate_id = $1::uuid", [o.candidateId]));
  if (!c) throw new Error("LESSON_NOT_PASSED: there is no such lesson for this client.");
  const lesson = String(c.lesson);
  if (c.tested && !c.known) await readAgain(deps, books, o.candidateId);
  const save = (vector: string | null, model: string | null, sha: string | null) =>
    deps.sql.ledger.tx(books, async (q) => String((await q("SELECT lesson_approve_signed($1::uuid, $2::uuid, $3, $4, $5)::text AS id", [o.yes, o.candidateId, vector, model, sha]))[0]!.id));
  // Asked first without a vector, so the database gives every refusal it has before the lesson goes to the embeddings model. It
  // names a lesson it has already. One it would keep it can't keep without a vector, and that alone sends the lesson on; the yes is
  // then unused, because the whole transaction went back. The second call checks everything again.
  const known = async () => {
    try {
      return await save(null, null, null);
    } catch (e) {
      if (!onlyTheVectorIsMissing(e)) throw e;
      return null;
    }
  };
  // Two people may say yes at the same moment. Only the one whose turn it is pays; the other waits for that lesson.
  const { everyMs, forMs } = deps.waits ?? WAITS;
  for (let waited = 0; ; waited += everyMs) {
    const had = await known();
    if (had) return had;
    const turn = await takeTurn(deps.sql, "lesson_gate", books, `embed:${o.candidateId}`);
    if (turn) {
      try {
        // Looked at again right before it is paid for: since the first look the other person may have kept it, or a reviewer answered the opposite.
        const now = await known();
        if (now) return now;
        const [v] = await deps.embedder.embed([lesson]);
        return await save(vectorText(v!), deps.embedder.model, await sha256Hex(lesson));
      } finally {
        // Also after a failure, so the person can try again at once. A turn that can't be given back ends by itself.
        await turn.over().catch(() => undefined);
      }
    }
    if (waited >= forMs) throw new Error("LESSON_BEING_APPROVED: another yes to this lesson is still being kept");
    await new Promise((r) => setTimeout(r, everyMs));
  }
}
/** Postgres: a value that may not be empty is empty, and it is the lesson's vector. */
const onlyTheVectorIsMissing = (e: unknown) => {
  const { code, table, column } = e as { code?: string; table?: string; column?: string };
  return code === "23502" && table === "memory" && column === "embedding";
};

/** Tries it on today's cases and reads it through today's filter; both may have changed since it passed. No model is asked. A no is kept, and the database then refuses the lesson. */
async function readAgain(deps: ApproveDeps, books: BooksRef, candidateId: string): Promise<void> {
  // A filter that can't answer is said as that, wherever it is asked, and never as a fault of ours.
  const clean: Clean = async (use, text) => {
    const c = await deps.clean(use, text).catch(() => null);
    if (!c?.ok) throw new Error("LESSON_NOT_CHECKED: the privacy filter could not read this lesson or its test cases");
    return c;
  };
  // The gate reads the lesson with today's filter, also when its pass still holds, and keeps what it finds as a no. From then on the
  // page shows neither the lesson nor the judge's words about it.
  const { hidden } = await runGate({ sql: deps.sql, clean, judge: () => Promise.reject(new Error("No judge is asked at an approval.")) }, books, candidateId, "approval");
  if (hidden.length) throw new Error("LESSON_UNCLEAN: the privacy filter found something in this lesson");
}

export const revokeLesson = (deps: { sql: Pick<RecordsConnection, "ledger"> }, books: BooksRef, o: { memoryId: string; yes: string }): Promise<string> =>
  deps.sql.ledger.tx(books, async (q) => String((await q("SELECT lesson_revoke_signed($1::uuid, $2::uuid) AS said", [o.yes, o.memoryId]))[0]!.said));

// Assumed by Claude:
// - A lesson that passed under an older filter and that today's filter would change is refused at the yes, and that no is final, as every no of the gate is.
