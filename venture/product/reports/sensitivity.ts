// Step 36: what happens to the statement when one assumption changes, the price floor, and CAC, LTV and payback.
// Every case runs the same statement again on changed rows, so there is no second set of formulas to drift.
import { PRICES_PER_MTOK } from "../src/prices";
import { inScope, nano, statement, usd, type Call, type Statement, type StatementInput } from "./contribution";

export interface Change {
  /** The firm checks this many times as much. */
  reviewTimes?: number;
  /** Every written answer is made by this model. Embeddings stay on theirs. */
  model?: string;
  /** This many times as much text goes to the model. */
  contextTimes?: number;
}

/** Billionths of a dollar per token. */
const perToken = (dollarsPerMillion: number) => BigInt(Math.round(dollarsPerMillion * 1000));
function priced(c: Call, model: string, contextTimes: number): string {
  const p = PRICES_PER_MTOK[model];
  if (!p) throw new Error(`There is no price recorded for ${model}.`);
  const n = (tokens: number) => BigInt(Math.round(tokens * contextTimes));
  const v = n(c.tokensIn) * perToken(p.input) + BigInt(c.tokensOut) * perToken(p.output) + n(c.cacheRead) * perToken(p.cacheRead) + n(c.cacheWrite) * perToken(p.cacheWrite);
  return usd(v, 9);
}

export function whatIf(input: StatementInput, change: Change): Statement {
  if (change.model !== undefined && !(change.model in PRICES_PER_MTOK)) throw new Error(`There is no price recorded for ${change.model}.`);
  const repriced = change.model !== undefined || change.contextTimes !== undefined;
  const calls = !repriced ? input.calls : input.calls.map((c) => {
    // A row the statement leaves out keeps its own cost: an old model there must not stop the report.
    if (!inScope(input.scope, c)) return c;
    const embeds = PRICES_PER_MTOK[c.model]?.output === 0;
    const model = change.model && !embeds ? change.model : c.model;
    return { ...c, model, cost: priced(c, model, embeds ? 1 : (change.contextTimes ?? 1)) };
  });
  const minutes = input.firmReview.workedMinutes;
  const workedMinutes = minutes && change.reviewTimes !== undefined ? Object.fromEntries(Object.entries(minutes).map(([k, m]) => [k, m * change.reviewTimes!])) : minutes;
  return statement({ ...input, calls, firmReview: { ...input.firmReview, workedMinutes } });
}

export interface Row { assumption: "review rate" | "model mix" | "context length"; low: { name: string; s: Statement }; high: { name: string; s: Statement }; /** How far it moves our margin plus the firm's checking cost. Null when either is not measured. */ swing: bigint | null }
/** Our Contribution I less the firm's checking cost: what is left for both sides to share. */
const both = (s: Statement) => (s.total.contribution1 === null || s.total.firmReview === null ? null : s.total.contribution1 - s.total.firmReview);

export function sensitivity(input: StatementInput): Row[] {
  const row = (assumption: Row["assumption"], a: [string, Change], b: [string, Change]): Row => {
    const [low, high] = [whatIf(input, a[1]), whatIf(input, b[1])];
    const [x, y] = [both(low), both(high)];
    return { assumption, low: { name: a[0], s: low }, high: { name: b[0], s: high }, swing: x === null || y === null ? null : x > y ? x - y : y - x };
  };
  return [
    row("review rate", ["half the checking", { reviewTimes: 0.5 }], ["twice the checking", { reviewTimes: 2 }]),
    row("model mix", ["all on Haiku", { model: "claude-haiku-5-5" }], ["all on Sonnet", { model: "claude-sonnet-5-5" }]),
    row("context length", ["half the text", { contextTimes: 0.5 }], ["four times the text", { contextTimes: 4 }]),
  ].sort((a, b) => (a.swing === null || b.swing === null ? 0 : a.swing < b.swing ? 1 : a.swing > b.swing ? -1 : 0));
}

/** The lowest price, up to the next cent, that keeps the margin: (cost + fixed fee) / (1 - margin - the fee's percent). */
export function priceFloor(directCost: bigint, marginPercent: number, cardFee: { percent: number; fixed: string }): bigint {
  // Thousandths of a percent, so 2.9 percent stays whole.
  const left = 100_000n - BigInt(Math.round(marginPercent * 1000)) - BigInt(Math.round(cardFee.percent * 1000));
  if (left <= 0n) throw new Error(`There is no price that leaves a ${marginPercent} percent margin after the card fee.`);
  const cent = 10_000_000n;
  const top = (directCost + nano(cardFee.fixed)) * 100_000n;
  const step = left * cent;
  return ((top + step - 1n) / step) * cent;
}

export interface Worked<T> { value: T | null; how: string }
export interface Acquisition { cac: Worked<bigint>; ltv: Worked<bigint>; paybackMonths: Worked<string> }
/** `spent` is everything spent to win customers in the period, the founder's hours included at a stated rate. */
export function acquisition(a: { spent: string; customersWon: number; contributionAMonth: bigint | null; monthsStayed: number | null }): Acquisition {
  const spent = nano(a.spent);
  const cac: Worked<bigint> = a.customersWon > 0
    ? { value: spent / BigInt(a.customersWon), how: `$${usd(spent)} / ${a.customersWon} customers` }
    : { value: null, how: `no customer won yet, so there is no cost per customer. Spent so far: $${usd(spent)}` };
  const c = a.contributionAMonth;
  const ltv: Worked<bigint> = c === null || a.monthsStayed === null
    ? { value: null, how: "not measured: it needs a paying customer's contribution and how long customers stay" }
    : { value: (c * BigInt(Math.round(a.monthsStayed * 100))) / 100n, how: `$${usd(c)} a month x ${a.monthsStayed} months` };
  const paybackMonths: Worked<string> = cac.value === null || c === null
    ? { value: null, how: "not measured: it needs a CAC and a contribution" }
    : c <= 0n
      ? { value: null, how: `never: each customer contributes $${usd(c)} a month` }
      : { value: (Number((cac.value * 100n) / c) / 100).toFixed(1), how: `$${usd(cac.value)} / $${usd(c)} a month` };
  return { cac, ltv, paybackMonths };
}

// Assumed by Claude:
// - "Model mix" prices the same tokens on another model. It does not say the other model's answers are good enough: only
//   Sonnet has passed our tests for closing a month (src/platform/models.ts).
// - "Context length" multiplies all the text sent, the cached part included. It does not model a prompt over 100,000 tokens,
//   where Haiku's price changes.
// - LTV is contribution times months, with no discount for money that comes later.
