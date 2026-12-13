// Was this vendor under another category last time? It decides nothing: the entry stays in the batch, and the
// reviewer reads it beside the sample (the founder's choice of 13 December 2026). A vendor that was wrong from the
// start is not found this way.
import { LIVE, party } from "./duplicates";
import { toCents } from "./money";
import type { CategoryChange, EntryInput, LedgerLine, Proposal } from "./types";

/** How far back a vendor is looked for, so a bill that comes once a year is still compared. */
export const VENDOR_LOOK_BACK_MONTHS = 12;

/**
 * Accounts that say how a cost was paid or is owed, not what it was for, by the rulebook's chart (Part B2): bank,
 * receivables, clearing, payables, cards, sales tax, accruals and what is due to the owner. An account without a
 * chart number counts as a category: the reviewer may then read one entry too many, never one too few.
 */
const HOW_IT_WAS_PAID = ["10", "11", "14", "20", "21", "24", "25"];
const numberOf = (account: string) => /^\s*(\d{5})\b/.exec(account)?.[1] ?? account.trim().toLowerCase();
const categories = (lines: Array<{ account: string; amount: string }>) =>
  [...new Set(lines.filter((l) => toCents(l.amount) !== 0n).map((l) => numberOf(l.account)))].filter((a) => !(/^\d{5}$/.test(a) && HOW_IT_WAS_PAID.includes(a.slice(0, 2)))).sort();

/** The entry's own month first, then back one month at a time. */
export function monthsBack(month: string): string[] {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return Array.from({ length: VENDOR_LOOK_BACK_MONTHS + 1 }, (_, i) => new Date(Date.UTC(y, m - 1 - i, 1)).toISOString().slice(0, 7));
}

type Earlier = Omit<CategoryChange, "to">;

/** This vendor's entries that have a category, in the books and among our own, up to the end of the entry's month. */
export function earlierOf(entry: EntryInput, lines: LedgerLine[], proposals: Proposal[]): Earlier[] {
  const who = party(entry.vendor);
  const theirs = (o: { vendor?: string | undefined; date: string }) => who !== "" && party(o.vendor) === who && o.date.slice(0, 7) <= entry.month;
  const booked = new Map<string, LedgerLine[]>();
  for (const l of lines.filter(theirs)) booked.set(l.entryId ?? l.id, [...(booked.get(l.entryId ?? l.id) ?? []), l]);
  return [
    ...[...booked].map(([ref, ls]): Earlier => ({ where: "books", ref, date: (ls[0] as LedgerLine).date, memo: (ls[0] as LedgerLine).memo, from: categories(ls) })),
    ...proposals.filter((p) => LIVE.has(p.state) && theirs(p.entry)).map((p): Earlier => ({ where: "waiting", ref: p.id, date: p.entry.date, memo: p.entry.memo, from: categories(p.entry.lines) })),
  ].filter((e) => e.from.length > 0);
}

/** Compares the entry with the vendor's latest one. Of several on the same day, one that differs is told. */
export function changeSince(entry: EntryInput, earlier: Earlier[]): CategoryChange | undefined {
  const to = categories(entry.lines);
  const last = earlier.reduce((d, e) => (e.date > d ? e.date : d), "");
  const other = earlier.find((e) => e.date === last && e.from.join() !== to.join());
  return other && to.length > 0 ? { ...other, to } : undefined;
}

/** One plain sentence for the reviewer. */
export const describeChange = (c: CategoryChange): string => `Category changed: last time this vendor was under ${c.from.join(" and ")} (${c.date}, "${c.memo}"), now under ${c.to.join(" and ")}.`;
