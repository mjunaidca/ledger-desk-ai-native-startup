// The approval page's steps (step 20; moved here in step 22 when the page became a React screen), so the tests can
// run them without a browser. Pure: no fetch, no DOM.

export const SAYS = {
  loading: "Loading what you are asked to decide…",
  waiting: "Waiting for your fingerprint or PIN…",
  sending: "Sending your decision… This can take up to half a minute.",
  done: "Done. The month has your decision; you can close this page.",
  /** Received is not posted: the books are written afterwards, and they can refuse (Codex, 25 December 2026, finding 6). */
  approved: "Done. Your approval is recorded, and the month sends these entries to the books next. If one cannot be sent, the month stops and your home page shows it.",
  again: " Asking again…",
} as const;

/** After a refused press. 409 is the month's own answer (already signed, used, moved on): final, so the passkey is not offered again. */
export function afterRefusal(status: number | undefined): "stop" | "ask_again" {
  return status === 409 ? "stop" : "ask_again";
}

/**
 * What the page and its button say, from the decision in the page's own address, so a reject link never reads as an
 * approval (Codex review, 15 December 2026). Null for a decision the page does not know: then nothing is offered.
 */
export function decisionWords(decision: string | null): { heading: string; button: string } | null {
  if (decision === "approve") return { heading: "Approve", button: "Approve with your passkey" };
  if (decision === "reject") return { heading: "Reject", button: "Reject with your passkey" };
  if (decision === "sign") return { heading: "Sign", button: "Sign with your passkey" };
  return null;
}

/**
 * The address of the page for one signed link. The link is after the #, which a browser keeps to itself: it never reaches a
 * server, so no log of addresses can hold it (step 35; Codex found half of one in staging's stored logs).
 */
export const approvalUrl = (origin: string, link: string, decision: string, entry?: string) => `${origin}/approve?decision=${decision}${entry ? `&entry=${encodeURIComponent(entry)}` : ""}#link=${encodeURIComponent(link)}`;

/** What the page sends, read from its own address. A firm is never read from the address. A link sent before step 35 has its token before the #. */
export function bodyFrom(mode: "approve" | "resume", at: { search: string; hash: string }): Record<string, string | null> {
  const q = new URLSearchParams(at.search);
  return mode === "approve" ? { link: new URLSearchParams(at.hash.slice(1)).get("link") ?? q.get("link"), decision: q.get("decision"), ...(q.get("entry") ? { entry: q.get("entry") } : {}) } : { clientId: q.get("client"), month: q.get("month") };
}

// Assumed by Claude:
// - The steps are the step 20 page's, unchanged; only where they live moved.
// - The entry named by a rejection is in the address before the #; it is only an ID, and the link stays after the #.
