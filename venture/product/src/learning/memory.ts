// Step 43: approved lessons. Search keeps to one firm and one client first, then to lessons that still stand, and only then
// orders by meaning. What comes back is a suggestion with the months behind it: a reviewer still approves every entry.
import type { LedgerSql } from "../dsor/adapters/native-postgres";
import type { BooksRef } from "../dsor/types";
import { type Embedder, vectorText } from "../search/embed";
import { sha256Hex } from "../search/hash";
import { matches } from "./words";

export interface Lesson { memoryId: string; version: number; lesson: string; matchWords: string[]; account: string; months: string[] }
export interface Suggestion { account: string; months: string[]; memoryId: string; version: number }
interface Deps { sql: LedgerSql; embedder: Embedder }

/** How many lessons a line is compared with, the closest first (book lesson 36.2). */
const MOST = 8;

/** The lessons that still stand for this client: the newest version is verified, in date, and no finished month kept since shows the opposite. */
const STANDING = `
  SELECT m.* FROM memory m
  WHERE m.firm_id = $1 AND m.client_id = $2 AND m.status = 'verified' AND m.valid_until > now()
    AND m.version = (SELECT max(v.version) FROM memory v WHERE v.firm_id = m.firm_id AND v.client_id = m.client_id AND v.memory_id = m.memory_id)
    AND NOT lesson_contradicted(m.match_words, m.to_account)`;
const FIELDS = `memory_id::text AS id, version, lesson, match_words, to_account,
  ARRAY(SELECT e.month FROM experience e WHERE e.firm_id = $1 AND e.client_id = $2 AND e.job_id = ANY (here.evidence_jobs) ORDER BY e.month) AS months`;
const asLesson = (r: Record<string, unknown>): Lesson => ({ memoryId: String(r.id), version: Number(r.version), lesson: String(r.lesson), matchWords: r.match_words as string[], account: String(r.to_account), months: r.months as string[] });

type Query = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;
/** Every standing lesson, for the gate's baseline: no words to compare with. */
export const standing = async (q: Query, books: BooksRef): Promise<Lesson[]> => (await q(`WITH here AS MATERIALIZED (${STANDING}) SELECT ${FIELDS} FROM here ORDER BY memory_id`, [books.firmId, books.clientId])).map(asLesson);

export async function findLessons(deps: Deps, books: BooksRef, words: string): Promise<Lesson[]> {
  const [v] = await deps.embedder.embed([words]);
  // MATERIALIZED: the walls and the standing rules are applied in full before any distance is worked out.
  return deps.sql.tx(books, async (q) =>
    (await q(`WITH here AS MATERIALIZED (${STANDING} AND m.embedding_model = $3) SELECT ${FIELDS} FROM here ORDER BY embedding <=> $4::vector, memory_id LIMIT ${MOST}`, [books.firmId, books.clientId, deps.embedder.model, vectorText(v!)])).map(asLesson));
}

/** What the lessons say about one line. Close in meaning is not enough: the line must name what the lesson is about. Two that disagree say nothing. */
export function suggest(lessons: readonly Lesson[], words: string): Suggestion | null {
  const about = lessons.filter((l) => matches(words, l.matchWords));
  const [first] = about;
  if (!first || about.some((l) => l.account !== first.account)) return null;
  return { account: first.account, months: first.months, memoryId: first.memoryId, version: first.version };
}

/** A reviewer of this client says yes to a lesson that passed. The database checks both; the same yes twice is one lesson. */
export async function approveLesson(deps: Deps, books: BooksRef, o: { candidateId: string; by: string }): Promise<string> {
  const lesson = await deps.sql.tx(books, async (q) => (await q("SELECT lesson FROM lesson_candidates WHERE candidate_id = $1::uuid", [o.candidateId]))[0]?.lesson);
  if (typeof lesson !== "string") throw new Error("LESSON_NOT_PASSED: there is no such lesson for this client.");
  const [v] = await deps.embedder.embed([lesson]);
  const sha = await sha256Hex(lesson);
  return deps.sql.tx(books, async (q) => String((await q("SELECT lesson_approve($1, $2::uuid, $3, $4, $5)::text AS id", [o.by, o.candidateId, vectorText(v!), deps.embedder.model, sha]))[0]!.id));
}

export const revokeLesson = (deps: Pick<Deps, "sql">, books: BooksRef, o: { memoryId: string; by: string }): Promise<string> =>
  deps.sql.tx(books, async (q) => String((await q("SELECT lesson_revoke($1, $2::uuid) AS said", [o.by, o.memoryId]))[0]!.said));

// Assumed by Claude:
// - None.
