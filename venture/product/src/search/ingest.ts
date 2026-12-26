// Step 32: bringing one document in, so its lines can be searched. The order matters:
// 1. the same upload sent again stops here; 2. the privacy step masks the text; 3. it is split and embedded, outside any
// transaction; 4. the document and all its passages are written in one transaction, so a half-kept document can't exist.
import type { LedgerSql } from "../dsor/adapters/native-postgres";
import type { BooksRef } from "../dsor/types";
import { sha256Hex } from "./hash";
import { vectorText, type Embedder } from "./embed";
import { split } from "./split";

export interface Ingest { uploadId: string; /** When we received it, set by us: the newest received is the current one, whichever finishes first. */ receivedAt: string; key: string; title: string; text: string }
export interface Ingested { documentId: string | null; version: number | null; added: boolean; /** A newer upload of this document had finished first: nothing of this one was kept. */ superseded?: true }
export interface IngestDeps {
  sql: LedgerSql;
  embedder: Embedder;
  /** Step 31's privacy module: returns the text masked, or fails. Required, so no path can skip it. */
  privacy: (text: string) => Promise<string>;
  /** Whether the sender may still add it, asked inside the save: masking and embedding take minutes, and a role can be lost meanwhile. */
  mayStill: (q: Query) => Promise<boolean>;
}

const MOST_PASSAGES = 5000;
type Query = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;

export async function ingestDocument(deps: IngestDeps, books: BooksRef, doc: Ingest): Promise<Ingested | { notAllowed: true }> {
  const done = async (q: Query): Promise<Ingested | null> => {
    const r = (await q("SELECT u.document_id::text AS id, d.version FROM document_uploads u LEFT JOIN documents d ON d.firm_id = u.firm_id AND d.client_id = u.client_id AND d.id = u.document_id WHERE u.firm_id = $1 AND u.client_id = $2 AND u.upload_id = $3", [books.firmId, books.clientId, doc.uploadId]))[0];
    if (!r) return null;
    return r.id === null ? { documentId: null, version: null, added: false, superseded: true } : { documentId: String(r.id), version: Number(r.version), added: false };
  };
  const before = await deps.sql.tx(books, done);
  if (before) return before;

  const title = await deps.privacy(doc.title);
  const text = await deps.privacy(doc.text);
  const pieces = split(text);
  if (!pieces.length) throw new Error("The document has no words to search.");
  if (pieces.length > MOST_PASSAGES) throw new Error(`The document has ${pieces.length} lines; at most ${MOST_PASSAGES} can be searched.`);
  const sha = await sha256Hex(text);
  const vectors = await deps.embedder.embed(pieces.map((p) => p.content));
  const hashes = await Promise.all(pieces.map((p) => sha256Hex(p.content)));

  return deps.sql.tx(books, async (q) => {
    // One upload at a time for this document, so two at once can't take the same version or keep it twice.
    await q("SELECT pg_advisory_xact_lock(hashtextextended($1, 32))", [`${books.firmId}/${books.clientId}/${doc.key}`]);
    const same = await done(q);
    if (same) return same;
    if (!(await deps.mayStill(q))) return { notAllowed: true };
    const finished = (documentId: string | null) =>
      q("INSERT INTO document_uploads (firm_id, client_id, upload_id, doc_key, received_at, document_id) VALUES ($1, $2, $3, $4, $5::timestamptz, $6::uuid)", [books.firmId, books.clientId, doc.uploadId, doc.key, doc.receivedAt, documentId]);
    const newer = await q("SELECT 1 AS x FROM document_uploads WHERE firm_id = $1 AND client_id = $2 AND doc_key = $3 AND (received_at, upload_id) > ($4::timestamptz, $5) LIMIT 1", [books.firmId, books.clientId, doc.key, doc.receivedAt, doc.uploadId]);
    if (newer.length) {
      await finished(null);
      return { documentId: null, version: null, added: false, superseded: true };
    }
    const last = (await q("SELECT id::text AS id, version, sha256 FROM documents WHERE firm_id = $1 AND client_id = $2 AND doc_key = $3 ORDER BY version DESC LIMIT 1", [books.firmId, books.clientId, doc.key]))[0];
    if (last && last.sha256 === sha) {
      await finished(String(last.id));
      return { documentId: String(last.id), version: Number(last.version), added: false };
    }
    const version = last ? Number(last.version) + 1 : 1;
    const [made] = await q("INSERT INTO documents (firm_id, client_id, doc_key, title, version, upload_id, sha256) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id::text AS id", [books.firmId, books.clientId, doc.key, title, version, doc.uploadId, sha]);
    await q(
      `INSERT INTO passages (firm_id, client_id, document_id, line_start, line_end, part, content, embedding, embedding_model, embedded_sha256)
       SELECT $1, $2, $3::uuid, r.line, r.line, r.part, r.content, r.embedding::vector, $4, r.sha
       FROM jsonb_to_recordset($5::jsonb) AS r(line integer, part integer, content text, embedding text, sha text)`,
      [books.firmId, books.clientId, made!.id, deps.embedder.model, JSON.stringify(pieces.map((p, i) => ({ ...p, embedding: vectorText(vectors[i]!), sha: hashes[i] })))],
    );
    await finished(String(made!.id));
    return { documentId: String(made!.id), version, added: true };
  });
}

// Assumed by Claude:
// - Of two uploads received in the same thousandth of a second, the one with the higher ID counts as the newer.
// - The same text again as the current version is not a new version. The same text after a different version is: a person put the old policy back.
