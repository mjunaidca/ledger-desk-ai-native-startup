// Hiding marked pieces of a text. Pure code: it finds nothing by itself (src/privacy/rules.ts and the filter do).
export type Label = "account_number" | "private_address" | "private_date" | "private_email" | "private_person" | "private_phone" | "private_url" | "secret";
export interface Span { label: Label; start: number; end: number }

/** Which name a hidden piece gets when two finders marked the same place: the one that says most about the harm. */
const FIRST: readonly Label[] = ["secret", "account_number", "private_email", "private_phone", "private_address", "private_person", "private_url", "private_date"];

/** Overlapping marks become one, so no half of a piece is left standing. */
export function merge(spans: readonly Span[]): Span[] {
  const out: Span[] = [];
  for (const s of [...spans].sort((a, b) => a.start - b.start || b.end - a.end)) {
    const last = out.at(-1);
    if (last && s.start < last.end) {
      last.end = Math.max(last.end, s.end);
      if (FIRST.indexOf(s.label) < FIRST.indexOf(last.label)) last.label = s.label;
    } else out.push({ ...s });
  }
  return out;
}

/** The text with every marked piece replaced for good, such as [PRIVATE_PHONE]. */
export function mask(text: string, spans: readonly Span[]): string {
  let out = "";
  let at = 0;
  for (const s of merge(spans)) {
    if (s.start < at || s.end <= s.start || s.end > text.length) throw new Error("A mark lies outside the text.");
    // Line breaks inside a piece stay after its label, because a search result names its line (step 32).
    out += `${text.slice(at, s.start)}[${s.label.toUpperCase()}]${text.slice(s.start, s.end).replace(/[^\r\n]/g, "")}`;
    at = s.end;
  }
  return out + text.slice(at);
}

// Assumed by Claude:
// - The label left in the text (such as [PRIVATE_PHONE]) tells the reader that something was there, on purpose.
