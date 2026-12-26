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
export interface DocumentKey { firmId: string; clientId: string; uploadId: string; /** Names the kept file: the document and who sent it. */ sha256: string; /** Our clock when this upload's ID was asked for, whoever sent it: decides which upload is the newest. */ receivedAt: string }
export interface UploadDeps {
  /** Step 31's masking. Undefined where no filter is set up: then no document is taken at all. */
  privacy: ((text: string) => Promise<string>) | undefined;
  /** The firm's stop switch and budget: making a document searchable costs money. */
  mayStart(): Promise<{ ok: true } | { ok: false; reason: "stopped" | "over_budget" }>;
  now(): Date;
  keep(name: string, text: string, meta: Record<string, string>): Promise<void>;
  /** How the work stands that the code before 25 December 2026 began for this upload, under the upload's ID alone (olderWork). */
  olderWork(id: string): Promise<"none" | "done" | "unfinished">;
  /** Starts the Workflow under this ID; one that already exists is left as it is. */
  start(id: string, params: DocumentKey): Promise<void>;
}
export interface Upload { pressId: string; key: string; title: string; text: string }
export type Received = { ok: true; uploadId: string; say: string } | { ok: false; status: 400 | 503; say: string };

/** Masking took about 14 seconds for 1,000 characters on the founder's Mac (step 31, 22 December 2026): this is about 14 minutes. */
export const MOST_TEXT = 60_000;

/** The time of an upload whose own time is lost: before every other. */
const BEFORE_ALL = new Date(0).toISOString();

/**
 * An upload's ID holds the time it was asked for, on our clock. So a document that never reached us, or was stopped before
 * anything of it was kept, still counts from then when it is sent again (Codex, 26 December 2026). It is not signed: who may
 * upload may write another time in it, and gains no more than by asking for a new ID.
 */
export const newUploadId = (now: Date): string => `${now.getTime()}-${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`;
const askedAt = (id: string): number | undefined => (/^\d{13}-[0-9a-f]{12}$/.test(id) ? Number(id.slice(0, 13)) : undefined);

export async function receiveDocument(deps: UploadDeps, where: BooksRef & { by: string }, u: Upload): Promise<Received> {
  if (!deps.privacy) return { ok: false, status: 503, say: "Documents can't be taken yet: the step that hides personal details is not set up. Nothing was kept." };
  const asked = askedAt(u.pressId);
  const early = asked !== undefined && asked > deps.now().getTime() + 60_000;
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
  const received = (more = ""): Received => ({ ok: true, uploadId, say: `The document was received. It is not searchable yet: that takes a minute or two.${more}` });
  // Under an ID its sender made up, nothing says when the upload was first sent. Work begun under one before that date, and not
  // finished, is done now as older than everything else, so it can't replace a newer version. Any other is not taken: it could be
  // an old policy sent again after a newer one.
  const older = await deps.olderWork(olderWorkOf(uploadId));
  if (older === "done") return received();
  if (early || (asked === undefined && older === "none")) return no("Ask for an uploadId first, at this address with /upload-id after it. Send the document with that one, and with the same one if you send it again.");
  const receivedAt = asked === undefined ? BEFORE_ALL : new Date(asked).toISOString();
  // The file's name does hold the sender: two people who send the same document keep a file each, with their own name on it.
  const sha256 = await sha256Hex(JSON.stringify([document, where.by]));
  await deps.keep(evidenceKey(where.firmId, where.clientId, `documents/${sha256}`), u.text, { key: u.key, title: encodeURIComponent(title), by: where.by });
  const work: DocumentKey = { firmId: where.firmId, clientId: where.clientId, uploadId, sha256, receivedAt };
  await deps.start(workOf(work), work);
  return received(receivedAt === BEFORE_ALL ? " It was first sent before an update of ours, so it counts as older than any other version of this document. If it should replace the version you have now, send it with a new uploadId." : "");
}

/**
 * Each sender's file has work of its own, so one person's refusal never stops another's. All of it is the same upload to the
 * search, which keeps it once (src/search/ingest.ts).
 */
const workOf = (p: DocumentKey) => `doc-${p.uploadId}-${p.sha256.slice(0, 16)}`;
export const isWorkOf = (id: string, p: DocumentKey): boolean => id === workOf(p);
/** The ID work had before 25 December 2026. */
export const olderWorkOf = (uploadId: string) => `doc-${uploadId}`;

type Looked = Pick<Workflow<DocumentKey>, "get">;
const wasRefused = (s: InstanceStatus) => s.status === "complete" && (s.output as { notAllowed?: unknown } | undefined)?.notAllowed === true;
/** Cloudflare says that a Workflow does not exist only in the error's text (src/month/check.ts). */
export async function olderWork(workflow: Looked, id: string): Promise<"none" | "done" | "unfinished"> {
  try {
    const s = await (await workflow.get(id)).status();
    return s.status === "complete" && !wasRefused(s) ? "done" : "unfinished";
  } catch (e) {
    if (e instanceof Error && e.message.includes("instance.not_found")) return "none";
    throw e;
  }
}

/**
 * Starts the Workflow once. Work that failed for good, or that ended because the sender was not allowed at that moment,
 * is started again, with the values first given, when that person sends the same upload again. The press has just checked them (src/api/v1.ts).
 */
export async function startIngest(workflow: Looked & Pick<Workflow<DocumentKey>, "create">, id: string, params: DocumentKey): Promise<void> {
  if ((await createOnce(workflow, id, params)).created) return;
  const there = await workflow.get(id);
  const s = await there.status();
  if (wasRefused(s) || ["errored", "terminated"].includes(s.status)) await there.restart();
}

/** How the work ended: the document it became, a file that was gone, or a sender who may not. */
export type Worked = Ingested | { gone: true } | { notAllowed: true };

export interface WorkDeps {
  file(name: string): Promise<{ text: string; meta: Record<string, string> } | null>;
  /** `by` is who sent it: ingestDocument asks about them again inside its save. */
  ingest(books: BooksRef, doc: Ingest, by: string): Promise<Ingested | { notAllowed: true }>;
  /** Whether the person who sent it may still add a document for this client, read now (mayStillAdd). */
  mayStill(by: string): Promise<boolean>;
}
/** Who may add a document for a client: a person, with a role that may, whose client it is. */
export const mayAdd = (m: Awaited<ReturnType<DoorStore["memberFor"]>>): boolean => m?.kind === "human" && may(m.roles, "add_document");
/** The same questions as at the press (src/api/v1.ts), read from the firm's own records in one look. */
export async function mayStillAdd(store: Pick<DoorStore, "memberFor">, where: BooksRef, by: string): Promise<boolean> {
  return mayAdd(await store.memberFor(where.firmId, by, where.clientId));
}
/**
 * The Workflow's one step, which may run long after the press. A file that is gone was deleted with its firm: there is
 * nothing to do and nothing to retry. Nor is there when the person who sent it was removed, lost the role or was taken
 * off the client meanwhile: the file stays as evidence, and answers no question until someone who may sends it again.
 * Work begun before 25 December 2026 is not done either: two people who sent one document shared its file, and the later
 * name replaced the earlier, so the file can't show whose permission to ask about.
 */
export async function ingestUploaded(deps: WorkDeps, id: string, p: DocumentKey): Promise<Worked> {
  if (!isWorkOf(id, p)) return { notAllowed: true };
  const name = evidenceKeyOrNull(p.firmId, p.clientId, `documents/${p.sha256}`);
  const file = name ? await deps.file(name) : null;
  if (!file) return { gone: true };
  if (!file.meta.by || !(await deps.mayStill(file.meta.by))) return { notAllowed: true };
  return deps.ingest({ firmId: p.firmId, clientId: p.clientId }, { uploadId: p.uploadId, receivedAt: p.receivedAt, key: file.meta.key ?? "", title: decodeURIComponent(file.meta.title ?? ""), text: file.text }, file.meta.by);
}

// Assumed by Claude:
// - Workflow.get(id).restart() runs the work again with the values it was first given (Cloudflare's Workflows page, read 22 December 2026).
// - It also restarts work that is complete: that page names no status that can't be restarted (read again 25 December 2026). Not tried on Cloudflare.
// - Documents arrive as plain text of up to 60,000 characters. Reading a PDF or a Word file into text is not built.
// - The file as it was sent is kept in the client's evidence folder, unmasked, like every other document a client sends;
//   only the search index holds the masked text. It is deleted with the firm.
// - Every file kept since step 32 names who sent it. One that does not is not made searchable, and stays as evidence.
// - Two older uploads of one document that both lost their time count in the order of their IDs: nothing says which came first.
// - A sender asks for the uploadId when they send the document, not days before: it counts from when the ID was asked for.
// - Our own servers' clocks differ by less than a minute. An ID further ahead than that is refused.
