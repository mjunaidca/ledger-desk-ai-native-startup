// Whether two words are the same supplier's name, one of them cut short by the bank, and whether a line holds a lesson's words.
// The lessons' own check (src/learning/words.ts) and the counting tool both use this, so a count and the check can't disagree.
// cut-names.sql's lesson_matches holds the same rule.

/** "lumb" is "lumber". Both need four letters, and no digits. */
const LETTERS = /^[a-z]{4,}$/;
export const cutShort = (a: string, b: string): boolean => LETTERS.test(a) && LETTERS.test(b) && (a.startsWith(b) || b.startsWith(a));
/** Every word looked for is in the line, in full or cut short, and at least one of them in full. */
export const holds = (line: ReadonlySet<string>, words: readonly string[]): boolean =>
  words.some((w) => line.has(w)) && words.every((w) => line.has(w) || [...line].some((h) => cutShort(h, w)));

// Assumed by Claude:
// - None.
