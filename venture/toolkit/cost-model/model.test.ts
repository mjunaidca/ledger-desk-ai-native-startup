// Tests written from SPEC.md before model.ts (drafted by Claude, 7 December 2026).
import { describe, expect, it } from "vitest";
import {
  DEFAULTS,
  PRICES,
  month,
  sensitivity,
  withValue,
  plan,
  type Assumptions,
  type Month,
  type ModelPrices,
} from "./model.ts";

/** Computed on first use, so a broken model fails each test instead of the whole file. */
const lazy = <T,>(f: () => T) => {
  let v: T | undefined;
  return () => (v ??= f());
};
const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 6);
const line = (m: Month, name: string) => {
  const w = m.work.find((x) => x.name === name);
  if (!w) throw new Error(`no work line ${name}`);
  return w.cost;
};
const snapshot = (m: Month) => ({
  ...Object.fromEntries(m.work.map((w) => [w.name, w.cost])),
  runtime: m.runtime,
  data: m.data,
  review: m.review,
  support: m.support,
  refunds: m.refunds,
  paymentFee: m.paymentFee,
  revenue: m.revenue,
});
/** Names of the lines whose value differs between two months. */
const changed = (a: Month, b: Month) => {
  const x = snapshot(a);
  const y = snapshot(b);
  return Object.keys(x)
    .filter((k) => Math.abs((x as Record<string, number>)[k]! - (y as Record<string, number>)[k]!) > 1e-12)
    .sort();
};

describe("1. hand-worked example (SPEC test 1)", () => {
  const m = lazy(() => month(DEFAULTS));
  it("categorizing 400 lines on Sonnet costs $2.65 (400 x (1,653.5 x $2 + 199.3 x $10) / 1M x 1.25)", () => {
    close(line(m(), "categorize"), 2.65);
  });
  it("model calls for the month cost $4.2625", () => close(m().modelCost, 4.2625));
  it("runtime $0.50, review $12.18 (30 min at $24.36/h), card fee $11.90 (2.9% of $400 + $0.30)", () => {
    close(m().runtime, 0.5);
    close(m().review, 12.18);
    close(m().paymentFee, 11.9);
  });
  it("data $1.00, support $8.12 (20 min at $24.36/h), refunds $20.00 (5% of $400)", () => {
    close(m().data, 1);
    close(m().support, 8.12);
    close(m().refunds, 20);
  });
  it("total cost $57.9625, revenue $400, Contribution I $342.0375", () => {
    close(m().totalCost, 57.9625);
    close(m().revenue, 400);
    close(m().contribution, 342.0375);
  });
});

describe("2. cost is the sum of its parts (SPEC test 2)", () => {
  it.each([150, 400, 900])("for %i lines a month", (lines) => {
    const m = month(withValue(DEFAULTS, "linesPerMonth", lines));
    close(m.modelCost, m.work.reduce((s, w) => s + w.cost, 0));
    close(m.totalCost, m.modelCost + m.runtime + m.data + m.review + m.support + m.refunds + m.paymentFee);
    close(m.contribution, m.revenue - m.totalCost);
  });
});

describe("3. a price below cost shows a negative contribution (SPEC test 3)", () => {
  it("$0.01 a line is below cost", () => {
    expect(month(withValue(DEFAULTS, "pricePerLine", 0.01)).contribution).toBeLessThan(0);
  });
  it("a flat $5 a month with 60 review minutes at $40.23 is below cost", () => {
    const a = withValue(withValue(withValue(DEFAULTS, "reviewMinutes", 60), "reviewerHourly", 40.23), "flatMonthlyPrice", 5);
    const m = month({ ...a, pricing: "flat" });
    expect(m.revenue).toBe(5);
    expect(m.contribution).toBeLessThan(0);
  });
});

describe("4. one change, one effect (SPEC test 4)", () => {
  const base = lazy(() => month(DEFAULTS));
  const modelLines = ["cashNote", "categorize", "closePack", "matchByModel", "ownerQuestions", "receipts"];
  it.each([
    ["reviewMinutes", 45, ["review"]],
    ["reviewerHourly", 40.23, ["review"]],
    ["runtimePerMonth", 2, ["runtime"]],
    ["receiptsPerMonth", 120, ["receipts"]],
    ["pricePerLine", 0.5, ["paymentFee", "refunds", "revenue"]],
    ["supportMinutes", 60, ["support"]],
    ["dataPerMonth", 3, ["data"]],
    ["refundShare", 0.2, ["refunds"]],
    ["retryExtra", 1, modelLines],
    ["linesPerMonth", 800, ["categorize", "matchByModel", "ownerQuestions", "paymentFee", "refunds", "revenue"]],
  ] as const)("changing %s changes only its own lines", (key, value, expected) => {
    expect(changed(base(), month(withValue(DEFAULTS, key, value)))).toEqual([...expected].sort());
  });
  it("changing Sonnet's price changes only the model lines", () => {
    const prices: ModelPrices = { ...PRICES, "claude-sonnet-5-5": { ...PRICES["claude-sonnet-5-5"]!, outputPerMillion: 20 } };
    expect(changed(base(), month(DEFAULTS, prices))).toEqual([...modelLines].sort());
  });
});

describe("5. every input is labelled (SPEC test 5)", () => {
  it("every assumption is measured, quoted or guessed, with a source", () => {
    expect(Object.keys(DEFAULTS.inputs).length).toBeGreaterThanOrEqual(20);
    for (const [key, input] of Object.entries(DEFAULTS.inputs)) {
      expect(["measured", "quoted", "guessed"], key).toContain(input.label);
      expect(input.source, key).toMatch(/\bS\d+\b|step \d+|founder/);
    }
  });
  it("every model price is quoted, with a link and the date it was read", () => {
    expect(Object.keys(PRICES).sort()).toEqual(["claude-haiku-5-5", "claude-opus-5-5", "claude-sonnet-5-5"]);
    for (const [name, p] of Object.entries(PRICES)) {
      expect(p.label, name).toBe("quoted");
      expect(p.source, name).toMatch(/^https:\/\//);
      expect(p.readOn, name).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
  it("only step 6 (and step 3) measurements are labelled measured", () => {
    expect(Object.values(DEFAULTS.inputs).some((i) => i.label === "measured")).toBe(true);
    for (const [key, input] of Object.entries(DEFAULTS.inputs)) {
      if (input.label === "measured") expect(input.source, key).toMatch(/step 6|step 3/);
    }
  });
});

describe("6. sensitivity (SPEC test 6)", () => {
  const rows = lazy(() => sensitivity(DEFAULTS));
  it("has one row per numeric input, halved and doubled", () => {
    expect(rows().map((r) => r.input).sort()).toEqual(Object.keys(DEFAULTS.inputs).sort());
    for (const r of rows()) {
      if (r.input.endsWith("Share")) continue;
      close(r.halfValue, r.base / 2);
      close(r.doubleValue, r.base * 2);
    }
  });
  it("is sorted by swing, biggest first", () => {
    for (let i = 1; i < rows().length; i++) expect(rows()[i - 1]!.swing).toBeGreaterThanOrEqual(rows()[i]!.swing);
  });
  it("names review minutes first when review is the biggest cost", () => {
    const a = withValue(withValue(DEFAULTS, "reviewMinutes", 600), "reviewerHourly", 100);
    const r = sensitivity({ ...withValue(a, "flatMonthlyPrice", 1000), pricing: "flat" });
    expect(["reviewMinutes", "reviewerHourly"]).toContain(r[0]!.input);
  });
  it("never doubles a share above 1", () => {
    const r = sensitivity(withValue(DEFAULTS, "unmatchedShare", 0.8)).find((x) => x.input === "unmatchedShare")!;
    expect(r.doubleValue).toBe(1);
  });
});

describe("7. the owner's own Claude pays for the model (SPEC test 7)", () => {
  const a = (): Assumptions => ({ ...withValue(DEFAULTS, "flatMonthlyPrice", 59), pricing: "flat", ownerPaysModel: true });
  const m = lazy(() => month(a()));
  it("model cost to us is $0, but the work is still listed with its tokens", () => {
    expect(m().modelCost).toBe(0);
    expect(m().work.find((w) => w.name === "categorize")!.inputTokens).toBeGreaterThan(0);
  });
  it("runtime, review and card fee still count against $59", () => {
    close(m().revenue, 59);
    close(m().totalCost, 0.5 + 1 + 12.18 + 8.12 + 59 * 0.05 + (59 * 0.029 + 0.3));
  });
});

describe("8. bad input is refused (SPEC test 8)", () => {
  it.each([
    ["linesPerMonth", -1, /linesPerMonth/],
    ["unmatchedShare", 1.2, /unmatchedShare/],
    ["refundShare", 1.2, /refundShare/],
    ["retryExtra", -0.1, /retryExtra/],
    ["reviewMinutes", Number.NaN, /reviewMinutes/],
  ] as const)("%s = %s throws an error naming it", (key, value, message) => {
    expect(() => month(withValue(DEFAULTS, key, value))).toThrow(message);
  });
  it("a model with no price throws an error naming the model", () => {
    expect(() => month({ ...DEFAULTS, model: "claude-unknown" })).toThrow(/claude-unknown/);
  });
});

describe("9. scenarios", () => {
  it("a flat price ignores the line count", () => {
    const a: Assumptions = { ...withValue(DEFAULTS, "flatMonthlyPrice", 200), pricing: "flat" };
    expect(month(withValue(a, "linesPerMonth", 100)).revenue).toBe(200);
    expect(month(withValue(a, "linesPerMonth", 900)).revenue).toBe(200);
  });
  it("Opus costs exactly twice Sonnet's model bill (its prices are twice Sonnet's)", () => {
    const sonnet = month(DEFAULTS);
    const opus = month({ ...DEFAULTS, model: "claude-opus-5-5" });
    close(opus.modelCost, sonnet.modelCost * 2);
    expect(changed(sonnet, opus)).not.toContain("review");
  });
});

describe("10. a monthly price up to a limit, then a price per extra line (founder's choice z)", () => {
  const tiered = (lines: number): Assumptions => ({ ...withValue(DEFAULTS, "linesPerMonth", lines), pricing: "tiered" });
  it.each([
    [100, 249],
    [400, 249],
    [401, 249.25],
    [800, 349],
  ])("%i lines bill $%s", (lines, bill) => {
    close(month(tiered(lines)).revenue, bill);
  });
  it("changing the extra price changes nothing at or under the limit", () => {
    const a = tiered(400);
    expect(changed(month(a), month(withValue(a, "tierExtraPerLine", 1)))).toEqual([]);
  });
});

describe("11. the two plans (founder's final pick, 7 Dec 2026 09:45 UTC)", () => {
  it("Books: $149 a month up to 400 lines, then $0.25 a line, with a 30-minute spot check at $24.36 an hour (cards, 10:27 and 10:29 UTC)", () => {
    const a = plan("books");
    expect(a.pricing).toBe("tiered");
    expect(a.inputs.reviewMinutes.value).toBe(30);
    expect(a.inputs.reviewerHourly.value).toBe(24.36);
    close(month(a).review, 12.18);
    close(month(a).revenue, 149);
    close(month(withValue(a, "linesPerMonth", 800)).revenue, 249);
  });
  it("Books checked by a vetted accountant: $100 more, with 60 minutes at $40.23 an hour counted as a cost", () => {
    const a = plan("booksChecked");
    close(month(a).revenue, 249);
    expect(a.inputs.reviewMinutes.value).toBe(60);
    expect(a.inputs.reviewerHourly.value).toBe(40.23);
    close(month(a).review, 40.23);
  });
  it("the checked plan's reviewer rate carries its own source (S7, accountants), not the bookkeeping clerks' (S6)", () => {
    const r = plan("booksChecked").inputs.reviewerHourly;
    expect(r.source).toMatch(/\bS7\b/);
    expect(r.source).not.toMatch(/\bS6\b/);
    expect(r.label).toBe("quoted");
  });
  it("the two plans differ only in price and review", () => {
    expect(changed(month(plan("books")), month(plan("booksChecked")))).toEqual(["paymentFee", "refunds", "revenue", "review"]);
  });
});

describe("12. practices pay per client file (founder's pick on a card, 7 Dec 2026 10:21 UTC)", () => {
  it("a practice file is $25 a month up to 400 lines, then $0.25 a line, and we don't review it", () => {
    const a = plan("practiceFile");
    expect(a.inputs.reviewMinutes.value).toBe(0);
    expect(month(a).review).toBe(0);
    close(month(a).revenue, 25);
    close(month(withValue(a, "linesPerMonth", 150)).revenue, 25);
    close(month(withValue(a, "linesPerMonth", 800)).revenue, 125);
  });
  it("a practice file differs from the owners' Books plan only in price, card fee, refunds, review (none) and our support time (5 minutes)", () => {
    expect(plan("practiceFile").inputs.supportMinutes.value).toBe(5);
    expect(changed(month(plan("books")), month(plan("practiceFile")))).toEqual(["paymentFee", "refunds", "revenue", "review", "support"]);
  });
  it("a practice file still leaves a positive contribution at 150 and 400 lines: $14.93 at 400, worked by hand", () => {
    for (const lines of [150, 400]) expect(month(withValue(plan("practiceFile"), "linesPerMonth", lines)).contribution).toBeGreaterThan(0);
    // By hand at 400 lines: $25 - (model 4.2625 + runtime 0.5 + data 1 + support 5/60 x 24.36 = 2.03
    //   + refunds 1.25 + card fee 0.725 + 0.30 = 1.025) = $14.9325. The Books plan would give $110.87, so a fallback to Books fails here.
    close(month(plan("practiceFile")).contribution, 14.9325);
  });
});

