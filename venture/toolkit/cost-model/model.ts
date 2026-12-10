// Ledger Desk cost model: one month of books for one HVAC firm.
// Built by Claude on 7 December 2026 to the tests in model.test.ts, from SPEC.md.
// Every input carries a label (measured, quoted or guessed) and a source. Source rows S1 to S21 are in
// venture/evidence/research/step-13-price-sources.md (model.test.ts reads that file and fails if a cited row is missing).
// Change a number here, in one place, and rerun the tests.

export type Label = "measured" | "quoted" | "guessed";
export type Input = { value: number; label: Label; source: string };

export type Price = {
  inputPerMillion: number;
  outputPerMillion: number;
  label: "quoted";
  source: string;
  readOn: string;
};
export type ModelPrices = Record<string, Price>;

const PRICE_PAGE = "https://platform.claude.com/docs/en/about-claude/pricing";

/** US dollars per million tokens, standard tier, prompts under 100k tokens, no caching or batch discount (S1). */
export const PRICES: ModelPrices = {
  "claude-haiku-5-5": { inputPerMillion: 0.1, outputPerMillion: 0.5, label: "quoted", source: PRICE_PAGE, readOn: "2026-12-07" },
  "claude-sonnet-5-5": { inputPerMillion: 2, outputPerMillion: 10, label: "quoted", source: PRICE_PAGE, readOn: "2026-12-07" },
  "claude-opus-5-5": { inputPerMillion: 4, outputPerMillion: 20, label: "quoted", source: PRICE_PAGE, readOn: "2026-12-07" },
};

const STEP6 = "step 6 eval-report.md, average of 30 Sonnet cases (S2)";

const INPUTS = {
  // The customer
  linesPerMonth: { value: 400, label: "guessed", source: "bank and card lines a month; sample scope in a pricing guide (S12), not yet from an interview" },
  accountsPerMonth: { value: 4, label: "guessed", source: "bank and card accounts to reconcile; sample scope in S12" },
  receiptsPerMonth: { value: 60, label: "guessed", source: "Claude's guess: receipts the owner sends by chat (step 4 decision); step 12 interviews check it" },
  // Categorize every line (model)
  categorizeTokensIn: { value: 1653.5, label: "measured", source: STEP6 },
  categorizeTokensOut: { value: 199.3, label: "measured", source: STEP6 },
  // Match lines to existing entries: plain code (step 3 match-bank-line) first, the model for the rest
  unmatchedShare: { value: 0.2, label: "guessed", source: "share of lines the step 3 matcher can't match; no measurement yet" },
  matchTokensIn: { value: 2500, label: "guessed", source: "Claude's guess: a line plus its candidate entries; step 18 measures it" },
  matchTokensOut: { value: 300, label: "guessed", source: "Claude's guess; step 18 measures it" },
  // Read receipts (model)
  receiptTokensIn: { value: 1800, label: "guessed", source: "Claude's guess: one photo plus instructions; step 18 measures it" },
  receiptTokensOut: { value: 200, label: "guessed", source: "Claude's guess; step 18 measures it" },
  // Questions for the owner instead of guessing (model)
  questionShare: { value: 0.05, label: "guessed", source: "Claude's guess: share of lines that need the owner's answer; step 12 interviews and step 18 check it" },
  questionTokensIn: { value: 2000, label: "guessed", source: "Claude's guess; step 18 measures it" },
  questionTokensOut: { value: 300, label: "guessed", source: "Claude's guess; step 18 measures it" },
  // Month-end pack and weekly cash notes (model)
  closePacksPerMonth: { value: 1, label: "guessed", source: "one month-end report pack (step 7 offer)" },
  closeTokensIn: { value: 20000, label: "guessed", source: "Claude's guess: the month's summary tables; step 18 measures it" },
  closeTokensOut: { value: 3000, label: "guessed", source: "Claude's guess; step 18 measures it" },
  cashNotesPerMonth: { value: 4, label: "guessed", source: "weekly cash note (step 7 offer)" },
  cashTokensIn: { value: 8000, label: "guessed", source: "Claude's guess; step 18 measures it" },
  cashTokensOut: { value: 1000, label: "guessed", source: "Claude's guess; step 18 measures it" },
  retryExtra: { value: 0.25, label: "guessed", source: "Claude's guess: extra tokens for retries and extra turns, as a share of all model tokens; step 18 measures it" },
  // Runtime
  runtimePerMonth: { value: 0.5, label: "guessed", source: "Cloudflare Workers Paid $5 a month minimum (S9, quoted) shared by 10 customers (guessed)" },
  // Data and storage (Neon, R2 receipts, messages)
  dataPerMonth: { value: 1, label: "guessed", source: "Claude's guess: a share of database, receipt storage and messaging costs; step 18 measures it" },
  // Our own time per customer: onboarding spread over the months, support, chasing answers
  supportMinutes: { value: 20, label: "guessed", source: "Claude's guess; my time log from the first pilot (step 26) checks it" },
  supportHourly: { value: 24.36, label: "quoted", source: "BLS median, bookkeeping clerks, May 2025 (S6), as a stand-in for whoever answers the owner" },
  // Months whose fee is refunded because a number was wrong. The refund only: the cost of redoing the work is not in
  // month(). (Corrected 10 December 2026; this comment first said "refunded or redone free". See redo() in whatif.ts.)
  refundShare: { value: 0.05, label: "guessed", source: "Claude's guess: 1 month in 20 refunded; step 26 pilot checks it" },
  // Review by a person
  reviewMinutes: { value: 30, label: "guessed", source: "Claude's guess: minutes a person spends checking the month; scenarios 0, 15, 30, 60 (founder's choice B a); step 16 or 18 times a real check" },
  reviewerHourly: { value: 24.36, label: "quoted", source: "BLS median, bookkeeping clerks, May 2025 (S6); scenarios $6 (S11) and $40.23 (S7)" },
  // Getting paid
  cardFeePercent: { value: 0.029, label: "quoted", source: "Stripe US card fee 2.9% (S15)" },
  cardFeeFixed: { value: 0.3, label: "quoted", source: "Stripe US card fee $0.30 per payment (S15)" },
  // Price
  pricePerLine: { value: 1, label: "guessed", source: "founder's guess, 7 Dec 2026; guessed until 5 interviews" },
  flatMonthlyPrice: { value: 59, label: "guessed", source: "founder's step 10 idea: owner's own Claude pays for the model" },
  tierMonthlyPrice: { value: 249, label: "guessed", source: "founder's first pick, 7 Dec 2026 09:43 UTC; guessed until 5 interviews" },
  tierIncludedLines: { value: 400, label: "guessed", source: "lines covered by the monthly price; same guess as linesPerMonth (S12)" },
  tierExtraPerLine: { value: 0.25, label: "guessed", source: "price per line above the included lines; Claude's option, picked by the founder" },
} satisfies Record<string, Input>;

export type InputName = keyof typeof INPUTS;

export type Assumptions = {
  inputs: Record<InputName, Input>;
  model: string;
  pricing: "perLine" | "flat" | "tiered";
  /** True when the owner's own Claude plan pays for the model (the connector face). */
  ownerPaysModel: boolean;
};

export const DEFAULTS: Assumptions = {
  inputs: INPUTS,
  model: "claude-sonnet-5-5",
  pricing: "perLine",
  ownerPaysModel: false,
};

export type WorkLine = {
  name: string;
  doneBy: "model" | "code";
  items: number;
  inputTokens: number;
  outputTokens: number;
  cost: number;
};

export type Month = {
  work: WorkLine[];
  modelCost: number;
  runtime: number;
  data: number;
  review: number;
  support: number;
  refunds: number;
  paymentFee: number;
  totalCost: number;
  revenue: number;
  contribution: number;
};

/** A copy of the assumptions with one input changed and its label and source replaced. */
export function withInput(a: Assumptions, name: InputName, input: Input): Assumptions {
  return { ...a, inputs: { ...a.inputs, [name]: input } };
}

/** A copy of the assumptions with one input changed (label and source kept). */
export function withValue(a: Assumptions, name: InputName, value: number): Assumptions {
  return { ...a, inputs: { ...a.inputs, [name]: { ...a.inputs[name], value } } };
}

const SHARES: InputName[] = ["unmatchedShare", "questionShare", "cardFeePercent", "refundShare"];

function check(a: Assumptions, prices: ModelPrices): void {
  for (const [name, input] of Object.entries(a.inputs)) {
    if (!Number.isFinite(input.value)) throw new Error(`${name} must be a number, got ${input.value}`);
    if (input.value < 0) throw new Error(`${name} can't be negative, got ${input.value}`);
    if (SHARES.includes(name as InputName) && input.value > 1) {
      throw new Error(`${name} is a share and can't be above 1, got ${input.value}`);
    }
  }
  if (!prices[a.model]) throw new Error(`No price for model ${a.model}; add it to PRICES with the date read`);
}

export function month(a: Assumptions, prices: ModelPrices = PRICES): Month {
  check(a, prices);
  const v = (name: InputName) => a.inputs[name].value;
  const price = prices[a.model]!;
  const extra = 1 + v("retryExtra");

  const byModel = (name: string, items: number, tin: number, tout: number): WorkLine => {
    const inputTokens = items * tin * extra;
    const outputTokens = items * tout * extra;
    const cost = a.ownerPaysModel
      ? 0
      : (inputTokens * price.inputPerMillion + outputTokens * price.outputPerMillion) / 1_000_000;
    return { name, doneBy: "model", items, inputTokens, outputTokens, cost };
  };
  const byCode = (name: string, items: number): WorkLine => ({
    name, doneBy: "code", items, inputTokens: 0, outputTokens: 0, cost: 0,
  });

  const lines = v("linesPerMonth");
  const work: WorkLine[] = [
    byModel("categorize", lines, v("categorizeTokensIn"), v("categorizeTokensOut")),
    byCode("matchByCode", lines * (1 - v("unmatchedShare"))),
    byModel("matchByModel", lines * v("unmatchedShare"), v("matchTokensIn"), v("matchTokensOut")),
    byModel("receipts", v("receiptsPerMonth"), v("receiptTokensIn"), v("receiptTokensOut")),
    byModel("ownerQuestions", lines * v("questionShare"), v("questionTokensIn"), v("questionTokensOut")),
    byCode("reconcile", v("accountsPerMonth")),
    byModel("closePack", v("closePacksPerMonth"), v("closeTokensIn"), v("closeTokensOut")),
    byModel("cashNote", v("cashNotesPerMonth"), v("cashTokensIn"), v("cashTokensOut")),
  ];

  const modelCost = work.reduce((s, w) => s + w.cost, 0);
  const runtime = v("runtimePerMonth");
  const review = (v("reviewMinutes") / 60) * v("reviewerHourly");
  const revenue =
    a.pricing === "flat"
      ? v("flatMonthlyPrice")
      : a.pricing === "tiered"
        ? v("tierMonthlyPrice") + Math.max(0, lines - v("tierIncludedLines")) * v("tierExtraPerLine")
        : lines * v("pricePerLine");
  const paymentFee = revenue > 0 ? revenue * v("cardFeePercent") + v("cardFeeFixed") : 0;
  const data = v("dataPerMonth");
  const support = (v("supportMinutes") / 60) * v("supportHourly");
  const refunds = revenue * v("refundShare");
  const totalCost = modelCost + runtime + data + review + support + refunds + paymentFee;
  return { work, modelCost, runtime, data, review, support, refunds, paymentFee, totalCost, revenue, contribution: revenue - totalCost };
}

export type SensitivityRow = {
  input: InputName;
  label: Label;
  base: number;
  halfValue: number;
  doubleValue: number;
  /** Contribution I at the base, half and double values. */
  atBase: number;
  atHalf: number;
  atDouble: number;
  /** The larger of the two moves away from the base contribution. */
  swing: number;
};

/** Halve and double each input in turn; biggest swing in Contribution I first. */
export function sensitivity(a: Assumptions, prices: ModelPrices = PRICES): SensitivityRow[] {
  const atBase = month(a, prices).contribution;
  const rows = (Object.keys(a.inputs) as InputName[]).map((input) => {
    const base = a.inputs[input].value;
    const cap = SHARES.includes(input) ? 1 : Infinity;
    const halfValue = base / 2;
    const doubleValue = Math.min(base * 2, cap);
    const atHalf = month(withValue(a, input, halfValue), prices).contribution;
    const atDouble = month(withValue(a, input, doubleValue), prices).contribution;
    const swing = Math.max(Math.abs(atHalf - atBase), Math.abs(atDouble - atBase));
    return { input, label: a.inputs[input].label, base, halfValue, doubleValue, atBase, atHalf, atDouble, swing };
  });
  return rows.sort((x, y) => y.swing - x.swing || x.input.localeCompare(y.input));
}

/**
 * The two plans the founder picked on 7 December 2026 at 09:45 UTC (guessed until 5 interviews):
 * Books, $149 a month for up to 400 lines then $0.25 a line, with a 30-minute spot check; and
 * Books checked, the same plus $100 a month for a vetted accountant's check of the month.
 * practiceFile: an accounting practice pays $25 a client file a month for up to 400 lines, then $0.25 a line;
 * the practice checks the work itself, so we spend no review time (founder's pick on a card, 10:21 UTC).
 */
export function plan(name: "books" | "booksChecked" | "practiceFile"): Assumptions {
  let a: Assumptions = { ...withValue(DEFAULTS, "tierMonthlyPrice", 149), pricing: "tiered" };
  // Books: a 30-minute spot check of flagged lines and reconciliation totals (founder's cards, 10:27 and 10:29 UTC).
  a = withValue(a, "reviewMinutes", 30);
  if (name === "booksChecked") {
    a = withValue(a, "tierMonthlyPrice", 249);
    a = withValue(a, "reviewMinutes", 60);
    a = withInput(a, "reviewerHourly", {
      value: 40.23,
      label: "quoted",
      source: "BLS median, accountants and auditors, May 2025 (S7); Upwork CPAs ask $12 to $75 an hour (S17)",
    });
  }
  if (name === "practiceFile") {
    a = withValue(a, "tierMonthlyPrice", 25);
    a = withValue(a, "reviewMinutes", 0);
    a = withInput(a, "supportMinutes", {
      value: 5,
      label: "guessed",
      source: "Claude's guess: the practice talks to its own client, so less of our time; practice interviews (step 12) check it",
    });
  }
  return a;
}
