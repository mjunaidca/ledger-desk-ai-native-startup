// Step 43, "is it worth having": made-up clients with nine months of holding-account lines. Every name is invented by code.
export interface Line { words: string; truth: string; filed: string; kind: Kind; supplier: string }
export type Kind = "steady" | "two accounts" | "shared first word" | "account changed" | "came twice" | "new" | "two accounts, same words";
export interface Supplier { id: string; kind: Kind; words: string[]; prefix: string; account(month: number): string; oldAccount?: string; changes?: number }
export interface Client { months: Line[][]; suppliers: Supplier[]; cases: Array<{ id: string; about: string; words: string; expected: string }> }

export const MONTHS = 9;
const PREFIX = ["POS DEBIT", "ACH WITHDRAWAL", "SQ", "TST", "CHECKCARD", "PAYPAL INST XFER", "Card purchase"];
const TRADES = ["Lumber", "Fuel", "Tools", "Supply", "Signs", "Storage", "Paper", "Freight", "Cooling", "Rentals", "Electric", "Paint"];
const ACCOUNTS = ["51000", "51100", "51300", "61200", "61900", "62100", "62300", "63400", "64200", "64900", "66000"];
const START = ["Bra", "Kes", "Tol", "Wex", "Orr", "Pel", "Zen", "Quil", "Var", "Hol", "Dun", "Mar", "Stan", "Fen", "Gri", "Lod"];
const MID = ["ck", "tr", "v", "l", "nd", "rm", "bb", "sk", "th", "zz"];
const END = ["moor", "ane", "holt", "wick", "mere", "low", "ford", "by", "dale", "row"];

/** mulberry32: a small seeded generator, so a run can be repeated exactly. */
export function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
}

/** `trap`: one more supplier that truly has two accounts under the same words, a quarter of the time the second (PLAN-RETURN.md). */
export function makeClient(seed: number, messy: boolean, trap = false): Client {
  const r = random(seed);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
  const names = new Set<string>();
  const name = () => { for (;;) { const n = pick(START) + pick(MID) + pick(END); if (!names.has(n)) { names.add(n); return n; } } };
  const other = (a: string) => pick(ACCOUNTS.filter((x) => x !== a));
  const suppliers: Supplier[] = [];
  const add = (kind: Kind, words: string[], account: string, over: Partial<Supplier> = {}) => suppliers.push({ id: `s${suppliers.length}`, kind, words, prefix: pick(PREFIX), account: () => account, ...over });
  for (let i = 0; i < 8; i++) add("steady", [name(), pick(TRADES)], pick(ACCOUNTS));
  const two = [name(), pick(TRADES)]; const first = pick(ACCOUNTS);
  add("two accounts", [...two, "stems"], first); add("two accounts", [...two, "gift"], other(first));
  const shared = name(); const a1 = pick(ACCOUNTS);
  add("shared first word", [shared, "Supply"], a1); add("shared first word", [shared, "Rentals"], other(a1));
  for (const changes of [5, 7]) { const old = pick(ACCOUNTS); const now = other(old); add("account changed", [name(), pick(TRADES)], old, { account: (m) => (m < changes ? old : now), oldAccount: old, changes }); }
  const mixed: string[] = trap ? [pick(ACCOUNTS)] : [];
  if (trap) mixed.push(other(mixed[0]!));
  if (trap) add("two accounts, same words", [name(), pick(TRADES)], mixed[0]!);
  const regular = suppliers.length;
  for (let i = 0; i < 3; i++) add("came twice", [name(), pick(TRADES)], pick(ACCOUNTS));
  const twice = new Map(suppliers.slice(regular).map((s) => { const m = 1 + Math.floor(r() * (MONTHS - 1)); return [s.id, [m, m + 1]]; }));

  const text = (s: Supplier): string => {
    const n = String(1000 + Math.floor(r() * 8000));
    if (!messy) return `${s.words.join(" ")} ${n}`;
    const [w1, w2, ...rest] = s.words;
    const short = r() < 0.25 ? w2!.slice(0, 4) : w2!;
    const front = r() < 0.8 ? s.prefix : pick(PREFIX);
    return `${front} ${n} ${[w1, short, ...rest].join(" ")}${r() < 0.4 ? ` ${pick(["MESA AZ", "TAMPA FL", "OCALA FL"])}` : ""}`.toUpperCase();
  };
  const line = (s: Supplier, m: number): Line => { const truth = s.kind === "two accounts, same words" && r() < 0.25 ? mixed[1]! : s.account(m); return { words: text(s), truth, filed: r() < 0.03 ? other(truth) : truth, kind: s.kind, supplier: s.id }; };
  const months = Array.from({ length: MONTHS }, (_, i) => {
    const m = i + 1; const out: Line[] = [];
    for (const s of suppliers) if (s.kind === "came twice" ? twice.get(s.id)!.includes(m) : r() < 0.85) out.push(line(s, m));
    for (let k = 0; k < 4; k++) {
      const like = suppliers[Math.floor(r() * 8)]!;
      // Half of the new suppliers share a steady one's trade word, and half of those belong in another account.
      const words = [name(), k < 2 ? like.words[1]! : pick(TRADES)]; const account = k === 0 ? like.account(m) : k === 1 ? other(like.account(m)) : pick(ACCOUNTS);
      out.push(line({ id: `new-${m}-${k}`, kind: "new", words, prefix: pick(PREFIX), account: () => account }, m));
    }
    return out;
  });
  const cases = suppliers.slice(0, regular).map((s) => ({ id: `case-${s.id}`, about: s.id, words: `${s.words.join(" ")} 99${s.id.slice(1)}`, expected: s.account(1) }));
  return { months, suppliers: suppliers.slice(0, regular), cases };
}
// Assumed by Claude:
// - The mix of suppliers, the payment codes and the 3 in 100 slips are guesses, written down in PLAN.md before the run.
