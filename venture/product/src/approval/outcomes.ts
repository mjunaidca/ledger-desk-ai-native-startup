// What happens to each open item, written by the reviewer before they sign (step 26; heard in rehearsal cycle 2, an
// AI-played client, not a pilot, 20 December 2026: "you signed knowing about a duplicate payment, so why wasn't it
// fixed?"). One rule for the page, which keeps its button off, and for the month, which refuses by itself: the page is
// never trusted. Pure, with no imports, so the page can use it as it is.

/** One open item the reviewer answers for: its key in the month's record, and what it is in words. */
export interface OpenItem {
  key: string;
  what: string;
  /** Stands for the item exactly as it is: another amount or another line gives another mark (Codex finding 3, 20 December 2026). */
  mark: string;
}

/** A short mark of a text: two 32-bit FNV-1a hashes. It tells "changed" from "the same"; it protects nothing. */
export function markOf(text: string): string {
  const half = (h: number) => {
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
    return (h >>> 0).toString(16).padStart(8, "0");
  };
  return half(0x811c9dc5) + half(0x1234567);
}

/** The longest outcome kept for one item. */
export const OUTCOME_MAX = 500;
/** More items than a month has balances, accounts and entries left open. */
const ITEMS_MAX = 200;

/** Written: at least one word. A blank, a dash or a question mark is not what happens to an item. */
export const isWritten = (t: unknown): t is string => typeof t === "string" && t.trim().length <= OUTCOME_MAX && /\p{L}{2}/u.test(t);

const own = (o: object, key: string) => Object.prototype.hasOwnProperty.call(o, key);

/**
 * The open items with no written outcome. The month is signed only when there are none. With `seen` (the marks of the
 * items as the page showed them), words written for an item that has changed since do not count.
 */
export const unanswered = (items: readonly OpenItem[], outcomes: Readonly<Record<string, unknown>> | undefined, seen?: Readonly<Record<string, string>>): OpenItem[] =>
  items.filter((i) => !outcomes || !own(outcomes, i.key) || !isWritten(outcomes[i.key]) || (seen !== undefined && !(own(seen, i.key) && seen[i.key] === i.mark)));

/** The outcomes a request carries, trimmed; null when they are not words by item. None sent is none written. */
export function readOutcomes(v: unknown): Record<string, string> | null {
  if (v === undefined) return {};
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const all = Object.entries(v);
  if (all.length > ITEMS_MAX || all.some(([, t]) => typeof t !== "string" || t.trim().length > OUTCOME_MAX)) return null;
  return Object.fromEntries(all.map(([k, t]) => [k, (t as string).trim()]));
}

// Assumed by Claude:
// - "At least one word" is the whole check: whether the words are a good answer is the reviewer's judgement, and their
//   name stands beside them in the case file.
// - The passkey touch is for this link's signature, not for the words: they travel in the same request, from our own
//   page, after the touch. The case file says who sent them and when.
