// Fixed formats found by plain rules, beside the filter: emails, phone numbers, card, account and ID numbers.
// They answer the same way every time and need no model. They know nothing about names or addresses.
import type { Label, Span } from "./mask";

const EMAIL = /[\p{L}0-9._%+-]{1,100}@[A-Za-z0-9-]{1,63}(?:\.[A-Za-z0-9-]{1,63}){0,8}\.[A-Za-z]{2,63}/gu;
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
const ACCOUNT = /\b(?:accounts?|acct|a\/c|routing|iban|checking|chk|savings|sav|cuenta)\b/gi;
const ACCOUNT_LINK = /(?:numbers?|num|no\.?|número|#|is|ending(?: in)?|:)/iy;
const ACCOUNT_DIGITS = /\d(?:[ -]?\d){5,18}(?![\w-]|[.,]\d)/y;
const blank = /\s/;
/**
 * The number after "Account number:", however wide the gap: a PDF statement leaves long runs of spaces. A pattern would need a
 * longest gap, so the gap is walked instead. The walk stops at the first other word, so a long text is read about once.
 */
function namedNumbers(text: string): { start: number; end: number }[] {
  const past = (at: number) => { while (at < text.length && blank.test(text[at]!)) at++; return at; };
  return [...text.matchAll(ACCOUNT)].flatMap((m) => {
    let at = past(m.index + m[0].length);
    for (;;) {
      ACCOUNT_LINK.lastIndex = at;
      const link = ACCOUNT_LINK.exec(text);
      if (!link) break;
      at = past(at + link[0].length);
    }
    ACCOUNT_DIGITS.lastIndex = at;
    const number = ACCOUNT_DIGITS.exec(text)?.[0];
    return number ? [{ start: at, end: at + number.length }] : [];
  });
}

/** Marks that cover only an amount of money are dropped: the books are wrong without it, and it names nobody. */
export const keepsAmounts = <S extends Span>(text: string, spans: readonly S[]): S[] => spans.filter((s) => {
  const piece = text.slice(s.start, s.end);
  if (/^\s*-?\$?\d{1,3}(?:,?\d{3})*\.\d{2}\s*$/.test(piece)) return false;
  // A password can look like anything. Any other mark is dropped when it is a word for a sum and the sum ("TOTAL 994.18") or the front of one ("2189" of 2189.50).
  return s.label === "secret" || !(/^\s*(?:(?:total|subtotal|sum|tax|tip|balance|amount|due|paid|deposit|fee|payment|refund|cash|change|credit|debit)[ \t]+)?-?\$?\d{1,3}(?:,?\d{3})*\.\d{2}\s*$/iu.test(piece) || (/^\s*-?\$?\d[\d,]*$/.test(piece) && /^\.\d{2}(?!\d)/.test(text.slice(s.end))));
});

const AMOUNT = /(?:(?<![\p{L}\d.,/-])|(?<=(?<!\p{L})(?:USD|CAD|EUR|GBP|AUD)))-?\$?(?:\d{1,3}(?:,\d{3}){1,4}|\d{1,9})\.\d{2}(?![\d%]|[.,]\d)|(?<![\p{L}\d.,/-])-?\$(?:\d{1,3}(?:,\d{3}){1,4}|\d{1,9})(?![\d]|[.,]\d)/gu;
/** Written in numbers. A date of birth has its own rule and its own label. */
const DATE = /(?<![\w/.-])(?:\d{4}[/-]\d{1,2}[/-]\d{1,2}|\d{1,2}[/-]\d{1,2}[/-](?:\d{4}|\d{2}))(?![\w/-])/g;
/** Marks with every amount cut out of them, out of a name every date too, and without those that then hold no letter and no digit. A password is left whole. */
export function cutsAmounts(text: string, spans: readonly Span[]): Span[] {
  const amounts = [...text.matchAll(AMOUNT)].map((m) => ({ start: m.index, end: m.index + m[0].length }));
  const dates = [...text.matchAll(DATE)].map((m) => ({ start: m.index, end: m.index + m[0].length }));
  // "Emma Hollis 04/02/2019" can be a birth date of any year. Only a statement's own date is let go: first on its line, with a sum after it.
  const recent = dates.filter((d) => {
    const from = text.lastIndexOf("\n", d.start - 1) + 1;
    return d.start - from < 8 && !text.slice(from, d.start).trim() && amounts.some((a) => a.start >= d.end && !text.slice(d.end, Math.min(a.start, d.end + 400)).includes("\n") && a.start - d.end < 400);
  });
  const both = [...amounts, ...recent].sort((x, y) => x.start - y.start);
  return spans.flatMap((s) => {
    if (s.label === "secret") return [s];
    const pieces: Span[] = [];
    let at = s.start;
    for (const a of s.label === "private_person" ? both : amounts) if (a.start < s.end && a.end > at) {
      if (a.start > at) pieces.push({ ...s, start: at, end: a.start });
      at = a.end;
    }
    if (at < s.end) pieces.push({ ...s, start: at, end: s.end });
    return pieces.map((p) => {
      const words = text.slice(p.start, p.end);
      const lead = words.length - words.trimStart().length;
      return { ...p, start: p.start + lead, end: p.end - (words.length - lead - words.trim().length) };
    }).filter((p) => /[\p{L}\d]/u.test(text.slice(p.start, p.end)));
  });
}
/** Every pattern of this file that searches a text, for the test that none of them has a part without a longest length. */
export const FORMAT_RULES: readonly RegExp[] = [EMAIL, PHONE_WORLD, PHONE_US, PHONE_LOCAL, SSN, IBAN, CARD, ACCOUNT, ACCOUNT_LINK, ACCOUNT_DIGITS, AMOUNT, DATE];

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
  for (const s of namedNumbers(text)) if (!/^(?:\d{5} \d{1,4}|\d{4} \d{1,3})$/.test(text.slice(s.start, s.end))) out.push({ label: "account_number", ...s });
  return out;
}

// Assumed by Claude:
// - Ten digits in a row with no word before them are read as a phone number. An invoice number of ten digits is hidden too; the measurement shows how often.
// - A password written exactly like an amount ("123.45") is not hidden, because an amount must stay.
// - A chart code has at most five digits. A bank account number that short, or the last four digits of one, is not hidden.
// - A date that the filter marked together with a name is the books' only when it opens the line and a sum follows. Any other could be a birth date.
