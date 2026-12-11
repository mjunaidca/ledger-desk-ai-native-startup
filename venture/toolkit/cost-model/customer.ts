// The customer's side of the price check page: what the books cost an owner or a practice today,
// and what they would cost on a Ledger Desk plan. Written by Claude on 10 December 2026 to customer.test.ts,
// as the founder's developer. Plan fees come from month() in model.ts, so the page and the cost model can't disagree.
// The examples below are illustrations for the page's first view, not evidence: no owner or practice gave them.

import { month, plan, withValue } from "./model.ts";

export type OwnerInputs = {
  /** The owner's own hours a month recording transactions and receipts, reconciling and closing the month. */
  ownerHours: number;
  /** What an hour of the owner's time is worth to the business. */
  ownerHourly: number;
  /** Office staff hours a month on the same work (not payroll or bills). */
  staffHours: number;
  /** Their pay an hour. */
  staffHourly: number;
  /** An outside bookkeeper or service a month, for the same work. */
  outsideMonthly: number;
  /** Catch-up or clean-up work paid once a year. */
  catchUpYearly: number;
  /** Bank and card transactions a month. */
  transactions: number;
  /** Minutes the owner takes to answer one question instead of a guess. */
  minutesPerQuestion: number;
};

export type PracticeInputs = {
  /** Contractor clients whose books the practice closes each month. */
  clients: number;
  /** Staff hours to prepare one client's close. */
  prepHours: number;
  prepHourly: number;
  /** Hours to review one close before it goes to the client. */
  reviewHours: number;
  reviewHourly: number;
  /** What the practice charges one contractor client a month for the books. */
  feeMonthly: number;
  /** Bank and card transactions in one client's month. */
  transactions: number;
  /** New clients turned away in the last 12 months for lack of room. */
  turnedAway: number;
};

/** Example figures for the page's first view. Rates are public medians (S6, S7); hours and fees are examples. */
export const OWNER_EXAMPLE: OwnerInputs = {
  ownerHours: 5,
  ownerHourly: 75,
  staffHours: 16,
  staffHourly: 24.36,
  outsideMonthly: 0,
  catchUpYearly: 0,
  transactions: 400,
  minutesPerQuestion: 3,
};

export const PRACTICE_EXAMPLE: PracticeInputs = {
  clients: 12,
  prepHours: 3,
  prepHourly: 24.36,
  reviewHours: 1,
  reviewHourly: 40.23,
  feeMonthly: 417,
  transactions: 400,
  turnedAway: 3,
};

function check(inputs: Record<string, number>): void {
  for (const [name, value] of Object.entries(inputs)) {
    if (!Number.isFinite(value)) throw new Error(`${name} must be a number, got ${value}`);
    if (value < 0) throw new Error(`${name} can't be negative, got ${value}`);
  }
}

export type OwnerPlan = "books" | "booksChecked";

/** A plan's monthly fee at a number of transactions, from the cost model itself. */
export function planFee(name: OwnerPlan | "practiceFile", transactions: number): number {
  return month(withValue(plan(name), "linesPerMonth", transactions)).revenue;
}

export function ownerToday(i: OwnerInputs) {
  check(i);
  const ownerTime = i.ownerHours * i.ownerHourly;
  const staffTime = i.staffHours * i.staffHourly;
  const outside = i.outsideMonthly;
  const catchUp = i.catchUpYearly / 12;
  return { ownerTime, staffTime, outside, catchUp, total: ownerTime + staffTime + outside + catchUp };
}

export function ownerWithPlan(i: OwnerInputs, name: OwnerPlan) {
  check(i);
  const fee = planFee(name, i.transactions);
  const questions = i.transactions * plan(name).inputs.questionShare.value;
  const questionTime = (questions * i.minutesPerQuestion / 60) * i.ownerHourly;
  return { fee, questions, questionTime, total: fee + questionTime };
}

export function ownerCompare(i: OwnerInputs) {
  const today = ownerToday(i);
  const withSaving = (name: OwnerPlan) => {
    const p = ownerWithPlan(i, name);
    return { ...p, saving: today.total - p.total };
  };
  const books = withSaving("books");
  const booksChecked = withSaving("booksChecked");
  const best = Math.max(books.saving, booksChecked.saving);
  const cheaper: "today" | OwnerPlan = best <= 0 ? "today" : books.saving >= booksChecked.saving ? "books" : "booksChecked";
  return { today, books, booksChecked, cheaper };
}

export function practiceCompare(i: PracticeInputs) {
  check(i);
  const todayPerClose = i.prepHours * i.prepHourly + i.reviewHours * i.reviewHourly;
  const fee = planFee("practiceFile", i.transactions);
  const filePerClose = fee + i.reviewHours * i.reviewHourly;
  const hoursFreed = i.clients * i.prepHours;
  // With no review time there's no way to say how many more closes the freed hours could review, so there is no
  // estimate of that or of clients taken back. Changed on 11 December 2026 after Codex's review: zero review hours
  // used to count as no limit, so every turned-away client came back.
  const closesTheHoursCouldReview = i.reviewHours > 0 ? Math.floor(hoursFreed / i.reviewHours) : null;
  const takenBack = closesTheHoursCouldReview === null ? null : Math.min(i.turnedAway, closesTheHoursCouldReview);
  return {
    today: { perClose: todayPerClose, monthly: todayPerClose * i.clients, marginPerClient: i.feeMonthly - todayPerClose },
    withFile: { fee, perClose: filePerClose, monthly: filePerClose * i.clients, marginPerClient: i.feeMonthly - filePerClose },
    hoursFreed,
    closesTheHoursCouldReview,
    takenBack,
    takenBackFeesYearly: takenBack === null ? null : takenBack * i.feeMonthly * 12,
    takenBackKeptYearly: takenBack === null ? null : takenBack * (i.feeMonthly - filePerClose) * 12,
  };
}

// Added by Claude on 11 December 2026 to start.test.ts, as the founder's developer, after the founder found the page
// hard to follow: the page starts blank, shows no figure until every box is filled, labels an example's result and
// says what each plan is beside its name.

/** What the reader has put in so far, box by box. */
export type Given<T> = { [K in keyof T]?: number };

/** Where the numbers came from: a quick-start example the reader picked (and perhaps changed), or the reader alone. */
export type From = { example: string | null; changed: boolean };

const isAmount = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;

// Added on 11 December 2026 after Codex's review: one rule for what a box may hold, used for typing, for what a
// browser kept, and for whether a result may show. Counts take whole numbers only.
/** The boxes that count things, so take whole numbers only. */
export const WHOLE = ["transactions", "clients", "turnedAway"] as const;
const isWhole = (k: string) => (WHOLE as readonly string[]).includes(k);
const fits = (k: string, v: unknown): v is number => isAmount(v) && (!isWhole(k) || Number.isInteger(v));

/** What a box holds: a number the page can use, nothing yet, or something it can't use, with what to type instead. */
export function readBox(k: string, text: string): { value: number } | { blank: true } | { error: string } {
  const t = text.trim();
  if (t === "") return { blank: true };
  const v = Number(t);
  if (fits(k, v)) return { value: v };
  return { error: isWhole(k) ? "enter a whole number of 0 or more" : "enter a number of 0 or more" };
}

/** Only the page's own boxes that hold a number they may hold: what a browser kept is checked before use. */
export function given<T extends Record<string, number>>(example: T, raw: unknown): Given<T> {
  const out: Given<T> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const k of Object.keys(example) as (keyof T & string)[]) {
    const v = (raw as Record<string, unknown>)[k];
    if (fits(k, v)) out[k] = v;
  }
  return out;
}

/** The boxes still empty, in the page's order. 0 counts as filled. */
export function missing<T extends Record<string, number>>(example: T, g: Given<T>): (keyof T & string)[] {
  return (Object.keys(example) as (keyof T & string)[]).filter((k) => !fits(k, g[k]));
}

/** Every box, once all are filled; until then null, and the page shows no figure. */
export function ready<T extends Record<string, number>>(example: T, g: Given<T>): T | null {
  if (missing(example, g).length > 0) return null;
  return Object.fromEntries(Object.keys(example).map((k) => [k, g[k as keyof T]])) as T;
}

const dollars = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

export const OWNER_QUESTION = "What do your books cost you a month?";
export const PRACTICE_QUESTION = "What does one client's close cost your firm?";

// The example is named (changed on 11 December 2026 after Codex's review, which found "this example" left the reader
// to remember which one they picked).
const inExample = (from: From) => `In the “${from.example}” example${from.changed ? ", with your changes," : ","}`;

/** The owner's headline: the question until every box is filled, then today's cost, labelled when it is an example. */
export function ownerHeadline(g: Given<OwnerInputs>, from: From): string {
  const i = ready(OWNER_EXAMPLE, g);
  if (!i) return OWNER_QUESTION;
  const cost = dollars(ownerToday(i).total);
  if (!from.example) return `Your books cost about ${cost} a month today`;
  return `${inExample(from)} the books cost about ${cost} a month today`;
}

/** The practice's headline: the question until every box is filled, then one close's cost, labelled when it is an example. */
export function practiceHeadline(g: Given<PracticeInputs>, from: From): string {
  const i = ready(PRACTICE_EXAMPLE, g);
  if (!i) return PRACTICE_QUESTION;
  const cost = dollars(practiceCompare(i).today.perClose);
  if (!from.example) return `One close costs your firm about ${cost} today`;
  return `${inExample(from)} one close costs the firm about ${cost} today`;
}

const PLAN_TITLES = { books: "Books", booksChecked: "Books checked", practiceFile: "Practice file" } as const;
const PLAN_CHECKS = {
  books: "A person spot-checks the lines the AI flags and the totals.",
  booksChecked: "An accountant checks the whole month.",
  practiceFile: "Your firm checks every file.",
} as const;

/** One line on what a plan is, for beside its name on the page. Its numbers come from the cost model. */
export function planNote(name: OwnerPlan | "practiceFile"): string {
  const a = plan(name).inputs;
  const money = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);
  const per = name === "practiceFile" ? "a client a month" : "a month";
  return `${PLAN_TITLES[name]}: ${money(a.tierMonthlyPrice.value)} ${per} for up to ${a.tierIncludedLines.value} transactions, then ${money(a.tierExtraPerLine.value)} each. ${PLAN_CHECKS[name]}`;
}
