// A bill or receipt from the client's own owner (role "client", his pick 2b on 14 December 2026: limited
// to sending documents and asking how the month stands). Step 20, stage 7b.
// The document is attached to their one client through the door, as them, so the door checks their
// membership and assignment again and records the decision. No model reads their words and no tool runs:
// a preparer or reviewer has the AI draft the entry from the kept document (reviewers since 18 December 2026). Their
// message text is not kept as an instruction.
import { may } from "../auth/roles";
import type { Caller, Door } from "../dsor/types";
import type { KeptDocument } from "./handle";

export function clientDocumentVia(door: Door) {
  return async (caller: Caller, clientId: string, doc: KeptDocument, _text: string): Promise<{ answer: string }> => {
    if (!may(caller.roles, "send_document")) throw new Error("Sending documents is not open to your role.");
    const r = await door.attachDocument(caller, { clientId, doc: { name: doc.name, mediaType: doc.mediaType, sha256: doc.sha256 } });
    if (!r.ok) return { answer: `The document was kept, but it could not be added to your month: ${r.message}` };
    return { answer: "Thank you. Your document is with your accountant, who will record it in this month's books. Nothing is posted until your accountant's reviewer approves it." };
  };
}

/** A member's kept file, added to their client's documents through the door as them (step 20 review fix). */
export function receiveVia(door: Door) {
  return async (caller: Caller, clientId: string, doc: KeptDocument): Promise<{ ok: true } | { ok: false; message: string }> => {
    const r = await door.attachDocument(caller, { clientId, doc: { name: doc.name, mediaType: doc.mediaType, sha256: doc.sha256 } });
    return r.ok ? { ok: true } : { ok: false, message: r.message };
  };
}

// Assumed by Claude:
// - The caller's role here was read again from our records by the channel handler just before; the door reads membership and assignment again itself.
// - A preparer or reviewer finds attached, unused documents through the month's records; a list of them is not built yet (leftover).
