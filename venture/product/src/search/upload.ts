// Step 32: a person gives us one of the client's documents to answer from. The press keeps the file and starts a Workflow,
// then answers: splitting and embedding a long policy takes too long for a press. The Workflow is safe to run again,
// because the same upload is the same document in the database (src/search/ingest.ts).
import { evidenceKey, evidenceKeyOrNull } from "../platform/evidence-key";
import { createOnce } from "../month/start";
import type { BooksRef } from "../dsor/types";
import { sha256Hex } from "./hash";
import type { Ingest, Ingested } from "./ingest";

/** All the Workflow is given: IDs and a fingerprint, never the document's words. Cloudflare keeps this for days. */
export interface DocumentKey { firmId: string; clientId: string; uploadId: string; sha256: string; /** Our clock when the press arrived: decides which upload is the newest. */ receivedAt: string }
export interface UploadDeps {
  /** Step 31's masking. Undefined where no filter is set up: then no document is taken at all. */
  privacy: ((text: string) => Promise<string>) | undefined;
  /** The firm's stop switch and budget: making a document searchable costs money. */
  mayStart(): Promise<{ ok: true } | { ok: false; reason: "stopped" | "over_budget" }>;
  now(): Date;
  keep(name: string, text: string, meta: Record<string, string>): Promise<void>;
  /** Starts the Workflow under this ID; one that already exists is left as it is. */
  start(id: string, params: DocumentKey): Promise<void>;
}
export interface Upload { pressId: string; key: string; title: string; text: string }
export type Received = { ok: true; uploadId: string; say: string } | { ok: false; status: 400 | 503; say: string };

/** Masking took about 14 seconds for 1,000 characters on the founder's Mac (step 31, 22 December 2026): this is about 14 minutes. */
export const MOST_TEXT = 60_000;

export async function receiveDocument(deps: UploadDeps, where: BooksRef & { by: string }, u: Upload): Promise<Received> {
  if (!deps.privacy) return { ok: false, status: 503, say: "Documents can't be taken yet: the step that hides personal details is not set up. Nothing was kept." };
  const no = (say: string): Received => ({ ok: false, status: 400, say: `${say} Nothing was kept.` });
  const title = u.title.trim();
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(u.pressId)) return no("The upload needs an ID of letters, digits, - or _.");
  if (!/^[a-z0-9][a-z0-9-]{0,79}$/.test(u.key)) return no("The document's name may hold small letters, digits and dashes, such as expense-policy.");
  if (!title || title.length > 200) return no("Give the document a title of up to 200 characters.");
  if (!u.text.trim()) return no("The document has no words.");
  if (u.text.length > MOST_TEXT) return no(`The document is longer than ${MOST_TEXT} characters.`);
  const may = await deps.mayStart();
  if (!may.ok) return { ok: false, status: 503, say: `Documents can't be taken now: ${may.reason === "stopped" ? "the AI is stopped for this firm" : "the firm's AI budget for this month is used up"}. Nothing was kept.` };
  // The document's name is kept as it is, so it may hold no personal detail. This also shows the check is answering.
  const words = u.key.replace(/-/g, " ");
  let masked: string;
  try {
    masked = await deps.privacy(words);
  } catch {
    return { ok: false, status: 503, say: "Documents can't be taken now: the check that hides personal details is not answering. Nothing was kept." };
  }
  if (masked !== words) return no("The document's name seems to hold a personal detail. Use a plain name, such as expense-policy.");
  // The title and the name are kept beside the file, so they are part of its fingerprint.
  const sha256 = await sha256Hex(JSON.stringify([u.key, title, u.text]));
  const uploadId = await sha256Hex(JSON.stringify([where.firmId, where.clientId, u.pressId, sha256]));
  await deps.keep(evidenceKey(where.firmId, where.clientId, `documents/${sha256}`), u.text, { key: u.key, title: encodeURIComponent(title), by: where.by });
  await deps.start(`doc-${uploadId}`, { firmId: where.firmId, clientId: where.clientId, uploadId, sha256, receivedAt: deps.now().toISOString() });
  return { ok: true, uploadId, say: "The document was received. It is not searchable yet: that takes a minute or two." };
}

/** Starts the Workflow once. Work that failed for good is started again when the person sends the same upload again. */
export async function startIngest(workflow: Pick<Workflow<DocumentKey>, "create" | "get">, id: string, params: DocumentKey): Promise<void> {
  if ((await createOnce(workflow, id, params)).created) return;
  const there = await workflow.get(id);
  if (["errored", "terminated"].includes((await there.status()).status)) await there.restart();
}

export interface WorkDeps {
  file(name: string): Promise<{ text: string; meta: Record<string, string> } | null>;
  ingest(books: BooksRef, doc: Ingest): Promise<Ingested>;
}
/** The Workflow's one step. A file that is gone was deleted with its firm: there is nothing to do and nothing to retry. */
export async function ingestUploaded(deps: WorkDeps, p: DocumentKey): Promise<Ingested | { gone: true }> {
  const name = evidenceKeyOrNull(p.firmId, p.clientId, `documents/${p.sha256}`);
  const file = name ? await deps.file(name) : null;
  if (!file) return { gone: true };
  return deps.ingest({ firmId: p.firmId, clientId: p.clientId }, { uploadId: p.uploadId, receivedAt: p.receivedAt, key: file.meta.key ?? "", title: decodeURIComponent(file.meta.title ?? ""), text: file.text });
}

// Assumed by Claude:
// - Workflow.get(id).restart() runs the work again with the values it was first given (Cloudflare's Workflows page, read 22 December 2026).
// - Documents arrive as plain text of up to 60,000 characters. Reading a PDF or a Word file into text is not built.
// - The file as it was sent is kept in the client's evidence folder, unmasked, like every other document a client sends;
//   only the search index holds the masked text. It is deleted with the firm.
