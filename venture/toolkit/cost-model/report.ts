// Prints the tables for venture/docs/first-price.md from model.ts. Run with: npm run report
import { DEFAULTS, month, plan, sensitivity, withValue, type Assumptions } from "./model.ts";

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
p("## Sensitivity for the Books plan ($149, 30-min spot check), top 6");
p();
p("| Input | Label | Base | Contribution at half | at double | Swing |");
p("| --- | --- | --- | --- | --- | --- |");
for (const r of sensitivity(plan("books")).slice(0, 6)) {
  p(`| ${r.input} | ${r.label} | ${+r.base.toFixed(4)} | ${usd(r.atHalf)} | ${usd(r.atDouble)} | ${usd(r.swing)} |`);
}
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
const scenarios: [string, Assumptions][] = [
  ["$1 a line, Sonnet (default)", DEFAULTS],
  ["$1 a line, Opus (better model, twice the price)", { ...DEFAULTS, model: "claude-opus-5-5" }],
  ["$1 a line, Haiku", { ...DEFAULTS, model: "claude-haiku-5-5" }],
  ["$0.50 a line, Sonnet", withValue(DEFAULTS, "pricePerLine", 0.5)],
  ["$0.01 a line, Sonnet (first draft of Done when)", withValue(DEFAULTS, "pricePerLine", 0.01)],
  ["$200 a month flat, Sonnet", flat(200)],
  ["$59 a month flat, owner's own Claude pays the model", flat(59, { ownerPaysModel: true })],
  ["$249 a month up to 400 lines, then $0.25 a line", { ...DEFAULTS, pricing: "tiered" }],
];
for (const [name, a] of scenarios) {
  const x = month(a);
  p(`| ${name} | ${usd(x.revenue)} | ${usd(x.totalCost)} | ${usd(x.contribution)} |`);
}
p();

p("## Line count (the customer's size): $1 a line vs $249 up to 400 lines, then $0.25");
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

p("## Sensitivity: each input halved and doubled (defaults; biggest swing first)");
p();
p("| Input | Label | Base | Contribution at half | at double | Swing |");
p("| --- | --- | --- | --- | --- | --- |");
for (const r of sensitivity(DEFAULTS)) {
  p(`| ${r.input} | ${r.label} | ${+r.base.toFixed(4)} | ${usd(r.atHalf)} | ${usd(r.atDouble)} | ${usd(r.swing)} |`);
}

console.log(out.join("\n"));
