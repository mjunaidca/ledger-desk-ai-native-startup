// Street addresses, PO boxes and short codes found by plain rules, beside the filter, which misses about half of the short
// addresses people type ("61 Pinnacle Row"). Rules hide a detail for its shape; they don't know whose it is.
import type { Span } from "./mask";
import { SHOP_WORDS } from "./names";

// Street words of the US Postal Service (Publication 28, Appendix C1), in three groups by how easily they mean something else.
/** Hardly ever anything but a street. */
const SURE = "Avenue|Ave|Av|Boulevard|Blvd|Lane|Ln|Parkway|Pkwy|Road|Roads|Rd|Street|Streets|St|Terrace|Terr|Trail|Trl|Turnpike|Tpke|Cir|Dr|Pl|Hwy|Expy|Plz|Xing|Cv|Aly|Mnr|Mdws|Hts|Hbr|Jct|Lndg|Rdg|Vlg|Vw|Crk|Crst|Cres|Fwy|Gdns|Grv|Holw|Knl|Knls|Pnes|Rnch|Shr|Shrs|Spgs|Strm|Trce|Vly|Wls|Byp|Cswy|Blf|Bnd|Brk|Cyn|Clf|Clfs|Crse|Flds|Frst|Frg|Gln|Hls|Lks|Mtn|Nck|Orch|Psge|Prts|Rpds|Smt|Trak|Trfy|Tunl";
/** Short forms that are also words, units or states ("PAYROLL IS HIGH", "2 PRIMER PT", "Revenue Est"): a street only with a unit, or a town and its state. */
const DOUBTFUL = "Is|Iss|Est|Ests|Pt|CT|SQ|Ter|Ctr|Spg|Sta|Vis|Br|Brg|Cor|Fld|Hl|Lk|Prt|Rte|Un|Vl|Wl";
/** Sure only as written in a sentence: "88 Quill Ct", never "100 WIRE NUTS CT". */
const MIXED = "Ct|Sq";
/** A street when nothing else follows ("5 Harbor Place," but not "3 Way Valve"). */
const LIKELY = "Alley|Circle|Circles|Close|Court|Courts|Crescent|Drive|Drives|Highway|Esplanade|Expressway|Freeway|Loop|Pike|Place|Plaza|Route|Row|Square|Squares|Walk|Walks|Way|Ways";
/** A street only with a long house number, or a unit or a town after it: "2 Garage Springs" are parts for a door. */
const RARE = "Annex|Arcade|Bayou|Beach|Bend|Bluff|Bluffs|Bottom|Branch|Bridge|Brook|Brooks|Burg|Burgs|Bypass|Camp|Canyon|Cape|Causeway|Center|Centers|Cliff|Cliffs|Club|Common|Commons|Corner|Corners|Course|Cove|Coves|Creek|Crest|Crossing|Crossroad|Crossroads|Curve|Dale|Dam|Divide|Estate|Estates|Extension|Extensions|Fall|Falls|Ferry|Field|Fields|Flat|Flats|Ford|Fords|Forest|Forge|Forges|Fork|Forks|Fort|Garden|Gardens|Gateway|Glen|Glens|Green|Greens|Grove|Groves|Harbor|Harbors|Haven|Heights|Hill|Hills|Hollow|Inlet|Island|Islands|Isle|Junction|Junctions|Key|Keys|Knoll|Knolls|Lake|Lakes|Land|Landing|Light|Lights|Loaf|Lock|Locks|Lodge|Mall|Manor|Manors|Meadow|Meadows|Mews|Mill|Mills|Mission|Motorway|Mount|Mountain|Mountains|Neck|Orchard|Oval|Overpass|Park|Parks|Parkways|Pass|Passage|Path|Pine|Pines|Plain|Plains|Point|Points|Port|Ports|Prairie|Radial|Ramp|Ranch|Rapid|Rapids|Rest|Ridge|Ridges|River|Run|Shoal|Shoals|Shore|Shores|Skyway|Spring|Springs|Spur|Spurs|Station|Stravenue|Stream|Summit|Throughway|Trace|Track|Trafficway|Tunnel|Underpass|Union|Unions|Valley|Valleys|Viaduct|View|Views|Village|Villages|Ville|Vista|Well|Wells";
const STATE = "A[KLRZ]|C[AOT]|D[CE]|FL|GA|HI|I[ADLN]|K[SY]|LA|M[ADEINOST]|N[CDEHJMVY]|O[HKR]|P[AR]|RI|S[CD]|T[NX]|UT|V[AIT]|W[AIVY]";

const up = (words: string) => words.split("|").flatMap((w) => [w, w.toUpperCase()]).join("|");
/** Things counted on a bill: "20 FT", "3 PC". A number before one is not a house number. */
const COUNTED = "(?!(?i:ft|feet|foot|in|inch|inches|pc|pcs|pvc|pk|pack|qt|gal|gallons?|lbs?|oz|qty|ea|box|bags?|rolls?|hours?|hrs?|days?|weeks?|months?|years?|miles?|mi|min|trucks?|men|guys|crew|stops?|jobs?|am|pm|percent|amp|ton|btu|volt|x|of|and|or|to|for|at|on|the|a|an|my|our|with|from|down|per)\\b)";
/** Every space and word below has a longest length, so that no text can hold a rule for long (test/privacy/slow-text.node.ts). */
const SP = "[ \\t]{1,6}";
const OSP = "[ \\t]{0,6}";
const WORD = "\\p{Lu}[\\p{L}'’.-]{0,30}";
/** After one of these a number is a card's, a check's or a bill's, not a house's: "POS DEBIT 4417 SUNSET HARDWARE CENTER", "Invoice: 2041". The last is our own lesson's sentence: its words come from such a line. */
const CARD_WORDS = "pos|debit|credit|card|checkcard|purchase|ach|visa|mastercard|acct|account|store";
const BILL_WORDS = "check|chk|cheque|ref|reference|trn|trans|transaction|auth|appr|approved|inv|invoice|order|sku|item|po|p\\.o\\.|ticket|estimate|quote|receipt|confirmation";
const NUMBER_OF = `${OSP}(?:(?:no|num|number)\\b\\.?${OSP})?[:#=-]{0,2}${OSP}#?`;
/** A shop's own name on a bank line, in capitals: "KWIK STOP 365 CEDAR LANE". */
const SHOP_BEFORE = "STOP|MART|SHOP|MARKET|DELI|GRILL|CAFE|PIZZA|FUEL|GAS|HARDWARE|SUPPLY|LIQUOR|TIRE|PHARMACY";
const NOT_A_HOUSE = `(?<!(?<!\\p{L})(?:${SHOP_BEFORE})${SP})(?<!(?<!\\p{L})(?i:(?:${CARD_WORDS}|${BILL_WORDS})(?!\\p{L})${NUMBER_OF}|lines that name ))`;
const HOUSE = `${NOT_A_HOUSE}(?<![\\p{L}\\d_$#.,/:-]|\\d )`;
const NUMBER = `${HOUSE}\\d{1,6}[A-Za-z]?(?:-\\d{1,4})?${SP}`;
const TURN = `(?:(?:[NSEWnsew]|[NSns][EWew]|North|South|East|West|NORTH|SOUTH|EAST|WEST)\\.?${SP})?`;
const NAME = `(?:${COUNTED}(?:${WORD}|\\d{1,3}(?i:st|nd|rd|th))${SP})`;
const UNIT = `(?:,?${SP}(?:(?i:apt|apartment|suite|ste|unit|bldg|building|floor|fl|room|rm|lot|trlr)\\b\\.?${OSP}(?:#[ \\t]?)?(?:\\d[\\w-]{0,5}|\\p{L}\\b)|#[ \\t]?[\\w-]{1,6})|,?${OSP}\\r?\\n${OSP}(?i:apt|apartment|suite|ste)\\b\\.?${OSP}(?:#[ \\t]?)?(?:\\d[\\w-]{0,5}|\\p{L}\\b))`;
const TURN_AFTER = `(?:${SP}(?:[NSEW]|[NS][EW])\\b\\.?)?`;
/** Only after a state, and on its line: a number of five digits that starts the next line is a code from the chart ("62100"). */
const ZIP = `(?:,?${SP}\\d{5}(?:-\\d{4})?(?!\\d|[.,]\\d))`;
/** TOWN_STATE has the state with it, for the street words that need more than a word after a comma ("2 Garage Door Springs, Cables"). ", Tempe, AZ 85281", "Tampa FL", ", Miami" at the end of a phrase. On the next line it needs a comma or a ZIP code: "GAS OR OIL" is no town. */
const TOWN_STATE = `(?:(?:,${OSP}|${SP})(?:${WORD}${SP}){0,3}${WORD}(?:,${OSP}|${SP})(?:${STATE})\\b${ZIP}?|,?${OSP}\\r?\\n${OSP}(?:${WORD}${SP}){0,3}${WORD}(?:,${OSP}(?:${STATE})\\b(?:${ZIP}|(?=${OSP}(?:[\\r\\n]|$)))|${SP}(?:${STATE})\\b${ZIP}))`;
const TOWN = `(?:${TOWN_STATE}|,${OSP}(?:${WORD}${SP}){0,2}${WORD}(?=${OSP}(?:[.,;!?\\r\\n)]|$)))`;
const TAIL = `${UNIT}?${TOWN}?`;
/** The end of a phrase, and no amount: "1 Belt Drive 45.00". */
const ENDS_PLAIN = `(?=${OSP}(?:[.,;:!?)\\r\\n]|$|\\p{Ll}))`;
const ENDS = `(?=${OSP}(?:[.,;:!?)\\r\\n]|$|[-–$#\\d]|\\p{Ll}))`;
/** A trade right after the street word makes it a shop's name: "First Street Supply". */
const NO_SHOP = `(?!${SP}(?i:${SHOP_WORDS})\\b)`;

const STREETS = [
  new RegExp(`${NUMBER}${TURN}${NAME}{1,4}(?:${up(SURE)}|${MIXED})\\b\\.?${NO_SHOP}${TURN_AFTER}${TAIL}`, "gu"),
  new RegExp(`${NUMBER}${TURN}${NAME}{1,4}(?:${up(LIKELY)})\\b${NO_SHOP}${TURN_AFTER}(?:${UNIT}${TOWN}?|${TOWN}|${ENDS_PLAIN})`, "gu"),
  new RegExp(`${HOUSE}\\d{3,6}${SP}${TURN}${NAME}{1,4}(?:${up(LIKELY)})\\b${NO_SHOP}${TURN_AFTER}${ENDS}`, "gu"),
  new RegExp(`${NUMBER}${TURN}${NAME}{1,4}(?:${up(RARE)}|${up(DOUBTFUL)})\\b\\.?${NO_SHOP}${TURN_AFTER}(?:${UNIT}${TOWN}?|${TOWN_STATE})`, "gu"),
  new RegExp(`${HOUSE}\\d{3,6}${SP}${TURN}${NAME}{1,4}(?:${up(RARE)})\\b${ENDS}`, "gu"),
  // No street word at all: "12 Wexcombe, apt 3".
  new RegExp(`${NUMBER}${TURN}${NAME}{0,3}${WORD},?${SP}(?i:apt|apartment|suite|ste)\\b\\.?${OSP}(?:#[ \\t]?)?[\\w-]{1,6}${TOWN}?`, "gu"),
  // Numbered roads: "1801 County Road 540A", "3100 US Highway 41 S".
  new RegExp(`${NUMBER}${TURN}(?i:(?:old|us|u\\.s\\.|state|county|farm|interstate)${SP}){0,2}(?i:highway|hwy|road|rd|route|rte|rt|cr|sr|fm)${SP}\\d{1,4}[A-Za-z]?\\b${TURN_AFTER}${TAIL}`, "gu"),
  // Typed in small letters: only plain street words, and only where a place is expected or the house number is long.
  new RegExp(`(?:(?<=\\b(?:at|to|on|from|near|in|is|address|en)[: ]{1,3})\\d{1,6}|${HOUSE}\\d{3,6})${SP}(?:(?:[nsew]|[ns][ew]|north|south|east|west)\\.?${SP})?(?:${COUNTED}\\p{Ll}[\\p{Ll}'’-]{0,30}${SP}){1,3}(?:street|st|avenue|ave|road|rd|lane|ln|boulevard|blvd|drive|dr|court|ct|circle|cir|terrace|parkway|pkwy|trail|trl)\\b\\.?(?!${SP}(?:fees?|costs?|filing|case|date|judge)\\b)${NO_SHOP}${UNIT}?(?:,${OSP}\\p{Ll}{1,30}(?:[ \\t]\\p{Ll}{1,30}){0,2}${SP}(?:${STATE.toLowerCase()}|${STATE})\\b${ZIP}?)?${TOWN}?`, "gu"),
  /(?<![\p{L}\d])P\.?[ \t]?O\.?[ \t]?Box[ \t]{0,6}(?:#[ \t]{0,3})?\d{1,7}\b/giu,
  /(?<![\p{L}\d])(?:Rt|Rte|Route|RR|HC)\.?[ \t]{1,6}\d{1,3},?[ \t]{1,6}Box[ \t]{1,6}\d{1,6}[A-Z]?\b/giu,
  // Streets named the Spanish way, the number last: "Calle Naranjo 48".
  /(?<![\p{L}\d])(?:Calle|Avenida|Av\.|Carrera|Callej[oó]n|Calzada|Privada)[ \t]{1,6}(?:(?:de|del|la|las|los|el)[ \t]{1,6}){0,2}\p{Lu}[\p{L}'’-]{0,30}(?:[ \t]{1,6}\p{Lu}[\p{L}'’-]{0,30}){0,3}[ \t]{1,6}(?:#|No\.?[ \t]{0,3})?\d{1,5}\b(?:,[ \t]{0,6}\p{Lu}[\p{L}'’-]{0,30})?/gu,
  // No street word, but a town, a state and a ZIP code after the name: "61 Wexcombe, Tempe, AZ 85281", or the town on the next line.
  new RegExp(`${NUMBER}${TURN}${NAME}{0,4}${WORD}(?:,${OSP}|${SP})(?:${WORD}${SP}){0,2}${WORD}(?:,${OSP}|${SP})(?:${STATE})\\b\\.?${ZIP}`, "gu"),
  new RegExp(`${HOUSE}\\d{3,6}${SP}${TURN}${NAME}{0,3}${WORD},?${OSP}\\r?\\n${OSP}(?:${WORD}${SP}){0,2}${WORD}(?:,${OSP}|${SP})(?:${STATE})\\b\\.?${ZIP}`, "gu"),
];
const TAIL_ONLY = new RegExp(TAIL, "uy");

const LINK = "(?:[ \\t]{1,6}(?:is|are|was|now|new|changed|set|to|for|the|a|of|and|our|my|his|her|at|in|on|number|no|card|fuel|gas|shop|office|house|truck|van|front|back|side|door|gate|unit)\\b\\.?|[ \\t]{0,6}(?:'s|[:=\\/–-])){0,8}[ \\t]{0,6}";
/** A short code after a word that says what it opens. "account code 62100" and "job code 4471" are not among them, nor is an account called LOCKBOX-62100, nor "500 dollars". */
const DOOR_CODE = new RegExp(`\\b(?:(?:gate|door|alarm|garage|entry|access|security|keypad|safe|lock ?box|vault)[ \\t]{1,6}(?:codes?|combo|combination|pins?|passcode)|lock ?box(?:es)?(?=[ \\t]{0,6}(?:[^\\d\\s-]|-[ \\t]))|passcode|pin(?!-\\d{5}(?!\\d))|combination(?![ \\t]{1,6}of\\b))\\b${LINK}(#?\\d{3,8}[#*]?)(?![\\w-]|[.,]\\d|[ \\t]{0,3}(?:dollars?|bucks|usd|cad|eur|euros?|gbp|pounds|aud|percent|%|(?:in[ \\t]{1,6})?cash|a month|per|each))`, "giu");
/** The word after "password is": one with a digit or a mark inside it, so "password is wrong" stays. */
const PASSWORD = new RegExp(`\\b(?:password|passwd|pwd|passphrase|contraseña|clave|wi-?fi(?=[ \\t]{0,6}(?:is\\b|[:=]|password|pass\\b|key|code|pw\\b)))\\b${LINK}((?=[^\\s]{0,60}[\\d!@#%^&*_+=~])(?!-?\\$?[\\d.,]{1,30}(?:/\\p{L}{1,10})?(?:[\\s,;]|$)|AT&T\\b|(?:inv|ref|po|wo|sku)[#-]?\\d|\\d{1,4}[/-]\\d{1,2}(?![\\w]))[^\\s,;]{4,60}?)(?=[.,;!?)]{0,3}(?:\\s|$))`, "giu");

/** A number that a card, a check or a bill was just named for: "POS DEBIT 5214". */
const NAMED_NUMBER = new RegExp(`(?<!\\p{L})(?:${CARD_WORDS}|${BILL_WORDS})(?!\\p{L})${NUMBER_OF}$`, "iu");
const BILL_NUMBER = new RegExp(`(?<!\\p{L})(?:${BILL_WORDS})(?!\\p{L})${NUMBER_OF}$`, "iu");
const CARD_NUMBER = new RegExp(`(?<!\\p{L})(?:pos|debit|credit|card|checkcard|purchase|ach|visa|mastercard|${BILL_WORDS})(?!\\p{L})${NUMBER_OF}\\d{3,5}$`, "iu");
const ONLY_BILL = new RegExp(`^\\s{0,3}(?:${BILL_WORDS})(?!\\p{L})${NUMBER_OF}\\d{1,11}\\s{0,3}$`, "iu");
/** "Bank account on this invoice: 12345678", "Invoice: 12345678 account number on file": the line itself says what the number is. */
const PRIVATE_NUMBER = /(?<!\p{L})(?:accounts?|acct|a\/c|bank|routing|iban|checking|savings|cuenta|banco|ssn|social security|licen[sc]e|passport|ein|tax id|phone|cell|mobile|call|text|tel)(?!\p{L})/iu;
/** The line a mark stands on, and the line above when that is a heading with no number of its own. At most 200 characters each way. */
function around(text: string, s: Span): string {
  const from = text.lastIndexOf("\n", s.start - 1) + 1;
  const above = from > 0 ? text.slice(Math.max(text.lastIndexOf("\n", from - 2) + 1, from - 200), from) : "";
  const rest = text.slice(s.end, s.end + 200);
  return `${/\d/.test(above) ? "" : above} ${text.slice(Math.max(from, s.start - 200), s.end)} | ${rest.split("\n", 1)[0]}`;
}
const CHECK_LINE = /(?:^|\n)[ \t]{0,6}(?:\d{1,4}[/-]\d{1,2}(?:[/-]\d{1,4})?[ \t]{1,6})?(?:check|chk)[ \t]{0,6}#?$/iu;
/** The state and the five digits an address ends with. */
const LAST_ZIP = new RegExp(`(?<![\\p{L}])(${STATE})(\\.?,?${SP})(\\d{5})$`, "u");
/** The line of a card purchase, as a bank writes it. The place on it is the shop's. The filter may still mark it, and then it is hidden. */
const CARD_PURCHASE = /^[ \t]{0,6}(?:\d{1,4}[/-]\d{1,2}(?:[/-]\d{1,4})?[ \t]{1,6})?(?:pos|(?:debit[ \t]{1,6})?card[ \t]{1,6}purchase|checkcard|check[ \t]{1,6}card|purchase[ \t]{1,6}authorized)(?!\p{L})/iu;
/** Every pattern of this file, for the test that none of them has a part without a longest length. */
export const PLACE_RULES: readonly RegExp[] = [...STREETS, TAIL_ONLY, DOOR_CODE, PASSWORD, NAMED_NUMBER, BILL_NUMBER, CARD_NUMBER, ONLY_BILL, LAST_ZIP, PRIVATE_NUMBER, CHECK_LINE, CARD_PURCHASE];
const before = (text: string, at: number) => text.slice(Math.max(0, at - 40), at);
/** The filter's marks without the numbers the books need: a check's or a bill's own number, and a bare number it took for an address. */
export function keepsReferences(text: string, marks: readonly Span[]): Span[] {
  return marks.flatMap((s) => {
    const piece = text.slice(s.start, s.end);
    if (s.label === "account_number" || s.label === "private_phone") {
      if (PRIVATE_NUMBER.test(around(text, s))) return [s];
      const number = /\d[\d-]{0,14}$/.exec(piece.trimEnd());
      // "CHECKCARD 3391": four or five digits after a card's word are the card's end or the terminal's, as in rules.ts.
      // Words behind them in the same mark can be a person's ("8820 DALE BROOK"), so only the digits are let go.
      if (s.label === "account_number" && (piece.match(/\d/g)?.length ?? 9) <= 5) {
        const card = /^(.{0,40}?\d{3,5})(?!\d)\s{0,6}/su.exec(piece);
        if (card && CARD_NUMBER.test(before(text, s.start) + card[1]!)) return card[0].length < piece.length ? [{ ...s, start: s.start + card[0].length }] : [];
      }
      // Seven digits with one mark after the third are a phone's, whatever word stands before them.
      if (s.label === "private_phone" && /^\s*\d{3}[ .-]\d{4}\s*$/.test(piece)) return [s];
      return number && number[0].replace(/-/g, "").length < 12 && BILL_NUMBER.test(before(text, s.start) + piece.slice(0, number.index)) && !/\d/.test(piece.slice(0, number.index)) ? [] : [s];
    }
    if (s.label !== "private_address") return [s];
    if (ONLY_BILL.test(piece)) return [];
    if (/^\s*\d{1,6}\s*$/.test(piece)) return !NAMED_NUMBER.test(before(text, s.start)) || /^[ \t]{1,6}\p{Lu}/u.test(text.slice(s.end, s.end + 8)) || marks.some((o) => o !== s && o.label === s.label && o.start <= s.end + 2 && o.end >= s.start - 2 && /\p{L}/u.test(text.slice(o.start, o.end))) ? [s] : [];
    // A bank's own line for a written check: the number is the check's. After any other word it can be a house's ("Order: 61 Wexcombe"), and stays hidden.
    const number = CHECK_LINE.test(before(text, s.start)) && /^\s{0,6}\d{1,8}\s{1,6}/.exec(piece);
    return [number ? { ...s, start: s.start + number[0].length } : s];
  });
}

/** NOT_A_HOUSE looks back over six blanks; a statement's columns can be wider: "Invoice:            2041 First Street". */
function afterBill(text: string, at: number): boolean {
  let from = at;
  while (text[from - 1] === " " || text[from - 1] === "\t") from--;
  return at - from > 6 && /^\d/.test(text.slice(at, at + 1)) && NAMED_NUMBER.test(before(text, from));
}
const onCardPurchase = (text: string, at: number) => { const from = text.lastIndexOf("\n", at - 1) + 1; return at > from && CARD_PURCHASE.test(text.slice(from, Math.min(at, from + 80))); };
export function streets(text: string): Span[] {
  const out: Span[] = [];
  for (const re of STREETS) for (const m of text.matchAll(re)) if (!afterBill(text, m.index) && !onCardPurchase(text, m.index)) out.push({ label: "private_address", start: m.index, end: m.index + m[0].length });
  // A box or a numbered road may have its town after it.
  for (const s of out) s.end += tail(text, s.end);
  return out.map((s) => ({ ...s, end: withoutCode(text, s.start, s.end) }));
}
/** What the ZIP codes of each state begin with (US Postal Service, Publication 65). */
const ZIPS: readonly (readonly [string, RegExp])[] = [
  ["CT|MA|ME|NH|NJ|RI|VT", /^0/], ["DE|NY|PA", /^(?:1|00[56]|063)/], ["DC|MD|NC|SC|VA|WV", /^(?:2|569)/], ["AL|FL|GA|MS|TN", /^3/], ["IN|KY|MI|OH", /^4/],
  ["IA|MN|MT|ND|SD|WI", /^5/], ["IL|KS|MO|NE", /^6/], ["AR|LA|OK|TX", /^(?:7|885)/], ["AZ|CO|ID|NM|NV|UT|WY", /^8/], ["AK|CA|HI|OR|WA", /^9/],
];
/** Where an address ends when the number after its state is no ZIP code of that state and a name follows: "Tempe AZ | 62100 PARTS" is a code from the chart. In a sentence ("AZ 62100 is done") it is a mistyped ZIP code, and stays hidden. */
export function withoutCode(text: string, start: number, end: number): number {
  const m = LAST_ZIP.exec(text.slice(Math.max(start, end - 20), end));
  if (!m || !/^[ \t]{1,6}\p{Lu}/u.test(text.slice(end, end + 8))) return end;
  const own = ZIPS.find(([states]) => states.split("|").includes(m[1]!));
  return own && !own[1].test(m[3]!) ? end - m[2]!.length - m[3]!.length : end;
}
/** How much of a unit, a town, a state and a ZIP code follows an address that ends here. */
export function tail(text: string, at: number): number {
  TAIL_ONLY.lastIndex = at;
  return TAIL_ONLY.exec(text)?.[0].length ?? 0;
}
/** The text with every run of blanks made one blank, and where each character stood: the code may stand in the next column of a statement. */
function squeezed(text: string): { text: string; at: number[] } {
  const at: number[] = [];
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const blank = text[i] === " " || text[i] === "\t";
    if (blank && i > 0 && (text[i - 1] === " " || text[i - 1] === "\t")) continue;
    at.push(i);
    out += blank ? " " : text[i];
  }
  return { text: out, at };
}
export function codes(text: string): Span[] {
  const s = squeezed(text);
  return [DOOR_CODE, PASSWORD].flatMap((re) => [...s.text.matchAll(re)].flatMap((m) => {
    const end = m.index + m[0].length;
    // "filed to account PIN-62100": an account's name, as our own lessons write it.
    if (/^\p{L}{1,12}-\d{4,5}$/u.test(m[0]) && /(?<!\p{L})account $/iu.test(s.text.slice(Math.max(0, m.index - 9), m.index))) return [];
    // Our own sentence for a lesson (src/learning/dream.ts) names a code of the client's chart, however that chart writes it: "PIN:62100".
    if (/ were filed to account [^\n]{0,60}$/.test(s.text.slice(Math.max(0, end - 90), end)) && s.text.startsWith(" by the reviewer in ", end)) return [];
    return { label: "secret" as const, start: s.at[end - m[1]!.length]!, end: s.at[end - 1]! + 1 };
  }));
}

// Assumed by Claude:
// - A shop's street address is hidden like a home's: a rule can't tell them apart, and the books need neither.
// - Only US states are known by name. Addresses elsewhere are found by their street word, or by the filter.
// - A door code is not written "LOCKBOX-4471"; that is an account's name. The filter may still see one.
// - Five digits after a state that are no ZIP code of it, before a word with a capital, are a chart code. One that happens to fit the state is hidden.
// - IS, PT, EST, SQ and capital CT are more often words, units or states than streets, so they need a unit or a town and its state.
