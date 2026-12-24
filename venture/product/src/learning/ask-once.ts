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

// Assumed by Claude:
// - A question the model never answered also uses up the claim, because we can't always tell whether it was paid for. The cost is a week's wait.
