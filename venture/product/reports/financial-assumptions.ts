// Step 49: every number the financial model uses, in one place, each with a label. Change a number here and run
// scripts/financial-model.sh again. Nothing here is a promise or a forecast: Ledger Desk has 0 customers.
//
//   measured   read from our own bill or our own runs
//   founder    set by the founder
//   quoted     a price or wage on a public page, opened on 24 December 2026
//   estimated  worked out from measured, founder or quoted figures, or carried over from step 13's cost model
//   assumed    Claude's placeholder. Nobody has measured it or decided it. The founder replaces it
import { OFFER, priceOf } from "../src/billing/rules";
import type { FileSize, FixedCost, OneOff, Scenario, Unit } from "./financial-model";

export type Label = "measured" | "founder" | "quoted" | "estimated" | "assumed";
export interface Assumption { what: string; value: string; label: Label; from: string }

// ----- one signed client month -----

export const UNIT: Unit = {
  runtime: "0.50", data: "1.00", supportMinutes: 5, supportHourly: "24.36", refundPercent: 5,
  cardPercent: 2.9, cardFixed: "0.30", invoicePercent: 0.4, onboardingMinutes: 30,
};
/** Model calls are step 13's estimate for each size (venture/toolkit/cost-model, a practice file on Sonnet 5.5). */
export const FILES: { small: FileSize; bigger: FileSize } = {
  small: { transactions: 100, price: priceOf(OFFER, 100), models: "1.54375" },
  bigger: { transactions: 400, price: priceOf(OFFER, 400), models: "4.2625" },
};
/** The highest model cost of one signed rehearsal month on production (step 36), on small made-up books. */
export const REHEARSAL_MODELS = "0.0459";
/** The top of the $25 step: the same line between step 13's two sizes. */
export const TOP_OF_SMALL: FileSize = { transactions: 200, price: priceOf(OFFER, 200), models: "2.45" };
export const BIGGEST: FileSize = { transactions: 800, price: priceOf(OFFER, 800), models: "7.8875" };
/** Step 13 counts ten minutes of support at 800 transactions, not five (venture/docs/first-price.md). */
export const BIGGEST_UNIT: Unit = { ...UNIT, supportMinutes: 10 };
/** Three hours at the support wage, and the card and invoicing fees on $150: 4.35 + 0.30 + 0.60. */
export const TRAINING = { price: "150.00", cost: "73.08", fee: "5.25" };
export const RECURRING_FROM_MONTH = 4;

// ----- fixed costs -----

export const FIXED: FixedCost[] = [
  { name: "Cloudflare Workers plan", monthly: "5.00", from: "start", pays: "bills" },
  { name: "Claude plan for building", monthly: "220.00", from: "start", pays: "plan" },
  { name: "Claude API for building and testing", monthly: "18.38", from: "start", pays: "bills" },
  { name: "Database on a paid plan", monthly: "19.35", from: "first firm", pays: "bills" },
  { name: "Privacy filter awake all month", monthly: "27.74", from: "first firm", pays: "bills" },
  { name: "Errors and omissions insurance", monthly: "37.00", from: "first firm", pays: "bills" },
  { name: "Company upkeep, set aside", monthly: "27.08", from: "first firm", pays: "bills" },
  { name: "The expert's review time", monthly: "348.66", from: "first firm", pays: "expert" },
  { name: "The founder's pay", monthly: "1516.67", from: "start", pays: "founder" },
];
export const ONE_OFF: OneOff[] = [
  { name: "Forming a US company", amount: "500.00", when: "first firm" },
  { name: "A lawyer reads the terms", amount: "500.00", when: "first firm" },
];

// ----- three scenarios -----

export const SCENARIOS: Scenario[] = [
  { name: "slow", firmsStarting: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1], filesAtMost: 2, filesAddedAMonth: 1, staysMonths: 4, trainingInMonth: null },
  { name: "expected", firmsStarting: [0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0], filesAtMost: 5, filesAddedAMonth: 1, staysMonths: null, trainingInMonth: 6 },
  { name: "fast", firmsStarting: [1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2], filesAtMost: 10, filesAddedAMonth: 2, staysMonths: null, trainingInMonth: 4 },
];
/** What we have measured so far: 132 firms written to, nobody bought (venture/docs/funnel.md). */
export const NOBODY: Scenario = { name: "nobody buys", firmsStarting: Array(12).fill(0), filesAtMost: 1, filesAddedAMonth: 0, staysMonths: null, trainingInMonth: null };
/** The most the founder can commit: 500 dollars for the whole year, on top of the Claude plan (the founder, 26 December 2026). The report shows both readings of a limit. */
export const LIMIT = "500";
/** The example of a milestone in venture/docs/finance/raising.md: firms that already pay, their files, and the months paid for. */
export const MILESTONE = { firms: 3, filesEach: 5, months: 6 };
/** The first amount is what the founder can commit for the year (26 December 2026). The others are examples. */
export const EXAMPLE_CASH = [LIMIT, "1000", "3000", "10000"];

// ----- one round and two more -----

export const ROUNDS = [
  { investor: "Round 1", preMoney: "1000000", raised: "250000", poolPercent: 10 },
  { investor: "Round 2", preMoney: "4000000", raised: "1000000", poolPercent: 10 },
  { investor: "Round 3", preMoney: "12000000", raised: "3000000", poolPercent: 10 },
];
/** Times a year's revenue: the founder's assumption in step 10 (venture/docs/market.md, section 6). */
export const REVENUE_MULTIPLE = 2.6;

// ----- the list, for the report and for the founder to go through -----

const STEP13 = "venture/docs/first-price.md";
const cost = (name: string): FixedCost => FIXED.find((c) => c.name === name) ?? missing(name);
const missing = (name: string): never => { throw new Error(`No cost is called ${name}.`); };
const dollars = (v: string) => `$${v.replace(/\B(?=(\d{3})+\.)/g, ",")}`;
const monthly = (name: string) => `${dollars(cost(name).monthly)} a month${cost(name).from === "first firm" ? ", from the first firm" : ""}`;
const once = (name: string) => {
  const c = ONE_OFF.find((o) => o.name === name) ?? missing(name);
  return `${dollars(c.amount)} once, ${c.when === "start" ? "in month 1" : "when the first firm starts"}`;
};
/** "$250,000", or "$4 million" from a million up. */
const round = (v: string) => (Number(v) >= 1_000_000 ? `$${Number(v) / 1_000_000} million` : `$${Number(v).toLocaleString("en-US")}`);
export const ASSUMPTIONS: Assumption[] = [
  { what: "Customers today", value: "0", label: "measured", from: "venture/docs/funnel.md" },
  { what: "Price, up to 200 transactions", value: `$${FILES.small.price}`, label: "founder", from: "venture/docs/pricing.md; nobody has paid it" },
  { what: "Price, 201 to 400 transactions", value: `$${FILES.bigger.price}`, label: "founder", from: "venture/docs/pricing.md; nobody has paid it" },
  { what: "A firm's first signed month is free", value: "1 month", label: "founder", from: "venture/docs/pricing.md" },
  { what: "Model calls, 100 transactions", value: `$${Number(FILES.small.models).toFixed(2)}`, label: "estimated", from: "venture/toolkit/cost-model; the rehearsals cost $0.05 at most, on small made-up books" },
  { what: "Model calls, 400 transactions", value: `$${Number(FILES.bigger.models).toFixed(2)}`, label: "estimated", from: "venture/toolkit/cost-model; the rehearsals cost $0.05 at most, on small made-up books" },
  { what: "Model calls, 200 transactions", value: `$${TOP_OF_SMALL.models}`, label: "estimated", from: "a straight line between the two above" },
  { what: "Runtime for one file a month", value: `$${UNIT.runtime}`, label: "estimated", from: `${STEP13}; a share of the $5.00 Workers plan below, so it is counted twice` },
  { what: "Database and storage for one file a month", value: `$${UNIT.data}`, label: "estimated", from: STEP13 },
  { what: "Our support time for one file a month", value: `${UNIT.supportMinutes} minutes at $${UNIT.supportHourly} an hour; ${BIGGEST_UNIT.supportMinutes} at ${BIGGEST.transactions} transactions`, label: "estimated", from: `${STEP13}; the wage is https://www.bls.gov/ooh/office-and-administrative-support/bookkeeping-accounting-and-auditing-clerks.htm` },
  { what: "Refunds", value: `${UNIT.refundPercent} percent of the price`, label: "estimated", from: STEP13 },
  { what: "Card fee", value: `${UNIT.cardPercent} percent and $${UNIT.cardFixed}, once for each file`, label: "quoted", from: "https://stripe.com/pricing. Counting $0.30 for each file, not each bill, is ours" },
  { what: "Invoicing fee", value: `${UNIT.invoicePercent} percent of a paid bill`, label: "quoted", from: "https://stripe.com/pricing; steps 13 and 36 left it out" },
  { what: "Setting up a new file", value: `${UNIT.onboardingMinutes} minutes at $${UNIT.supportHourly} an hour, once`, label: "estimated", from: STEP13 },
  { what: "Money arrives", value: "the month after the work is signed", label: "estimated", from: "venture/docs/pricing.md: a bill on the 1st, due 14 days later" },
  { what: "Size of the files", value: "small and bigger by turns", label: "assumed", from: "no firm has told us" },
  { what: "Cloudflare Workers plan", value: monthly("Cloudflare Workers plan"), label: "measured", from: "December's bill, venture/docs/unit-economics.md" },
  { what: "Claude plan for building", value: monthly("Claude plan for building"), label: "founder", from: "the founder, 26 December 2026. Kept apart from the other bills, because the founder pays it anyway" },
  { what: "Money the founder can commit", value: `$${LIMIT} for the whole year`, label: "founder", from: "the founder, 26 December 2026: for the year, not counting the Claude plan" },
  { what: "Claude API for building and testing", value: monthly("Claude API for building and testing"), label: "estimated", from: "$13.64 billed on 1 to 23 December for keys other than production's, x 31/23; venture/docs/unit-economics.md" },
  { what: "Database on a paid plan", value: monthly("Database on a paid plan"), label: "estimated", from: "0.25 of a unit always on x 730 hours x $0.106, https://neon.com/pricing. $0 today, on the free plan" },
  { what: "Privacy filter awake all month", value: monthly("Privacy filter awake all month"), label: "estimated", from: "$0.038 an hour x 730, venture/product/docs/privacy-filter-eval.md. It sleeps today" },
  { what: "Errors and omissions insurance", value: monthly("Errors and omissions insurance"), label: "quoted", from: "https://www.insureon.com/finance-accounting-business-insurance/bookkeepers/cost: what US bookkeepers pay, not a quote for us. We have none" },
  { what: "Company upkeep, set aside", value: monthly("Company upkeep, set aside"), label: "estimated", from: "our sum of three public prices, $325 a year: registered agent $100 (https://stripe.com/atlas), Delaware minimum tax $175 and report $50 (https://corp.delaware.gov/paytaxes/)" },
  { what: "The expert's review time", value: monthly("The expert's review time"), label: "estimated", from: "2 hours a week for a whole year. The expert agreed to that for two to three weeks only (venture/docs/founders.md). At $40.23, https://www.bls.gov/ooh/business-and-financial/accountants-and-auditors.htm. The expert stays unpaid for now (24 December 2026)" },
  { what: "The founder's pay", value: monthly("The founder's pay"), label: "estimated", from: "$5 an hour (venture/docs/funnel.md) x 70 hours a week (venture/docs/founders.md), both set by the founder. Not paid today" },
  { what: "Forming a US company", value: once("Forming a US company"), label: "quoted", from: "https://stripe.com/atlas" },
  { what: "A lawyer reads the terms", value: once("A lawyer reads the terms"), label: "assumed", from: "no quote asked for yet. The founder chose on 26 December 2026 to wait with the lawyer until a firm is close to signing, so it is paid in the month the first firm starts. venture/docs/gtm/pipeline.md still names 10 January 2027" },
  { what: "Firms that start each month", value: `${SCENARIOS.map((s) => `${s.name} ${s.firmsStarting.reduce((a, b) => a + b, 0)}`).join(", ")} in the year`, label: "assumed", from: "what we measured is 0 from 132 firms written to" },
  { what: "Files a firm grows to", value: SCENARIOS.map((s) => `${s.name} ${s.filesAtMost}`).join(", "), label: "assumed", from: "5 is step 10's guess, venture/docs/market.md" },
  { what: "How long a firm stays", value: SCENARIOS.map((s) => `${s.name} ${s.staysMonths === null ? "past the end of the year" : `${s.staysMonths} months`}`).join(", "), label: "assumed", from: `nothing shows it; "12 months" is a guess in ${STEP13}` },
  { what: "When income counts as recurring", value: `from a firm's ${RECURRING_FROM_MONTH}th month`, label: "assumed", from: "after the first three-month check in venture/docs/renewal.md" },
  { what: "A training session", value: `$${TRAINING.price}, costing $${TRAINING.cost} of our time (3 hours at $${UNIT.supportHourly}) and $${TRAINING.fee} in fees, kept back when the firm pays`, label: "assumed", from: "no price is set and nobody has asked for one" },
  { what: "The founder's time selling", value: "$0", label: "assumed", from: "inside the founder's pay; no money for advertising or travel is counted" },
  { what: "The three rounds", value: `${ROUNDS.map((r) => `${round(r.raised)} at ${round(r.preMoney)}`).join(", ")}, each before the money`, label: "assumed", from: "round numbers to show the sums, not offers or market rates" },
  { what: "Option pool", value: `${[...new Set(ROUNDS.map((r) => r.poolPercent))].join(" and ")} percent after each round`, label: "assumed", from: "a round number to show the sums" },
  { what: "A company's value", value: `${REVENUE_MULTIPLE} times a year's revenue`, label: "founder", from: "venture/docs/market.md, section 6" },
];

/** Build or rent: what the rented harness could save or cost for one file a month, at most (venture/docs/foundation-memo.md). */
export const RENT_SPREAD = "2.10";
export const FOUNDER_HOURLY = "5.00";
/** Examples only: nobody has timed how long running our own harness takes. */
export const EXAMPLE_HOURS = [1, 5, 20];

// Assumed by Claude: every row above labelled "assumed", the example cash amounts, and the example hours.
