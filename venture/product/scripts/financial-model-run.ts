// Run by scripts/financial-model.sh. Prints the step 49 financial model as text: no database, no network, no money spent.
import { nano, usd } from "../reports/contribution";
import {
  ASSUMPTIONS, BIGGEST, BIGGEST_UNIT, EXAMPLE_CASH, EXAMPLE_HOURS, FILES, FIXED, FOUNDER_HOURLY, LIMIT, MILESTONE, NOBODY, ONE_OFF, RECURRING_FROM_MONTH, REHEARSAL_MODELS,
  RENT_SPREAD, REVENUE_MULTIPLE, ROUNDS, SCENARIOS, TOP_OF_SMALL, TRAINING, UNIT,
} from "../reports/financial-assumptions";
import {
  breakEven, change, fileMonth, firmOf, fixedPerMonth, fleet, passes, payback, pct, round, run, runway,
  type Holder, type Model, type Pays, type Scenario,
} from "../reports/financial-model";
import { priceFloor } from "../reports/sensitivity";

const model: Model = { unit: UNIT, files: FILES, fixed: FIXED, oneOff: ONE_OFF, training: TRAINING, recurringFromMonth: RECURRING_FROM_MONTH };
const WHOLE = 1_000_000_000n;
const commas = (text: string) => {
  const [whole = "", cents] = text.split(".");
  return whole.replace(/\B(?=(\d{3})+$)/g, ",") + (cents === undefined ? "" : `.${cents}`);
};
const money = (v: bigint) => (v < 0n ? `-$${commas(usd(-v, 2))}` : `$${commas(usd(v, 2))}`);
const round$ = (v: bigint) => money(v).replace(/\.00$/, "");

const out: string[] = [];
const p = (...lines: string[]) => { out.push(...lines); };
const row = (cells: string[]) => `| ${cells.join(" | ")} |`;
const table = (head: string[], rows: string[][]) => p("", row(head), row(head.map(() => "---")), ...rows.map(row), "");
const LEVELS: Array<[string, Pays[]]> = [
  ["Bills, apart from the Claude plan", ["bills"]],
  ["All bills", ["bills", "plan"]],
  ["All bills and the expert", ["bills", "plan", "expert"]],
  ["All bills, the expert and the founder", ["bills", "plan", "expert", "founder"]],
];

p("# The financial model, as printed", "");
p("*Step 49. Printed by `venture/product/scripts/financial-model.sh`. **A plan on assumptions, not a record: Ledger Desk has 0 customers.** The costs are those of selling to US accounting practices.*");

p("", "## One signed month of one client file");
const fees = { percent: UNIT.cardPercent + UNIT.invoicePercent + UNIT.refundPercent, fixed: UNIT.cardFixed };
table(
  ["Transactions", "Price", "Work", "Refunds and fees", "Left (Contribution I)", "Margin", "Lowest price for 70 percent", "Left if the AI costs what rehearsals did"],
  [FILES.small, TOP_OF_SMALL, FILES.bigger, BIGGEST].map((f) => {
    const unit = f === BIGGEST ? BIGGEST_UNIT : UNIT;
    const m = fileMonth(f, unit);
    const rehearsed = fileMonth({ ...f, models: REHEARSAL_MODELS }, unit);
    return [String(f.transactions), money(m.price), money(m.work), money(m.taken), money(m.contribution), `${pct(m.contribution, m.price)}%`, money(priceFloor(m.work, 70, fees)), money(rehearsed.contribution)];
  }),
);

p("## A fleet of client files");
const fleets: Array<[number, number, number]> = [[1, 1, 0], [10, 10, 0], [50, 50, 0], [45, 45, 10]];
table(["Fleet", "Revenue a month", "Left before fixed costs", "Margin"], fleets.map(([a, b, c]) => {
  const usual = fleet([{ file: FILES.small, count: a }, { file: FILES.bigger, count: b }], UNIT);
  const big = fleet([{ file: BIGGEST, count: c }], BIGGEST_UNIT);
  const [revenue, contribution] = [usual.revenue + big.revenue, usual.contribution + big.contribution];
  return [`${a} small, ${b} bigger${c > 0 ? `, ${c} with 800 transactions` : ""}`, money(revenue), money(contribution), `${pct(contribution, revenue)}%`];
}));

p("## Fixed costs and break-even");
table(["Cost", "A month", "Starts", "Who is paid"], FIXED.map((c) => [c.name, money(nano(c.monthly)), c.from === "start" ? "now" : "with the first firm", c.pays]));
const pair = fleet([{ file: FILES.small, count: 1 }, { file: FILES.bigger, count: 1 }], UNIT);
const left = pair.contribution / 2n;
const price = pair.revenue / 2n;
const five = fleet(firmOf(FILES, 5), UNIT);
p(`One file brings ${money(price)} and leaves ${money(left)} on average, when half are small and half are bigger.`);
table(["Paying", "Before any firm", "Once a firm has started", "Files to break even", "Firms, at 5 files each (3 small, 2 bigger)"], LEVELS.map(([name, level]) => {
  const n = breakEven(fixedPerMonth(FIXED, level, true), left);
  const firms = breakEven(fixedPerMonth(FIXED, level, true), five.contribution);
  return [name, money(fixedPerMonth(FIXED, level, false)), money(fixedPerMonth(FIXED, level, true)), n === null ? "never" : String(n), firms === null ? "never" : String(firms)];
}));

p("## How many files a firm brings", "", "Nobody has told us how many client files a small firm would give us, so this shows the answer for each. Half the files are small, and an odd one is small too.");
table(["Files at each firm", "Left a month from one firm", ...LEVELS.map(([n]) => `Firms to cover: ${n.toLowerCase()}`), "Paid months to earn back each $100 spent to win a firm, its set-up and its free month"], [1, 2, 5, 10, 20].map((n) => {
  const firm = fleet(firmOf(FILES, n), UNIT).contribution;
  return [String(n), money(firm), ...LEVELS.map(([, level]) => String(breakEven(fixedPerMonth(FIXED, level, true), firm))), payback(FILES, n, UNIT, "100")];
}));

p("## Build or rent the harness", "", `Between our own harness and a rented one, one file's month differs by ${money(nano(RENT_SPREAD))} at most (venture/docs/foundation-memo.md). An hour of the founder is ${money(nano(FOUNDER_HOURLY))}.`);
table(["Hours a month spent running our own", "What the hours cost", "Files needed before our own pays for them, at best"], EXAMPLE_HOURS.map((h) => {
  const cost = nano(FOUNDER_HOURLY) * BigInt(h);
  return [String(h), money(cost), String(breakEven(cost, nano(RENT_SPREAD)))];
}));

p("## Twelve months, three scenarios", "", "The working plan pays the bills apart from the Claude plan. The expert and the founder are unpaid, and the founder pays the Claude plan anyway.");
for (const s of SCENARIOS) {
  const unpaid = run(model, s, ["bills"]);
  const paid = run(model, s, ["bills", "plan", "expert", "founder"]);
  p("", `### ${s.name.slice(0, 1).toUpperCase()}${s.name.slice(1)}`);
  table(
    ["Month", "Firms", "Files", "Services", "Recurring", "Training", "Left before fixed costs", "Fixed and one-off", "Cash this month", "Cash so far, the working plan", "Money spent so far, the working plan", "Cash so far, everyone paid"],
    unpaid.months.map((m, i) => [String(m.month), String(m.firms), String(m.files), money(m.services), money(m.recurring), money(m.training), money(m.contribution), money(m.fixed + m.oneOff), money(m.cash), money(m.total), money(m.spent), money(paid.months[i]?.total ?? 0n)]),
  );
  const year = (k: "services" | "recurring" | "training" | "revenue") => money(unpaid.months.reduce((t, m) => t + m[k], 0n));
  p(`The year: ${year("revenue")} of revenue (services ${year("services")}, recurring ${year("recurring")}, training ${year("training")}).`);
}

const all: Scenario[] = [NOBODY, ...SCENARIOS];
p("", "## Money needed, and the month that breaks even", "", "\"Breaks even\" is about the work: from that month it covers the fixed costs to the end of the year. \"Cash holds\" is about the bank account: from that month nothing more goes out than comes in. Customers pay a month later, so cash comes second.");
table(["Scenario", ...LEVELS.flatMap(([n]) => [`${n}: money needed`, `${n}: breaks even`, `${n}: cash holds`])], all.map((s) => [s.name, ...LEVELS.flatMap(([, level]) => {
  const r = run(model, s, level);
  return [money(r.moneyNeeded), r.breakEvenMonth === null ? "not in 12 months" : `month ${r.breakEvenMonth}`, r.cashHoldsFrom === null ? "not in 12 months" : `from month ${r.cashHoldsFrom}`];
})]));

p(`## The ${round$(nano(LIMIT))} limit, read two ways`, "", "The founder can commit $500 for the whole year, on top of the Claude plan (26 December 2026). It can mean all the money we pay out, or the most we are out of pocket at once. **The founder chose reading 1 on 26 December 2026: everything paid out.** The working plan: bills, apart from the Claude plan.");
const when = (n: number | null) => (n === null ? "not in 12 months" : `month ${n}`);
table(["Scenario", "Money spent in the year", "Reading 1: money spent passes the limit", "Most we are out of pocket at once", "Reading 2: money out of pocket passes the limit", "Most out of pocket if every customer pays a month later still", "Then it passes the limit"], all.map((s) => {
  const r = run(model, s, ["bills"]);
  const late = run(model, { ...s, paidAfterMonths: 2 }, ["bills"]);
  return [s.name, money(r.months[11]?.spent ?? 0n), when(passes(nano(LIMIT), r.months, "money spent")), money(r.moneyNeeded), when(passes(nano(LIMIT), r.months, "money out of pocket")), money(late.moneyNeeded), when(passes(nano(LIMIT), late.months, "money out of pocket"))];
}));

p("## Runway in whole months", "", "The founder can commit $500 for the whole year, on top of the Claude plan (26 December 2026). The larger amounts are examples.");
for (const [name, level] of LEVELS) {
  p("", `**${name}**`);
  table(["Scenario", ...EXAMPLE_CASH.map((c) => round$(nano(c)))], all.map((s) => [s.name, ...EXAMPLE_CASH.map((c) => {
    const n = runway(nano(c), run(model, s, level).months);
    return n === null ? "12 or more" : String(n);
  })]));
}

p("## What the expected case rests on, one change at a time");
const expected = SCENARIOS.find((s) => s.name === "expected");
if (!expected) throw new Error("there is no scenario called expected");
const firstOnly = expected.firmsStarting.findIndex((n) => n > 0);
const cases: Array<[string, Model, Scenario]> = [
  ["as it is", model, expected],
  ["nobody buys", model, NOBODY],
  ["only the first firm comes", model, { ...expected, firmsStarting: expected.firmsStarting.map((_, i) => (i === firstOnly ? 1 : 0)) }],
  ["twice the firms", model, { ...expected, firmsStarting: expected.firmsStarting.map((n) => n * 2) }],
  ["each firm stays at 1 file", model, { ...expected, filesAtMost: 1 }],
  ["each firm leaves after 4 months", model, { ...expected, staysMonths: 4 }],
  ["half the price", change(model, { priceTimes: 0.5 }), expected],
  ["twice the AI cost", change(model, { modelTimes: 2 }), expected],
  ["support takes 30 minutes a file, not 5", change(model, { supportMinutes: 30 }), expected],
];
table(["Change", "Files in month 12", "Revenue, the year", "Left before fixed costs, month 12", "Money needed, the working plan"], cases.map(([name, m, s]) => {
  const r = run(m, s, ["bills"]);
  const last = r.months[r.months.length - 1];
  return [name, String(last?.files ?? 0), money(r.months.reduce((t, x) => t + x.revenue, 0n)), money(last?.contribution ?? 0n), money(r.moneyNeeded)];
}));

p("## Dilution: one round and two more", "", "Round numbers that show the sums. They are not offers, market rates or advice.");
let caps: Holder[] = [{ name: "Founder", share: WHOLE }];
const stages: Array<{ name: string; table: Holder[]; value: string }> = [{ name: "Today", table: caps, value: "not valued" }];
for (const r of ROUNDS) {
  const next = round(caps, r);
  caps = next.table;
  stages.push({ name: `After ${r.investor.toLowerCase()}`, table: caps, value: round$(next.postMoney) });
}
const names = [...new Set(stages.flatMap((s) => s.table.map((h) => h.name)))];
table(["Owner", ...stages.map((s) => s.name)], [
  ...names.map((n) => [n, ...stages.map((s) => `${pct(s.table.find((h) => h.name === n)?.share ?? 0n, WHOLE)}%`)]),
  ["Value after the money", ...stages.map((s) => s.value)],
]);

p("### What each value would need in sales", "", `At ${REVENUE_MULTIPLE} times a year's revenue (the founder's assumption in step 10) and ${money(price)} a file:`);
table(["Value before the money", "Revenue a year", "Client files", "Firms, at 5 files each (3 small, 2 bigger)"], ROUNDS.map((r) => {
  const year = (nano(r.preMoney) * 10n) / BigInt(Math.round(REVENUE_MULTIPLE * 10));
  return [round$(nano(r.preMoney)), money(year), commas(String(breakEven(year, price * 12n) ?? 0)), commas(String(breakEven(year, five.revenue * 12n) ?? 0))];
}));

p("### What the example milestone would cost", "", `${MILESTONE.months} months, with ${MILESTONE.firms} firms of ${MILESTONE.filesEach} files already paying (venture/docs/finance/raising.md).`);
const months = BigInt(MILESTONE.months);
const theirs = fleet(firmOf(FILES, MILESTONE.filesEach), UNIT).contribution * BigInt(MILESTONE.firms) * months;
const billsThen = fixedPerMonth(FIXED, ["bills"], true) * months;
const expertThen = (fixedPerMonth(FIXED, ["bills", "expert"], true) - fixedPerMonth(FIXED, ["bills"], true)) * months;
table(["Part", "For the six months"], [
  ["The expert's time, 2 hours a week", money(expertThen)],
  ["A part-time seller", "not known: nobody has been asked"],
  ["What the firms leave after the bills", `${money(theirs)} less ${money(billsThen)} is ${money(theirs - billsThen)}`],
  ["**Still to find, without the seller**", `**${money(expertThen - (theirs - billsThen))}**`],
]);

p("## Every assumption");
table(["What", "Value", "Label", "From"], ASSUMPTIONS.map((a) => [a.what, a.value, a.label, a.from]));
p("## Assumed by Claude", "", "Every row above labelled \"assumed\", the example amounts of money and hours, five files at each firm (three small, two bigger) where files are turned into firms, and otherwise half of all files being small.");
console.log(out.join("\n").replace(/\n{3,}/g, "\n\n"));

// Assumed by Claude: a firm brings 5 files when files are turned into firms; half of all files are small. Every other
// assumption is in reports/financial-assumptions.ts.
