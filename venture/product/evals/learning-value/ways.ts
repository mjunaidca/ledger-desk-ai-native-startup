// The ways to suggest an account, each given only the months before the one it is asked about.
import { type Item, sift } from "../../src/learning/dream";
import { codePasses, tryLesson } from "../../src/learning/gate";
import { type Lesson, suggest } from "../../src/learning/memory";
import { wordsOf } from "../../src/learning/words";
import type { Client, Line } from "./clients";

export type Way = (words: string) => string | null;
const MONTHS_NEEDED = 3;
/** Words any bookkeeper would call payment words. SQ, TST and PAYPAL are left out on purpose: the rule doesn't know every code. */
const GENERAL = new Set("payment card purchase store pos debit credit ach withdrawal checkcard visa online transfer bill pay deposit fee".split(" "));
const useful = (text: string) => wordsOf(text).filter((w) => w.length > 1 && !/\d/.test(w) && !GENERAL.has(w));

/** For the run after the fix: the longest earlier word that this one starts, or that starts it, so the plain ways get the same help with cut names as the lessons. */
const HELP = process.env.VALUE_CUT_NAMES !== "0";
function whole(past: readonly Line[][]): (w: string) => string {
  if (!HELP) return (w) => w;
  const known = [...new Set(past.flat().flatMap((l) => useful(l.words)))].filter((w) => /^[a-z]{4,}$/.test(w)).sort((a, b) => b.length - a.length);
  const memo = new Map<string, string>();
  return (w) => { let k = memo.get(w); if (k === undefined) { k = w.length < 4 ? w : (known.find((x) => x.startsWith(w) || w.startsWith(x)) ?? w); memo.set(w, k); } return k; };
}

/** Same first two words, same account in each of the last three months that had them. */
export function plainRule(past: readonly Line[][]): Way {
  const full = whole(past);
  const key = (t: string) => useful(t).slice(0, 2).map(full).join(" ");
  const seen = new Map<string, Array<Set<string>>>();
  for (const month of past) {
    const here = new Map<string, Set<string>>();
    for (const l of month) here.set(key(l.words), (here.get(key(l.words)) ?? new Set()).add(l.filed));
    for (const [k, a] of here) seen.set(k, [...(seen.get(k) ?? []), a]);
  }
  return (words) => {
    const last = (seen.get(key(words)) ?? []).slice(-MONTHS_NEEDED);
    const accounts = new Set(last.flatMap((a) => [...a]));
    return last.length === MONTHS_NEEDED && accounts.size === 1 ? [...accounts][0]! : null;
  };
}

const bits = (t: string, full: (w: string) => string) => { const w = [...new Set(useful(t).filter((x) => x.length > 2).map(full))].sort(); return [...w, ...w.flatMap((a, i) => w.slice(i + 1).map((b) => `${a} ${b}`))]; };
/** Any word or pair of words that went to one account in three months, and never to another. */
export function wordCounting(past: readonly Line[][]): Way {
  const full = whole(past);
  const seen = new Map<string, { accounts: Set<string>; months: Set<number> }>();
  past.forEach((month, m) => month.forEach((l) => bits(l.words, full).forEach((b) => { const s = seen.get(b) ?? { accounts: new Set(), months: new Set() }; s.accounts.add(l.filed); s.months.add(m); seen.set(b, s); })));
  return (words) => {
    const said = new Set(bits(words, full).flatMap((b) => { const s = seen.get(b); return s && s.accounts.size === 1 && s.months.size >= MONTHS_NEEDED ? [...s.accounts] : []; }));
    return said.size === 1 ? [...said][0]! : null;
  };
}

/** Word counting as a proposer: the same finds, put as proposals for the product's checks, the best supported first. */
export function countedProposals(past: readonly Line[][]): Array<{ match: string[]; account: string }> {
  const full = whole(past);
  const seen = new Map<string, { accounts: Set<string>; months: Set<number> }>();
  past.forEach((month, m) => month.forEach((l) => bits(l.words, full).forEach((b) => { const s = seen.get(b) ?? { accounts: new Set(), months: new Set() }; s.accounts.add(l.filed); s.months.add(m); seen.set(b, s); })));
  return [...seen].filter(([, s]) => s.accounts.size === 1 && s.months.size >= MONTHS_NEEDED).sort((a, b) => b[1].months.size - a[1].months.size || a[0].localeCompare(b[0])).map(([b, s]) => ({ match: b.split(" "), account: [...s.accounts][0]! }));
}

export const monthName = (m: number) => `2026-0${m}`;
/** What the perfect proposer answers: every regular supplier, by its first word and by all its words, with every account it was filed to. */
export function perfectAnswer(c: Client, past: readonly Line[][]): string {
  const lessons = c.suppliers.flatMap((s) => [...new Set(past.flat().filter((l) => l.supplier === s.id).map((l) => l.filed))].flatMap((account) => [s.words, s.words.slice(0, 1)].map((match) => ({ match: match.map((w) => w.toLowerCase()), account }))));
  // The product reads twenty proposals a dream. The likeliest come first, as a good proposer would put them.
  const months = (l: { match: string[]; account: string }) => past.filter((m) => m.some((x) => x.filed === l.account && l.match.every((w) => wordsOf(x.words).includes(w)))).length;
  return JSON.stringify({ lessons: lessons.sort((a, b) => months(b) - months(a)) });
}
export const PROPOSALS_READ = 20;

/** The product's evidence check, gate checks and suggestion, with the perfect proposer. A lesson the evidence now speaks against is gone, as in the database. */
export async function lessons(c: Client, past: readonly Line[][]): Promise<{ way: Way; approved: Lesson[] }> {
  const items: Item[] = past.flatMap((month, i) => month.map((l) => ({ job: `job-${i + 1}`, month: monthName(i + 1), words: l.words, account: l.filed, kind: "answer" })));
  const approved: Lesson[] = [];
  const all = (JSON.parse(perfectAnswer(c, past)) as { lessons: unknown[] }).lessons;
  // Weeks go by between two months, so what one dream had no room for is read in the next.
  for (let i = 0; i < all.length; i += PROPOSALS_READ) {
    const { good } = await sift(items, JSON.stringify({ lessons: all.slice(i, i + PROPOSALS_READ) }));
    for (const g of good) {
      const one: Lesson = { memoryId: g.fingerprint, version: 1, lesson: g.lesson, matchWords: g.match, account: g.account, months: [] };
      if (codePasses(tryLesson(approved, one, c.cases))) approved.push(one);
    }
  }
  return { way: (words) => suggest(approved, words)?.account ?? null, approved };
}
// Assumed by Claude:
// - The plain rule's list of payment words was written before any made-up line was scored.
