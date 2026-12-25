// Step 32: a person gives us one of the client's documents to answer from. The press keeps the file and starts a Workflow,
// then answers: splitting and embedding a long policy takes too long for a press. The Workflow is safe to run again,
// because the same upload is the same document in the database (src/search/ingest.ts).
import { may } from "../auth/roles";
import { evidenceKey, evidenceKeyOrNull } from "../platform/evidence-key";
import { createOnce } from "../month/start";
import type { DoorStore } from "../dsor/store";
import type { BooksRef } from "../dsor/types";
import { sha256Hex } from "./hash";
import type { Ingest, Ingested } from "./ingest";

/** All the Workflow is given: IDs and a fingerprint, never the document's words. Cloudflare keeps this for days. */
export interface DocumentKey { firmId: string; clientId: string; uploadId: string; /** Names the kept file: the document and who sent it. */ sha256: string; /** Our clock when the press arrived: decides which upload is the newest. */ receivedAt: string }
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
  const free = await deps.mayStart();
  if (!free.ok) return { ok: false, status: 503, say: `Documents can't be taken now: ${free.reason === "stopped" ? "the AI is stopped for this firm" : "the firm's AI budget for this month is used up"}. Nothing was kept.` };
  // The document's name is kept as it is, so it may hold no personal detail. This also shows the check is answering.
  const words = u.key.replace(/-/g, " ");
  let masked: string;
  try {
    masked = await deps.privacy(words);
  } catch {
    return { ok: false, status: 503, say: "Documents can't be taken now: the check that hides personal details is not answering. Nothing was kept." };
  }
  if (masked !== words) return no("The document's name seems to hold a personal detail. Use a plain name, such as expense-policy.");
  // The title and the name are kept beside the file, so they are part of the document's fingerprint. The upload's ID never
  // holds the sender: it must stay what it was before 25 December 2026, or an old upload sent again counts as a new version.
  const document = await sha256Hex(JSON.stringify([u.key, title, u.text]));
  const uploadId = await sha256Hex(JSON.stringify([where.firmId, where.clientId, u.pressId, document]));
  // The file's name does hold the sender: two people who send the same document keep a file each, with their own name on it.
  const sha256 = await sha256Hex(JSON.stringify([document, where.by]));
  await deps.keep(evidenceKey(where.firmId, where.clientId, `documents/${sha256}`), u.text, { key: u.key, title: encodeURIComponent(title), by: where.by });
  await deps.start(`doc-${uploadId}`, { firmId: where.firmId, clientId: where.clientId, uploadId, sha256, receivedAt: deps.now().toISOString() });
  return { ok: true, uploadId, say: "The document was received. It is not searchable yet: that takes a minute or two." };
}

/** Work for one upload has the upload's ID, and the file's too when it follows another person's refused work (startIngest). */
const workOfThisFile = (p: DocumentKey) => `doc-${p.uploadId}-${p.sha256.slice(0, 16)}`;
export const isWorkOf = (id: string, p: DocumentKey): boolean => id === `doc-${p.uploadId}` || id === workOfThisFile(p);

/**
 * Starts the Workflow once. Work that failed for good, or that ended because the sender was not allowed at that moment,
 * is started again when the same upload is sent again. The press has just checked who sends it now (src/api/v1.ts).
 * Starting again uses the values first given, so when it was someone else who was refused, this person's file gets work of
 * its own. It is still the same upload to the search, which keeps it once.
 */
export async function startIngest(workflow: Pick<Workflow<DocumentKey>, "create" | "get">, id: string, params: DocumentKey): Promise<void> {
  if ((await createOnce(workflow, id, params)).created) return;
  const there = await workflow.get(id);
  const { status, output } = await there.status();
  const ended = output as { notAllowed?: unknown; file?: unknown } | undefined;
  const refused = status === "complete" && ended?.notAllowed === true;
  if (refused && ended.file !== params.sha256 && id !== workOfThisFile(params)) return startIngest(workflow, workOfThisFile(params), params);
  if (refused || ["errored", "terminated"].includes(status)) await there.restart();
}

/** How the work ended: the document it became, a file that was gone, or a sender who may not. */
export type Worked = Ingested | { gone: true } | { notAllowed: true; /** The refused file, which is one person's. */ file: string };

export interface WorkDeps {
  file(name: string): Promise<{ text: string; meta: Record<string, string> } | null>;
  ingest(books: BooksRef, doc: Ingest): Promise<Ingested>;
  /** Whether the person who sent it may still add a document for this client, read now (mayStillAdd). */
  mayStill(by: string): Promise<boolean>;
}
/** The same two questions as at the press (src/api/v1.ts), read from the firm's own records. */
export async function mayStillAdd(store: Pick<DoorStore, "member" | "assigned">, where: BooksRef, by: string): Promise<boolean> {
  const member = await store.member(where.firmId, by);
  return member?.kind === "human" && may(member.roles, "add_document") && (await store.assigned(where.firmId, by, where.clientId));
}
/**
 * The Workflow's one step, which may run long after the press. A file that is gone was deleted with its firm: there is
 * nothing to do and nothing to retry. Nor is there when the person who sent it was removed, lost the role or was taken
 * off the client meanwhile: the file stays as evidence, and answers no question until someone who may sends it again.
 */
export async function ingestUploaded(deps: WorkDeps, p: DocumentKey): Promise<Worked> {
  const name = evidenceKeyOrNull(p.firmId, p.clientId, `documents/${p.sha256}`);
  const file = name ? await deps.file(name) : null;
  if (!file) return { gone: true };
  if (!file.meta.by || !(await deps.mayStill(file.meta.by))) return { notAllowed: true, file: p.sha256 };
  return deps.ingest({ firmId: p.firmId, clientId: p.clientId }, { uploadId: p.uploadId, receivedAt: p.receivedAt, key: file.meta.key ?? "", title: decodeURIComponent(file.meta.title ?? ""), text: file.text });
}

// Assumed by Claude:
// - Workflow.get(id).restart() runs the work again with the values it was first given (Cloudflare's Workflows page, read 22 December 2026).
// - It also restarts work that is complete: that page names no status that can't be restarted (read again 25 December 2026). Not tried on Cloudflare.
// - Documents arrive as plain text of up to 60,000 characters. Reading a PDF or a Word file into text is not built.
// - The file as it was sent is kept in the client's evidence folder, unmasked, like every other document a client sends;
//   only the search index holds the masked text. It is deleted with the firm.
// - Every file kept since step 32 names who sent it. One that does not is not made searchable, and stays as evidence.
