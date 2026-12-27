// Step 37: the founder's six billing rules (23 December 2026, venture/docs/decision-log.md) as plain code.
// Money is whole cents in a bigint, or text like "25.00"; never a floating-point number.

import type { Terms } from "./types";

/** The offer today: the founder's picks of 23 December 2026 (steps 36 and 37). Practice prices: no firm has agreed to them. */
export const OFFER: Terms = {
  price: "25.00",
  // "Bigger" is above 200 transactions, so from the 201st.
  bigger: { from: 201, price: "37.00" },
  included: 400, extra: "0.25", currency: "USD",
};
/** The owner agrees to every part of an offer, so every part is compared. */
export const sameTerms = (a: Terms, b: unknown): boolean => {
  const x = b as Partial<Terms> | null | undefined;
  return !!x && a.price === x.price && a.included === x.included && a.extra === x.extra && a.currency === x.currency
    && (a.bigger ? a.bigger.from === x.bigger?.from && a.bigger.price === x.bigger.price : x.bigger === null);
};
/** A bill is due this many days after it is made. */
export const DAYS_TO_PAY = 14;
/** New months stop this many days after the due date. */
export const DAYS_LATE = 14;
/** A signed month can be disputed for this many days. */
export const DAYS_TO_DISPUTE = 30;

export type BillingAnswer = { ok: true } | { ok: false; reason: "unpaid" | "needs_plan" | "cannot_bill" };

export function cents(amount: string): bigint {
  const m = /^(\d+)\.(\d{2})$/.exec(amount);
  if (!m) throw new Error("Not an amount of money with two decimals.");
  return BigInt(m[1]!) * 100n + BigInt(m[2]!);
}
export const money = (c: bigint): string => `${c / 100n}.${String(c % 100n).padStart(2, "0")}`;

/** One signed month's price. `transactions` null: not counted, so only the base price. */
export const priceOf = (t: Terms, transactions: number | null): string =>
  money(linesOf(t, transactions).reduce((s, l) => s + cents(l.each) * BigInt(l.count), 0n));
/** The same price as the lines of a bill: the month at its size's price, then each transaction above those included. */
export function linesOf(t: Terms, transactions: number | null): Array<{ part: "month" | "extra"; each: string; count: number }> {
  const n = transactions ?? 0, above = Math.max(0, n - t.included);
  const month = { part: "month" as const, each: t.bigger && n >= t.bigger.from ? t.bigger.price : t.price, count: 1 };
  return above > 0 && cents(t.extra) > 0n ? [month, { part: "extra", each: t.extra, count: above }] : [month];
}

export const daysAfter = (iso: string, days: number): string => new Date(Date.parse(iso) + days * 86_400_000).toISOString();

// Assumed by Claude:
// - The $0.25 above 400 stays on top of the $37: the founder confirmed it on 23 December 2026.
// - A bill is due 14 days after it is made. The founder chose 14 days after the due date for the stop, not the due date itself.
