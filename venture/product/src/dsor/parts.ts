// One document can need several entries that belong together. Which of them are not there (Codex, 26 December 2026).
import type { Proposal, ProposalState } from "./types";

/** Drafted once, and nobody decided on it: the set is as incomplete as if it had never been drafted. */
const GONE = new Set<ProposalState>(["INVALIDATED", "EXPIRED", "CANCELLED"]);
const documentOf = (p: Pick<Proposal, "entry">) => p.entry.subject?.split("#")[0];

/** The other entries of the same document's set that are there, from the month's own. */
export function othersOfSet(p: Proposal, month: readonly Proposal[]): Proposal[] {
  const document = p.forReviewer?.part && documentOf(p);
  return document ? month.filter((x) => x.id !== p.id && x.forReviewer?.part && documentOf(x) === document && !GONE.has(x.state)) : [];
}
/** How many entries of the set are missing. 0 for an entry that belongs to no set. */
export function missingOfSet(p: Proposal, month: readonly Proposal[]): number {
  const part = p.forReviewer?.part;
  return part ? part.of - new Set([part.n, ...othersOfSet(p, month).map((x) => x.forReviewer!.part!.n)]).size : 0;
}

// Assumed by Claude:
// - An entry the reviewer rejected is not missing: a person decided on it, and may approve the other.
// - All of a document's entries are in one month, because src/draft/propose.ts refuses a set that is not.
