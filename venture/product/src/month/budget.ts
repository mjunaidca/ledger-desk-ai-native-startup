// What a firm may spend on model calls in a calendar month. Counted in millionths of a dollar,
// because one call costs less than a cent, and never in floating point.

/** Chosen by the founder on 13 December 2026. */
export const DEFAULT_BUDGET_USD = "5.00";

export function toMicros(usd: string): bigint {
  const m = /^(\d{1,9})(?:\.(\d{1,6}))?$/.exec(usd);
  if (!m) throw new Error("This is not an amount in US dollars with at most six decimal places.");
  return BigInt(m[1] ?? "0") * 1_000_000n + BigInt((m[2] ?? "").padEnd(6, "0"));
}

/** At least two decimal places, and more only when they are not zero. */
export function fromMicros(micros: bigint): string {
  const decimals = (micros % 1_000_000n).toString().padStart(6, "0").replace(/0{1,4}$/, "");
  return `${micros / 1_000_000n}.${decimals}`;
}
