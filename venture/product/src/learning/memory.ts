// Step 43: approved lessons. Search keeps to one firm and one client first, then to lessons that still stand, and only then
// orders by meaning. What comes back is a suggestion with the months behind it: a reviewer still approves every entry.
import type { LedgerSql } from "../dsor/adapters/native-postgres";
import type { BooksRef } from "../dsor/types";
import { type Embedder, vectorText } from "../search/embed";
import { matches } from "./words";

export interface Lesson { memoryId: string; version: number; lesson: string; matchWords: string[]; account: string; months: string[] }
export interface Suggestion { account: string; months: string[]; memoryId: string; version: number }
interface Deps { sql: LedgerSql; embedder: Embedder }

/** How many lessons a line is compared with, the closest first (book lesson 36.2). */
const MOST = 8;

/** The lessons that still stand for this client (lesson_standing in schema.sql says which). */
const STANDING = `SELECT m.* FROM lesson_standing() m WHERE m.firm_id = $1 AND m.client_id = $2`;
const FIELDS = `memory_id::text AS id, version, lesson, match_words, to_account,
  ARRAY(SELECT e.month FROM experience e WHERE e.firm_id = $1 AND e.client_id = $2 AND e.job_id = ANY (here.evidence_jobs) ORDER BY e.month) AS months`;
const asLesson = (r: Record<string, unknown>): Lesson => ({ memoryId: String(r.id), version: Number(r.version), lesson: String(r.lesson), matchWords: r.match_words as string[], account: String(r.to_account), months: r.months as string[] });

type Query = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;
/** Every standing lesson, for the gate's baseline: no words to compare with. */
export const standing = async (q: Query, books: BooksRef): Promise<Lesson[]> => (await q(`WITH here AS MATERIALIZED (${STANDING}) SELECT ${FIELDS} FROM here ORDER BY memory_id`, [books.firmId, books.clientId])).map(asLesson);

/**
 * `only`: the lessons of the release this job got (step 44). A lesson outside it is not found, however well it fits.
 * Null, every standing lesson, is for tests and evals; no job is shown that. */
export async function findLessons(deps: Deps, books: BooksRef, words: string, only: readonly string[] | null): Promise<Lesson[]> {
  const [v] = await deps.embedder.embed([words]);
  // MATERIALIZED: the walls, the standing rules and the words are applied in full before any distance is worked out, so a
  // lesson that names this line is never crowded out by others that are only close in meaning.
  return deps.sql.tx(books, async (q) =>
    (await q(`WITH here AS MATERIALIZED (${STANDING} AND m.embedding_model = $3 AND lesson_matches($5, m.match_words) AND ($6::uuid[] IS NULL OR m.memory_id = ANY ($6::uuid[]))) SELECT ${FIELDS} FROM here ORDER BY embedding <=> $4::vector, memory_id LIMIT ${MOST}`, [books.firmId, books.clientId, deps.embedder.model, vectorText(v!), words, only])).map(asLesson));
}

/** What the lessons say about one line. Close in meaning is not enough: the line must name what the lesson is about. Two that disagree say nothing. */
export function suggest(lessons: readonly Lesson[], words: string): Suggestion | null {
  const about = lessons.filter((l) => matches(words, l.matchWords));
  const [first] = about;
  if (!first || about.some((l) => l.account !== first.account)) return null;
  return { account: first.account, months: first.months, memoryId: first.memoryId, version: first.version };
}

// Assumed by Claude:
// - A lesson found by another embeddings model is not compared, so after a change of that model the client's lessons say nothing until they are approved again.
