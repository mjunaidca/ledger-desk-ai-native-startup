// Exact decimal money. Amounts are text with at most two decimal places; arithmetic is in whole cents.
const DECIMAL = /^-?\d+(\.\d{1,2})?$/;

export function isDecimal(text: unknown): text is string {
  return typeof text === "string" && DECIMAL.test(text);
}

export function toCents(text: string): bigint {
  if (!DECIMAL.test(text)) throw new Error(`not an exact decimal amount: ${JSON.stringify(text)}`);
  const negative = text.startsWith("-");
  const [whole = "0", frac = ""] = (negative ? text.slice(1) : text).split(".");
  const cents = BigInt(whole) * 100n + BigInt(frac.padEnd(2, "0"));
  return negative ? -cents : cents;
}

export function fromCents(cents: bigint): string {
  const negative = cents < 0n;
  const abs = negative ? -cents : cents;
  return `${negative ? "-" : ""}${abs / 100n}.${(abs % 100n).toString().padStart(2, "0")}`;
}

export function sumCents(amounts: readonly string[]): bigint {
  return amounts.reduce((sum, a) => sum + toCents(a), 0n);
}

/** Canonical JSON: keys sorted, undefined dropped. The same value always gives the same text. */
export function canonical(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map((v) => canonical(v === undefined ? null : v)).join(",")}]`;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).filter((k) => obj[k] !== undefined).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonical(obj[k])}`).join(",")}}`;
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function fingerprintOf(value: unknown): Promise<string> {
  return `sha256:${await sha256Hex(canonical(value))}`;
}
