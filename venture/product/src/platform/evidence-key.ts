// Step 30: the one place a stored file's name is made. Every file a firm sends us (documents, receipts, voice notes and
// their words, import files) is kept in R2 under evidence/<firm>/<client>/, so one firm's files are one prefix: a read
// can only name its own firm's files, and deleting a firm is deleting that prefix. The firm always comes from the
// signed-in caller or the month's own record, never from a tool's input.
const PART = /^[A-Za-z0-9_-]{1,64}$/;
const NAME = /^(imports\/|documents\/)?[0-9a-f]{64}(\.txt)?$/;

/** The key of one kept file. A part that could reach outside the firm's own folder is refused. */
export function evidenceKey(firmId: string, clientId: string, name: string): string {
  if (!PART.test(firmId) || !PART.test(clientId)) throw new Error("A firm or client ID may hold only letters, digits, - and _.");
  if (!NAME.test(name)) throw new Error("A kept file is named by its sha256 fingerprint.");
  return `evidence/${firmId}/${clientId}/${name}`;
}

/** The same key for a read: a name that is not a fingerprint names no kept file, so the read finds nothing. */
export function evidenceKeyOrNull(firmId: string, clientId: string, name: string): string | null {
  try { return evidenceKey(firmId, clientId, name); } catch { return null; }
}

/** The firm whose folder a key is in. A key outside the evidence folder is refused. */
export function firmOfKey(key: string): string {
  const [root, firmId = "", clientId = "", ...name] = key.split("/");
  if (root !== "evidence" || evidenceKeyOrNull(firmId, clientId, name.join("/")) === null) throw new Error("This is not the name of a kept file.");
  return firmId;
}

/** Everything one firm ever sent us: the prefix deletion lists and removes. */
export function firmPrefix(firmId: string): string {
  if (!PART.test(firmId)) throw new Error("A firm ID may hold only letters, digits, - and _.");
  return `evidence/${firmId}/`;
}

// Assumed by Claude:
// - sha256 fingerprints are written in lower-case hex everywhere they are made (sha256hex and the import's own); a
//   fingerprint in capitals would be refused here, which a test would show.
