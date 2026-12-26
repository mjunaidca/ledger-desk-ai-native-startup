// Step 49: twelve months of customers, revenue, costs and cash, and what a funding round does to each owner's share.
//
// - It is a plan on assumptions (financial-assumptions.ts), never a record. No real customer is in it.
// - Money is whole billionths of a dollar (bigint), as in contribution.ts; shares are whole billionths of the company.
// - What it cannot know is null: a break-even that never comes, or a runway longer than the model.
import { nano, share, usd } from "./contribution";

// ----- one signed month of one client file -----

export interface Unit {
  runtime: string; data: string; supportMinutes: number; supportHourly: string; refundPercent: number;
  cardPercent: number; cardFixed: string; invoicePercent: number; onboardingMinutes: number;
}
export interface FileSize { transactions: number; price: string; models: string }
export interface FileMonth { price: bigint; work: bigint; taken: bigint; cost: bigint; contribution: bigint }

/** A percentage of an amount, to the thousandth of a percent. */
const percentOf = (v: bigint, percent: number) => (v * BigInt(Math.round(percent * 1000))) / 100_000n;
const minutes = (n: number, hourly: string) => (nano(hourly) * BigInt(Math.round(n * 100))) / 6000n;
/** For display: "69.8", rounded to a tenth. "none" when there is nothing to divide by. */
export const pct = (part: bigint, whole: bigint): string => (whole === 0n ? "none" : (Number((part * 100_000n) / whole) / 1000).toFixed(1));

/** `work` is what the month costs us to do. `taken` is what never reaches us: refunds and payment fees. */
export function fileMonth(f: FileSize, u: Unit, free = false): FileMonth {
  const work = nano(f.models) + nano(u.runtime) + nano(u.data) + minutes(u.supportMinutes, u.supportHourly);
  const price = free ? 0n : nano(f.price);
  const taken = price === 0n ? 0n : percentOf(price, u.refundPercent) + percentOf(price, u.cardPercent) + nano(u.cardFixed) + percentOf(price, u.invoicePercent);
  return { price, work, taken, cost: work + taken, contribution: price - work - taken };
}

export function fleet(files: Array<{ file: FileSize; count: number }>, u: Unit): { revenue: bigint; contribution: bigint; margin: string } {
  let revenue = 0n, contribution = 0n;
  for (const { file, count } of files) {
    const m = fileMonth(file, u);
    revenue += m.price * BigInt(count);
    contribution += m.contribution * BigInt(count);
  }
  return { revenue, contribution, margin: pct(contribution, revenue) };
}

// ----- fixed costs and break-even -----

/** Who gets paid: the bills we cannot avoid, the founder's own AI plan (paid anyway, for learning too), the expert, the founder. */
export type Pays = "bills" | "plan" | "expert" | "founder";
export interface FixedCost { name: string; monthly: string; from: "start" | "first firm"; pays: Pays }
export interface OneOff { name: string; amount: string; when: "start" | "first firm" }

export const fixedPerMonth = (costs: FixedCost[], level: Pays[], firmStarted: boolean): bigint =>
  costs.filter((c) => level.includes(c.pays) && (firmStarted || c.from === "start")).reduce((t, c) => t + nano(c.monthly), 0n);

/** A firm's files are small and bigger by turns, the first one small: five files are three small and two bigger. */
export const firmOf = (files: Model["files"], n: number) => [{ file: files.small, count: Math.ceil(n / 2) }, { file: files.bigger, count: Math.floor(n / 2) }];
/** What setting up one new file costs us. */
export const setUpOf = (u: Unit): bigint => minutes(u.onboardingMinutes, u.supportHourly);
/**
 * What must come back before a firm has paid for itself: what we spent to win it, setting up its files, and its free month.
 * In paid months, to a tenth. A firm that leaves nothing never pays it back.
 */
export function payback(files: Model["files"], n: number, u: Unit, spentToWin: string): string {
  const back = nano(spentToWin) + setUpOf(u) * BigInt(n) - fileMonth(files.small, u, true).contribution;
  const each = fleet(firmOf(files, n), u).contribution;
  return each <= 0n ? "never" : (Number(back) / Number(each)).toFixed(1);
}

/** Whole units needed to cover a fixed cost. Null when each one adds nothing. */
export const breakEven = (fixed: bigint, each: bigint): number | null => (each <= 0n ? null : Number((fixed + each - 1n) / each));

// ----- twelve months -----

export interface Model {
  unit: Unit;
  files: { small: FileSize; bigger: FileSize };
  fixed: FixedCost[];
  oneOff: OneOff[];
  /** cost is our time, paid in the month of the session. fee is what the processor keeps back when the firm pays. */
  training: { price: string; cost: string; fee?: string };
  /** A firm's signed months count as services before this month of its life, and as recurring from it. */
  recurringFromMonth: number;
}
export interface Scenario {
  name: string;
  /** New firms in each of the twelve months. */
  firmsStarting: number[];
  filesAtMost: number;
  filesAddedAMonth: number;
  /** Months a firm stays, the free one included. Null: past the end of the model. */
  staysMonths: number | null;
  /** The month of its life in which a firm buys one training session. Null: never. */
  trainingInMonth: number | null;
  /** Months between the work and the money. Left out: one, a bill on the 1st paid within the month. */
  paidAfterMonths?: number;
}
export interface Month {
  month: number; firms: number; files: number;
  services: bigint; recurring: bigint; training: bigint; revenue: bigint;
  /** What the month's work leaves, set-up time included, before fixed costs. */
  contribution: bigint;
  fixed: bigint; oneOff: bigint;
  /** Money in less money out this month. Customers' money comes a month after the work. */
  cash: bigint;
  /** All cash so far, from zero. */
  total: bigint;
  /** Money we have paid out so far. Refunds and payment fees are not in it: they are kept back before the money reaches us. */
  spent: bigint;
}
export interface Run { scenario: string; months: Month[]; moneyNeeded: bigint; breakEvenMonth: number | null; /** From this month to the end, no month pays out more than came in. */ cashHoldsFrom: number | null }

/** The first month in which a running total goes over a limit. Null: not within the model. */
export function passes(limit: bigint, months: Month[], of: "money spent" | "money out of pocket"): number | null {
  const at = months.findIndex((m) => (of === "money spent" ? m.spent : -m.total) > limit);
  return at === -1 ? null : at + 1;
}

export function run(m: Model, s: Scenario, level: Pays[]): Run {
  if (s.firmsStarting.length !== 12) throw new Error("A scenario needs twelve months.");
  const setUp = setUpOf(m.unit);
  const wait = s.paidAfterMonths ?? 1;
  if (!Number.isInteger(wait) || wait < 1) throw new Error("Money arrives a whole number of months after the work, at least one.");
  const months: Month[] = [];
  const collected: bigint[] = [];
  let total = 0n, spent = 0n, breakEvenMonth: number | null = null, cashHoldsFrom: number | null = null, started = false;
  for (let i = 0; i < 12; i++) {
    let firms = 0, files = 0, services = 0n, recurring = 0n, training = 0n, taken = 0n, work = 0n;
    for (let start = 0; start <= i; start++) {
      const n = s.firmsStarting[start]!;
      const life = i - start + 1;
      if (n === 0 || (s.staysMonths !== null && life > s.staysMonths)) continue;
      const count = BigInt(n);
      const has = (l: number) => Math.min(s.filesAtMost, 1 + (l - 1) * s.filesAddedAMonth);
      const now = has(life), added = now - (life === 1 ? 0 : has(life - 1));
      firms += n;
      files += n * now;
      work += count * BigInt(added) * setUp;
      for (let f = 0; f < now; f++) {
        // A firm's files are small and bigger by turns. Only its very first signed month is free.
        const one = fileMonth(f % 2 === 0 ? m.files.small : m.files.bigger, m.unit, life === 1 && f === 0);
        if (life >= m.recurringFromMonth) recurring += count * one.price;
        else services += count * one.price;
        taken += count * one.taken;
        work += count * one.work;
      }
      if (life === s.trainingInMonth) {
        training += count * nano(m.training.price);
        work += count * nano(m.training.cost);
        taken += count * nano(m.training.fee ?? "0");
      }
    }
    const first: boolean = !started && firms > 0;
    started ||= first;
    const revenue = services + recurring + training;
    const contribution = revenue - taken - work;
    const fixed = fixedPerMonth(m.fixed, level, started);
    const oneOff = m.oneOff.filter((c) => (c.when === "start" ? i === 0 : first)).reduce((t, c) => t + nano(c.amount), 0n);
    const out = work + fixed + oneOff;
    const cash = (collected[i - wait] ?? 0n) - out;
    collected.push(revenue - taken);
    total += cash;
    spent += out;
    if (cash < 0n) cashHoldsFrom = null;
    else cashHoldsFrom ??= i + 1;
    // Covered from this month to the end. A month that falls short again starts the count over.
    if (firms === 0 || contribution < fixed) breakEvenMonth = null;
    else breakEvenMonth ??= i + 1;
    months.push({ month: i + 1, firms, files, services, recurring, training, revenue, contribution, fixed, oneOff, cash, total, spent });
  }
  const lowest = months.reduce((low, x) => (x.total < low ? x.total : low), 0n);
  return { scenario: s.name, months, moneyNeeded: -lowest, breakEvenMonth, cashHoldsFrom };
}

/** Whole months the money lasts. Null when it lasts all twelve: the model cannot say how much longer. */
export function runway(opening: bigint, months: Array<{ total: bigint }>): number | null {
  const dry = months.findIndex((m) => opening + m.total < 0n);
  return dry === -1 ? null : dry;
}

// ----- one assumption changed at a time -----

export interface Change { priceTimes?: number; modelTimes?: number; supportMinutes?: number }
export function change(m: Model, c: Change): Model {
  const times = (v: string, by = 1) => usd((nano(v) * BigInt(Math.round(by * 10_000))) / 10_000n, 9);
  const file = (f: FileSize): FileSize => ({ ...f, price: times(f.price, c.priceTimes), models: times(f.models, c.modelTimes) });
  return { ...m, unit: { ...m.unit, supportMinutes: c.supportMinutes ?? m.unit.supportMinutes }, files: { small: file(m.files.small), bigger: file(m.files.bigger) } };
}

// ----- dilution -----

const WHOLE = 1_000_000_000n;
export const POOL = "Option pool";
export interface Holder { name: string; /** Billionths of the company. */ share: bigint }
export interface Round { investor: string; preMoney: string; raised: string; /** The pool's share after the round. Null: no refill. */ poolPercent: number | null }

/**
 * The cap table after a round. The investor gets raised / (pre-money + raised). The pool is refilled to its share of the
 * company after the round, and everyone who was there before pays for both, in proportion to what they hold.
 */
export function round(before: Holder[], r: Round): { table: Holder[]; postMoney: bigint } {
  if (before.reduce((t, h) => t + h.share, 0n) !== WHOLE) throw new Error("The cap table before the round does not add up to 100 percent.");
  const [pre, raised] = [nano(r.preMoney), nano(r.raised)];
  if (pre <= 0n || raised <= 0n) throw new Error("The value before the money and the amount raised must both be above zero.");
  const postMoney = pre + raised;
  const investor = (raised * WHOLE) / postMoney;
  if (r.poolPercent !== null && !(r.poolPercent >= 0 && r.poolPercent < 100)) throw new Error("The option pool is a share from 0 up to 100 percent.");
  if (r.investor === POOL || before.some((h) => h.name === r.investor)) throw new Error("The new investor needs a name nobody in the table has.");
  const refill = r.poolPercent !== null;
  const pool = refill ? percentOf(WHOLE, r.poolPercent!) : 0n;
  const left = WHOLE - investor - pool;
  if (left <= 0n) throw new Error("This round leaves the owners nothing.");
  const owners = refill ? before.filter((h) => h.name !== POOL) : before;
  const parts = share(left, owners.map((h) => Number(h.share)));
  const table = owners.map((h, i) => ({ name: h.name, share: parts[i]! }));
  table.push({ name: r.investor, share: investor });
  if (pool > 0n) table.push({ name: POOL, share: pool });
  return { table, postMoney };
}

// Assumed by Claude:
// - A firm's costs that start with the first firm (insurance, the paid database) go on when that firm leaves.
// - The card's fixed fee is counted for each file, as in step 13. A firm with many files on one bill pays it once, so
//   this overstates our fees a little.
// - Step 13's $0.50 of runtime for one file is a share of the same $5.00 Workers plan that is counted whole in the fixed
//   costs, so up to $0.50 a file is counted twice. That makes our costs look a little higher, never lower.
// - Refunds are kept back from the same month's money, not paid out later.
// - Nobody pays late or not at all, apart from the refunds.
// - The whole option pool is still unused at the next round, so refilling it means setting its share again. If options
//   had been given out, their holders would be diluted like any owner.
// - One kind of share. Real rounds add terms, such as who is paid first, that this does not show.
