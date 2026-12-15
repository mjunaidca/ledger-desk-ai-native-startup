// The approval page's steps (step 20; moved here in step 22 when the page became a React screen), so the tests can
// run them without a browser. Pure: no fetch, no DOM.

export const SAYS = {
  loading: "Loading what you are asked to decide…",
  waiting: "Waiting for your fingerprint or PIN…",
  sending: "Sending your decision… This can take up to half a minute.",
  done: "Done. The month has your decision; you can close this page.",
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

/** What the page sends, read from its own address. A firm is never read from the address. */
export function bodyFrom(mode: "approve" | "resume", q: URLSearchParams): Record<string, string | null> {
  return mode === "approve" ? { link: q.get("link"), decision: q.get("decision") } : { clientId: q.get("client"), month: q.get("month") };
}

// Assumed by Claude:
// - The steps are the step 20 page's, unchanged; only where they live moved.
