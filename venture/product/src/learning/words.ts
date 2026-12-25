// Step 43: the words of a line, and whether a lesson is about it. cut-names.sql's lesson_matches holds the same rule.
import type { Label } from "../privacy/mask";

/** What the privacy step leaves where a detail was, such as [PRIVATE_PERSON]. It is no word: two hidden names are not one supplier. */
const MARKS: Record<Label, true> = { account_number: true, private_address: true, private_date: true, private_email: true, private_person: true, private_phone: true, private_url: true, secret: true };
const MARK = new RegExp(`\\[(?:${Object.keys(MARKS).join("|").toUpperCase()})\\]`, "g");
/** Only A to Z are lowered, here and in the database, so both sides read every letter alike. */
export const wordsOf = (text: string): string[] => text.replace(MARK, " ").replace(/[A-Z]/g, (c) => c.toLowerCase()).split(/[^a-z0-9]+/).filter(Boolean);
/** A bank cuts names short: "lumb" is "lumber". Both need four letters, and no digits. */
const LETTERS = /^[a-z]{4,}$/;
const cutShort = (a: string, b: string) => LETTERS.test(a) && LETTERS.test(b) && (a.startsWith(b) || b.startsWith(a));
/** Every word of the lesson is in the line, in full or cut short, and at least one of them in full. */
export const matches = (text: string, match: readonly string[]): boolean => {
  const has = new Set(wordsOf(text));
  return match.some((m) => has.has(m)) && match.every((m) => has.has(m) || [...has].some((h) => cutShort(h, m)));
};
/** The first JSON object in a model's answer, or nothing. */
export function jsonIn(text: string): unknown {
  const [from, to] = [text.indexOf("{"), text.lastIndexOf("}")];
  if (from < 0 || to < from) return undefined;
  try { return JSON.parse(text.slice(from, to + 1)); } catch { return undefined; }
}
/** One model's answer, however it was asked. */
export interface Answer { model: string; text: string; costMicros: bigint }
export interface Ask { system: string; user: string }
