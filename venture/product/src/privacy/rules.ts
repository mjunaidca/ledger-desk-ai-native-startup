// Fixed formats found by plain rules, beside the filter: emails, phone numbers, card, account and ID numbers.
// They answer the same way every time and need no model. They know nothing about names or addresses.
import type { Label, Span } from "./mask";

const EMAIL = /[\p{L}0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/gu;
/** With a country code: +44 20 7946 0958. */
const PHONE_WORLD = /(?<![\w+])(?:\+|00)[1-9](?:[\s().-]{0,2}\d){7,14}(?![\w-])/g;
/** North American, with marks between or ten digits in a row. */
const PHONE_US = /(?<![\w$#.,-]|\d[ ])(?:1[\s.-]?)?(?:\(\d{3}\)\s?|\d{3}[\s.-]?)\d{3}[\s.-]?\d{4}(?![\w-]|[.,]\d)/g;
/** A local number without its area code, only after a word that says it is a phone: "call her on 555 0142". */
const PHONE_LOCAL = /\b(?:call|phone|tel|text|cell|mobile|ring|whatsapp)\b[^\d\n]{0,20}(\d{3}[\s.-]\d{4})(?![\w-]|[.,]\d)/gi;
/** A US social security number. */
const SSN = /(?<![\w-])\d{3}-\d{2}-\d{4}(?![\w-])/g;
const IBAN = /(?<!\w)[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,4})?(?!\w)/g;
/** 13 to 19 digits that pass the check every card number passes. */
const CARD = /(?<![\w-])\d(?:[ -]?\d){12,18}(?![\w-])/g;
/** Six digits or more after a word saying they are an account. Four or five are a code from the client's chart (51000), which the AI needs. */
const NAMED = /\b(?:accounts?|acct|a\/c|routing|iban|checking|chk|savings|sav|cuenta)\b(?:\s*(?:number|numbers|no\.?|num|#|is|ending(?: in)?|número|:))*\s*(\d(?:[ -]?\d){5,18})(?![\w-]|[.,]\d)/gi;

/** Marks that cover only an amount of money are dropped: the books are wrong without it, and it names nobody. */
export const keepsAmounts = <S extends Span>(text: string, spans: readonly S[]): S[] => spans.filter((s) => !/^\s*-?\$?\d{1,3}(?:,?\d{3})*\.\d{2}\s*$/.test(text.slice(s.start, s.end)));

function luhn(digits: string): boolean {
  let sum = 0;
  [...digits].reverse().forEach((c, i) => {
    const d = Number(c) * (i % 2 ? 2 : 1);
    sum += d > 9 ? d - 9 : d;
  });
  return sum % 10 === 0;
}

export function fixedFormats(text: string): Span[] {
  const out: Span[] = [];
  const add = (label: Label, re: RegExp, ok: (m: string) => boolean = () => true) => {
    for (const m of text.matchAll(re)) {
      const piece = m[1] ?? m[0];
      const start = m.index + m[0].length - piece.length;
      if (ok(piece)) out.push({ label, start, end: start + piece.length });
    }
  };
  add("private_email", EMAIL);
  add("private_phone", PHONE_WORLD);
  add("private_phone", PHONE_US);
  add("private_phone", PHONE_LOCAL);
  add("account_number", SSN);
  add("account_number", IBAN);
  add("account_number", CARD, (m) => luhn(m.replace(/\D/g, "")));
  // "account 51000 450": a chart code and an amount beside it, not an account number.
  add("account_number", NAMED, (m) => !/^(?:\d{5} \d{1,4}|\d{4} \d{1,3})$/.test(m));
  return out;
}

// Assumed by Claude:
// - Ten digits in a row with no word before them are read as a phone number. An invoice number of ten digits is hidden too; the measurement shows how often.
// - A password written exactly like an amount ("123.45") is not hidden, because an amount must stay.
// - A chart code has at most five digits. A bank account number that short, or the last four digits of one, is not hidden.
