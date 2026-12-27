// Step 43: a model is paid at most once for one piece of work. The claim is saved before the question is asked, so a retry after a
// lost answer, or a second run at the same moment, finds it and stops. That work then waits for the next week's run.
import type { LearningRole, RecordsConnection } from "../db/records-connection";
import type { BooksRef } from "../dsor/types";
import type { Answer } from "./words";

export async function askOnce(sql: Pick<RecordsConnection, "learning">, role: LearningRole, books: BooksRef, key: string, ask: () => Promise<Answer>): Promise<Answer> {
  const first = await sql.learning.tx<unknown[]>(role, books, (q) => q("INSERT INTO lesson_asks (firm_id, client_id, ask_key) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING ask_key", [books.firmId, books.clientId, key]) as never);
  if (!first.length) throw new Error("A model was already asked for this work and no answer was kept, so it is not paid for again.");
  return ask();
}

/**
 * For a question that may be asked again after it failed, but never by two at the same moment. Null: somebody else has the turn.
 * A turn that was never given back, because its Worker was cut off, ends after two minutes.
 */
export async function takeTurn(sql: Pick<RecordsConnection, "learning">, role: LearningRole, books: BooksRef, key: string): Promise<{ over(): Promise<void> } | null> {
  const claim = (k: string) => sql.learning.tx<unknown[]>(role, books, (q) => q("INSERT INTO lesson_asks (firm_id, client_id, ask_key) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING ask_key", [books.firmId, books.clientId, k]) as never);
  // Every turn is a row of its own, "<key>:1", "<key>:2" and so on, and one that ended has "<key>:1:over" beside it.
  const [last] = await sql.learning.tx<Array<{ n: unknown; free: unknown }>>(role, books, (q) => q(
    `SELECT a.n, a.at < clock_timestamp() - interval '2 minutes' OR EXISTS (SELECT 1 FROM lesson_asks o WHERE o.ask_key = $1 || ':' || a.n || ':over') AS free
     FROM (SELECT split_part(ask_key, ':', array_length(string_to_array($1, ':'), 1) + 1)::integer AS n, at FROM lesson_asks WHERE starts_with(ask_key, $1 || ':') AND ask_key NOT LIKE '%:over') a ORDER BY a.n DESC LIMIT 1`, [key]) as never);
  if (last && last.free !== true) return null;
  const turn = `${key}:${Number(last?.n ?? 0) + 1}`;
  // Two that both saw it free write the same row, and only one of them gets it.
  if (!(await claim(turn)).length) return null;
  return { over: async () => void (await claim(`${turn}:over`)) };
}

// Assumed by Claude:
// - Two minutes is longer than one call to the embeddings model takes. One that took longer could be paid for twice; the lesson would still be kept once.
// - A question the model never answered also uses up the claim, because we can't always tell whether it was paid for. The cost is a week's wait.
