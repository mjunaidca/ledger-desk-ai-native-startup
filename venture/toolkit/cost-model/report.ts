// Prints the tables for venture/docs/first-price.md from model.ts, and the three what-if tables and the table of
// the three assumptions together from whatif.ts. report.test.ts runs it and checks two tables against hand-worked figures.
// Run with: npm run report
import { DEFAULTS, PRICES, month, plan, sensitivity, withValue, type Assumptions, type InputName, type ModelPrices } from "./model.ts";
import { onboarding, picksFor, redo, spreadInWords, timeInStepWithVolume, withThreeAssumptions, type Picks } from "./whatif.ts";

const usd = (n: number) => (n < 0 ? "-$" : "$") + Math.abs(n).toFixed(2);
const out: string[] = [];
const p = (s = "") => out.push(s);

const m = month(DEFAULTS);
p("## One typical customer, one month (defaults)");
p();
p("| Line | Done by | Items | Cost |");
p("| --- | --- | --- | --- |");
for (const w of m.work) p(`| ${w.name} | ${w.doneBy} | ${+w.items.toFixed(1)} | ${usd(w.cost)} |`);
p(`| **Model calls, total** | | | **${usd(m.modelCost)}** |`);
p(`| Runtime | | | ${usd(m.runtime)} |`);
p(`| Data and storage | | | ${usd(m.data)} |`);
p(`| Our support time (${DEFAULTS.inputs.supportMinutes.value} min at ${usd(DEFAULTS.inputs.supportHourly.value)}/h) | person | | ${usd(m.support)} |`);
p(`| Refunds (${DEFAULTS.inputs.refundShare.value * 100}% of revenue) | | | ${usd(m.refunds)} |`);
p(`| Review (${DEFAULTS.inputs.reviewMinutes.value} min at ${usd(DEFAULTS.inputs.reviewerHourly.value)}/h) | person | | ${usd(m.review)} |`);
p(`| Card fee on the bill | Stripe | | ${usd(m.paymentFee)} |`);
p(`| **Total cost** | | | **${usd(m.totalCost)}** |`);
p(`| **Revenue** (${DEFAULTS.inputs.linesPerMonth.value} lines x ${usd(DEFAULTS.inputs.pricePerLine.value)}) | | | **${usd(m.revenue)}** |`);
p(`| **Contribution I** | | | **${usd(m.contribution)}** |`);
p();

p("## The two plans (founder's final pick, guessed until 5 interviews)");
p();
p("| Plan | Lines | Bill | Model | Runtime + data | Review | Our support | Refunds | Card fee | Total cost | Contribution I |");
p("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
for (const [label, name] of [["Books ($149, 30-min spot check)", "books"], ["Books checked ($249, 60 min at $40.23/h)", "booksChecked"], ["Practice client file ($25, practice checks)", "practiceFile"]] as const) {
  for (const lines of [100, 400, 800]) {
    const x = month(withValue(plan(name), "linesPerMonth", lines));
    p(`| ${label} | ${lines} | ${usd(x.revenue)} | ${usd(x.modelCost)} | ${usd(x.runtime + x.data)} | ${usd(x.review)} | ${usd(x.support)} | ${usd(x.refunds)} | ${usd(x.paymentFee)} | ${usd(x.totalCost)} | ${usd(x.contribution)} |`);
  }
}
p();
// Plain names for the inputs, so the tables can be read without the code.
const NAMES: Record<InputName, string> = {
  linesPerMonth: "Transactions a month",
  accountsPerMonth: "Accounts to reconcile",
  receiptsPerMonth: "Receipts a month",
  categorizeTokensIn: "Tokens in, per transaction categorized",
  categorizeTokensOut: "Tokens out, per transaction categorized",
  unmatchedShare: "Share of transactions the matcher can't match",
  matchTokensIn: "Tokens in, per transaction matched by the model",
  matchTokensOut: "Tokens out, per transaction matched by the model",
  receiptTokensIn: "Tokens in, per receipt",
  receiptTokensOut: "Tokens out, per receipt",
  questionShare: "Share of transactions that need the owner's answer",
  questionTokensIn: "Tokens in, per question",
  questionTokensOut: "Tokens out, per question",
  closePacksPerMonth: "Month-end packs a month",
  closeTokensIn: "Tokens in, per month-end pack",
  closeTokensOut: "Tokens out, per month-end pack",
  cashNotesPerMonth: "Cash notes a month",
  cashTokensIn: "Tokens in, per cash note",
  cashTokensOut: "Tokens out, per cash note",
  retryExtra: "Extra tokens for retries, as a share",
  runtimePerMonth: "Runtime a month ($)",
  dataPerMonth: "Data and storage a month ($)",
  supportMinutes: "Our support minutes a month",
  supportHourly: "Support hourly rate ($)",
  refundShare: "Share of revenue refunded",
  reviewMinutes: "Review minutes a month",
  reviewerHourly: "Reviewer's hourly rate ($)",
  cardFeePercent: "Card fee, share of the bill",
  cardFeeFixed: "Card fee, fixed part ($)",
  pricePerLine: "Price per transaction ($), per-transaction pricing only",
  flatMonthlyPrice: "Flat monthly price ($), flat pricing only",
  tierMonthlyPrice: "Monthly price ($)",
  tierIncludedLines: "Transactions included in the monthly price",
  tierExtraPerLine: "Price per extra transaction ($)",
};

// The three plans the founder chose (decision log, step 13). Every input, biggest swing first.
const CHOSEN = [
  ["Books ($149, 30-min spot check)", "books"],
  ["Books checked ($249, 60 min at $40.23/h)", "booksChecked"],
  ["Practice client file ($25, practice checks)", "practiceFile"],
] as const;
for (const [label, name] of CHOSEN) {
  const a = plan(name);
  const rows = sensitivity(a);
  const top = rows[0];
  if (!top) throw new Error("the model has no inputs");
  p(`## Sensitivity, every input: ${label}`);
  p();
  p(`Contribution I at the plan's own numbers: ${usd(top.atBase)}. Each input is halved and doubled in turn (a share stops at 1). A swing of $0.00 means the input changes nothing at this plan's own numbers: the price per extra transaction, for example, matters only above the included transactions.`);
  p();
  p("| Input | Name in the model | Label | Base | Contribution at half | at double | Swing |");
  p("| --- | --- | --- | --- | --- | --- | --- |");
  for (const r of rows) {
    p(`| ${NAMES[r.input]} | ${r.input} | ${r.label} | ${+r.base.toFixed(4)} | ${usd(r.atHalf)} | ${usd(r.atDouble)} | ${usd(r.swing)} |`);
  }
  p();
  p(`Biggest mover: ${NAMES[top.input]} (${usd(top.swing)}). ${rows.filter((r) => r.swing === 0).length} of ${rows.length} inputs don't move this plan at its own numbers.`);
  p();
}

// Model prices are quoted per million tokens (S1) and are not inputs of sensitivity() (SPEC test 6),
// so the report halves and doubles them here with month(plan, prices).
p("## Model prices halved and doubled, the three chosen plans");
p();
p("Worked out by this report with `month(plan, prices)`. The model's `sensitivity()` leaves token prices out (SPEC test 6).");
p();
p("| Plan | Price changed | Base ($ per million tokens) | Contribution at half | at double | Swing |");
p("| --- | --- | --- | --- | --- | --- |");
for (const [label, name] of CHOSEN) {
  const a = plan(name);
  const base = month(a).contribution;
  const price = PRICES[a.model];
  if (!price) throw new Error(`no price for ${a.model}`);
  for (const field of ["inputPerMillion", "outputPerMillion"] as const) {
    const scaled = (k: number): ModelPrices => ({ ...PRICES, [a.model]: { ...price, [field]: price[field] * k } });
    const atHalf = month(a, scaled(0.5)).contribution;
    const atDouble = month(a, scaled(2)).contribution;
    const swing = Math.max(Math.abs(atHalf - base), Math.abs(atDouble - base));
    p(`| ${label} | ${a.model}, ${field === "inputPerMillion" ? "input" : "output"} tokens | ${price[field]} | ${usd(atHalf)} | ${usd(atDouble)} | ${usd(swing)} |`);
  }
}
p();

// What the model leaves out (Codex's reviews of 10 December 2026). The sums are in whatif.ts, checked by
// whatif.test.ts against numbers worked by hand. The amounts are illustrations, not the founder's assumptions.
p("## What the model leaves out: three what-ifs for the chosen plans");
p();
p("None of these is a line in `model.ts`. The sums are in `whatif.ts`, and `whatif.test.ts` checks them against numbers worked by hand; the tests check the arithmetic, not whether the amounts are right. The amounts used (one more pass of the model work, review and support for every refunded month; 60, 120 or 240 minutes of onboarding; review and support time growing in step with transactions) are illustrations by Claude, not the founder's assumptions. On 10 December 2026 one set of three was picked, by Claude as the founder's developer; the section after these three tables applies that set together.");
p();
p("### 1. Redoing a wrong month");
p();
p("The model counts the refunded fee only. These rows add one more pass of the work for the refunded share of months: the model work, the review and our support time are counted twice. Runtime and the data and storage line are held flat and no second card fee is added, so this is less than a whole second month.");
p();
p("| Plan | Share of months refunded | Work done twice (model + review + support) | Extra cost a month | Contribution I, model | with the redo |");
p("| --- | --- | --- | --- | --- | --- |");
for (const [label, name] of CHOSEN) {
  const r = redo(plan(name));
  p(`| ${label} | ${r.share * 100}% | ${usd(r.secondPass)} | ${usd(r.extra)} | ${usd(r.contribution)} | ${usd(r.withRedo)} |`);
}
p();
p("### 2. Onboarding a new customer");
p();
const supportOf = (name: (typeof CHOSEN)[number][1]) => plan(name).inputs.supportMinutes.value;
p(`The model has ${supportOf("books")} support minutes a month (${supportOf("practiceFile")} for a practice file) and no onboarding minutes of its own. \`SPEC.md\` and \`venture/docs/first-price.md\` describe those support minutes as a guess meant to cover onboarding spread over the months. These rows count onboarding another way: in the first month, at the support rate, on top of the support minutes, as if the minutes covered none of it. If the minutes already cover some onboarding, these rows count that part twice. Which reading is right needed an assumption (how many onboarding minutes, spread over how many months), and until 10 December 2026 none was set. That day Claude picked one as the founder's developer, a guess: onboarding on top of the support minutes, spread over 12 months (the section after these three tables). The last column shows the other reading: the same minutes spread over 12 months, and how far that is over or under the plan's support minutes a month.`);
p();
p("| Plan | Onboarding minutes | One-off cost | Contribution I, first month | Same cost spread over 12 months | Spread minutes a month, against the plan's support minutes |");
p("| --- | --- | --- | --- | --- | --- |");
for (const [label, name] of CHOSEN) {
  for (const mins of [60, 120, 240]) {
    const o = onboarding(plan(name), mins, 12);
    p(`| ${label} | ${o.minutes} | ${usd(o.cost)} | ${usd(o.firstMonth)} | ${usd(o.costPerMonth)} a month | ${spreadInWords(o)} |`);
  }
}
p();
p("### 3. Review and support time that grows with volume");
p();
p("The model keeps review and support minutes the same at any number of transactions. These rows let both grow in step with transactions above the plan's 400.");
p();
p("| Plan | Transactions | Review + support minutes, model | in step with volume | Contribution I, model | in step with volume |");
p("| --- | --- | --- | --- | --- | --- |");
for (const [label, name] of CHOSEN) {
  for (const lines of [800, 1200]) {
    const v = timeInStepWithVolume(plan(name), lines);
    p(`| ${label} | ${v.lines} | ${v.minutesFixed} | ${+v.minutesGrown.toFixed(1)} | ${usd(v.fixed)} | ${usd(v.grown)} |`);
  }
}
p();

// The three assumptions applied together. Claude's picks of 10 December 2026: the founder went through them in chat that day and kept all three. They are guesses, not evidence. model.ts is unchanged.
// The sums are in withThreeAssumptions() in whatif.ts, checked by whatif.test.ts (group 4) against numbers worked by hand.
// A monthly share that is not a whole number of cents is printed to a tenth of a cent ($1.015), so a half cent is not rounded away.
const usdShare = (n: number) => (Math.abs(n * 100 - Math.round(n * 100)) < 1e-6 ? usd(n) : "$" + n.toFixed(3));
const owner = picksFor("books");
const file = picksFor("practiceFile");
const included = plan("books").inputs.tierIncludedLines.value;
p("## With the three assumptions (Claude's picks, 10 December 2026; guesses)");
p();
p("Claude picked these three on 10 December 2026: the founder went through them in chat that day and kept all three. They are guesses, not evidence, and a timed pilot replaces them. No number or formula in `model.ts` changed, so this table stands beside the model's figures and does not replace them. The sums are in `withThreeAssumptions()` in `whatif.ts`, and `whatif.test.ts` (group 4) checks them against numbers worked by hand; the tests check the arithmetic, not whether the picks are right.");
p();
p(`1. **Redoing a wrong month.** ${owner.redoShare * 100}% of months are done a second time at our cost, whether or not the fee is refunded; the refund share stays its own input. A redo is one more pass of that month's model work, review and support time.`);
p(`2. **Onboarding.** ${owner.onboardingMinutes} minutes of our time for a new owner on Books or Books checked, and ${file.onboardingMinutes} minutes for each new practice client file, at the support rate, spread over ${owner.onboardingMonths} months, on top of the plan's support minutes. Spreading it over ${owner.onboardingMonths} months assumes a customer stays a year, which nothing shows yet. If the support minutes already cover some onboarding, this counts that part twice.`);
p(`3. **Time that grows with volume.** Review and support minutes grow in step with transactions above the plan's ${included}, so ${included * 2} transactions take twice the minutes.`);
p();
p("Applied together: a redone month repeats that month's own minutes, grown ones included; onboarding happens once, so it does not grow with volume and is not repeated in a redo.");
p();
p("| Plan | Transactions | Contribution I, model | Grown review and support take | Redone months take | Onboarding takes, a month | Contribution I with the three assumptions |");
p("| --- | --- | --- | --- | --- | --- | --- |");
for (const [label, name] of CHOSEN) {
  for (const lines of [400, 800]) {
    const c = withThreeAssumptions(plan(name), lines, picksFor(name));
    p(`| ${label} | ${c.lines} | ${usd(c.model)} | ${usd(c.volumeExtra)} | ${usd(c.redoExtra)} | ${usdShare(c.onboardingPerMonth)} | ${usd(c.contribution)} |`);
  }
}
p();
// The option Claude looked at and did not choose for each assumption, one changed at a time.
const otherOption = (lines: number, change: Partial<Picks>) =>
  CHOSEN.map(([, name]) => usd(withThreeAssumptions(plan(name), lines, { ...picksFor(name), ...change }).contribution)).join(", ");
p(`The options not chosen, one changed at a time, for Books, Books checked and a practice file in that order: 10% of months redone would leave ${otherOption(400, { redoShare: 0.1 })} at 400 transactions; all the onboarding counted in the first month would leave ${otherOption(400, { onboardingMonths: 1 })} in that month at 400; minutes held flat at any volume, as the model has them, would leave ${otherOption(800, { minutesGrowWithVolume: false })} at 800.`);
p();

p("## Review scenarios: Contribution I at $1 a line, 400 lines");
p();
const rates = [6, 24.36, 40.23];
p(`| Review minutes | ${rates.map((r) => `at ${usd(r)}/h`).join(" | ")} |`);
p(`| --- | ${rates.map(() => "---").join(" | ")} |`);
for (const mins of [0, 15, 30, 60, 120]) {
  const cells = rates.map((r) => usd(month(withValue(withValue(DEFAULTS, "reviewMinutes", mins), "reviewerHourly", r)).contribution));
  p(`| ${mins} | ${cells.join(" | ")} |`);
}
p();

p("## Price and model scenarios (400 lines, 30 review minutes at $24.36/h)");
p();
p("| Scenario | Revenue | Total cost | Contribution I |");
p("| --- | --- | --- | --- |");
const flat = (price: number, extra: Partial<Assumptions> = {}): Assumptions => ({
  ...withValue(DEFAULTS, "flatMonthlyPrice", price), pricing: "flat", ...extra,
});
// The $249 row is the founder's first pick (7 December), kept for the record with this table's review assumption.
// Today's Books checked plan has the same price with a longer, dearer check, so its numbers are printed beside it.
const checked = plan("booksChecked");
const first249 = `$249 a month up to 400 lines, then $0.25 a line (the founder's first pick of 7 Dec, kept for the record and costed with this table's ${DEFAULTS.inputs.reviewMinutes.value}-minute check at ${usd(DEFAULTS.inputs.reviewerHourly.value)}/h; today's Books checked is $249 with a ${checked.inputs.reviewMinutes.value}-minute check at ${usd(checked.inputs.reviewerHourly.value)}/h and leaves ${usd(month(checked).contribution)})`;
const scenarios: [string, Assumptions][] = [
  ["$1 a line, Sonnet (default)", DEFAULTS],
  ["$1 a line, Opus (a dearer model: twice Sonnet's token prices)", { ...DEFAULTS, model: "claude-opus-5-5" }],
  ["$1 a line, Haiku", { ...DEFAULTS, model: "claude-haiku-5-5" }],
  ["$0.50 a line, Sonnet", withValue(DEFAULTS, "pricePerLine", 0.5)],
  ["$0.01 a line, Sonnet (first draft of Done when)", withValue(DEFAULTS, "pricePerLine", 0.01)],
  ["$200 a month flat, Sonnet", flat(200)],
  ["$59 a month flat, owner's own Claude pays the model", flat(59, { ownerPaysModel: true })],
  [first249, { ...DEFAULTS, pricing: "tiered" }],
];
for (const [name, a] of scenarios) {
  const x = month(a);
  p(`| ${name} | ${usd(x.revenue)} | ${usd(x.totalCost)} | ${usd(x.contribution)} |`);
}
p();

p("## Line count (the customer's size): $1 a line vs $249 up to 400 lines, then $0.25");
p();
p(`Both prices here use a ${DEFAULTS.inputs.reviewMinutes.value}-minute check at ${usd(DEFAULTS.inputs.reviewerHourly.value)} an hour. The $249 is the founder's first pick of 7 December, kept for the record. It is not today's Books checked plan, which has a ${checked.inputs.reviewMinutes.value}-minute check at ${usd(checked.inputs.reviewerHourly.value)} an hour; that plan's figures at 100, 400 and 800 transactions are in "The two plans" above.`);
p();
p("| Lines a month | Bill at $1 a line | Contribution at $1 a line | Bill at $249 + $0.25 | Contribution at $249 + $0.25 |");
p("| --- | --- | --- | --- | --- |");
for (const lines of [100, 200, 400, 800, 1200]) {
  const a = withValue(DEFAULTS, "linesPerMonth", lines);
  const per = month(a);
  const tier = month({ ...a, pricing: "tiered" });
  p(`| ${lines} | ${usd(per.revenue)} | ${usd(per.contribution)} | ${usd(tier.revenue)} | ${usd(tier.contribution)} |`);
}
p();

p("## Sensitivity at the $1-a-transaction defaults (a price the founder dropped; kept for the record)");
p();
p("| Input | Label | Base | Contribution at half | at double | Swing |");
p("| --- | --- | --- | --- | --- | --- |");
for (const r of sensitivity(DEFAULTS)) {
  p(`| ${r.input} | ${r.label} | ${+r.base.toFixed(4)} | ${usd(r.atHalf)} | ${usd(r.atDouble)} | ${usd(r.swing)} |`);
}

console.log(out.join("\n"));
