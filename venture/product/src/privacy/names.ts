// Names, where they are hidden (feedback, the search index, the lines lessons are learned from). The filter finds most; these
// rules finish names it left half hidden, find the person paid on a bank line, and give back a business it took for a person.
import type { Span } from "./mask";

/** Words that make a name a business or a kind of payment. Words that are also family names (Banks, Marsh, Mills) are left out on purpose. */
const TRADE = "llc|inc|corp|corporation|co|company|ltd|plc|lp|llp|group|holdings|partners|partnership|associates|bros|brothers|sons|supply|supplies|supplier|hardware|lumber|electric|electrical|electronics|plumbing|roofing|heating|cooling|hvac|mechanical|refrigeration|insulation|welding|metals?|steel|tools?|parts|auto|automotive|motors?|tires?|towing|trucking|transport|freight|logistics|rentals?|equipment|machinery|mfg|manufacturing|industries|industrial|construction|contracting|contractors?|builders|cleaning|cleaners|laundry|landscaping|paving|flooring|tile|cabinets?|furniture|uniforms?|paint|painting|paper|printing|signs?|office|stationery|insurance|financial|finance|brokerage|bank|credit|capital|mortgage|properties|realty|leasing|management|services?|solutions|systems|technologies|software|wireless|mobile|telecom|communications|energy|power|oil|gas|fuel|petroleum|propane|water|utilities|waste|disposal|sanitation|store|stores|shop|mart|market|outlet|warehouse|wholesale|depot|grocery|foods?|restaurant|cafe|diner|kitchen|grill|pizza|bakery|deli|taqueria|hotel|inn|motel|airlines?|travel|pharmacy|clinic|medical|dental|hospital|academy|school|university|county|city|club|goods|glass|garden|sporting|outfitters|pest|design|media|marketing|advertising|consulting|llantera|ferreter[ií]a|distribution|distributing|distributors?|enterprises|international|wholesalers?|suppliers|products|fabrication|fabricators|appliances|remodeling|restoration|recycling|hauling|fencing";
const PAYMENT = "payment|pymt|pmt|payroll|tax|taxes|taxpymt|fee|fees|deposit|dep|refund|rent|loan|interest|transfer|xfer|withdrawal|withdrawl|purchase|debit|savings|checking|chk|check|autopay|bill|online|mobile|cash|card|pos|ach|atm|wire|zelle|venmo|paypal|labor|contract|service|monthly|return|returned|reversal|adjustment|item|direct|from|for|to|by|and|the|total|invoice|inv|ref|visa|mastercard|amex|irs|dept|state|payable|vendor|new|batch|cleared|void|voided|late|missing|lost|stop|stopped|bounced|paid";
/** Trade words that are family names too (each is in the US census list of family names): "Mira Power", "Joe Steel". Alone they say nothing about who someone is. */
const FAMILY_TOO = "co|glass|garden|brothers|sons|power|steel|bank|grill|kitchen|mart|goods|water|pizza|fuel|credit|city|market|media|laundry|store|stores|signs?|welding|tools?|school|services?";
/** Payment words that are family names too. After a first name they stay hidden with it. */
const PAY_FAMILY = "new|card|fee|fees|service|check|wire|loan|labor|purchase|payment|state|batch|late";
/** Trades that make a street's name a shop's, for places.ts. Words that could begin a new sentence or name a unit ("Office 4") are left out. */
export const SHOP_WORDS = "supply|hardware|lumber|electric|electrical|plumbing|roofing|heating|cooling|hvac|mechanical|welding|metals?|steel|auto|automotive|tires?|towing|equipment|flooring|tile|furniture|glass|paint|pharmacy|market|bakery|deli|grill|cafe|diner|pizza|garden center|motors";
const SP = "[ \\t]{1,6}";
const W = "[\\p{L}'’.-]{1,40}";
const isAnyTrade = new RegExp(`^(?:${TRADE})$`, "iu");
const isFamilyToo = new RegExp(`^(?:${FAMILY_TOO})$`, "iu");
const isPayFamily = new RegExp(`^(?:${PAY_FAMILY})$`, "iu");
/** A company's legal form. "Company" is not one here, because it is an everyday word. */
const isForm = /^(?:llc|inc|corp|corporation|ltd|plc|lp|llp)$/iu;
/** A trade that is no family name. */
const isTrade = { test: (w: string) => isAnyTrade.test(w) && !isFamilyToo.test(w) };
const isPayment = new RegExp(`^(?:${PAYMENT})$`, "iu");
/** Payment words the filter takes into a name ("ZELLE TO"). Bill and Cash are left out: people are called that. */
const EDGE = new RegExp(`^(?:${PAYMENT.replace("|bill|", "|").replace("|cash|", "|")}|owe|owed|paid|pay|gave|give|reimburse)$`, "iu");
const bare = (w: string) => w.replace(/^['’.-]+|['’.-]+$/g, "");

/** Money between people: whoever stands here is a person unless a word says otherwise. One word is enough ("VENMO BRITTANY"). */
const PERSON_TO_PERSON = /^[ \t]{0,6}(?:zelle|venmo|cash[ \t]?app)\b[ \t*:-]{0,6}(?:(?:payment|pymt|pmt|transfer|cashout|credit|debit|dep|sent|check)[ \t]{1,6}){0,4}(?:(?:to|from)[ \t]{1,6})?/gimu;
/** Wages: two words or more, because one is as often the company that runs the payroll ("PAYROLL GUSTO"). */
const WAGES = /^[ \t]{0,6}(?:payroll|direct dep(?:osit)?)\b[ \t*:-]{0,6}(?:(?:payment|pymt|pmt|transfer|credit|debit|dep|sent|check)[ \t]{1,6}){0,4}(?:(?:to|from)[ \t]{1,6})?/gimu;
/** Companies that run a payroll or move wages, and words of a document's title: no person. */
const NO_PERSON = /^(?:gusto|adp|paychex|paycom|paylocity|paycor|intuit|quickbooks|rippling|deel|justworks|trinet|onpay|surepay|zenefits|bamboohr|square|stripe|policy|policies|report|reports|form|forms|authori[sz]ation|summary|register|agreement|handbook|manual|checklist|guide|schedule|journal|setup|procedures?|processing|provider|company|business|account|accounts|department|liabilit(?:y|ies)|expenses?|wages|run|period|list|template|training|onboarding|instructions?|request|notice|statement|records?|details|information|id|benefits?)$/iu;
/** A written check: often a person, sometimes a shop ("CHECK 1206 BEST BUY"). So the filter must have seen part of the name, and this rule finishes it, unless the words themselves are built as a family name is. */
const CHECK_TO = /(?<![\p{L}])(?:check|chk|cheque)[ \t]{0,6}(?:#[ \t]{0,3})?\d{1,8}[ \t]{1,6}/gimu;
/** "SOCORRO DE LA TORRE". */
const OF_FAMILY = /\p{L}[ \t]{1,6}(?:de la|de los|de las|del|van der|van den|von)[ \t]{1,6}\p{L}/iu;
/** Words on a receipt that a person's name follows, and hardly ever a company's. */
const NAMED_BY = /(?<![\p{L}])(?:sold by|served by|received by|le atendi[oó]|atendido por|signed(?: by)?)\b[ \t]{0,6}(?:[:.#-][ \t]{0,6})?/gimu;
/** The same, where a company stands as often ("Received from Verizon"): the filter must have seen at least part of the name. */
const PERHAPS_BY = /(?<![\p{L}])(?:received from|order for)\b[ \t]{0,6}(?:[:.#-][ \t]{0,6})?/gimu;
/** Words that say who someone is, only with a mark after them: "Employee Handbook" is a heading. */
const ROLE = /(?<![\p{L}])(?:cashier|server|renter|technician|tech|operator|sales ?rep|rep|employee)\b[ \t]{0,6}[:.#-][ \t]{0,6}/gimu;
/** Two words or more: "Approved by Finance", "Bill to: Verizon". */
const BILLED = /(?<![\p{L}])(?:sold to|attn|bill(?:ed)? to|prepared (?:for|by)|approved by|ordered by)\b[ \t]{0,6}(?:[:.#-][ \t]{0,6})?/gimu;
/** On a receipt, with no mark after the word: "RENTER NED PRUITT" and a sum, a phone number or a date under it. A document's heading has none. */
const ON_RECEIPT = /^[ \t]{0,6}(?:cashier|server|renter|technician|tech|operator|sales ?rep|rep|employee|customer|cust|cliente)[ \t]{1,6}(?=\p{Lu})/gimu;
const NUMBER_UNDER = /^[ \t]{0,6}\r?\n[^\n]{0,40}(?:\d\.\d{2}(?!\d)|\d{3}[ ).-]{1,2}\d{3}[ .-]?\d{4}|\d{1,2}[/-]\d{1,2}[/-]\d{2})/;
/** Two words or more: "Customer: Verizon" is a company, and a contractor's customers are mostly people. */
const CUSTOMER = /(?<![\p{L}])(?:customer|cust|cliente)\b[ \t]{0,6}[:.#-][ \t]{0,6}/gimu;
/** "Payee: Verizon": a person or a company, so the filter must have seen part of the name. */
const PERHAPS_ROLE = /(?<![\p{L}])(?:attention|payee)\b[ \t]{0,6}[:.#-][ \t]{0,6}/gimu;
const isRole = /^(?:cashier|server|customer|cust|cliente|renter|technician|tech|attention|attn|operator|rep|payee|employee)$/iu;
/** On a check only: endings of what companies make or sell ("FASTENERS", "CERAMICS") that family names don't have. */
const MADE_OR_SOLD = /\p{L}{2}(?:teners|tors|tions?|ics|eries|ories|ucts|ances|works)$/iu;
const NAME_HERE = new RegExp(`${W}(?:,?${SP}${W}){0,4}`, "uy");

/** The words that stand at a place, up to the first that is a kind of payment. Nothing when one of them says it is a business. */
function personAt(text: string, at: number, least: number, check: boolean): Span | undefined {
  NAME_HERE.lastIndex = at;
  const run = NAME_HERE.exec(text)?.[0];
  if (!run) return;
  let end = 0;
  let count = 0;
  for (const m of run.matchAll(new RegExp(W, "gu"))) {
    const word = bare(m[0]);
    if (isTrade.test(word) || NO_PERSON.test(word) || (check && count > 0 && MADE_OR_SOLD.test(word))) return;
    // A family name that is also a trade: after a first name it is the family's, except on a check, which often goes to a company.
    if (isAnyTrade.test(word) && (check || count === 0)) return;
    // "Mira Fee": one name alone, then a word that is a family name too.
    if (count === 4 || !/^\p{Lu}/u.test(word) || (isPayment.test(word) && !(count === 1 && isPayFamily.test(word)))) break;
    count++;
    end = m.index + m[0].length;
  }
  return count >= least ? { label: "private_person", start: at, end: at + end } : undefined;
}

/** The first character after a gap of any width. The patterns above stop after six spaces; a statement's columns can be wider. */
const pastGap = (text: string, at: number) => { while (text[at] === " " || text[at] === "\t") at++; return at; };

export function payees(text: string, seen: readonly Span[]): Span[] {
  const people = seen.filter((s) => s.label === "private_person");
  const out: Span[] = [];
  for (const [re, least, alone] of [[PERSON_TO_PERSON, 1, true], [WAGES, 2, true], [NAMED_BY, 1, true], [ROLE, 1, true], [CUSTOMER, 2, true], [BILLED, 2, true], [ON_RECEIPT, 2, true], [CHECK_TO, 2, false], [PERHAPS_BY, 1, false], [PERHAPS_ROLE, 1, false]] as const) for (const m of text.matchAll(re)) {
    const s = personAt(text, pastGap(text, m.index + m[0].length), least, re === CHECK_TO);
    if (s && re === ON_RECEIPT && !NUMBER_UNDER.test(text.slice(s.end, s.end + 60))) continue;
    if (s && ((alone && !(re === WAGES && NO_FIRST_NAME.test(bare(/\S{1,60}/u.exec(text.slice(s.start, s.end))![0])))) || (re === CHECK_TO && OF_FAMILY.test(text.slice(s.start, s.end))) || people.some((p) => p.start < s.end && p.end > s.start))) out.push(s);
  }
  return out;
}

const BEFORE = new RegExp(`(${W})${SP}$`, "u");
const AFTER = new RegExp(`${SP}(${W})`, "uy");
const sameCase = (name: string, w: string) => (/^\p{Lu}+$/u.test(name.replace(/\P{L}/gu, "")) ? /^\p{Lu}+$/u.test(w.replace(/\P{L}/gu, "")) : /^\p{Lu}/u.test(w));
const JOINS = /^(?:at|for|from|with|to|by|via|c\/o|attn)$/iu;
/** What may follow the trade in a business's name: "Sunset Hardware Center". Any other word could be a person beside it. */
const ENDING = /^(?:house|center|centre|works|world|pros?|plus|express|barn|yard|place|usa|and|of|the|&)$/iu;
const THING = /^[ \t]{1,6}(?:claims?|money|bills?|jobs?|repairs?|work|polic(?:y|ies)|premium|orders?|receipts?|invoices?|payments?|parts?|cards?|charges?|calls?|visits?|bids?|quotes?|estimates?|rent|fees?)(?!\p{L})/iu;
/**
 * First words of businesses that are nobody's first name. With one of them, two words and a trade are a business ("DESERT ROSE
 * CLEANING"); without, they could be a person and a trade ("MIRA HOLLIS INSURANCE") and stay hidden.
 */
const NO_FIRST_NAME = /^(?:sunset|desert|valley|mountain|lake|ocean|pacific|atlantic|western|eastern|northern|southern|north|south|east|west|southwest|northwest|southeast|northeast|midwest|national|american|united|universal|general|central|metro|city|county|coastal|gulf|blue|green|red|golden|silver|copper|iron|big|little|quality|best|premier|precision|elite|express|first|main|old|new|all|pro|advanced|allied|superior|professional|reliable|quick|rapid|fast|discount|family|home|house|sun|star|eagle|freedom|patriot|capital|cactus|mesa|canyon|prairie|summit|ridge|highland|harbor|beach|island|tropical|arizona|texas|tampa|tucson|downtown|uptown)$/iu;
/** Headings that only a person's name follows: not even "LLC" makes a business there. */
const PERSON_ONLY = /(?<!\p{L})(?:owner|tenant|driver|manager|spouse|husband|wife|worker|helper|foreman|employee|cashier|server|technician|operator)[ \t]{0,6}:[ \t]{0,6}/giu;
/** Headings that a person's name follows, for this only: what stands there is no business by its trade alone. */
const HEADING = /(?<!\p{L})(?:owner|contact|tenant|driver|manager|name|spouse|husband|wife|paid to|worker|helper|foreman)[ \t]{0,6}:[ \t]{0,6}/giu;
/** A job title after the trade: "Mira Hollis Construction Manager". */
const TITLE = /^[ \t]{1,6}(?:managers?|agent|director|owner|foreman|forewoman|supervisor|rep|representative|tech|technician|assistant|coordinator|engineer|specialist|consultant|contractor|apprentice|helper|lead|president|vp|officer|clerk|estimator|inspector|installer|dispatcher|buyer|broker|teacher|nurse|driver|worker|crew|boss|guy|man|lady)(?!\p{L})/iu;
/** Where a word on the line says that a person's name comes next: "Customer:", "ZELLE TO". */
const cues = (text: string) => [PERSON_TO_PERSON, WAGES, NAMED_BY, PERHAPS_BY, ROLE, CUSTOMER, BILLED, ON_RECEIPT, PERHAPS_ROLE, HEADING].flatMap((re) => [...text.matchAll(re)].map((m) => pastGap(text, m.index + m[0].length)));
const NEAR = new RegExp(`^(?:${W}${SP}){0,3}$`, "u");
/**
 * Whether a mark is surely a business's name, so that it may be given back. The filter said "person", so any doubt keeps it hidden.
 * Sure is: a legal form ("LLC"); a trade alone; or a first word that is nobody's first name, and a trade ("DESERT ROSE CLEANING").
 * Not sure are "Fletcher Doyle Roofing" and "Mira Travel": a person with that trade is written the same.
 */
function business(text: string, s: Span, named: readonly number[], alone: readonly number[]): boolean {
  const name = text.slice(s.start, s.end);
  // A mark over two lines, or with a comma, can hold a person beside a business: it stays.
  if (/[\n,]/.test(name)) return false;
  // The heading of an invoice, never "Ask Bill to call".
  if (/^bill$/iu.test(name) && /(?:^|\n)[ \t]{0,6}$/.test(text.slice(Math.max(0, s.start - 8), s.start)) && /^[ \t]{1,6}to[ \t]{0,6}(?::|\r?\n)/iu.test(text.slice(s.end, s.end + 20))) return true;
  const after = (starts: readonly number[]) => starts.some((at) => at <= s.start && s.start - at < 100 && NEAR.test(text.slice(at, s.start)));
  if (after(alone)) return false;
  const person = after(named);
  const words = (name.match(/\S{1,60}/gu) ?? []).map(bare);
  if (words.some((w) => JOINS.test(w))) return false;
  // The mark and up to four words after it, as far as they are written the same way.
  let end = s.end;
  for (let i = 0; i < 4 && !words.some((w) => isForm.test(w)); i++) {
    AFTER.lastIndex = end;
    const m = AFTER.exec(text);
    if (!m || !sameCase(name, m[1]!) || isPayment.test(bare(m[1]!))) break;
    words.push(bare(m[1]!));
    end += m[0].length;
  }
  const form = words.findIndex((w) => isForm.test(w));
  // "Priya Nair LLC", "Hank Whitaker Crane LLC". Not "Dana Whitlock Acme LLC": that could be a person beside a company.
  if (form > 0 && (form <= 2 || (form === 3 && isAnyTrade.test(words[2]!)))) return true;
  if (person) return false;
  const trade = words.findIndex((w) => isAnyTrade.test(w));
  if (trade < 0) return false;
  const own = (name.match(/\S{1,60}/gu) ?? []).length;
  // "Mira Hollis Cedar Supply" and "Acme Roofing Mira Hollis" could be a person and a shop.
  if (trade > 2 || words.slice(trade, Math.max(own, trade)).some((w) => w && !isAnyTrade.test(w) && !isPayment.test(w) && !ENDING.test(w))) return false;
  // "Mira Hollis Insurance claim", "Hollis Construction Manager": the trade belongs to the next word, not to the name.
  const next = text.slice(endOf(text, s.start, trade + 1), endOf(text, s.start, trade + 1) + 24);
  if (THING.test(next) || TITLE.test(next)) return false;
  if (NO_FIRST_NAME.test(words[0]!)) return true;
  // "Mira | HOLLIS ROOFING": the word before a mark can be the rest of the name.
  const before = BEFORE.exec(text.slice(Math.max(0, s.start - 40), s.start));
  const alsoName = before && /^\p{Lu}/u.test(before[1]!) && !isPayment.test(bare(before[1]!)) && !isAnyTrade.test(bare(before[1]!));
  return trade === 0 && !alsoName && isTrade.test(words[trade]!);
}
/** Where the n-th word from here ends. */
function endOf(text: string, start: number, n: number): number {
  let at = start;
  for (let i = 0; i < n; i++) at += /^\s{0,6}\S{1,60}/u.exec(text.slice(at, at + 70))?.[0].length ?? 0;
  return at;
}
/** A mark without the payment words at its edges. One over two lines is left as it is. */
function trimmed(text: string, s: Span): Span {
  let { start, end } = s;
  const words = [...text.slice(start, end).matchAll(/\S+/gu)].map((m) => ({ from: s.start + m.index, to: s.start + m.index + m[0].length, word: bare(m[0]), edge: EDGE.test(bare(m[0])) }));
  if (text.slice(start, end).includes("\n")) return s;
  // "Michael | Card": a family name marked alone, after a first name.
  const first = BEFORE.exec(text.slice(Math.max(0, start - 40), start))?.[1];
  if (words.length === 1 && isPayFamily.test(words[0]!.word) && first && /^\p{Lu}/u.test(first) && !isPayment.test(bare(first)) && !isAnyTrade.test(bare(first))) return s;
  while (words.length && words[0]!.edge) { words.shift(); start = words[0]?.from ?? end; }
  // "Mira Fee", "Mira Hollis Fee": the word that would be cut could be the family name.
  while (words.length && words.at(-1)!.edge && !(words.length > 1 && isPayFamily.test(words.at(-1)!.word))) { words.pop(); end = words.at(-1)?.to ?? start; }
  return { ...s, start, end };
}
/** The filter's own name marks: a business is let go, a half name is made whole. */
export function wholeNames(text: string, seen: readonly Span[]): Span[] {
  const named = cues(text);
  const alone = [...text.matchAll(PERSON_ONLY)].map((m) => pastGap(text, m.index + m[0].length));
  return seen.filter((s) => s.label === "private_person").map((s) => trimmed(text, s)).filter((s) => s.end > s.start && !business(text, s, named, alone)).map((s) => {
    let { start, end } = s;
    for (let i = 0; i < 40 && start > 0 && /\p{L}/u.test(text[start]!) && /[\p{L}'’-]/u.test(text[start - 1]!); i++) start--;
    const name = text.slice(start, end);
    // A name has at most four words here, so a mark is never stretched over a sentence.
    for (let words = name.split(/\s+/).length; words < 4; words++) {
      AFTER.lastIndex = end;
      const m = AFTER.exec(text);
      const w = m && bare(m[1]!);
      // "danny | furtado 200": in small letters, only when a sum or "for" comes next.
      const small = w && words === 1 && /^\p{Ll}+$/u.test(name) && /^\p{Ll}+$/u.test(w) && /^[ \t]{1,6}(?:\$?\d|for\b)/u.test(text.slice(end + m![0].length, end + m![0].length + 12));
      if (!w || (isPayment.test(w) && !(words === 1 && isPayFamily.test(w))) || isTrade.test(w) || /[.,;:]$/.test(name) || !(small || (sameCase(name, w) && /^\p{Lu}/u.test(name)))) break;
      end += m![0].length;
    }
    // "KWABENA | ASANTE": a bank line's first name left standing before a mark.
    const before = BEFORE.exec(text.slice(Math.max(0, start - 40), start));
    if (before && /^\p{Lu}[\p{Lu}'’-]+$/u.test(name) && /^\p{Lu}{2,}$/u.test(before[1]!) && !isPayment.test(before[1]!) && !isAnyTrade.test(before[1]!) && !isRole.test(before[1]!)) start -= before[0].length;
    return { label: s.label, start, end };
  });
}

/** A date of birth: other dates stay, because the books need them. A date glued to other letters or marks ("DOB2026-12-25") is a reference. */
const BORN = /(?<![\p{L}\d_/#-])(?:born(?: on)?|d\.?o\.?b\.?|date of birth|birth ?da(?:te|y)|naci[oó](?: el)?|nacid[oa](?: el)?|fecha de nacimiento)(?:[ \t]{1,6}(?:is|es)\b)?(?:[ \t]{0,6}[:=][ \t]{0,6}|[ \t]{1,6}(?:-[ \t]{1,6})?)(\d{1,4}[/.-]\d{1,2}[/.-]\d{1,4}|\d{1,2}(?:st|nd|rd|th)?[ \t]{1,6}(?:de[ \t]{1,6})?\p{L}{3,10}\.?,?[ \t]{1,6}(?:de[ \t]{1,6})?\d{4}|\p{L}{3,10}\.?[ \t]{1,6}\d{1,2}(?:st|nd|rd|th)?,?[ \t]{1,6}\d{4})(?![\w-])/giu;
/** Every pattern of this file that searches a text, for the test that none of them has a part without a longest length. */
export const NAME_RULES: readonly RegExp[] = [PERSON_TO_PERSON, WAGES, CHECK_TO, NAMED_BY, PERHAPS_BY, ROLE, CUSTOMER, BILLED, ON_RECEIPT, NUMBER_UNDER, PERHAPS_ROLE, OF_FAMILY, NAME_HERE, BEFORE, AFTER, THING, TITLE, HEADING, PERSON_ONLY, MADE_OR_SOLD, NEAR, BORN];
export const birthDates = (text: string): Span[] => [...text.matchAll(BORN)].map((m) => ({ label: "private_date" as const, start: m.index + m[0].length - m[1]!.length, end: m.index + m[0].length }));

// Assumed by Claude:
// - A sole trader's business name ("Hank Whitaker Crane LLC") is a business, as in step 31's texts, so it stays, except after a word such as "Owner:".
// - Someone called by a word of NO_FIRST_NAME ("Golden") is rare enough to give such a business back.
// - Someone paid by Zelle, Venmo or payroll with no business word beside the name is a person. A small business paid that way under a bare name is hidden too.
// - When a mark could be a person or a business, hiding a business costs a name in the books and showing a person can't be taken back, so it stays hidden.
// - Which trade and payment words are family names was looked up in the 1990 US census list; the rare ones that are plainly trades ("Corp") were left as trades.
// - A check, or "Payee:", to someone the filter did not see at all is more often a company than a person, so it stays.
