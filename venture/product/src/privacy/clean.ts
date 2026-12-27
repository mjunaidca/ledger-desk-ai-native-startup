// What each kind of text may keep before it goes on, as the founder chose on 22 December 2026
// (docs/personal-data-flows.md; the settings are in docs/privacy-filter-eval.md).
import { calm } from "./calm";
import { type Detect, MAX_CHARS } from "./filter";
import { type Label, mask, type Span } from "./mask";
import { birthDates, payees, wholeNames } from "./names";
import { codes, keepsReferences, streets, tail, withoutCode } from "./places";
import { cutsAmounts, fixedFormats, keepsAmounts } from "./rules";

/**
 * typed: words a person typed or said, and text receipts, on their way to Claude. Names and dates stay; phone numbers,
 *   emails and account numbers are found by the rules, addresses and passwords by the rules and the filter.
 * names_too: feedback and the search index. Names and dates of birth are hidden as well, and a text with words in capitals is read twice.
 * question: a search question (step 32). Names stay; phones, emails and account numbers the filter sees are hidden as well as
 *   those the rules find, because no figure is read from a question.
 */
export type Use = "typed" | "names_too" | "question";
export type Cleaned = { ok: true; text: string } | { ok: false; say: string };
export type Clean = (use: Use, text: string) => Promise<Cleaned>;

const FROM_FILTER: Record<Use, ReadonlySet<Label>> = {
  typed: new Set(["private_address", "secret"]),
  question: new Set(["private_address", "private_email", "private_phone", "account_number", "secret"]),
  names_too: new Set(["private_person", "private_address", "private_email", "private_phone", "account_number", "secret"]),
};
export const FILTER_DOWN = "These words were not passed on: the check that hides personal details is not answering, and nothing goes out unchecked. Nothing was done with them. Please send them again in a few minutes.";
export const TOO_LONG = `These words were not passed on: they are longer than the check for personal details takes (${MAX_CHARS} characters). Nothing was done with them. Please send them in shorter parts.`;
/** The two refusals of this check: the person must hear them, whatever the AI says. */
export const UNCHECKED: ReadonlySet<string> = new Set([FILTER_DOWN, TOO_LONG]);

/** Four or five digits alone are a code from the client's chart (51000), as in rules.ts. */
const chartCode = (text: string, s: Span) => s.label === "account_number" && /^\s*\d{4,5}\s*$/.test(text.slice(s.start, s.end));

/** Every piece to hide: what the rules find, and what the filter saw, finished by the rules where it saw half. Pure, so the measurement scores exactly this. */
export function toHide(use: Use, given: string, spans: readonly Span[]): Span[] {
  // A PDF's hard and wide spaces are read as plain ones. One for one, so every place in the text stays the same.
  const text = given.replace(/[^\S\r\n\t ]/g, " ");
  const seen = spans.filter((s) => FROM_FILTER[use].has(s.label) && !(use === "question" && chartCode(text, s)));
  const kept = keepsReferences(text, seen.filter((s) => s.label !== "private_person"));
  // An "account" with no digit in it is a name or a shop: where names are hidden it is read as one.
  const wordy = (s: Span) => use === "names_too" && s.label === "account_number" && !/\d/.test(text.slice(s.start, s.end));
  const others = kept.filter((s) => !wordy(s)).map((s) => (s.label === "private_address" ? { ...s, end: Math.max(s.end, withoutCode(text, s.start, s.end + tail(text, s.end))) } : s));
  const names = use === "names_too" ? [...wholeNames(text, cutsAmounts(text, [...seen, ...kept.filter(wordy).map((s) => ({ ...s, label: "private_person" as const }))])), ...payees(text, seen), ...birthDates(text)] : [];
  // Whoever marked it, an amount inside a mark stays in the text, unless the mark is a password.
  return [...fixedFormats(text), ...codes(text), ...cutsAmounts(text, [...streets(text), ...names, ...keepsAmounts(text, others)])];
}

export function cleaner(detect: Detect): Clean {
  return async (use, text) => {
    if (!text.trim()) return { ok: true, text };
    if (text.length > MAX_CHARS) return { ok: false, say: TOO_LONG };
    try {
      const spans: Span[] = await detect(text);
      const again = use === "names_too" ? calm(text) : null;
      if (again) spans.push(...(await detect(again)));
      return { ok: true, text: mask(text, toHide(use, text, spans)) };
    } catch {
      // The founder's choice: refused, with the reason. The error itself is dropped, because it could hold the words.
      return { ok: false, say: FILTER_DOWN };
    }
  };
}

/** Where no filter was given at all: everything is refused, so forgetting it can never let a text through. */
export const REFUSE_ALL: Clean = async () => ({ ok: false, say: FILTER_DOWN });

const PART_CHARS = 2_000;
/**
 * A whole document for the search index (step 32), names hidden too: read a few paragraphs at a time, with every line break
 * kept, so a line keeps its number. Throws when any part can't be checked: then the document is not kept.
 */
export async function maskDocument(clean: Clean, text: string): Promise<string> {
  const parts: string[] = [];
  let part = "";
  // Cut at an empty line where there is one, so an address over several lines stays in one part.
  const blocks = text.split(/(?<=\n\s*\n)/).flatMap((b) => (b.length > PART_CHARS ? b.split(/(?<=\n)/) : [b]));
  for (const block of blocks) {
    if (part && part.length + block.length > PART_CHARS) parts.push(part), (part = "");
    part += block;
  }
  parts.push(part);
  let out = "";
  for (const p of parts) {
    const c = await clean("names_too", p);
    if (!c.ok) throw new Error(c.say);
    out += c.text;
  }
  return out;
}

/** The kinds of error we know, by the names and codes that JavaScript, Cloudflare, Neon, PostgreSQL and our own code give them. */
const NAMES = new Set(["Error", "TypeError", "RangeError", "SyntaxError", "ReferenceError", "AggregateError", "AbortError", "TimeoutError", "NetworkError", "DataCloneError",
  "error", "DatabaseError", "NeonDbError", "ZodError", "APIError", "WorkflowTimeoutError", "InferenceUpstreamError",
  "AdapterError", "StoreUnavailable", "StripeRefused", "AccountRefused", "NotSent", "NotDelivered", "NotMarkedSent"]);
const CODES = new Set(["ECONNREFUSED", "ECONNRESET", "ENOTFOUND", "EAI_AGAIN", "ETIMEDOUT", "EPIPE",
  "08000", "08003", "08006", "22001", "22003", "22007", "22008", "22023", "22P02", "23502", "23503", "23505", "23514", "23P01", "25006", "25P02", "25P03", "28000", "28P01",
  "40001", "40P01", "42501", "42601", "42703", "42804", "42883", "42P01", "42P10", "53100", "53200", "53300", "53400", "54000", "55000", "55P03", "57014", "57P01", "57P02", "57P03", "57P05",
  "58000", "58030", "P0001", "P0002", "XX000",
  "ACCESS_REVOKED", "TIMEOUT", "READ_ONLY", "UNBALANCED", "IMMUTABLE", "PERIOD_CLOSED", "MAPPING_MISMATCH", "WRONG_EXPORT", "NOT_CONNECTED", "SAME_COST", "NOT_FOUND"]);

/** What went wrong, for our log: the error's kind and code, never its message, which could hold a person's words. A name or code
 *  that is not on our lists could hold one too, so the log says only that it is not. An outer error may carry the inner one's name as its code. */
export function errorKind(e: unknown): string {
  const { name, code } = (e ?? {}) as { name?: unknown; code?: unknown };
  const kind = typeof name !== "string" || !name ? "Error" : NAMES.has(name) ? name : "unlisted error";
  if (typeof code !== "string" || !code) return kind;
  return CODES.has(code) || NAMES.has(code) ? `${kind} ${code}` : `${kind}, unlisted code`;
}

// Assumed by Claude:
// - The label the filter gives a date or a web address is ignored in both uses: the books need dates, and a web address in a message is nearly always a shop's.
// - A log line that says "unlisted" is worth less when we look for a fault, and is the price of never logging a word we don't know.
