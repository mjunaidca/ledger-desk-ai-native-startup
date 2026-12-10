// Tests for whatif.ts: the sums behind the report's three what-if tables (costs the model leaves out).
// Written by Claude on 10 December 2026, after Codex's second review, before whatif.ts existed.
// Every expected number is worked by hand in this file from the inputs in model.ts; none is copied from the code's output.
// The tests check the arithmetic. They can't check whether the amounts (a redo, the onboarding minutes, time
// growing in step with volume) are right: those are illustrations until the founder's own figures replace them.
// Group 4, at the end, was added by Claude later the same day: it checks withThreeAssumptions(), which applies the
// three assumptions set that day as Claude's picks as the founder's developer. They are guesses too.
import { describe, expect, it } from "vitest";
import { plan, withValue } from "./model.ts";
import { onboarding, picksFor, redo, spreadInWords, timeInStepWithVolume, withThreeAssumptions } from "./whatif.ts";

const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 6);
/** Rounded to cents, as the report prints it. */
const cents = (n: number) => Math.round(n * 100) / 100;
const PLANS = ["books", "booksChecked", "practiceFile"] as const;

// The inputs, read from model.ts.
//   Model: Sonnet 5.5 at $2 in and $10 out per million tokens; every token count x 1.25 for retries.
//     categorize    lines x (1,653.5 x 2 + 199.3 x 10) / 1M x 1.25         400: 2.65     800: 5.30    1,200: 7.95
//     matchByModel  20% of lines x (2,500 x 2 + 300 x 10) / 1M x 1.25      400: 0.80     800: 1.60    1,200: 2.40
//     questions     5% of lines x (2,000 x 2 + 300 x 10) / 1M x 1.25       400: 0.175    800: 0.35    1,200: 0.525
//     receipts      60 x (1,800 x 2 + 200 x 10) / 1M x 1.25 = 0.42         the same at any number of lines
//     closePack     1 x (20,000 x 2 + 3,000 x 10) / 1M x 1.25 = 0.0875     the same
//     cashNote      4 x (8,000 x 2 + 1,000 x 10) / 1M x 1.25 = 0.13        the same
//     total                                                                400: 4.2625   800: 7.8875  1,200: 11.5125
//   Every plan: runtime 0.50, data 1.00, refunds 5% of the bill, card fee 2.9% of the bill + 0.30.
//   Books:          $149 up to 400 lines, then $0.25 a line; review 30 min at $24.36/h = 12.18; support 20 min at $24.36/h = 8.12
//   Books checked:  $249 up to 400 lines, then $0.25 a line; review 60 min at $40.23/h = 40.23; support 8.12
//   Practice file:  $25 up to 400 lines, then $0.25 a line;  no review by us;                   support 5 min at $24.36/h = 2.03
//
// Contribution I at the plan's own 400 lines = bill - (model + runtime + data + review + support + refunds + card fee):
const BASE = {
  books: 149 - (4.2625 + 0.5 + 1 + 12.18 + 8.12 + 7.45 + 4.621), // 110.8665
  booksChecked: 249 - (4.2625 + 0.5 + 1 + 40.23 + 8.12 + 12.45 + 7.521), // 174.9165
  practiceFile: 25 - (4.2625 + 0.5 + 1 + 0 + 2.03 + 1.25 + 1.025), // 14.9325
};

describe("1. redoing a wrong month: one more pass of model work, review and support for the refunded share of months", () => {
  it.each([
    // plan, extra a month in cents, one more pass = model + review + support, extra a month = 5% of it, Contribution I with the redo
    ["books", 1.23, 4.2625 + 12.18 + 8.12, 1.228125, 110.8665 - 1.228125],
    ["booksChecked", 2.63, 4.2625 + 40.23 + 8.12, 2.630625, 174.9165 - 2.630625],
    ["practiceFile", 0.31, 4.2625 + 0 + 2.03, 0.314625, 14.9325 - 0.314625],
  ] as const)("%s: the redo adds $%s a month, one part in twenty of one more pass", (name, extraInCents, secondPass, extra, withRedo) => {
    const r = redo(plan(name));
    close(r.share, 0.05);
    close(r.secondPass, secondPass);
    close(r.extra, extra);
    expect(cents(r.extra)).toBe(extraInCents);
    close(r.contribution, BASE[name]);
    close(r.withRedo, withRedo);
  });
  it("leaves Books $109.64, Books checked $172.29 and a practice file $14.62", () => {
    expect(PLANS.map((name) => cents(redo(plan(name)).withRedo))).toEqual([109.64, 172.29, 14.62]);
  });
  it("repeats model work, review and support only: runtime, data, the card fee and the price leave the extra cost alone", () => {
    for (const [input, value] of [["runtimePerMonth", 50], ["dataPerMonth", 50], ["cardFeeFixed", 5], ["tierMonthlyPrice", 999]] as const) {
      close(redo(withValue(plan("books"), input, value)).extra, 1.228125);
    }
  });
  it("moves with each part it repeats: 60 review minutes add 5% of another $12.18", () => {
    close(redo(withValue(plan("books"), "reviewMinutes", 60)).extra, 0.05 * (4.2625 + 24.36 + 8.12));
  });
  it("no refunded months, no redo; every month refunded, a whole second pass", () => {
    const none = redo(withValue(plan("books"), "refundShare", 0));
    close(none.extra, 0);
    close(none.withRedo, none.contribution);
    close(redo(withValue(plan("books"), "refundShare", 1)).extra, 4.2625 + 12.18 + 8.12);
  });
});

describe("2. onboarding a new customer: a one-off cost at the support rate, counted on top of the month's support minutes", () => {
  it.each([
    // minutes, cost = minutes / 60 x $24.36
    [60, 24.36],
    [120, 48.72],
    [240, 97.44],
  ])("%i minutes at $24.36 an hour cost $%s once, on all three plans", (minutes, cost) => {
    for (const name of PLANS) close(onboarding(plan(name), minutes).cost, cost);
  });
  it.each([
    // plan, minutes, the first month in cents, Contribution I in the first month = the plan's own month - the one-off cost
    ["books", 60, 86.51, 110.8665 - 24.36],
    ["books", 120, 62.15, 110.8665 - 48.72],
    ["books", 240, 13.43, 110.8665 - 97.44],
    ["booksChecked", 60, 150.56, 174.9165 - 24.36],
    ["booksChecked", 120, 126.2, 174.9165 - 48.72],
    ["booksChecked", 240, 77.48, 174.9165 - 97.44],
    ["practiceFile", 60, -9.43, 14.9325 - 24.36],
    ["practiceFile", 120, -33.79, 14.9325 - 48.72],
    ["practiceFile", 240, -82.51, 14.9325 - 97.44],
  ] as const)("%s with %i minutes of onboarding: the first month leaves %s dollars", (name, minutes, inCents, firstMonth) => {
    const o = onboarding(plan(name), minutes);
    close(o.contribution, BASE[name]);
    close(o.firstMonth, firstMonth);
    expect(cents(o.firstMonth)).toBe(inCents);
  });
  it("a practice file's first month is below zero in all three cases", () => {
    for (const minutes of [60, 120, 240]) expect(onboarding(plan("practiceFile"), minutes).firstMonth).toBeLessThan(0);
  });
  it.each([
    // minutes, minutes a month over 12 months, cost a month = that / 60 x $24.36
    [60, 5, 2.03],
    [120, 10, 4.06],
    [240, 20, 8.12],
  ])("%i minutes spread over 12 months are %i minutes and $%s a month", (minutes, perMonth, costPerMonth) => {
    const o = onboarding(plan("books"), minutes);
    close(o.minutesPerMonth, perMonth);
    close(o.costPerMonth, costPerMonth);
  });
  it.each([
    // plan, its support minutes a month, minutes of onboarding, the same spread over 12 months, that minus the support minutes
    ["books", 20, 60, 5, 5 - 20],
    ["books", 20, 120, 10, 10 - 20],
    ["books", 20, 240, 20, 20 - 20],
    ["booksChecked", 20, 120, 10, 10 - 20],
    ["practiceFile", 5, 60, 5, 5 - 5],
    ["practiceFile", 5, 120, 10, 10 - 5],
    ["practiceFile", 5, 240, 20, 20 - 5],
  ] as const)("%s, %i support minutes a month: %i onboarding minutes spread over 12 months are %i a month, %i against the support minutes", (name, support, minutes, perMonth, over) => {
    const o = onboarding(plan(name), minutes);
    expect(o.supportMinutes).toBe(support);
    close(o.minutesPerMonth, perMonth);
    close(o.overSupport, over);
  });
  it("says in words how the spread minutes compare with the plan's support minutes: under, the same, or over", () => {
    expect(spreadInWords(onboarding(plan("books"), 60))).toBe("5 a month, 15 under the plan's 20 support minutes");
    expect(spreadInWords(onboarding(plan("books"), 240))).toBe("20 a month, the same as the plan's 20 support minutes");
    expect(spreadInWords(onboarding(plan("practiceFile"), 120))).toBe("10 a month, 5 over the plan's 5 support minutes");
    expect(spreadInWords(onboarding(plan("practiceFile"), 240))).toBe("20 a month, 15 over the plan's 5 support minutes");
  });
  it("spreads over another number of months when asked: 120 minutes over 6 months are 20 a month and $8.12", () => {
    const o = onboarding(plan("books"), 120, 6);
    close(o.minutesPerMonth, 20);
    close(o.costPerMonth, 8.12);
    close(o.cost, 48.72);
  });
  it("uses the plan's own support rate: at $30 an hour, 60 minutes cost $30", () => {
    close(onboarding(withValue(plan("books"), "supportHourly", 30), 60).cost, 30);
  });
  it("no onboarding, no change", () => {
    const o = onboarding(plan("books"), 0);
    close(o.cost, 0);
    close(o.firstMonth, o.contribution);
  });
  it.each([
    [-1, 12, /onboarding minutes/],
    [Number.NaN, 12, /onboarding minutes/],
    [60, 0, /months/],
    [60, Number.NaN, /months/],
  ])("refuses %s minutes over %s months with an error that names the wrong value", (minutes, months, message) => {
    expect(() => onboarding(plan("books"), minutes, months)).toThrow(message);
  });
});

describe("3. review and support time that grows in step with the number of transactions", () => {
  // Contribution I with the model's fixed minutes = bill - (model + runtime + data + review + support + refunds + card fee).
  // In step with volume: review and support minutes x (lines / 400), so the extra cost is (factor - 1) x (review + support).
  it.each([
    // Books at 800: bill 149 + 400 x 0.25 = 249; refunds 12.45; card fee 7.521. Factor 2 adds 12.18 + 8.12 = 20.30.
    ["books", 800, 2, 50, 100, 249 - (7.8875 + 0.5 + 1 + 12.18 + 8.12 + 12.45 + 7.521), 199.3415 - 20.3, 199.34, 179.04],
    // Books checked at 800: bill 349; refunds 17.45; card fee 10.421. Factor 2 adds 40.23 + 8.12 = 48.35.
    ["booksChecked", 800, 2, 80, 160, 349 - (7.8875 + 0.5 + 1 + 40.23 + 8.12 + 17.45 + 10.421), 263.3915 - 48.35, 263.39, 215.04],
    // Practice file at 800: bill 125; refunds 6.25; card fee 3.925. Factor 2 adds 0 + 2.03.
    ["practiceFile", 800, 2, 5, 10, 125 - (7.8875 + 0.5 + 1 + 0 + 2.03 + 6.25 + 3.925), 103.4075 - 2.03, 103.41, 101.38],
    // Books at 1,200: bill 149 + 800 x 0.25 = 349; refunds 17.45; card fee 10.421. Factor 3 adds 2 x 20.30 = 40.60.
    ["books", 1200, 3, 50, 150, 349 - (11.5125 + 0.5 + 1 + 12.18 + 8.12 + 17.45 + 10.421), 287.8165 - 40.6, 287.82, 247.22],
    // Books checked at 1,200: bill 449; refunds 22.45; card fee 13.321. Factor 3 adds 2 x 48.35 = 96.70.
    ["booksChecked", 1200, 3, 80, 240, 449 - (11.5125 + 0.5 + 1 + 40.23 + 8.12 + 22.45 + 13.321), 351.8665 - 96.7, 351.87, 255.17],
    // Practice file at 1,200: bill 225; refunds 11.25; card fee 6.825. Factor 3 adds 2 x 2.03 = 4.06.
    ["practiceFile", 1200, 3, 5, 15, 225 - (11.5125 + 0.5 + 1 + 0 + 2.03 + 11.25 + 6.825), 191.8825 - 4.06, 191.88, 187.82],
  ] as const)(
    "%s at %i lines: %i times the minutes",
    (name, lines, factor, minutesFixed, minutesGrown, fixed, grown, fixedInCents, grownInCents) => {
      const v = timeInStepWithVolume(plan(name), lines);
      close(v.factor, factor);
      close(v.minutesFixed, minutesFixed);
      close(v.minutesGrown, minutesGrown);
      close(v.fixed, fixed);
      close(v.grown, grown);
      expect(cents(v.fixed)).toBe(fixedInCents);
      expect(cents(v.grown)).toBe(grownInCents);
    },
  );
  it("at the plan's own 400 lines nothing grows: both figures are the plan's own Contribution I", () => {
    for (const name of PLANS) {
      const v = timeInStepWithVolume(plan(name), 400);
      close(v.factor, 1);
      close(v.fixed, BASE[name]);
      close(v.grown, BASE[name]);
    }
  });
  it("leaves the plan it was given unchanged", () => {
    const a = plan("books");
    const before = JSON.stringify(a);
    timeInStepWithVolume(a, 800);
    onboarding(a, 120);
    redo(a);
    expect(JSON.stringify(a)).toBe(before);
  });
  it("refuses a plan with no included lines, and a negative line count, with an error that names the input", () => {
    expect(() => timeInStepWithVolume(withValue(plan("books"), "tierIncludedLines", 0), 800)).toThrow(/tierIncludedLines/);
    expect(() => timeInStepWithVolume(plan("books"), -1)).toThrow(/linesPerMonth/);
  });
});

// Group 4 was written by Claude on 10 December 2026, before withThreeAssumptions() and picksFor() existed.
// Claude picked the three assumptions below as the founder's developer; the founder went through them
// in chat that day and kept all three. They are guesses, not evidence; a timed pilot replaces them.
//   1. Redo: 5% of months are done a second time at our cost, whether or not the fee is refunded. The model's
//      refundShare stays its own input. One more pass = model work + review + support, as redo() has it.
//   2. Onboarding: 120 minutes for a new owner (Books, Books checked), 30 for each new practice client file, at the
//      plan's support rate, spread over 12 months, on top of the plan's support minutes. Twelve months assumes the
//      customer stays a year, which nothing shows yet.
//   3. Volume: review and support minutes grow in step with transactions above the plan's 400. Below 400 they stay.
//      It is a switch in the picks (minutesGrowWithVolume), so the other option, minutes held flat, can be worked too.
//      The switch and its tests were added the same hour, again before the code had it (second run in
//      evidence/failing-first-three-assumptions-2026-12-10.txt).
// Together, at a number of transactions:
//   Contribution I = the model's figure there (fixed minutes)
//                    - what the grown minutes add                         (factor - 1) x (review + support)
//                    - 5% of one more pass at that volume                 0.05 x (model work + grown review + grown support)
//                    - the onboarding cost a month                        minutes / 60 x $24.36 / 12
// The second pass repeats the month as it is in this scenario, so it uses the grown minutes. Onboarding happens once,
// so it does not grow with volume and is not repeated in a redo.
// The model's own figure at 800 transactions, with the plan's own minutes, worked the same way as BASE above.
// The bill is the monthly price + 400 extra lines x $0.25; refunds are 5% of the bill; the card fee is 2.9% of it + 0.30.
const AT_800 = {
  books: 249 - (7.8875 + 0.5 + 1 + 12.18 + 8.12 + 12.45 + 7.521), // 199.3415
  booksChecked: 349 - (7.8875 + 0.5 + 1 + 40.23 + 8.12 + 17.45 + 10.421), // 263.3915
  practiceFile: 125 - (7.8875 + 0.5 + 1 + 0 + 2.03 + 6.25 + 3.925), // 103.4075
};

describe("4. the three assumptions together (Claude's picks, 10 December 2026; guesses)", () => {
  it("the picks: 5% of months redone; 120 onboarding minutes for an owner, 30 for a practice file, over 12 months; minutes that grow with volume", () => {
    expect(picksFor("books")).toEqual({ redoShare: 0.05, onboardingMinutes: 120, onboardingMonths: 12, minutesGrowWithVolume: true });
    expect(picksFor("booksChecked")).toEqual({ redoShare: 0.05, onboardingMinutes: 120, onboardingMonths: 12, minutesGrowWithVolume: true });
    expect(picksFor("practiceFile")).toEqual({ redoShare: 0.05, onboardingMinutes: 30, onboardingMonths: 12, minutesGrowWithVolume: true });
  });
  it.each([
    // plan, transactions, factor, the model's figure, grown minutes add, the redo adds, onboarding a month, what is left, in cents
    // At 400 nothing grows. Onboarding: 120 / 60 x 24.36 = 48.72, / 12 = 4.06. Practice file: 30 / 60 x 24.36 = 12.18, / 12 = 1.015.
    // One more pass at 400 = model work + review + support: 24.5625 for Books, 52.6125 for Books checked, 6.2925 for a practice file.
    ["books", 400, 1, BASE.books, 0, 0.05 * (4.2625 + 12.18 + 8.12), 4.06, 110.8665 - 0 - 1.228125 - 4.06, 105.58],
    ["booksChecked", 400, 1, BASE.booksChecked, 0, 0.05 * (4.2625 + 40.23 + 8.12), 4.06, 174.9165 - 0 - 2.630625 - 4.06, 168.23],
    ["practiceFile", 400, 1, BASE.practiceFile, 0, 0.05 * (4.2625 + 0 + 2.03), 1.015, 14.9325 - 0 - 0.314625 - 1.015, 13.6],
    // Books at 800: the model leaves 199.3415 (AT_800). Twice the minutes add 12.18 + 8.12 = 20.30.
    // One more pass = 7.8875 + 24.36 + 16.24 = 48.4875; 5% of it = 2.424375.
    ["books", 800, 2, AT_800.books, 20.3, 0.05 * (7.8875 + 24.36 + 16.24), 4.06, 199.3415 - 20.3 - 2.424375 - 4.06, 172.56],
    // Books checked at 800: the model leaves 263.3915. Twice the minutes add 40.23 + 8.12 = 48.35.
    // One more pass = 7.8875 + 80.46 + 16.24 = 104.5875; 5% of it = 5.229375.
    ["booksChecked", 800, 2, AT_800.booksChecked, 48.35, 0.05 * (7.8875 + 80.46 + 16.24), 4.06, 263.3915 - 48.35 - 5.229375 - 4.06, 205.75],
    // Practice file at 800: the model leaves 103.4075. Twice the support minutes add 2.03; there is no review.
    // One more pass = 7.8875 + 0 + 4.06 = 11.9475; 5% of it = 0.597375.
    ["practiceFile", 800, 2, AT_800.practiceFile, 2.03, 0.05 * (7.8875 + 0 + 4.06), 1.015, 103.4075 - 2.03 - 0.597375 - 1.015, 99.77],
  ] as const)(
    "%s at %i transactions",
    (name, lines, factor, model, volumeExtra, redoExtra, onboardingPerMonth, contribution, inCents) => {
      const c = withThreeAssumptions(plan(name), lines, picksFor(name));
      expect(c.lines).toBe(lines);
      close(c.factor, factor);
      close(c.model, model);
      close(c.volumeExtra, volumeExtra);
      close(c.redoExtra, redoExtra);
      close(c.onboardingPerMonth, onboardingPerMonth);
      close(c.contribution, contribution);
      expect(cents(c.contribution)).toBe(inCents);
    },
  );
  it("leaves $105.58, $168.23 and $13.60 at 400 transactions, and $172.56, $205.75 and $99.77 at 800", () => {
    const left = (lines: number) => PLANS.map((name) => cents(withThreeAssumptions(plan(name), lines, picksFor(name)).contribution));
    expect(left(400)).toEqual([105.58, 168.23, 13.6]);
    expect(left(800)).toEqual([172.56, 205.75, 99.77]);
  });
  it("takes $5.29, $6.69 and $1.33 a month off the model's figures at 400, and $26.78, $57.64 and $3.64 at 800", () => {
    const off = (lines: number) =>
      PLANS.map((name) => {
        const c = withThreeAssumptions(plan(name), lines, picksFor(name));
        return cents(c.model - c.contribution);
      });
    // 400: 1.228125 + 4.06 = 5.288125; 2.630625 + 4.06 = 6.690625; 0.314625 + 1.015 = 1.329625.
    expect(off(400)).toEqual([5.29, 6.69, 1.33]);
    // 800: 20.30 + 2.424375 + 4.06 = 26.784375; 48.35 + 5.229375 + 4.06 = 57.639375; 2.03 + 0.597375 + 1.015 = 3.642375.
    expect(off(800)).toEqual([26.78, 57.64, 3.64]);
  });
  it("with all three switched off it is the model's own figure, at 400 and at 800 transactions", () => {
    const off = { redoShare: 0, onboardingMinutes: 0, onboardingMonths: 12, minutesGrowWithVolume: false };
    for (const name of PLANS) {
      const c = withThreeAssumptions(plan(name), 400, off);
      close(c.volumeExtra, 0);
      close(c.redoExtra, 0);
      close(c.onboardingPerMonth, 0);
      close(c.contribution, BASE[name]);
      close(withThreeAssumptions(plan(name), 800, off).contribution, AT_800[name]);
    }
  });
  it("each one on its own takes its own amount off Books at 800 transactions: $20.30, $1.41 and $4.06", () => {
    const off = { redoShare: 0, onboardingMinutes: 0, onboardingMonths: 12, minutesGrowWithVolume: false };
    const only = (change: Partial<typeof off>) => withThreeAssumptions(plan("books"), 800, { ...off, ...change }).contribution;
    close(only({ minutesGrowWithVolume: true }), 199.3415 - 20.3); // 179.0415, the report's third what-if table
    close(only({ redoShare: 0.05 }), 199.3415 - 0.05 * (7.8875 + 12.18 + 8.12)); // 1.409375 off: the pass has the plan's own minutes
    close(only({ onboardingMinutes: 120 }), 199.3415 - 4.06); // 195.2815
  });
  it("at the plan's own 400 transactions the volume assumption changes nothing: on or off, Books leaves $105.58", () => {
    const on = withThreeAssumptions(plan("books"), 400, picksFor("books"));
    const off = withThreeAssumptions(plan("books"), 400, { ...picksFor("books"), minutesGrowWithVolume: false });
    close(on.contribution, 105.578375);
    close(off.contribution, 105.578375);
  });
  it("the other option for volume, minutes held flat: at 800 the plans would leave $193.87, $256.52 and $101.90", () => {
    const flat = (name: (typeof PLANS)[number]) => withThreeAssumptions(plan(name), 800, { ...picksFor(name), minutesGrowWithVolume: false });
    // The second pass then has the plan's own minutes: 7.8875 + 12.18 + 8.12 = 28.1875; 7.8875 + 40.23 + 8.12 = 56.2375; 7.8875 + 0 + 2.03 = 9.9175.
    close(flat("books").contribution, 199.3415 - 0.05 * 28.1875 - 4.06); // 199.3415 - 1.409375 - 4.06 = 193.872125
    close(flat("booksChecked").contribution, 263.3915 - 0.05 * 56.2375 - 4.06); // 263.3915 - 2.811875 - 4.06 = 256.519625
    close(flat("practiceFile").contribution, 103.4075 - 0.05 * 9.9175 - 1.015); // 103.4075 - 0.495875 - 1.015 = 101.896625
    close(flat("books").factor, 1);
    close(flat("books").volumeExtra, 0);
    expect(PLANS.map((name) => cents(flat(name).contribution))).toEqual([193.87, 256.52, 101.9]);
  });
  it("below the plan's 400 transactions the minutes do not shrink: Books at 200 keeps its 50 minutes", () => {
    // Model work at 200: 1.325 + 0.40 + 0.0875 + 0.42 + 0.0875 + 0.13 = 2.45. Bill 149; refunds 7.45; card fee 4.621.
    const c = withThreeAssumptions(plan("books"), 200, picksFor("books"));
    close(c.factor, 1);
    close(c.volumeExtra, 0);
    close(c.model, 149 - (2.45 + 0.5 + 1 + 12.18 + 8.12 + 7.45 + 4.621)); // 112.679
    close(c.redoExtra, 0.05 * (2.45 + 12.18 + 8.12)); // 1.1375
    close(c.contribution, 112.679 - 1.1375 - 4.06); // 107.4815
  });
  it("the refund share stays its own input: at 10% refunded the refunds double and the redo does not move", () => {
    const c = withThreeAssumptions(withValue(plan("books"), "refundShare", 0.1), 400, picksFor("books"));
    close(c.model, 110.8665 - 7.45); // refunds 14.90, not 7.45
    close(c.redoExtra, 1.228125);
    close(c.contribution, 103.4165 - 1.228125 - 4.06);
  });
  it("the other option for the redo, 10% of months: at 400 the plans would leave $104.35, $165.60 and $13.29", () => {
    const ten = (name: (typeof PLANS)[number]) => withThreeAssumptions(plan(name), 400, { ...picksFor(name), redoShare: 0.1 });
    close(ten("books").redoExtra, 2.45625); // 0.10 x 24.5625
    close(ten("books").contribution, 110.8665 - 2.45625 - 4.06); // 104.35025
    close(ten("booksChecked").contribution, 174.9165 - 5.26125 - 4.06); // 0.10 x 52.6125 = 5.26125; 165.59525
    close(ten("practiceFile").contribution, 14.9325 - 0.62925 - 1.015); // 0.10 x 6.2925 = 0.62925; 13.28825
    expect(PLANS.map((name) => cents(ten(name).contribution))).toEqual([104.35, 165.6, 13.29]);
  });
  it("the other option for onboarding, all of it in the first month: Books leaves $60.92, Books checked $123.57 and a practice file $2.44", () => {
    const first = (name: (typeof PLANS)[number]) => withThreeAssumptions(plan(name), 400, { ...picksFor(name), onboardingMonths: 1 });
    close(first("books").contribution, 110.8665 - 1.228125 - 48.72); // 60.918375
    close(first("booksChecked").contribution, 174.9165 - 2.630625 - 48.72); // 123.565875
    close(first("practiceFile").contribution, 14.9325 - 0.314625 - 12.18); // 2.437875
    expect(PLANS.map((name) => cents(first(name).contribution))).toEqual([60.92, 123.57, 2.44]);
  });
  it("onboarding is paid at the plan's own support rate and does not grow with volume: $5 a month at $30 an hour, at 400 and at 800", () => {
    const a = withValue(plan("books"), "supportHourly", 30);
    close(withThreeAssumptions(a, 400, picksFor("books")).onboardingPerMonth, 5);
    close(withThreeAssumptions(a, 800, picksFor("books")).onboardingPerMonth, 5);
  });
  it("does not hide a loss: a practice file that took an owner's 120 minutes and left after 3 months loses $1.62 in each of them", () => {
    const c = withThreeAssumptions(plan("practiceFile"), 400, { ...picksFor("practiceFile"), onboardingMinutes: 120, onboardingMonths: 3 });
    close(c.onboardingPerMonth, 16.24); // 48.72 / 3
    close(c.contribution, 14.9325 - 0.314625 - 16.24); // -1.622125
    expect(c.contribution).toBeLessThan(0);
    expect(cents(c.contribution)).toBe(-1.62);
  });
  it.each([
    ["a redo share below 0", { redoShare: -0.1 }, 400, /share of months redone must be between 0 and 1, got -0\.1/],
    ["a redo share above 1", { redoShare: 1.5 }, 400, /share of months redone must be between 0 and 1, got 1\.5/],
    ["a redo share that is not a number", { redoShare: Number.NaN }, 400, /share of months redone must be between 0 and 1, got NaN/],
    ["onboarding minutes below 0", { onboardingMinutes: -1 }, 400, /onboarding minutes must be zero or more, got -1/],
    ["no months to spread onboarding over", { onboardingMonths: 0 }, 400, /months to spread onboarding over must be 1 or more, got 0/],
    ["a number of transactions below 0", {}, -1, /linesPerMonth/],
  ] as const)("refuses %s, with an error that names the wrong value", (_what, change, lines, message) => {
    expect(() => withThreeAssumptions(plan("books"), lines, { ...picksFor("books"), ...change })).toThrow(message);
  });
  it("refuses a plan with no included transactions when minutes grow with volume, and leaves the plan it was given unchanged", () => {
    const noIncluded = withValue(plan("books"), "tierIncludedLines", 0);
    expect(() => withThreeAssumptions(noIncluded, 800, picksFor("books"))).toThrow(/tierIncludedLines must be above 0/);
    const a = plan("booksChecked");
    const before = JSON.stringify(a);
    withThreeAssumptions(a, 800, picksFor("booksChecked"));
    expect(JSON.stringify(a)).toBe(before);
  });
});
