// Step 44: made-up clients whose suppliers have ordinary names, such as Harbor Paint House, as many real shops do. Step 43's
// clients have only invented names, where one word is always enough to name a supplier. Every name here is put together by code.
import type { Case } from "../../src/learning/gate";
import { type Lesson, suggest } from "../../src/learning/memory";
import { random } from "./clients";

export type Kind = "ordinary" | "invented" | "two months only" | "two accounts";
export interface Supplier { id: string; kind: Kind; words: string[]; accounts: string[] }
export interface OrdinaryClient { months: Array<Array<{ words: string; account: string; supplier: string }>>; suppliers: Supplier[]; cases: Case[]; /** A later month: each supplier once, and strangers that share a word with one of them. */ later: Array<{ words: string; account: string; supplier: string | null }> }

export const MONTHS = 4;
// None of these words is in the instructions, so an example there can't give an answer away. names.node.ts checks it.
export const FIRST = ["Harbor", "Valley", "Summit", "Golden", "Desert", "Liberty", "Cedar", "Sunset", "Pioneer", "Eagle", "Main Street", "Lakeside", "Silver", "Heritage"];
export const TRADE = ["Paint", "Tool", "Furniture", "Tire", "Paper", "Garden", "Plumbing", "Glass", "Hardware", "Uniform"];
export const LAST = ["House", "Depot", "Center", "Company", "Outlet", "Works"];
export const INVENTED = ["Brackmoor", "Tolvane", "Wexholt", "Quillmere", "Fenthwick", "Dunthane", "Pelrow", "Varrow"];
const ACCOUNTS = ["51000", "51100", "51300", "61200", "61900", "62100", "62300", "63400", "64200", "64900"];
const PREFIX = ["POS DEBIT", "CHECKCARD", "SQ", "Card purchase"];
const PLACES = ["MESA AZ", "TAMPA FL", "OCALA FL"];

/** Half of the clients are messy: a payment code in front, a place behind, capitals, and a last word that the bank sometimes cuts short. */
export function makeOrdinary(seed: number, messy: boolean): OrdinaryClient {
  const r = random(seed);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
  const taken = new Set<string>();
  const fresh = (make: () => string[]): string[] => { for (;;) { const w = make(); if (!taken.has(w.join(" "))) { taken.add(w.join(" ")); return w; } } };
  const other = (a: string) => pick(ACCOUNTS.filter((x) => x !== a));
  const name = () => fresh(() => [pick(FIRST), pick(TRADE), pick(LAST)]);
  const suppliers: Supplier[] = [];
  const add = (kind: Kind, words: string[], accounts: string[]) => suppliers.push({ id: `s${suppliers.length}`, kind, words, accounts });
  for (let i = 0; i < 4; i++) add("ordinary", name(), [pick(ACCOUNTS)]);
  // Two that share their trade and their account, so the trade's word alone looks right and names neither.
  const trade = pick(TRADE); const same = pick(ACCOUNTS);
  for (let i = 0; i < 2; i++) add("ordinary", fresh(() => [pick(FIRST), trade, pick(LAST)]), [same]);
  add("invented", [pick(INVENTED), pick(TRADE)], [pick(ACCOUNTS)]);
  add("two months only", name(), [pick(ACCOUNTS)]);
  const a = pick(ACCOUNTS); add("two accounts", name(), [a, other(a)]);

  const text = (words: readonly string[]): string => {
    const n = 1000 + Math.floor(r() * 8000);
    if (!messy) return `${words.join(" ")} ${n}`;
    const last = words.at(-1)!;
    const cut = words.length > 2 && r() < 0.2 ? last.slice(0, 4) : last;
    return `${pick(PREFIX)} ${n} ${[...words.slice(0, -1), cut].join(" ")}${r() < 0.4 ? ` ${pick(PLACES)}` : ""}`.toUpperCase();
  };
  const months = Array.from({ length: MONTHS }, (_, m) => suppliers
    .filter((s) => s.kind !== "two months only" || m < 2)
    .map((s) => ({ words: text(s.words), account: s.accounts[m % s.accounts.length]!, supplier: s.id })));
  const regular = suppliers.filter((s) => s.kind === "ordinary" || s.kind === "invented");
  const cases: Case[] = regular.map((s) => ({ id: `case-${s.id}`, about: s.words.join(" ").toLowerCase(), words: text(s.words), expected: s.accounts[0]! }));
  const later: OrdinaryClient["later"] = regular.map((s) => ({ words: text(s.words), account: s.accounts[0]!, supplier: s.id }));
  // A stranger with one word in common belongs somewhere else.
  for (const s of suppliers.slice(0, 6)) later.push({ words: text(fresh(() => (r() < 0.5 ? [pick(FIRST), s.words[1]!, pick(LAST)] : [s.words[0]!, pick(TRADE), pick(LAST)]))), account: other(s.accounts[0]!), supplier: null });
  return { months, suppliers, cases, later };
}

export interface Scored { ordinary: number; ordinaryFound: number; invented: number; inventedFound: number; strangers: number; strangersWrong: number }
/** What these lessons say on the later month's lines. */
export function score(c: OrdinaryClient, lessons: readonly Lesson[]): Scored {
  const t = { ordinary: 0, ordinaryFound: 0, invented: 0, inventedFound: 0, strangers: 0, strangersWrong: 0 };
  for (const l of c.later) {
    const said = suggest(lessons, l.words)?.account ?? null;
    if (l.supplier === null) { t.strangers += 1; if (said !== null && said !== l.account) t.strangersWrong += 1; continue; }
    const kind = c.suppliers.find((s) => s.id === l.supplier)!.kind === "invented" ? "invented" : "ordinary";
    t[kind] += 1;
    if (said === l.account) t[`${kind}Found`] += 1;
  }
  return t;
}

// Assumed by Claude:
// - Three-word names, one line per supplier each month and four months are simpler than real books. The mix was chosen before the run.
// - A cut word keeps its first four letters, as in step 43's clients.
