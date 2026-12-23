// Step 36: one assumption changed at a time, the price floor, and CAC, LTV and payback. Expected numbers worked out by hand.
// Written before reports/sensitivity.ts and seen failing first.
import { describe, expect, it } from "vitest";
import { nano, usd, type StatementInput } from "../../reports/contribution";
import { acquisition, priceFloor, sensitivity, whatIf } from "../../reports/sensitivity";

const input: StatementInput = {
  month: "2026-12", scope: "simulated", currency: "USD",
  // 1,000,000 in and 100,000 out on Sonnet: $2 + $1 = $3.
  calls: [{ firm: "f1", client: "c1", callId: "k1", correlationId: "j1", worker: "close", activity: "prepare_month", provider: "anthropic", model: "claude-sonnet-5-5", tokensIn: 1_000_000, tokensOut: 100_000, cacheRead: 0, cacheWrite: 0, cost: "3", currency: "USD", leftOut: null }],
  jobs: [{ firm: "f1", client: "c1", correlationId: "j1", leftOut: null }],
  signed: [{ firm: "f1", client: "c1", month: "2026-11", leftOut: null }],
  price: { perSignedMonth: "25", basis: "planned" },
  direct: { runtime: "0", privacyFilter: "0", database: "0", support: "2", paymentFees: "0" },
  running: { plans: "0", learningNotInRows: "0" },
  firmReview: { workedMinutes: { "f1|c1": 30 }, hourly: "24" },
};

describe("one change at a time", () => {
  it("changes nothing when nothing changes", () => {
    expect(whatIf(input, {}).total.contribution1).toBe(nano("20"));
  });
  it("review rate moves the firm's cost, not our margin", () => {
    const s = whatIf(input, { reviewTimes: 2 });
    expect(usd(s.total.firmReview!)).toBe("24.00");
    expect(usd(s.total.contribution1!)).toBe("20.00");
  });
  it("prices the same tokens on another model", () => {
    // Haiku: 1,000,000 x $0.10/M + 100,000 x $0.50/M = 0.10 + 0.05 = 0.15. Contribution I = 25 - 0.15 - 2 = 22.85.
    expect(usd(whatIf(input, { model: "claude-haiku-5-5" }).total.contribution1!)).toBe("22.85");
  });
  it("a longer context costs input, not output", () => {
    // Twice the input: $4 + $1 = $5. Contribution I = 25 - 5 - 2 = 18.
    expect(usd(whatIf(input, { contextTimes: 2 }).total.contribution1!)).toBe("18.00");
  });
  it("leaves embeddings on their own model", () => {
    const s = whatIf({ ...input, calls: [{ ...input.calls[0]!, model: "@cf/baai/bge-m3", tokensOut: 0, cost: "0.012" }] }, { model: "claude-haiku-5-5" });
    expect(s.total.models).toBe(nano("0.012"));
  });
  it("an old model in a left-out row does not stop a pilot report", () => {
    const old = { ...input.calls[0]!, firm: "r1", callId: "old", model: "some-old-model", leftOut: "rehearsal" as const };
    expect(usd(whatIf({ ...input, scope: "pilot", calls: [...input.calls, old] }, { contextTimes: 2 }).total.contribution1!)).toBe("18.00");
  });
  it("refuses a model with no recorded price", () => {
    expect(() => whatIf(input, { model: "gpt-unknown" })).toThrow(/no price/);
  });
  it("ranks the changes by how far they move the sum of our margin and the firm's time", () => {
    const rows = sensitivity(input);
    expect(rows[0]!.assumption).toBe("review rate");
    expect(rows.every((r, i) => i === 0 || rows[i - 1]!.swing! >= r.swing!)).toBe(true);
  });
});

describe("the price floor", () => {
  it("is cost over one minus the margin, rounded up to a cent", () => {
    // Practice question 2: $4 at 60 percent is $10.
    expect(usd(priceFloor(nano("4"), 60, { percent: 0, fixed: "0" }))).toBe("10.00");
    // 5 / 0.3 = 16.666..., up to 16.67; 5 / 0.5 = 10.
    expect(usd(priceFloor(nano("5"), 70, { percent: 0, fixed: "0" }))).toBe("16.67");
    expect(usd(priceFloor(nano("5"), 50, { percent: 0, fixed: "0" }))).toBe("10.00");
  });
  it("covers a card fee that grows with the price", () => {
    // (5 + 0.30) / (1 - 0.5 - 0.029) = 5.30 / 0.471 = 11.2526..., up to 11.26. Check: 11.26 x 0.471 = 5.3035 >= 5.30.
    expect(usd(priceFloor(nano("5"), 50, { percent: 2.9, fixed: "0.30" }))).toBe("11.26");
  });
  it("refuses a margin no price can reach", () => {
    expect(() => priceFloor(nano("5"), 98, { percent: 2.9, fixed: "0" })).toThrow(/no price/);
  });
});

describe("CAC, LTV and payback", () => {
  it("shows its calculation", () => {
    // Practice question 3: 6000 / 4 = 1500; 1500 / 500 = 3 months. LTV 500 x 12 = 6000.
    const a = acquisition({ spent: "6000", customersWon: 4, contributionAMonth: nano("500"), monthsStayed: 12 });
    expect([usd(a.cac.value!), usd(a.ltv.value!), a.paybackMonths.value]).toEqual(["1500.00", "6000.00", "3.0"]);
    expect(a.cac.how).toBe("$6000.00 / 4 customers");
  });
  it("has no CAC, LTV or payback with no customer, and never says zero", () => {
    const a = acquisition({ spent: "120", customersWon: 0, contributionAMonth: null, monthsStayed: null });
    expect([a.cac.value, a.ltv.value, a.paybackMonths.value]).toEqual([null, null, null]);
    expect(a.cac.how).toMatch(/no customer won/);
  });
  it("never pays back a customer that loses money", () => {
    const a = acquisition({ spent: "100", customersWon: 1, contributionAMonth: nano("-5"), monthsStayed: 6 });
    expect(a.paybackMonths.value).toBeNull();
    expect(a.paybackMonths.how).toMatch(/never/);
  });
});
