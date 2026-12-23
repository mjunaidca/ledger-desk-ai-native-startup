// Step 32: one search for both faces. It looks by meaning and by words, in the client's own documents and in the expert's
// approved rules, and gives back only lines that are close and that a second check says answer (check.ts), each with where it stands. When none is close
// enough it says so: the closest line is not the same as an answer.
import type { LedgerSql } from "../dsor/adapters/native-postgres";
import type { BooksRef } from "../dsor/types";
import type { AnswerCheck } from "./check";
import { vectorText, type Embedder } from "./embed";

export interface Passage {
  /** Whose words: the client's own document, or our expert's approved rule. */
  source: "client_document" | "approved_rule";
  document: string;
  title: string;
  version: string;
  line: number;
  quote: string;
  similarity: number;
}
export interface SearchResult {
  outcome: "found" | "not_covered";
  passages: Passage[];
  /** Both the client's policy and our rule answer: a person compares them, the AI never picks one. */
  twoSources: boolean;
  /** For our own measuring only, never shown: how close the nearest line came. No words, no document. */
  nearest: number | null;
  /** For our own measuring only: close lines the second check said don't answer. A number, no words. */
  nearMisses: number;
  /** False when our expert's approved rules were never loaded here: then silence says nothing about them. */
  rulesLoaded: boolean;
}

const MOST = 3;
/** How many close lines of each source the second check reads. */
const READ = 5;
/** A supplier's or document's code, such as SUP-4471 or INV-88. */
const CODE = /\b[A-Z]{2,}-?\d{2,}\b/g;

const ranked = (from: string) => `
  WITH here AS (${from}),
  scored AS (
    SELECT *, 1 - (embedding <=> $1::vector) AS similarity,
      ts_rank(to_tsvector('english', content), replace(plainto_tsquery('english', $2)::text, '&', '|')::tsquery) AS words
    FROM here),
  placed AS (
    SELECT *, row_number() OVER (ORDER BY similarity DESC, document, line) AS by_meaning, row_number() OVER (ORDER BY words DESC, similarity DESC, document, line) AS by_words FROM scored)
  SELECT document, title, version, line, content, similarity, embedding_model,
    1.0 / (60 + by_meaning) + CASE WHEN words > 0 THEN 1.0 / (60 + by_words) ELSE 0 END AS fused
  FROM placed ORDER BY fused DESC, similarity DESC, document, line`;

/** Only the newest version of each document. The walls keep every row to this transaction's firm and client. */
const CLIENT = ranked(`
    SELECT d.doc_key AS document, d.title, d.version::text AS version, p.line_start AS line, p.content, p.embedding, p.embedding_model
    FROM passages p JOIN documents d ON d.firm_id = p.firm_id AND d.client_id = p.client_id AND d.id = p.document_id
    WHERE p.firm_id = $3 AND p.client_id = $4
      AND NOT EXISTS (SELECT 1 FROM documents n WHERE n.firm_id = d.firm_id AND n.client_id = d.client_id AND n.doc_key = d.doc_key AND n.version > d.version)`);
const RULES = ranked(`SELECT rule_id AS document, title, version, line_start AS line, content, embedding, embedding_model FROM knowledge_passages`);

export async function searchDocuments(deps: { sql: LedgerSql; embedder: Embedder; answers: AnswerCheck }, books: BooksRef, question: string): Promise<SearchResult> {
  const asked = question.trim().slice(0, 1000);
  if (!asked) throw new Error("There is no question to search for.");
  const vector = vectorText((await deps.embedder.embed([asked]))[0]!);
  const [mine, rules] = await deps.sql.tx(books, async (q) => [await q(CLIENT, [vector, asked, books.firmId, books.clientId]), await q(RULES, [vector, asked])] as const);
  for (const r of [...mine, ...rules]) if (r.embedding_model !== deps.embedder.model) throw new Error("Some passages were embedded by another model, so they can't be compared. Embed them again first.");

  const codes = [...new Set(asked.toUpperCase().match(CODE) ?? [])];
  const pick = (rows: ReadonlyArray<Record<string, unknown>>, source: Passage["source"]): Passage[] =>
    rows
      // A question that names a code is about that code: a line about another one is no answer, however alike it reads.
      .filter((r) => (codes.length ? codes.some((c) => new RegExp(`(^|[^A-Z0-9])${c}([^A-Z0-9]|$)`).test(String(r.content).toUpperCase())) : Number(r.similarity) >= deps.embedder.threshold))
      .slice(0, READ)
      .map((r) => ({ source, document: String(r.document), title: String(r.title), version: String(r.version), line: Number(r.line), quote: String(r.content), similarity: Number(r.similarity) }));
  const near = [...pick(mine, "client_document"), ...pick(rules, "approved_rule")];
  // A failure here fails the search: a line is never shown unchecked, and "not covered" is never said without looking.
  const verdicts = near.length ? await deps.answers(asked, near.map((p) => p.quote)) : [];
  if (verdicts.length !== near.length) throw new Error("The second check did not answer for every line.");
  const yes = near.filter((_, i) => verdicts[i] === true);
  const a = yes.filter((p) => p.source === "client_document").slice(0, MOST);
  const b = yes.filter((p) => p.source === "approved_rule").slice(0, MOST);
  const all = [...mine, ...rules].map((r) => Number(r.similarity));
  return { outcome: a.length + b.length ? "found" : "not_covered", passages: [...a, ...b], twoSources: a.length > 0 && b.length > 0, nearest: all.length ? Math.max(...all) : null, nearMisses: near.length - yes.length, rulesLoaded: rules.length > 0 };
}

// Assumed by Claude:
// - The client's own lines come first, then the expert's rules; at most three of each.
// - A word match alone never makes a line quotable: words only help to order lines that are close in meaning. Codes are the exception.
