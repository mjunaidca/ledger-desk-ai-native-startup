// Step 49: the twelve-month model and the dilution sums. Expected numbers worked out by hand, in the comments.
// Written before reports/financial-model.ts and seen failing first.
import { describe, expect, it } from "vitest";
import { nano, usd } from "../../reports/contribution";
import source from "../../reports/financial-assumptions.ts?raw";
import { ASSUMPTIONS, BIGGEST, BIGGEST_UNIT, FILES, FIXED, LIMIT, NOBODY, ONE_OFF, RECURRING_FROM_MONTH, REVENUE_MULTIPLE, ROUNDS, SCENARIOS, TOP_OF_SMALL, TRAINING, UNIT } from "../../reports/financial-assumptions";
import { breakEven, change, fileMonth, firmOf, fixedPerMonth, fleet, passes, payback, pct, POOL, round, run, runway, type Holder, type Model, type Scenario } from "../../reports/financial-model";

const $ = (v: bigint) => usd(v);

// A small made-up company with round numbers: $10 a file, $4 to make it, no fees.
const toy: Model = {
  unit: { runtime: "0", data: "0", supportMinutes: 0, supportHourly: "0", refundPercent: 0, cardPercent: 0, cardFixed: "0", invoicePercent: 0, onboardingMinutes: 0 },
  files: { small: { transactions: 100, price: "10", models: "4" }, bigger: { transactions: 400, price: "20", models: "4" } },
  fixed: [{ name: "plan", monthly: "5", from: "start", pays: "bills" }, { name: "cover", monthly: "3", from: "first firm", pays: "bills" }, { name: "founder", monthly: "100", from: "start", pays: "founder" }],
  oneOff: [{ name: "company", amount: "50", when: "first firm" }],
  training: { price: "30", cost: "10" },
  recurringFromMonth: 4,
};
const quiet: Scenario = { name: "toy", firmsStarting: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], filesAtMost: 1, filesAddedAMonth: 0, staysMonths: null, trainingInMonth: null };

describe("one signed month of one client file", () => {
  it("agrees with step 36's statement: $14.93 left of $25 at 400 transactions, before the invoicing fee", () => {
    // 4.2625 + 0.50 + 1.00 + 2.03 + 1.25 + 1.025 = 10.0675; 25 - 10.0675 = 14.9325.
    const m = fileMonth({ transactions: 400, price: "25", models: "4.2625" }, { ...UNIT, invoicePercent: 0 });
    expect([$(m.cost), $(m.contribution)]).toEqual(["10.07", "14.93"]);
  });
  it("small file at today's price: $17.55", () => {
    // 1.54375 + 3.53 + 1.25 + 1.025 + 0.10 = 7.44875; 25 - 7.44875 = 17.55125.
    expect($(fileMonth(FILES.small, UNIT).contribution)).toBe("17.55");
  });
  it("bigger file at today's price: $25.84, a little under the founder's 70 percent", () => {
    // 4.2625 + 3.53 + 1.85 + 1.373 + 0.148 = 11.1635; 37 - 11.1635 = 25.8365; / 37 = 69.83 percent.
    const m = fileMonth(FILES.bigger, UNIT);
    expect($(m.contribution)).toBe("25.84");
    expect(pct(m.contribution, m.price)).toBe("69.8");
  });
  it("at the top of the $25 step a file leaves less than 70 percent", () => {
    // 2.45 + 3.53 + 1.25 + 1.025 + 0.10 = 8.355; 25 - 8.355 = 16.645; / 25 = 66.58 percent.
    const m = fileMonth(TOP_OF_SMALL, UNIT);
    expect([m.price, $(m.contribution), pct(m.contribution, m.price)]).toEqual([nano("25"), "16.65", "66.6"]);
  });
  it("a file of 800 transactions takes ten minutes of support, as in step 13", () => {
    // 7.8875 + 0.50 + 1.00 + 4.06 + 6.85 + 4.273 + 0.548 = 25.1185; 137 - 25.1185 = 111.8815.
    expect($(fileMonth(BIGGEST, BIGGEST_UNIT).contribution)).toBe("111.88");
  });
  it("a free month earns nothing, pays no fee and still costs the work", () => {
    // 1.54375 + 3.53 = 5.07375.
    const m = fileMonth(FILES.small, UNIT, true);
    expect([$(m.price), $(m.contribution)]).toEqual(["0.00", "-5.07"]);
  });
});

describe("fixed costs and break-even", () => {
  it("adds only the costs the level pays, and leaves out what has not started", () => {
    expect($(fixedPerMonth(toy.fixed, ["bills"], true))).toBe("8.00");
    expect($(fixedPerMonth(toy.fixed, ["bills"], false))).toBe("5.00");
    expect($(fixedPerMonth(toy.fixed, ["bills", "founder"], true))).toBe("108.00");
  });
  it("the founder's own AI plan is counted only when the level asks for it", () => {
    const costs = [...toy.fixed, { name: "AI plan", monthly: "20", from: "start" as const, pays: "plan" as const }];
    expect([$(fixedPerMonth(costs, ["bills"], true)), $(fixedPerMonth(costs, ["bills", "plan"], true))]).toEqual(["8.00", "28.00"]);
  });
  it("rounds up to a whole file", () => {
    expect(breakEven(nano("100"), nano("10"))).toBe(10);
    expect(breakEven(nano("101"), nano("10"))).toBe(11);
  });
  it("five files at a firm are three small and two bigger", () => {
    // 3 x 17.55125 + 2 x 25.8365 = 104.32675; 3 x 25 + 2 x 37 = 149.
    const f = fleet(firmOf(FILES, 5), UNIT);
    expect([$(f.contribution), $(f.revenue)]).toEqual(["104.33", "149.00"]);
    // Everyone paid is 2,219.88 a month. 21 such firms leave 2,190.86, which is short, and 22 leave 2,295.19.
    const everyone = fixedPerMonth(FIXED, ["bills", "plan", "expert", "founder"], true);
    expect($(everyone)).toBe("2219.88");
    expect(breakEven(everyone, f.contribution)).toBe(22);
  });
  it("what a firm pays back includes its set-up and its free month", () => {
    // One file: 100 + 12.18 + 5.07375 = 117.25375; / 17.55125 = 6.68. Five: 100 + 60.90 + 5.07375 = 165.97375; / 104.32675 = 1.59.
    expect([payback(FILES, 1, UNIT, "100"), payback(FILES, 5, UNIT, "100")]).toEqual(["6.7", "1.6"]);
    expect(payback({ ...FILES, small: { ...FILES.small, price: "1" } }, 1, UNIT, "100")).toBe("never");
  });
  it("has no break-even when a file loses money or earns nothing", () => {
    expect(breakEven(nano("100"), nano("0"))).toBeNull();
    expect(breakEven(nano("100"), nano("-1"))).toBeNull();
  });
});

describe("twelve months", () => {
  it("one firm with one file, worked out by hand", () => {
    const r = run(toy, quiet, ["bills"]);
    // Month 1: nobody. -5. Month 2: free month -4, fixed 8, company 50 = -62. Month 3: earns 10 - 4 = 6, but the 10 arrives
    // a month later, so cash is -4 - 8 = -12. Month 4 on: 10 in, 4 + 8 out = -2.
    expect(r.months.map((m) => $(m.cash)).slice(0, 5)).toEqual(["-5.00", "-62.00", "-12.00", "-2.00", "-2.00"]);
    // -5 - 62 - 12 - 9 x 2 = -97.
    expect($(r.months[11]!.total)).toBe("-97.00");
    expect($(r.moneyNeeded)).toBe("97.00");
    expect(r.months.map((m) => m.files)).toEqual([0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
  });
  it("only what is left after refunds and fees arrives, a month after the work", () => {
    // Our own costs, one small file from month 2, no fixed costs. A month's work is 5.07375, and 2.375 of the 25 never
    // reaches us (refund 1.25, card 1.025, invoicing 0.10): 22.625 arrives. Set-up is 12.18, in month 2.
    const r = run({ ...toy, unit: UNIT, files: FILES, fixed: [], oneOff: [] }, quiet, ["bills"]);
    // Month 2: -5.07375 - 12.18. Month 3: -5.07375. Month 4 on: 22.625 - 5.07375 = 17.55125.
    expect(r.months.map((m) => $(m.cash)).slice(0, 5)).toEqual(["0.00", "-17.25", "-5.07", "17.55", "17.55"]);
    // -17.25375 - 5.07375 + 9 x 17.55125.
    expect($(r.months[11]!.total)).toBe("135.63");
    expect($(r.months[11]!.spent)).toBe("67.99"); // 11 x 5.07375 + 12.18: what we paid, fees not in it.
  });
  it("money spent and money out of pocket are two different numbers", () => {
    // Two firms: 20 a month arrives from month 4. Paid out: 5, 8 + 8 + 50, then 16 a month.
    const r = run(toy, { ...quiet, firmsStarting: [0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }, ["bills"]);
    expect(r.months.map((m) => $(m.spent)).slice(0, 5)).toEqual(["5.00", "71.00", "87.00", "103.00", "119.00"]);
    expect([passes(nano("90"), r.months, "money spent"), passes(nano("90"), r.months, "money out of pocket")]).toEqual([4, null]);
    // At the limit exactly is not over it.
    expect([passes(nano("87"), r.months, "money spent"), passes(nano("86"), r.months, "money out of pocket")]).toEqual([4, 3]);
  });
  it("customers who pay a month later still leave us further out of pocket", () => {
    const two = { ...quiet, firmsStarting: [0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
    // Month 4 now brings nothing: 87 + 16.
    expect($(run(toy, { ...two, paidAfterMonths: 2 }, ["bills"]).moneyNeeded)).toBe("103.00");
    expect(() => run(toy, { ...two, paidAfterMonths: 0 }, ["bills"])).toThrow(/at least one/);
  });
  it("the bank account holds a month after the work breaks even, and one bad month starts the count over", () => {
    const two = { ...quiet, firmsStarting: [0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
    const r = run(toy, two, ["bills"]);
    expect([r.breakEvenMonth, r.cashHoldsFrom]).toEqual([3, 4]);
    // A third firm in month 12 costs 4 and pays later: 20 in, 20 out still holds. Three more do not.
    expect(run(toy, { ...two, firmsStarting: [0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3] }, ["bills"]).cashHoldsFrom).toBeNull();
  });
  it("a cost that starts now is paid in month 1, also when nobody ever buys", () => {
    const m = { ...toy, oneOff: [...toy.oneOff, { name: "lawyer", amount: "7", when: "start" as const }] };
    expect($(run(m, { ...quiet, firmsStarting: Array(12).fill(0) }, ["bills"]).months[0]!.cash)).toBe("-12.00");
    expect(run(m, quiet, ["bills"]).months.map((x) => $(x.oneOff)).slice(0, 3)).toEqual(["7.00", "50.00", "0.00"]);
  });
  it("shows revenue by route: services first, recurring after the first check, training once", () => {
    const r = run(toy, { ...quiet, trainingInMonth: 6 }, ["bills"]);
    // Starts in month 2 (free). Months 3 and 4 are the firm's 2nd and 3rd: services. From its 4th month (month 5): recurring.
    expect(r.months.map((m) => $(m.services))).toEqual(["0.00", "0.00", "10.00", "10.00", ...Array(8).fill("0.00")]);
    expect(r.months.map((m) => $(m.recurring))).toEqual(["0.00", "0.00", "0.00", "0.00", ...Array(8).fill("10.00")]);
    // Its 6th month is month 7.
    expect(r.months.map((m) => $(m.training))).toEqual([...Array(6).fill("0.00"), "30.00", ...Array(5).fill("0.00")]);
  });
  it("a training session costs our time in its month, and its fee is kept back when the firm pays", () => {
    const m = { ...toy, training: { price: "30", cost: "10", fee: "2" } };
    const r = run(m, { ...quiet, trainingInMonth: 6 }, ["bills"]);
    // Month 7: last month's 10 comes in. Out: 4 of work, 10 for the session, 8 fixed. 10 - 22 = -12.
    // Month 8: 10 + 30 - 2 of fee comes in. Out: 4 + 8. 38 - 12 = 26.
    expect([$(r.months[6]!.cash), $(r.months[7]!.cash)]).toEqual(["-12.00", "26.00"]);
    // What the session leaves: 30 - 2 - 10 = 18, on top of the file's 6.
    expect($(r.months[6]!.contribution)).toBe("24.00");
  });
  it("a firm adds files up to its limit, small and bigger by turns, and only its first file's first month is free", () => {
    const r = run(toy, { ...quiet, filesAtMost: 3, filesAddedAMonth: 1 }, ["bills"]);
    expect(r.months.map((m) => m.files).slice(0, 6)).toEqual([0, 1, 2, 3, 3, 3]);
    // Month 3: small 10 + bigger 20. Month 4: another small, 40.
    expect(r.months.map((m) => $(m.services + m.recurring)).slice(0, 5)).toEqual(["0.00", "0.00", "30.00", "40.00", "40.00"]);
  });
  it("a firm that leaves stops paying and stops costing", () => {
    const r = run(toy, { ...quiet, staysMonths: 2 }, ["bills"]);
    expect(r.months.map((m) => m.firms)).toEqual([0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    // Its last bill still arrives in month 4: 10 in, 8 fixed out = 2.
    expect($(r.months[3]!.cash)).toBe("2.00");
  });
  it("with nobody buying, there is no revenue and only the costs that have started", () => {
    const r = run(toy, { ...quiet, firmsStarting: Array(12).fill(0) }, ["bills"]);
    expect([$(r.months[11]!.total), r.breakEvenMonth]).toEqual(["-60.00", null]);
  });
  it("finds the first month whose contribution covers its fixed costs", () => {
    // Two firms: 2 x 6 = 12 covers 8 from month 3.
    expect(run(toy, { ...quiet, firmsStarting: [0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }, ["bills"]).breakEvenMonth).toBe(3);
  });
  it("one good month is not break-even: it has to stay covered to the end", () => {
    // Fixed 8. One firm earns 6 a month, and 6 + 20 in the training month (month 7) only: never covered for good.
    expect(run(toy, { ...quiet, trainingInMonth: 6 }, ["bills"]).breakEvenMonth).toBeNull();
  });
  it("money needed is the lowest point of the year, not where the year ends", () => {
    // Two firms. Month 1: -5. Month 2: -8 work - 8 - 50 = -71 so far. Month 3: -8 - 8 = -87. Then 20 in, 16 out: up 4 a month.
    const r = run(toy, { ...quiet, firmsStarting: [0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }, ["bills"]);
    expect([$(r.moneyNeeded), $(r.months[11]!.total)]).toEqual(["87.00", "-51.00"]);
  });
  it("a new file's set-up time is paid once", () => {
    // 30 minutes at $20 = $10, in month 2 only: -62 - 10.
    const r = run({ ...toy, unit: { ...toy.unit, supportHourly: "20", onboardingMinutes: 30 } }, quiet, ["bills"]);
    expect([$(r.months[1]!.cash), $(r.months[2]!.cash)]).toEqual(["-72.00", "-12.00"]);
  });
  it("refuses a scenario that is not twelve months", () => {
    expect(() => run(toy, { ...quiet, firmsStarting: [1] }, ["bills"])).toThrow(/twelve/);
  });
});

describe("runway", () => {
  it("counts the whole months the money lasts", () => {
    const { months } = run(toy, quiet, ["bills"]);
    // Totals: -5, -67, -79, -81, ... $80 lasts through month 3. $67 lasts through month 2, down to exactly zero.
    expect(runway(nano("80"), months)).toBe(3);
    expect(runway(nano("67"), months)).toBe(2);
    expect(runway(nano("4"), months)).toBe(0);
  });
  it("is null when the money outlasts the model, never a made-up number", () => {
    expect(runway(nano("97"), run(toy, quiet, ["bills"]).months)).toBeNull();
  });
  it("sees a month that runs dry even when later money would refill it", () => {
    const months = ["-10", "-60", "20"].map((t) => ({ total: nano(t) }));
    expect(runway(nano("50"), months)).toBe(1);
  });
});

describe("the fleet and changes", () => {
  it("adds files of each size and gives the margin", () => {
    const f = fleet([{ file: toy.files.small, count: 2 }, { file: toy.files.bigger, count: 1 }], toy.unit);
    // 40 in, 12 out, 28 left, 70 percent.
    expect([$(f.revenue), $(f.contribution), f.margin]).toEqual(["40.00", "28.00", "70.0"]);
  });
  it("a change touches one thing and leaves the original alone", () => {
    const before = JSON.stringify(toy);
    const c = change(toy, { modelTimes: 2, priceTimes: 0.5 });
    expect([c.files.small.models, c.files.small.price]).toEqual(["8.000000000", "5.000000000"]);
    expect(JSON.stringify(toy)).toBe(before);
  });
});

describe("dilution", () => {
  const start: Holder[] = [{ name: "Founder", share: 1_000_000_000n }];
  const shares = (t: Holder[]) => Object.fromEntries(t.map((h) => [h.name, (Number(h.share) / 1e7).toFixed(2)]));

  it("one round with an option pool", () => {
    // 250 on 1,000 before = 1,250 after: 20 percent. Pool 10 percent. The founder keeps 70.
    const r = round(start, { investor: "Round 1", preMoney: "1000", raised: "250", poolPercent: 10 });
    expect(usd(r.postMoney)).toBe("1250.00");
    expect(shares(r.table)).toEqual({ Founder: "70.00", "Round 1": "20.00", "Option pool": "10.00" });
  });
  it("two more rounds dilute everyone already there, and refill the pool", () => {
    const a = round(start, { investor: "Round 1", preMoney: "1000", raised: "250", poolPercent: 10 }).table;
    // Round 2: 20 percent, pool back to 10. 70 percent is left for Founder 70 and Round 1 20: 70/90 x 70 = 54.44, 20/90 x 70 = 15.56.
    const b = round(a, { investor: "Round 2", preMoney: "4000", raised: "1000", poolPercent: 10 }).table;
    expect(shares(b)).toEqual({ Founder: "54.44", "Round 1": "15.56", "Round 2": "20.00", "Option pool": "10.00" });
    // Round 3: 15 percent, pool 10. 75 left over 90: 54.44 x 75/90 = 45.37, 12.96, 16.67.
    const c = round(b, { investor: "Round 3", preMoney: "8500", raised: "1500", poolPercent: 10 }).table;
    expect(shares(c)).toEqual({ Founder: "45.37", "Round 1": "12.96", "Round 2": "16.67", "Round 3": "15.00", "Option pool": "10.00" });
  });
  it("always adds up to exactly 100 percent", () => {
    let t = start;
    for (const [i, raised] of ["333", "777", "1234.56"].entries()) t = round(t, { investor: `R${i}`, preMoney: "7001", raised, poolPercent: 7 }).table;
    expect(t.reduce((s, h) => s + h.share, 0n)).toBe(1_000_000_000n);
  });
  it("with no refill, the old pool is diluted like everyone else", () => {
    const a = round(start, { investor: "Round 1", preMoney: "1000", raised: "250", poolPercent: 10 }).table;
    expect(shares(round(a, { investor: "Round 2", preMoney: "4000", raised: "1000", poolPercent: null }).table)).toEqual({ Founder: "56.00", "Round 1": "16.00", "Round 2": "20.00", "Option pool": "8.00" });
  });
  it("refuses a round that leaves the owners nothing, or a table that is not whole", () => {
    expect(() => round(start, { investor: "R", preMoney: "10", raised: "90", poolPercent: 10 })).toThrow(/nothing/);
    expect(() => round(start, { investor: "R", preMoney: "0", raised: "90", poolPercent: 0 })).toThrow(/above zero/);
    for (const poolPercent of [-10, 100, Number.NaN]) expect(() => round(start, { investor: "R", preMoney: "10", raised: "1", poolPercent })).toThrow(/pool/);
    for (const investor of ["Founder", POOL]) expect(() => round(start, { investor, preMoney: "10", raised: "1", poolPercent: 10 })).toThrow(/name/);
    expect(() => round([{ name: "Founder", share: 5n }], { investor: "R", preMoney: "10", raised: "1", poolPercent: 0 })).toThrow(/100 percent/);
  });
});

describe("the assumptions", () => {
  it("each has a label and says where it comes from", () => {
    expect(ASSUMPTIONS.length).toBeGreaterThan(20);
    for (const a of ASSUMPTIONS) {
      expect(["measured", "founder", "quoted", "estimated", "assumed"]).toContain(a.label);
      expect(a.from.length, a.what).toBeGreaterThan(5);
    }
  });
  it("the founder's choices of 26 December 2026: the lawyer waits for the first firm, and the limit holds until then", () => {
    const model = { unit: UNIT, files: FILES, fixed: FIXED, oneOff: ONE_OFF, training: TRAINING, recurringFromMonth: RECURRING_FROM_MONTH };
    expect(ONE_OFF.map((c) => c.when)).toEqual(["first firm", "first firm"]);
    // Nobody buys: no one-off cost all year, and everything paid out stays under the limit.
    const nobody = run(model, NOBODY, ["bills"]);
    expect(nobody.months.every((x) => x.oneOff === 0n)).toBe(true);
    expect(passes(nano(LIMIT), nobody.months, "money spent")).toBeNull();
    // Slow: month 1 pays out 23.38, and the limit is passed in month 4, when the first firm starts.
    const slow = run(model, SCENARIOS[0]!, ["bills"]);
    expect($(slow.months[0]!.spent)).toBe("23.38");
    expect(passes(nano(LIMIT), slow.months, "money spent")).toBe(4);
    // Expected, month 8: one session sold. 62 + 273 + 150 of revenue leaves 281.80, and the cash is -92.63 less the fee kept back later.
    const expected = run(model, SCENARIOS[1]!, ["bills"]);
    expect([$(expected.months[7]!.cash), $(expected.months[8]!.cash)]).toEqual(["-87.38", "192.93"]);
  });
  it("every fixed cost and one-off cost is in the list", () => {
    for (const c of [...FIXED, ...ONE_OFF]) expect(ASSUMPTIONS.map((a) => a.what)).toContain(c.name);
  });
  it("prints the numbers the model uses", () => {
    const value = (what: string) => ASSUMPTIONS.find((a) => a.what === what)?.value;
    const cents = (v: string) => v.replace(/\B(?=(\d{3})+\.)/g, ",");
    for (const c of FIXED) expect(value(c.name), c.name).toBe(`$${cents(c.monthly)} a month${c.from === "start" ? "" : ", from the first firm"}`);
    for (const c of ONE_OFF) expect(value(c.name), c.name).toBe(`$${c.amount} once, ${c.when === "start" ? "in month 1" : "when the first firm starts"}`);
    expect([value("Model calls, 100 transactions"), value("Model calls, 200 transactions"), value("Model calls, 400 transactions")]).toEqual([FILES.small, TOP_OF_SMALL, FILES.bigger].map((f) => `$${usd(nano(f.models))}`));
    expect(value("Firms that start each month")).toBe(`${SCENARIOS.map((s) => `${s.name} ${s.firmsStarting.reduce((a, b) => a + b)}`).join(", ")} in the year`);
    // The rounds: every amount, valuation and pool that the ownership table is worked out from is in the printed line.
    const plain = (v: string) => Number(v.replace(/[$,]/g, "").replace(/ million/, "")) * (v.includes("million") ? 1_000_000 : 1);
    const printed = [...value("The three rounds")!.matchAll(/(\$[\d,.]+(?: million)?) at (\$[\d,.]+(?: million)?)/g)].map((m) => [plain(m[1]!), plain(m[2]!)]);
    expect(printed).toEqual(ROUNDS.map((r) => [Number(r.raised), Number(r.preMoney)]));
    expect(ROUNDS.map((r) => `${r.poolPercent} percent after each round`)).toEqual(ROUNDS.map(() => value("Option pool")));
    expect(value("A company's value")).toBe(`${REVENUE_MULTIPLE} times a year's revenue`);
    // Written out nowhere: every value with a digit that is ours to change comes from the code above the list.
    const typed = [...source.matchAll(/what: "([^"]+)", value: "([^"]*\d[^"]*)"/g)].map((m) => m[1]);
    expect(typed).toEqual(["Customers today", "A firm's first signed month is free", "The founder's time selling"]);
  });
  it("three scenarios of twelve months, and fast is never behind slow", () => {
    expect(SCENARIOS.map((s) => s.name)).toEqual(["slow", "expected", "fast"]);
    const model = { unit: UNIT, files: FILES, fixed: FIXED, oneOff: ONE_OFF, training: TRAINING, recurringFromMonth: RECURRING_FROM_MONTH };
    const files = SCENARIOS.map((s) => run(model, s, ["bills"]).months[11]!.files);
    expect(files[0]!).toBeLessThan(files[1]!);
    expect(files[1]!).toBeLessThan(files[2]!);
  });
  it("prices are the ones the product charges", () => {
    expect([FILES.small.price, FILES.bigger.price]).toEqual(["25.00", "37.00"]);
  });
});
