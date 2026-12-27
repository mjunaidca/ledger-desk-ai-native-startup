// Step 30's last open part (27 December 2026): the files sent in a conversation. Each is noted beside its conversation
// in the transaction that writes it, so deleting the conversation finds it; and it is deleted in the transaction that
// says it may go, so no entry can come to lean on it in between (src/deletion/conversation-files.sql).
import { evidenceKey } from "../platform/evidence-key";

type Query = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;
interface Records { tx<T>(firmId: string, fn: (q: Query) => Promise<T>): Promise<T> }

export interface SentFile { firmId: string; clientId: string; conversation: string; sha256: string }
/** Keeps a file somebody sent, and a voice note's words beside it. Both, or neither is on the conversation's list. */
export function keepSentFile(records: Records, bucket: Pick<R2Bucket, "head" | "put">) {
  return async (f: SentFile, bytes: Uint8Array, mimeType: string, words?: string): Promise<void> => {
    const key = evidenceKey(f.firmId, f.clientId, f.sha256);
    await records.tx(f.firmId, async (q) => {
      if ((await q("SELECT firm_leaving($1) AS leaving", [f.firmId]))[0]?.leaving !== false) throw new Error("This firm is leaving. Nothing was kept.");
      // First, and until this ends: nobody deletes this file meanwhile.
      await q("SELECT conversation_file_sent($1, $2, $3)", [f.conversation, f.clientId, f.sha256]);
      if (!(await bucket.head(key))) await bucket.put(key, bytes, { httpMetadata: { contentType: mimeType } });
      if (words !== undefined && !(await bucket.head(`${key}.txt`))) await bucket.put(`${key}.txt`, new TextEncoder().encode(words), { httpMetadata: { contentType: "text/plain; charset=utf-8" } });
    });
  };
}

/** Deletes the files of one conversation that nothing else needs. Asked again after a failure, it goes on where it was. */
export async function letFilesGo(records: Records, bucket: Pick<R2Bucket, "delete"> | undefined, firmId: string, conversation: string): Promise<{ sent: number; kept: number }> {
  const held = () => records.tx(firmId, (q) => q("SELECT client_id, sha256, what FROM conversation_files_held($1)", [conversation]));
  for (const h of await held()) {
    if (h.what !== "sent") continue;
    const key = evidenceKey(firmId, String(h.client_id), String(h.sha256));
    await records.tx(firmId, async (q) => {
      if ((await q("SELECT conversation_file_let_go($1, $2, $3) AS gone", [conversation, h.client_id, h.sha256]))[0]?.gone !== true) return;
      if (!bucket) throw new Error("The evidence bucket is not bound to this Worker.");
      await bucket.delete([key, `${key}.txt`]);
    });
  }
  const now = await held();
  if (now.some((h) => h.what === "sent")) throw new Error("A file came in while the conversation was being deleted.");
  return { sent: now.length, kept: now.filter((h) => h.what === "kept").length };
}

// Assumed by Claude:
// - If the file's deletion succeeds and the transaction then fails, the file is gone and the list still says "sent". The
//   next scheduled run says it again; until then an entry could name a file that is no longer there.
