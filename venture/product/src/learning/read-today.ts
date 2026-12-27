// Step 44's open finding, closed 27 December 2026: a lesson passed its check with the privacy filter of that day. Before its words are
// shown to a reviewer, or a suggestion is made from it, today's filter reads it. What can't be read is not shown and not used.
import type { Clean } from "../privacy/clean";
import { hiddenIn } from "./read-back";

export interface Today {
  /** Where today's filter would hide something in the lesson, and what kind. Throws when it can't answer. */
  hidden(lesson: string): Promise<string[]>;
  /** The judge's words as today's filter leaves them. Throws when it can't answer. */
  words(text: string): Promise<string>;
}
export type Kept = Map<string, { at: number; said: string[] | string }>;

/** The filter takes about two seconds a text, so an answer is used again for this long. Never one it couldn't give. */
const KEEP_MS = 10 * 60_000;
const KEEP_MOST = 500;

/** `kept`: answers of a short while ago, in this Worker's memory only. A deploy starts a new one, so new rules read everything again. */
export function readToday(clean: Clean, kept: Kept = new Map(), now: () => number = Date.now): Today {
  const once = async <T extends string[] | string>(key: string, ask: () => Promise<T>): Promise<T> => {
    const had = kept.get(key);
    if (had && now() - had.at < KEEP_MS) return had.said as T;
    const said = await ask();
    if (kept.size >= KEEP_MOST) kept.clear();
    kept.set(key, { at: now(), said });
    return said;
  };
  return {
    hidden: (lesson) => once(`lesson|${lesson}`, () => hiddenIn(clean, lesson)),
    words: (text) => once(`words|${text}`, async () => {
      const c = await clean("names_too", text);
      if (!c.ok) throw new Error(c.say);
      return c.text;
    }),
  };
}

// Assumed by Claude:
// - Ten minutes is short enough: the filter itself changes only with a release of ours.
