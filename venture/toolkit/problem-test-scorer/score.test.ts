// Written by Claude on 10 December 2026, before score.ts existed.
// Every case in "The same cases under the settled rules" (venture/docs/problem-record.md, section 3) is a test here,
// named after its row. All people are made up; records carry IDs only.
// Changed on 10 December 2026, after Codex's eighth review of step 9 (its evidence/codex-review-2026-12-10-rerun-6.md):
// a gap's cost is two named parts, and new tests cover the guard's population, places and rounds, P4's missing answers,
// "mostly no dates", and the reports tied to the practices P1 was read on. These tests were changed before score.ts was.
// Changed again on 10 December 2026, at about 14:20 UTC, for the founder's pick on O1: the share of the owners measured,
// with at least 3 measured (it replaces Claude's pick of that morning, 7 of the 10 measured). Again before score.ts was.
import { describe, expect, it } from "vitest";
import {
  type Gap,
  type GapCost,
  type Month,
  type Owner,
  type P5Answer,
  type Practice,
  type Round,
  type ShortWeek,
  type Tool,
  gapStatus,
  handOverSign,
  latenessOf,
  monthStatus,
  mostlyNoDates,
  ownerInWho,
  ownerO1,
  ownerO2,
  ownersBeside,
  p1Figures,
  p4Bearing,
  practiceInGroup,
  practiceP1,
  practiceP4,
  practiceP5,
  practicesBeside,
  scoreO1,
  scoreO2,
  scoreO5,
  scoreP1,
  scoreP4,
  scoreP5,
} from "./score.ts";

// ---------- made-up owners ----------
// A gap's cost has two parts, one for each question in B: interest and fees together, and supplier discounts lost.
// A lost discount of 0 is the stated answer "no"; null is a part they couldn't put a figure on, or weren't asked about.
const c = (interestAndFees: number | null, lostDiscounts: number | null = 0): GapCost => ({ interestAndFees, lostDiscounts });
const gap = (over: Partial<Gap> = {}): Gap => ({
  month: "2026-03",
  cause: "finished job not yet paid",
  shortBy: 9000,
  borrowed: [9000],
  cost: c(450),
  ...over,
});
const owner = (id: string, over: Partial<Owner> = {}): Owner => ({
  id,
  trade: "hvac",
  state: "FL",
  payroll: 12,
  paidForBooks: false,
  gaps: [],
  shortWeek: "none",
  ...over,
});
const twoGaps = (a: Partial<Gap>, b: Partial<Gap>): Gap[] => [gap({ month: "2026-03", ...a }), gap({ month: "2026-09", ...b })];
const counting = (id: string): Owner => owner(id, { gaps: twoGaps({}, {}) });
const noGaps = (id: string): Owner => owner(id);
const lowCost = (id: string): Owner => owner(id, { gaps: twoGaps({ cost: c(200) }, { cost: c(150) }) });
const cantSayCost = (id: string): Owner => owner(id, { gaps: twoGaps({ cost: c(null) }, { cost: c(null) }) });
const cantSaySize = (id: string): Owner => owner(id, { gaps: twoGaps({}, { shortBy: null, borrowed: [null], cost: c(400) }) });
const many = <T,>(n: number, make: (id: string) => T, prefix: string): T[] =>
  Array.from({ length: n }, (_, i) => make(`${prefix}${i + 1}`));
const round = <T,>(people: T[], closed = true): Round<T> => ({ people, closed });

describe("O1: one gap", () => {
  it("meets the test at exactly $7,500 and exactly $375", () => {
    expect(gapStatus(gap({ shortBy: 7500, cost: c(375) }))).toBe("meets");
  });
  it("is ruled out one dollar under either floor", () => {
    expect(gapStatus(gap({ shortBy: 7499 }))).toBe("ruled out");
    expect(gapStatus(gap({ cost: c(374) }))).toBe("ruled out");
  });
  it("is not an O1 gap when something other than an unpaid finished job caused it", () => {
    expect(gapStatus(gap({ cause: "other" }))).toBe("not an O1 gap");
  });
  it("is unknown when the owner can't say what caused it", () => {
    expect(gapStatus(gap({ cause: null }))).toBe("unknown");
  });
  it("takes the amount borrowed as the least the gap can have been", () => {
    expect(gapStatus(gap({ shortBy: null, borrowed: [8000] }))).toBe("meets");
    expect(gapStatus(gap({ shortBy: null, borrowed: [5000] }))).toBe("unknown");
    expect(gapStatus(gap({ shortBy: null, borrowed: [null] }))).toBe("unknown");
  });
  it("reads the $7,500 against how much the owner was short by, not how much was borrowed", () => {
    expect(gapStatus(gap({ shortBy: 6000, borrowed: [9000] }))).toBe("ruled out");
  });
  it("O1, part of a cost: stated parts that already reach $375 meet the floor", () => {
    expect(gapStatus(gap({ shortBy: 8000, cost: c(400, null) }))).toBe("meets");
    expect(gapStatus(gap({ shortBy: 8000, cost: c(200, null) }))).toBe("unknown");
    expect(gapStatus(gap({ shortBy: 8000, cost: c(200, 100) }))).toBe("ruled out");
    expect(gapStatus(gap({ shortBy: 8000, cost: c(200, 175) }))).toBe("meets");
  });
  it("a cost is ruled out only when both parts are stated: $90 in interest and fees with the discount never asked is unknown", () => {
    expect(gapStatus(gap({ shortBy: 8000, cost: { interestAndFees: 90, lostDiscounts: null } }))).toBe("unknown");
    expect(gapStatus(gap({ shortBy: 8000, cost: { interestAndFees: 90, lostDiscounts: 0 } }))).toBe("ruled out");
    expect(gapStatus(gap({ shortBy: 8000, cost: { interestAndFees: null, lostDiscounts: 0 } }))).toBe("unknown");
    expect(gapStatus(gap({ shortBy: 8000, cost: { interestAndFees: null, lostDiscounts: 375 } }))).toBe("meets");
  });
  it("O1, a card and a line for one shortfall: one gap of $12,000, not two", () => {
    const one = gap({ shortBy: 12000, borrowed: [7000, 5000], cost: c(300, 150) });
    expect(gapStatus(one)).toBe("meets");
    expect(ownerO1(owner("O", { gaps: [one] }))).toBe("does not count");
  });
});

describe("O1: one owner", () => {
  it("counts with 2 gaps that meet the test", () => {
    expect(ownerO1(counting("O"))).toBe("counts");
  });
  it("doesn't count with no gaps, with one gap, or with two low costs", () => {
    expect(ownerO1(noGaps("O"))).toBe("does not count");
    expect(ownerO1(owner("O", { gaps: [gap()] }))).toBe("does not count");
    expect(ownerO1(lowCost("O"))).toBe("does not count");
  });
  it("O1, one cost known and low: doesn't count, and stays in the total", () => {
    expect(ownerO1(owner("O", { gaps: twoGaps({ cost: c(200) }, { cost: c(null) }) }))).toBe("does not count");
  });
  it("O1, three gaps, mixed: not measured", () => {
    const gaps = [gap({ cost: c(500) }), gap({ month: "2026-06", cost: c(200) }), gap({ month: "2026-09", cost: c(null) })];
    expect(ownerO1(owner("O", { gaps }))).toBe("not measured");
  });
  it("O1, two gaps meet and a third is unknown: counts", () => {
    const gaps = [gap({ cost: c(500) }), gap({ month: "2026-06", cost: c(400) }), gap({ month: "2026-09", cost: c(null) })];
    expect(ownerO1(owner("O", { gaps }))).toBe("counts");
  });
  it("O1, a size the owner can't give: not measured", () => {
    expect(ownerO1(cantSaySize("O"))).toBe("not measured");
  });
  it("is not measured when B was never asked", () => {
    expect(ownerO1(owner("O", { gaps: null }))).toBe("not measured");
  });
  it("ignores a gap from another cause", () => {
    const gaps = [gap(), gap({ month: "2026-11", cause: "other" })];
    expect(ownerO1(owner("O", { gaps }))).toBe("does not count");
  });
});

describe("O1: who fills a place", () => {
  it("only an HVAC owner in Florida or Arizona with 5 to 20 on the payroll", () => {
    expect(ownerInWho(owner("O"))).toBe(true);
    expect(ownerInWho(owner("O", { state: "AZ", payroll: 5 }))).toBe(true);
    expect(ownerInWho(owner("O", { payroll: 20 }))).toBe(true);
    expect(ownerInWho(owner("O", { payroll: 4 }))).toBe(false);
    expect(ownerInWho(owner("O", { payroll: 21 }))).toBe(false);
    expect(ownerInWho(owner("O", { payroll: null }))).toBe(false);
    expect(ownerInWho(owner("O", { trade: "plumbing" }))).toBe(false);
    expect(ownerInWho(owner("O", { state: "TX" }))).toBe(false);
  });
  it("a plumbing owner who counts is reported beside and fills no place", () => {
    const people = [...many(3, counting, "H"), ...many(6, noGaps, "N"), owner("PL1", { trade: "plumbing", gaps: twoGaps({}, {}) })];
    const r = scoreO1(round(people, false));
    expect(r.places).toBe(9);
    expect(r.reportedBeside).toBe(1);
    expect(r.verdict).toBe("not finished");
  });
});

describe("O1: the verdict", () => {
  it("O1, everyone measured: 3 of 10 passes", () => {
    const r = scoreO1(round([...many(3, counting, "C"), ...many(7, noGaps, "N")]));
    expect(r).toMatchObject({ verdict: "pass", stage: "first round", measured: 10, counts: 3 });
  });
  it("O1, one short: 2 of 10 gets 5 more owners, once; then 4 of 15 passes and 3 of 15 fails", () => {
    const first = round([...many(2, counting, "C"), ...many(8, noGaps, "N")]);
    expect(scoreO1(first).verdict).toBe("extra round");
    const pass = scoreO1(first, round([...many(2, counting, "X"), ...many(3, noGaps, "Y")]));
    expect(pass).toMatchObject({ verdict: "pass", stage: "after the extra round", measured: 15, counts: 4 });
    const fail = scoreO1(first, round([...many(1, counting, "X"), ...many(4, noGaps, "Y")]));
    expect(fail).toMatchObject({ verdict: "fail", measured: 15, counts: 3 });
  });
  it("1 or none of 10 fails outright", () => {
    expect(scoreO1(round([...many(1, counting, "C"), ...many(9, noGaps, "N")])).verdict).toBe("fail");
    expect(scoreO1(round(many(10, noGaps, "N"))).verdict).toBe("fail");
  });
  const someLeftOut = [...many(2, counting, "C"), ...many(2, lowCost, "L"), ...many(4, cantSayCost, "U"), ...many(2, noGaps, "N")];
  it("O1, some left out: 2 of 6 measured passes in the first round", () => {
    const r = scoreO1(round(someLeftOut));
    expect(r).toMatchObject({ verdict: "pass", stage: "first round", measured: 6, counts: 2, notMeasured: 4, guard: false });
  });
  const oneShortSomeLeftOut = [...many(1, counting, "C"), ...many(4, noGaps, "N"), ...many(5, cantSaySize, "S")];
  it("O1, one short with some left out: 1 of 5 measured gets 5 more owners; then 3 of 10 passes and 2 of 10 fails", () => {
    expect(scoreO1(round(oneShortSomeLeftOut))).toMatchObject({ verdict: "extra round", stage: "first round", measured: 5, counts: 1 });
    const pass = scoreO1(round(oneShortSomeLeftOut), round([...many(2, counting, "X"), ...many(3, noGaps, "Y")]));
    expect(pass).toMatchObject({ verdict: "pass", stage: "after the extra round", measured: 10, counts: 3 });
    const fail = scoreO1(round(oneShortSomeLeftOut), round([...many(1, counting, "X"), ...many(4, noGaps, "Y")]));
    expect(fail).toMatchObject({ verdict: "fail", stage: "after the extra round", measured: 10, counts: 2 });
  });
  const twoMeasured = [...many(2, counting, "C"), ...many(8, cantSaySize, "S")];
  it("O1, fewer than 3 owners measured: too few to judge, whatever they said; then 2 of 3 passes, and still fewer than 3 is not tested", () => {
    expect(scoreO1(round(twoMeasured))).toMatchObject({ verdict: "too few to judge", stage: "first round", measured: 2, counts: 2, guard: false });
    const pass = scoreO1(round(twoMeasured), round([...many(1, noGaps, "Y"), ...many(4, cantSaySize, "T")]));
    expect(pass).toMatchObject({ verdict: "pass", stage: "after the extra round", measured: 3, counts: 2 });
    const thin = scoreO1(round(twoMeasured), round(many(5, cantSaySize, "T")));
    expect(thin).toMatchObject({ verdict: "not tested", stage: "after the extra round", measured: 2, counts: 2 });
  });
  it("O1, the guard applies: more than half of the owners with 2 big gaps can't be scored on cost", () => {
    const r = scoreO1(round([...many(2, counting, "C"), ...many(5, cantSayCost, "U"), ...many(3, noGaps, "N")]));
    expect(r).toMatchObject({ verdict: "not tested", guard: true });
  });
  // Added at about 14:22 UTC on 10 December 2026: breaking this guard on purpose had left every test passing.
  it("the guard is read again after the extra round, on the owners of the two rounds together", () => {
    const first = round([...many(2, counting, "C"), ...many(1, cantSayCost, "U"), ...many(5, noGaps, "N"), ...many(2, cantSaySize, "S")]);
    expect(scoreO1(first)).toMatchObject({ verdict: "extra round", measured: 7, counts: 2, guard: false });
    // 6 of the 8 owners with 2 big gaps can't be scored on cost. Without the guard this would be 2 of 7 measured, a pass.
    const r = scoreO1(first, round(many(5, cantSayCost, "V")));
    expect(r).toMatchObject({ verdict: "not tested", stage: "after the extra round", measured: 7, counts: 2, guard: true });
  });
  it("the guard does not apply at exactly half", () => {
    const r = scoreO1(round([...many(3, counting, "C"), ...many(3, cantSayCost, "U"), ...many(4, noGaps, "N")]));
    expect(r).toMatchObject({ verdict: "pass", measured: 7, counts: 3, guard: false });
  });
  it("an owner with one known low cost and one unknown is on the guard's scored side", () => {
    const lowAndUnknown = (id: string): Owner => owner(id, { gaps: twoGaps({ cost: c(200) }, { cost: c(null) }) });
    const r = scoreO1(round([...many(3, counting, "C"), ...many(4, lowAndUnknown, "M"), ...many(3, noGaps, "N")]));
    expect(r).toMatchObject({ verdict: "pass", measured: 10, guard: false });
  });
  it("with 7 measured, 3 pass and 1 fails", () => {
    const pass = scoreO1(round([...many(3, counting, "C"), ...many(4, noGaps, "N"), ...many(3, cantSaySize, "S")]));
    expect(pass).toMatchObject({ verdict: "pass", measured: 7, counts: 3 });
    const fail = scoreO1(round([...many(1, counting, "C"), ...many(6, noGaps, "N"), ...many(3, cantSaySize, "S")]));
    expect(fail).toMatchObject({ verdict: "fail", measured: 7, counts: 1 });
  });
  // The marks for each number of owners measured, by dividing: at least 3 in every 10. One short of the mark is the extra
  // round, and two or more short fails. With 3 measured the mark is 1, so none counting is one short and nothing fails.
  it("in the first round the mark is 3 in every 10 of the owners measured: one short is the extra round, two short fails", () => {
    const marks: Record<number, number> = { 3: 1, 4: 2, 5: 2, 6: 2, 7: 3, 8: 3, 9: 3, 10: 3 };
    for (let measured = 3; measured <= 10; measured++) {
      const mark = marks[measured] ?? 0;
      expect(Math.ceil((3 * measured) / 10)).toBe(mark);
      const make = (counts: number) =>
        scoreO1(round([...many(counts, counting, "C"), ...many(measured - counts, noGaps, "N"), ...many(10 - measured, cantSaySize, "S")]));
      expect(make(mark), `${mark} of ${measured}`).toMatchObject({ verdict: "pass", measured, counts: mark });
      expect(make(mark - 1), `${mark - 1} of ${measured}`).toMatchObject({ verdict: "extra round", measured, counts: mark - 1 });
      if (mark >= 2) expect(make(mark - 2), `${mark - 2} of ${measured}`).toMatchObject({ verdict: "fail", measured, counts: mark - 2 });
    }
  });
  it("fewer than 3 owners measured is too few to judge in the first round, even when none could be measured", () => {
    expect(scoreO1(round([...many(2, noGaps, "N"), ...many(8, cantSaySize, "S")]))).toMatchObject({ verdict: "too few to judge", measured: 2, counts: 0 });
    const nobody = round(many(10, cantSaySize, "S"));
    expect(scoreO1(nobody)).toMatchObject({ verdict: "too few to judge", measured: 0, counts: 0 });
    expect(scoreO1(nobody, round(many(2, noGaps, "Y"), false)).verdict).toBe("too few to judge");
    expect(scoreO1(nobody, round(many(2, noGaps, "Y"), true)).verdict).toBe("not tested");
  });
  it("after the extra round the share is 4 in every 15 of the owners measured, whatever their number from 3 up", () => {
    const first = round([...many(2, counting, "C"), ...many(5, noGaps, "N"), ...many(3, cantSaySize, "S")]);
    expect(scoreO1(first)).toMatchObject({ verdict: "extra round", measured: 7, counts: 2 });
    const threeOfTwelve = scoreO1(first, round([...many(1, counting, "X"), ...many(4, noGaps, "Y")]));
    expect(threeOfTwelve).toMatchObject({ verdict: "fail", measured: 12, counts: 3 });
    const fourOfTwelve = scoreO1(first, round([...many(2, counting, "X"), ...many(3, noGaps, "Y")]));
    expect(fourOfTwelve).toMatchObject({ verdict: "pass", measured: 12, counts: 4 });
    // 2 of 8 is 0.25, under 4 in every 15 (0.2666...), and fails.
    const twoOfEight = scoreO1(first, round([...many(1, noGaps, "Y"), ...many(4, cantSaySize, "T")]));
    expect(twoOfEight).toMatchObject({ verdict: "fail", measured: 8, counts: 2 });
    // An extra round in which nobody could be measured leaves 2 of 7 (0.2857...), which is over 4 in every 15: a pass on
    // the first round's answers alone. That is the rule as written, and the founder chose to leave it so (problem-record.md, settled point 1).
    const twoOfSeven = scoreO1(first, round(many(5, cantSaySize, "T")));
    expect(twoOfSeven).toMatchObject({ verdict: "pass", stage: "after the extra round", measured: 7, counts: 2 });
  });
  // A shortfall whose cause the owner can't give is not yet a gap from an unpaid finished job, so it is on neither side of the guard.
  const unknownCause = (id: string): Owner => owner(id, { gaps: twoGaps({ cause: null }, { cause: null }) });
  const unknownCauseLowCost = (id: string): Owner => owner(id, { gaps: twoGaps({ cause: null, cost: c(200) }, { cause: null, cost: c(150) }) });
  it("O1, the guard and shortfalls of unknown cause: those owners are on neither side of the guard", () => {
    const r = scoreO1(round([...many(3, counting, "C"), ...many(4, unknownCause, "U"), ...many(3, noGaps, "N")]));
    expect(r).toMatchObject({ verdict: "pass", stage: "first round", measured: 6, counts: 3, notMeasured: 4, guard: false });
  });
  it("owners whose shortfalls have no known cause can't water the guard down either", () => {
    const r = scoreO1(round([...many(2, counting, "C"), ...many(5, cantSayCost, "U"), ...many(3, unknownCauseLowCost, "L")]));
    expect(r).toMatchObject({ verdict: "not tested", guard: true });
  });
  it("O1, more owners than places: the first 10 fill the places, and the rest of the first round fill no extra-round place", () => {
    const first = round([...many(2, counting, "C"), ...many(8, noGaps, "N"), ...many(2, counting, "L"), ...many(3, noGaps, "M")]);
    expect(scoreO1(first)).toMatchObject({ verdict: "extra round", stage: "first round", places: 10, counts: 2, beyondPlaces: 5 });
    const after = scoreO1(first, round(many(5, noGaps, "X")));
    expect(after).toMatchObject({ verdict: "fail", stage: "after the extra round", places: 15, measured: 15, counts: 2, beyondPlaces: 5 });
    expect(scoreO5(round([...many(2, paid, "P"), ...many(8, noGaps, "N"), ...many(5, paid, "L")]))).toMatchObject({ verdict: "extra round", places: 10, counts: 2 });
  });
  it("an extra round takes its first 5 owners, in the order talked to", () => {
    const first = round([...many(2, counting, "C"), ...many(8, noGaps, "N")]);
    const r = scoreO1(first, round([...many(5, noGaps, "X"), ...many(2, counting, "Y")]));
    expect(r).toMatchObject({ verdict: "fail", places: 15, counts: 2, beyondPlaces: 2 });
  });
  it("after the extra round the marks are 4 in every 15 by dividing: 3 for 8 to 11 owners measured and 4 for 12 to 15", () => {
    const marks: Record<number, number> = { 8: 3, 9: 3, 10: 3, 11: 3, 12: 4, 13: 4, 14: 4, 15: 4 };
    for (let measured = 8; measured <= 15; measured++) {
      const mark = marks[measured] ?? 0;
      expect(Math.ceil((4 * measured) / 15)).toBe(mark);
      const unmeasured = 15 - measured;
      const inFirst = Math.min(unmeasured, 3);
      const inExtra = unmeasured - inFirst;
      const make = (counts: number) =>
        scoreO1(
          round([...many(2, counting, "C"), ...many(8 - inFirst, noGaps, "N"), ...many(inFirst, cantSaySize, "S")]),
          round([...many(counts - 2, counting, "X"), ...many(5 - (counts - 2) - inExtra, noGaps, "Y"), ...many(inExtra, cantSaySize, "T")]),
        );
      expect(make(mark), `${mark} of ${measured}`).toMatchObject({ verdict: "pass", measured, counts: mark });
      expect(make(mark - 1), `${mark - 1} of ${measured}`).toMatchObject({ verdict: "fail", measured, counts: mark - 1 });
    }
  });
  it("O1, too few owners reached: 8 owners by the closing day is not tested, whatever they said", () => {
    const people = [...many(4, counting, "C"), ...many(4, noGaps, "N")];
    expect(scoreO1(round(people, true))).toMatchObject({ verdict: "not tested", places: 8, counts: 4 });
    expect(scoreO1(round(people, false)).verdict).toBe("not finished");
  });
  it("an extra round that can't reach 5 more owners is not tested once it closes", () => {
    const first = round([...many(2, counting, "C"), ...many(8, noGaps, "N")]);
    expect(scoreO1(first, round(many(3, counting, "X"), false)).verdict).toBe("extra round");
    expect(scoreO1(first, round(many(3, counting, "X"), true)).verdict).toBe("not tested");
  });
});

// ---------- O2 ----------
const week = (over: Partial<ShortWeek> = {}): ShortWeek => ({
  foundOutDaysBefore: 3,
  pastDueInvoices: true,
  recorded: "own records",
  shownUnpaidDaysBefore: 30,
  ...over,
});
const withWeek = (over: Partial<ShortWeek> = {}) => (id: string): Owner => owner(id, { shortWeek: week(over) });

describe("O2", () => {
  it("one owner: counts at 7 days and 14 days, not at 8 or 13", () => {
    expect(ownerO2(owner("O", { shortWeek: week({ foundOutDaysBefore: 7, shownUnpaidDaysBefore: 14 }) }))).toBe("counts");
    expect(ownerO2(owner("O", { shortWeek: week({ foundOutDaysBefore: 8 }) }))).toBe("does not count");
    expect(ownerO2(owner("O", { shortWeek: week({ shownUnpaidDaysBefore: 13 }) }))).toBe("does not count");
  });
  it("one owner: invoices recorded nowhere, or none past due, doesn't count", () => {
    expect(ownerO2(owner("O", { shortWeek: week({ recorded: "nowhere" }) }))).toBe("does not count");
    expect(ownerO2(owner("O", { shortWeek: week({ pastDueInvoices: false }) }))).toBe("does not count");
  });
  it("one owner: an answer they can't give leaves them not measured, unless another answer rules them out", () => {
    expect(ownerO2(owner("O", { shortWeek: week({ recorded: null }) }))).toBe("not measured");
    expect(ownerO2(owner("O", { shortWeek: week({ foundOutDaysBefore: null }) }))).toBe("not measured");
    expect(ownerO2(owner("O", { shortWeek: week({ foundOutDaysBefore: null, recorded: "nowhere" }) }))).toBe("does not count");
    expect(ownerO2(owner("O", { shortWeek: null }))).toBe("not measured");
    expect(ownerO2(owner("O"))).toBe("no short week");
  });
  it("O2, some not measured: 3 of 5 measured passes", () => {
    const people = [
      ...many(3, withWeek(), "C"),
      ...many(2, withWeek({ foundOutDaysBefore: 21 }), "K"),
      ...many(1, withWeek({ recorded: null }), "U"),
      ...many(4, noGaps, "N"),
    ];
    expect(scoreO2(round(people))).toMatchObject({ verdict: "pass", measured: 5, counts: 3 });
  });
  it("fewer than half is a fail", () => {
    const people = [...many(1, withWeek(), "C"), ...many(3, withWeek({ foundOutDaysBefore: 21 }), "K"), ...many(6, noGaps, "N")];
    expect(scoreO2(round(people))).toMatchObject({ verdict: "fail", measured: 4, counts: 1 });
  });
  it("exactly half passes", () => {
    const people = [...many(2, withWeek(), "C"), ...many(2, withWeek({ foundOutDaysBefore: 21 }), "K"), ...many(6, noGaps, "N")];
    expect(scoreO2(round(people)).verdict).toBe("pass");
  });
  it("O2, too few: 2 owners with a short week is too few to judge; still fewer than 3 after the extra round is not tested", () => {
    const first = round([...many(2, withWeek(), "C"), ...many(8, noGaps, "N")]);
    expect(scoreO2(first).verdict).toBe("too few to judge");
    expect(scoreO2(first, round(many(5, noGaps, "Y"))).verdict).toBe("not tested");
    expect(scoreO2(first, round([...many(1, withWeek(), "X"), ...many(4, noGaps, "Y")]))).toMatchObject({ verdict: "pass", measured: 3 });
  });
});

// ---------- O5 ----------
const paid = (id: string): Owner => owner(id, { paidForBooks: true });
describe("O5", () => {
  it("O5, who counts: 3 of 10 passes; the other 7 are in the total and don't count", () => {
    expect(scoreO5(round([...many(3, paid, "P"), ...many(7, noGaps, "N")]))).toMatchObject({ verdict: "pass", places: 10, counts: 3 });
  });
  it("2 of 10 gets 5 more owners; then 4 of 15 passes and 3 of 15 fails", () => {
    const first = round([...many(2, paid, "P"), ...many(8, noGaps, "N")]);
    expect(scoreO5(first).verdict).toBe("extra round");
    expect(scoreO5(first, round([...many(2, paid, "X"), ...many(3, noGaps, "Y")])).verdict).toBe("pass");
    expect(scoreO5(first, round([...many(1, paid, "X"), ...many(4, noGaps, "Y")])).verdict).toBe("fail");
  });
  it("1 or none of 10 fails", () => {
    expect(scoreO5(round([...many(1, paid, "P"), ...many(9, noGaps, "N")])).verdict).toBe("fail");
  });
  it("an owner who wasn't asked question 2 doesn't fill a place", () => {
    const people = [...many(3, paid, "P"), ...many(6, noGaps, "N"), owner("Q", { paidForBooks: null })];
    expect(scoreO5(round(people, false))).toMatchObject({ verdict: "not finished", places: 9 });
    expect(scoreO5(round(people, true)).verdict).toBe("not tested");
  });
  it("reports the same count among the owners who count for O1, with no pass mark", () => {
    const both = (id: string): Owner => owner(id, { paidForBooks: true, gaps: twoGaps({}, {}) });
    const r = scoreO5(round([...many(2, both, "B"), ...many(1, counting, "C"), ...many(1, paid, "P"), ...many(6, noGaps, "N")]));
    expect(r.amongO1).toEqual({ owners: 3, paid: 2 });
  });
});

describe("owners reported beside the tests", () => {
  it("an owner outside the who is scored by the same rules and reported beside, test by test", () => {
    const plumber = owner("PL1", { trade: "plumbing", paidForBooks: true, gaps: twoGaps({}, {}), shortWeek: week() });
    const texan = owner("TX1", { state: "TX" });
    expect(ownersBeside(round([...many(3, counting, "H"), plumber, texan]), round([owner("B1", { payroll: 40 })]))).toEqual([
      { id: "PL1", O1: "counts", O2: "counts", O5: true },
      { id: "TX1", O1: "does not count", O2: "no short week", O5: false },
      { id: "B1", O1: "does not count", O2: "no short week", O5: false },
    ]);
  });
});

// ---------- made-up practices ----------
const month = (clients: number | null, late: number | null, noDate: number | null = 0): Month => ({ clients, late, noDate });
const practice = (id: string, over: Partial<Practice> = {}): Practice => ({
  id,
  inUS: true,
  staff: 4,
  monthlyContractorClients: 8,
  workSentOutsideUS: false,
  handedOverAWholeClose: false,
  months: [month(8, 1), month(8, 0), month(8, 1)],
  turnedAwayForRoom: 0,
  fees: [],
  tools: [],
  p5: null,
  ...over,
});
const p1Counting = (fees: (number | null)[] = [4000, 4000]) => (id: string): Practice =>
  practice(id, { months: [month(8, 5), month(8, 4), month(8, 1)], turnedAwayForRoom: fees.length, fees });
const quiet = (id: string): Practice => practice(id);

describe("P1: who is in the group", () => {
  it("at least 5 monthly contractor clients, 1 to 10 staff, in the US, no work sent outside the US", () => {
    expect(practiceInGroup(practice("P"))).toBe(true);
    expect(practiceInGroup(practice("P", { monthlyContractorClients: 5, staff: 10 }))).toBe(true);
    expect(practiceInGroup(practice("P", { monthlyContractorClients: 4 }))).toBe(false);
    expect(practiceInGroup(practice("P", { monthlyContractorClients: null }))).toBe(false);
    expect(practiceInGroup(practice("P", { staff: 11 }))).toBe(false);
    expect(practiceInGroup(practice("P", { workSentOutsideUS: true }))).toBe(false);
    expect(practiceInGroup(practice("P", { workSentOutsideUS: null }))).toBe(false);
    expect(practiceInGroup(practice("P", { inUS: false }))).toBe(false);
  });
  it("a practice that uses a bookkeeper elsewhere in the US is in the group", () => {
    expect(practiceInGroup(practice("P", { workSentOutsideUS: false, handedOverAWholeClose: true }))).toBe(true);
  });
});

describe("P1: one practice", () => {
  it("a month is late at exactly half", () => {
    expect(monthStatus(month(8, 4))).toBe("late");
    expect(monthStatus(month(8, 3))).toBe("not late");
  });
  it("P1, a client with no date: 2 late of 5 with 1 no date is 0.4, not a late month", () => {
    expect(monthStatus(month(5, 2, 1))).toBe("not late");
  });
  it("a month the practice can't give is unknown", () => {
    expect(monthStatus(month(null, null))).toBe("unknown");
    expect(monthStatus(month(8, null))).toBe("unknown");
  });
  it("P1, a month the practice can't give: 2 late months meet the lateness part whatever the third was", () => {
    expect(latenessOf(practice("P", { months: [month(8, 5), month(null, null), month(8, 4)] }))).toBe("met");
    expect(latenessOf(practice("P", { months: [month(8, 5), month(null, null), month(8, 1)] }))).toBe("unknown");
    expect(latenessOf(practice("P", { months: [month(8, 1), month(null, null), month(8, 1)] }))).toBe("not met");
  });
  it("counts only with the lateness and 2 or more clients turned away for lack of room", () => {
    expect(practiceP1(p1Counting()("P"))).toBe("counts");
    expect(practiceP1(practice("P", { months: [month(8, 5), month(8, 4), month(8, 1)], turnedAwayForRoom: 1, fees: [4000] }))).toBe("does not count");
    expect(practiceP1(practice("P", { turnedAwayForRoom: 3, fees: [4000, 4000, 4000] }))).toBe("does not count");
  });
  it("is not measured when the deciding answer is missing", () => {
    expect(practiceP1(practice("P", { months: [month(8, 5), month(8, 4), month(8, 1)], turnedAwayForRoom: null }))).toBe("not measured");
    expect(practiceP1(practice("P", { months: [month(8, 5), month(null, null), month(8, 1)], turnedAwayForRoom: 2, fees: [4000, 4000] }))).toBe("not measured");
    expect(practiceP1(practice("P", { months: null, turnedAwayForRoom: 0 }))).toBe("does not count");
  });
});

describe("P1: the verdict", () => {
  it("P1, pass: 2 of 5", () => {
    expect(scoreP1(round([...many(2, p1Counting(), "C"), ...many(3, quiet, "Q")]))).toMatchObject({ verdict: "pass", places: 5, counts: 2 });
  });
  it("1 of 5 gets 5 more practices, once; then 4 of 10 passes and 3 of 10 fails", () => {
    const first = round([...many(1, p1Counting(), "C"), ...many(4, quiet, "Q")]);
    expect(scoreP1(first).verdict).toBe("extra round");
    expect(scoreP1(first, round([...many(3, p1Counting(), "X"), ...many(2, quiet, "Y")]))).toMatchObject({ verdict: "pass", places: 10, counts: 4 });
    expect(scoreP1(first, round([...many(2, p1Counting(), "X"), ...many(3, quiet, "Y")]))).toMatchObject({ verdict: "fail", counts: 3 });
  });
  it("0 of 5 fails", () => {
    expect(scoreP1(round(many(5, quiet, "Q"))).verdict).toBe("fail");
  });
  it("P1, too few practices reached: 4 in the group by the closing day is not tested", () => {
    const people = [...many(3, p1Counting(), "C"), ...many(1, quiet, "Q")];
    expect(scoreP1(round(people, true))).toMatchObject({ verdict: "not tested", places: 4 });
    expect(scoreP1(round(people, false)).verdict).toBe("not finished");
  });
  it("a practice that is not measured, or not in the group, fills no place", () => {
    const unmeasured = practice("U", { months: [month(8, 5), month(8, 4), month(8, 1)], turnedAwayForRoom: null });
    const small = practice("S", { monthlyContractorClients: 3 });
    const r = scoreP1(round([...many(2, p1Counting(), "C"), ...many(2, quiet, "Q"), unmeasured, small], false));
    expect(r).toMatchObject({ verdict: "not finished", places: 4, reportedBeside: 1, notMeasured: 1 });
  });
  it("P1, more practices than places: a sixth practice fills no place, and no extra-round place either", () => {
    const first = round([...many(1, p1Counting(), "C"), ...many(4, quiet, "Q"), ...many(3, p1Counting(), "L"), ...many(2, quiet, "M")]);
    expect(scoreP1(first)).toMatchObject({ verdict: "extra round", places: 5, counts: 1, beyondPlaces: 5 });
    expect(scoreP1(first, round(many(5, quiet, "X")))).toMatchObject({ verdict: "fail", places: 10, counts: 1, beyondPlaces: 5 });
  });
  it("P1, mostly no dates: marked when more than half of the clients closed had no date, and not at exactly half", () => {
    const mostly = practice("M", { monthlyContractorClients: 6, months: [month(6, 1, 4), month(6, 0, 4), month(6, 1, 4)] });
    const half = practice("H", { monthlyContractorClients: 6, months: [month(6, 1, 3), month(6, 0, 3), month(6, 1, 3)] });
    expect(mostlyNoDates(mostly)).toBe(true);
    expect(mostlyNoDates(half)).toBe(false);
    expect(mostlyNoDates(practice("N", { months: null }))).toBe(false);
    const r = scoreP1(round([mostly, half, ...many(2, p1Counting(), "C"), quiet("Q")]));
    expect(r).toMatchObject({ verdict: "pass", mostlyNoDates: ["M"] });
  });
});

describe("P1: the fee, and what replaces the statement's figures", () => {
  it("P1, the fee with 3 practices: middle count 2, middle fee $4,250, middle total $8,500", () => {
    const people = [p1Counting([4000, 4500])("A"), p1Counting([4000, 4000])("B"), p1Counting([5000, 5000, 6000])("C"), quiet("Q")];
    const f = p1Figures(round(people));
    expect(f.practices).toBe(3);
    expect(f.count).toEqual({ status: "rewritten", middle: 2 });
    expect(f.fee).toEqual({ status: "holds", middle: 4250 });
    expect(f.total).toEqual({ status: "rewritten", middle: 8500 });
  });
  it("holds when the middles sit inside the statement's ranges", () => {
    const people = [p1Counting([4000, 5000, 6000])("A"), p1Counting([5000, 5000, 5000])("B"), p1Counting([4000, 4000, 4000])("C")];
    const f = p1Figures(round(people));
    expect(f.count).toEqual({ status: "holds", middle: 3 });
    expect(f.fee).toEqual({ status: "holds", middle: 5000 });
    expect(f.total).toEqual({ status: "holds", middle: 15000 });
  });
  it("P1, the fee with 2 practices: not tested, and the statement keeps its figures", () => {
    const f = p1Figures(round([p1Counting([9000, 9000])("A"), p1Counting([9000, 9000])("B")]));
    expect(f.count.status).toBe("not tested");
    expect(f.fee).toEqual({ status: "not tested", middle: null });
    expect(f.total).toEqual({ status: "not tested", middle: null });
    expect(f.heard).toHaveLength(2);
  });
  it("3 count but one can't give its fees: the fee and the total are not tested, the count is", () => {
    const f = p1Figures(round([p1Counting([4000, 4000])("A"), p1Counting([4000, 4000])("B"), p1Counting([3600, null])("C")]));
    expect(f.count).toEqual({ status: "rewritten", middle: 2 });
    expect(f.fee.status).toBe("not tested");
    expect(f.total.status).toBe("not tested");
  });
  it("P1, the fee and a practice beyond the places: the figures and the hand-over sign are read on the practices in P1's places only", () => {
    const third = practice("C", { ...p1Counting([5000, 5000, 6000])("C"), handedOverAWholeClose: true });
    const beyond = practice("Z", { ...p1Counting([50000, 50000, 50000, 50000])("Z"), handedOverAWholeClose: true });
    const first = round([p1Counting([4000, 4500])("A"), p1Counting([4000, 4000])("B"), third, quiet("Q1"), quiet("Q2"), beyond]);
    expect(p1Figures(first)).toMatchObject({ practices: 3, fee: { status: "holds", middle: 4250 }, total: { status: "rewritten", middle: 8500 } });
    expect(handOverSign(first)).toEqual({ countForP1: 3, handedOver: 1 });
    // P1 passed in the first round, so a later round is no part of what P1 was read on.
    const later = round([beyond, ...many(4, quiet, "Y")]);
    expect(p1Figures(first, later).practices).toBe(3);
    expect(handOverSign(first, later)).toEqual({ countForP1: 3, handedOver: 1 });
  });
  it("after an extra round, the figures are read on all 10 places", () => {
    const first = round([p1Counting([4000, 4000])("A"), ...many(4, quiet, "Q")]);
    const extra = round([p1Counting([5000, 5000])("B"), p1Counting([6000, 6000])("C"), p1Counting([5000, 5000])("D"), ...many(2, quiet, "Y")]);
    expect(scoreP1(first, extra)).toMatchObject({ verdict: "pass", places: 10, counts: 4 });
    expect(p1Figures(first, extra)).toMatchObject({ practices: 4, count: { status: "rewritten", middle: 2 }, fee: { status: "holds", middle: 5000 } });
    expect(p1Figures(first, round(many(2, p1Counting([9000, 9000]), "B"), false)).practices).toBe(1);
  });
});

// ---------- P4 ----------
const tool = (over: Partial<Tool> = {}): Tool => ({
  kind: "AI close tool",
  monthsInUse: 8,
  lateBefore: true,
  lateSince: false,
  turnedAwayBefore: true,
  turnedAwaySince: false,
  newClientsAskedSince: 2,
  putDownToTool: true,
  ...over,
});
const ended = (id: string): Practice => practice(id, { tools: [tool()] });
const noTool = (id: string): Practice => practice(id, { tools: [] });

describe("P4: one practice", () => {
  it("counts when a tool in use for 3 months or more ended both problems, by its own counts too", () => {
    expect(practiceP4(ended("P"))).toBe("counts");
    expect(practiceP4(practice("P", { tools: [tool({ monthsInUse: 3, newClientsAskedSince: 1 })] }))).toBe("counts");
  });
  it("doesn't count with no tool, with one outcome ended, or when the change is put down to something else", () => {
    expect(practiceP4(noTool("P"))).toBe("does not count");
    expect(practiceP4(practice("P", { tools: [tool({ turnedAwaySince: true })] }))).toBe("does not count");
    expect(practiceP4(practice("P", { tools: [tool({ putDownToTool: false })] }))).toBe("does not count");
    expect(practiceP4(practice("P", { tools: [tool({ lateBefore: false })] }))).toBe("does not count");
  });
  it("P4, a tool that is too new: left out of the share as too new to say", () => {
    expect(practiceP4(practice("P", { tools: [tool({ monthsInUse: 1.5 })] }))).toBe("too new to say");
    expect(practiceP4(practice("P", { tools: [tool({ monthsInUse: 2.9 })] }))).toBe("too new to say");
  });
  it("too new to say as well when no new client has asked since the tool started", () => {
    expect(practiceP4(practice("P", { tools: [tool({ newClientsAskedSince: 0 })] }))).toBe("too new to say");
  });
  it("P4, an answer the practice can't give: not measured, and left out of the share", () => {
    expect(practiceP4(practice("P", { tools: [tool({ monthsInUse: null })] }))).toBe("not measured");
    expect(practiceP4(practice("P", { tools: [tool({ newClientsAskedSince: null })] }))).toBe("not measured");
    expect(practiceP4(practice("P", { tools: [tool()], months: [month(8, 0), month(null, null), month(8, 1)] }))).toBe("not measured");
    expect(scoreP4(round([practice("U", { tools: [tool({ monthsInUse: null })] }), ended("E"), ...many(2, noTool, "N")]))).toMatchObject({ verdict: "pass", share: 3, counts: 1 });
  });
  it("its own counts are read first: a late month says the late closes haven't ended, however new the tool and whatever else is missing", () => {
    const lateMonth: [Month, Month, Month] = [month(8, 4), month(null, null), month(8, 0)];
    expect(practiceP4(practice("P", { tools: [tool({ monthsInUse: 1 })], months: lateMonth }))).toBe("does not count");
    expect(practiceP4(practice("P", { tools: [tool({ monthsInUse: null })], months: lateMonth }))).toBe("does not count");
  });
  it("P4, the counts disagree: doesn't count for P4, and meets P1's lateness part", () => {
    const p = practice("P", { tools: [tool()], months: [month(8, 4), month(8, 5), month(8, 1)] });
    expect(practiceP4(p)).toBe("does not count");
    expect(latenessOf(p)).toBe("met");
  });
  it("one late month in the last 3 is enough to say the late closes haven't ended", () => {
    expect(practiceP4(practice("P", { tools: [tool()], months: [month(8, 4), month(8, 0), month(8, 0)] }))).toBe("does not count");
  });
  it("a practice that counts for P1 can never count for P4", () => {
    const p = practice("P", { ...p1Counting()("P"), tools: [tool()] });
    expect(practiceP1(p)).toBe("counts");
    expect(practiceP4(p)).not.toBe("counts");
  });
  it("is left out when it wasn't asked", () => {
    expect(practiceP4(practice("P", { tools: null }))).toBe("not asked");
  });
});

describe("P4: the verdict", () => {
  it("fewer than half count: pass; more than half: fail", () => {
    expect(scoreP4(round([...many(2, ended, "E"), ...many(3, noTool, "N")]))).toMatchObject({ verdict: "pass", share: 5, counts: 2 });
    expect(scoreP4(round([...many(3, ended, "E"), ...many(2, noTool, "N")]))).toMatchObject({ verdict: "fail", share: 5, counts: 3 });
  });
  it("P4, exactly half: one extra round; still exactly half, or no new answer, is not tested", () => {
    const first = round([...many(2, ended, "E"), ...many(2, noTool, "N"), practice("L", { tools: null })]);
    expect(scoreP4(first)).toMatchObject({ verdict: "extra round", share: 4, counts: 2 });
    expect(scoreP4(first, round([], true)).verdict).toBe("not tested");
    expect(scoreP4(first, round([noTool("X")], true))).toMatchObject({ verdict: "pass", share: 5, counts: 2 });
    expect(scoreP4(first, round([noTool("X"), ended("Y")], true)).verdict).toBe("not tested");
  });
  it("fewer than 3 in the share is too few to judge, then not tested", () => {
    const first = round([ended("E"), noTool("N"), ...many(3, (id) => practice(id, { tools: null }), "L")]);
    expect(scoreP4(first).verdict).toBe("too few to judge");
    expect(scoreP4(first, round([], true)).verdict).toBe("not tested");
  });
  it("is not finished while the first round is open, however many practices in the group have been reached", () => {
    expect(scoreP4(round([ended("E"), noTool("N"), noTool("M")], false)).verdict).toBe("not finished");
    expect(scoreP4(round([ended("E"), ...many(5, noTool, "N")], false)).verdict).toBe("not finished");
    expect(scoreP4(round([ended("E"), ...many(5, noTool, "N")], true))).toMatchObject({ verdict: "pass", share: 6, counts: 1 });
  });
  it("an extra round takes up to 5 more practices, and only from the extra round", () => {
    const first = round([...many(2, ended, "E"), ...many(2, noTool, "N")]);
    expect(scoreP4(first)).toMatchObject({ verdict: "extra round", share: 4, counts: 2 });
    const extra = round([...many(5, noTool, "X"), ...many(4, ended, "Y")]);
    expect(scoreP4(first, extra)).toMatchObject({ verdict: "pass", share: 9, counts: 2, addedByExtra: 5 });
  });
  it("P4, an extra round with no answer that can be scored: not tested, and the result says why", () => {
    const tie = round([...many(2, ended, "E"), ...many(2, noTool, "N")]);
    const notAsked = round(many(3, (id) => practice(id, { tools: null }), "L"), true);
    expect(scoreP4(tie, notAsked)).toMatchObject({ verdict: "not tested", stage: "after the extra round", share: 4, counts: 2, addedByExtra: 0 });
    const outside = round(many(5, (id) => practice(id, { tools: [], workSentOutsideUS: true }), "O"));
    expect(scoreP4(tie, outside)).toMatchObject({ verdict: "not tested", addedByExtra: 0 });
    const tooFew = round([ended("E"), noTool("N"), ...many(3, (id) => practice(id, { tools: null }), "L")]);
    expect(scoreP4(tooFew, notAsked)).toMatchObject({ verdict: "not tested", share: 2, addedByExtra: 0 });
  });
  it("P4 only matters if P1 passes", () => {
    expect(p4Bearing("pass", "pass")).toBe("for most of the group no tool has ended both problems");
    expect(p4Bearing("pass", "fail")).toBe("the buyer narrows to the practices that still count for P1");
    expect(p4Bearing("fail", "fail")).toBe("not read: the practice side ends on P1");
    expect(p4Bearing("fail", "pass")).toBe("not read: the practice side ends on P1");
    expect(p4Bearing("not tested", "pass")).toBe("not read: P1 has not passed");
    expect(p4Bearing("extra round", "fail")).toBe("not read: P1 has not passed");
    expect(p4Bearing("pass", "not tested")).toBe("P4 gave no verdict");
    expect(p4Bearing("pass", "extra round")).toBe("P4 gave no verdict");
  });
});

// ---------- P5 ----------
const p5 = (over: Partial<P5Answer> = {}): P5Answer => ({ looked: true, reason: "the work", bar: "none", ...over });
const asked = (over: Partial<P5Answer> = {}) => (id: string): Practice => practice(id, { p5: p5(over) });

describe("P5: one practice", () => {
  it("counts with a reason about the work and no confirmed bar", () => {
    expect(practiceP5(asked()("P"))).toBe("counts");
    expect(practiceP5(asked({ bar: "not confirmed" })("P"))).toBe("counts");
  });
  it("P5, a bar and a fixable reason: the confirmed bar wins", () => {
    expect(practiceP5(asked({ bar: "confirmed" })("P"))).toBe("does not count");
  });
  it("P5, never considered, with a bar: doesn't count, and stays in the share", () => {
    expect(practiceP5(asked({ looked: false, reason: null, bar: "confirmed" })("P"))).toBe("does not count");
  });
  it("P5, never considered, bar not confirmed: left out of the share", () => {
    expect(practiceP5(asked({ looked: false, reason: null, bar: "not confirmed" })("P"))).toBe("never considered");
    expect(practiceP5(asked({ looked: false, reason: null })("P"))).toBe("never considered");
  });
  it("a reason outside the list stays in the share and doesn't count", () => {
    for (const reason of ["no need", "price", "clients would not like it", "security worry", "unclear"] as const) {
      expect(practiceP5(asked({ reason })("P"))).toBe("does not count");
    }
  });
  it("is left out when it wasn't asked", () => {
    expect(practiceP5(practice("P"))).toBe("not asked");
  });
});

describe("P5: the verdict", () => {
  it("P5, clear: 3 of 5 in the share passes at 0.6", () => {
    const people = [...many(3, asked(), "C"), asked({ bar: "confirmed" })("B"), asked({ reason: "unclear" })("U")];
    expect(scoreP5(round(people))).toMatchObject({ verdict: "pass", share: 5, counts: 3 });
  });
  it("2 of 3 and 3 of 4 pass; 2 of 4 and 3 of 6 fail", () => {
    const no = asked({ reason: "no need" });
    const pad = (n: number) => many(n, quiet, "Z");
    expect(scoreP5(round([...many(2, asked(), "C"), ...many(1, no, "N"), ...pad(2)])).verdict).toBe("pass");
    expect(scoreP5(round([...many(3, asked(), "C"), ...many(1, no, "N"), ...pad(1)])).verdict).toBe("pass");
    expect(scoreP5(round([...many(2, asked(), "C"), ...many(2, no, "N"), ...pad(1)])).verdict).toBe("fail");
    expect(scoreP5(round([...many(3, asked(), "C"), ...many(3, no, "N")])).verdict).toBe("fail");
  });
  it("P5, one usable answer: too few to judge, then not tested", () => {
    const first = round([...many(3, asked({ looked: false, reason: null }), "V"), quiet("Q"), asked()("C")]);
    expect(scoreP5(first)).toMatchObject({ verdict: "too few to judge", share: 1 });
    expect(scoreP5(first, round([], true)).verdict).toBe("not tested");
    expect(scoreP5(first, round(many(2, asked(), "X"), true))).toMatchObject({ verdict: "pass", share: 3, counts: 3 });
  });
  it("no usable answer at all is too few to judge, then not tested", () => {
    const first = round(many(5, quiet, "Q"));
    expect(scoreP5(first).verdict).toBe("too few to judge");
    expect(scoreP5(first, round([], true)).verdict).toBe("not tested");
  });
  it("P5, a short first round: 3 or 4 practices in the group by the closing day can still be read, where P1 can't", () => {
    const answers = [asked()("C1"), asked()("C2"), asked({ reason: "no need" })("N"), quiet("Q")];
    expect(scoreP5(round(answers))).toMatchObject({ verdict: "pass", share: 3, counts: 2 });
    expect(scoreP1(round(answers)).verdict).toBe("not tested");
    const tools = [ended("E"), noTool("N1"), noTool("N2"), practice("L", { tools: null })];
    expect(scoreP4(round(tools))).toMatchObject({ verdict: "pass", share: 3, counts: 1 });
    expect(scoreP5(round(answers, false)).verdict).toBe("not finished");
  });
  it("is read on every practice in the group in the first round, a sixth and a seventh included", () => {
    const people = [...many(4, asked(), "C"), ...many(3, asked({ reason: "price" }), "N")];
    expect(scoreP5(round(people))).toMatchObject({ verdict: "fail", share: 7, counts: 4 });
    expect(scoreP5(round(people.slice(0, 5)))).toMatchObject({ verdict: "pass", share: 5, counts: 4 });
  });
});

describe("practices reported apart", () => {
  it("a practice outside the group is scored by the same rules and reported apart, test by test", () => {
    const offshore = practice("OUT", { ...p1Counting()("OUT"), workSentOutsideUS: true, p5: p5() });
    const small = practice("SM", { monthlyContractorClients: 3 });
    expect(practicesBeside(round([...many(2, quiet, "Q"), offshore, small]))).toEqual([
      { id: "OUT", P1: "counts", P4: "does not count", P5: "counts" },
      { id: "SM", P1: "does not count", P4: "does not count", P5: "not asked" },
    ]);
  });
});

// ---------- added on 26 December 2026, for the scoring rules no test noticed when they were changed on purpose ----------
// The second guard run of 10 December (evidence/broken-guards-round-2-2026-12-10.txt) changed 18 scoring rules without a
// test failing. One got its test that afternoon (O1's guard after the extra round). These are the other 17, and score.ts
// is not changed for them. The numbers are the ones in that run.
describe("the scoring rules that no test noticed on 10 December", () => {
  const shortWeek = (id: string, recorded: ShortWeek["recorded"]): Owner =>
    owner(id, { shortWeek: { foundOutDaysBefore: 3, pastDueInvoices: true, recorded, shownUnpaidDaysBefore: 30 } });
  const seen = (id: string): Owner => shortWeek(id, "own records");
  const unseen = (id: string): Owner => shortWeek(id, "nowhere");
  const pays = (id: string): Owner => owner(id, { paidForBooks: true });

  it("47. O2, after the extra round: exactly half still passes, and under half fails", () => {
    const first = round([seen("C1"), unseen("D1"), ...many(8, noGaps, "N")]);
    expect(scoreO2(first)).toMatchObject({ verdict: "too few to judge", measured: 2 });
    const half = round([seen("C2"), unseen("D2"), ...many(3, noGaps, "X")]);
    expect(scoreO2(first, half)).toMatchObject({ verdict: "pass", stage: "after the extra round", measured: 4, counts: 2 });
    const under = round([unseen("D2"), ...many(4, noGaps, "X")]);
    expect(scoreO2(first, under)).toMatchObject({ verdict: "fail", stage: "after the extra round", measured: 3, counts: 1 });
  });
  it("50. O2: an extra round that closes short of 5 owners is not tested, and one still open waits", () => {
    const first = round([seen("C1"), unseen("D1"), ...many(8, noGaps, "N")]);
    expect(scoreO2(first, round(many(2, seen, "X"), false)).verdict).toBe("too few to judge");
    expect(scoreO2(first, round(many(2, seen, "X"), true)).verdict).toBe("not tested");
  });
  it("58. O5: an extra round that closes short of 5 owners is not tested, and one still open waits", () => {
    const first = round([...many(2, pays, "P"), ...many(8, noGaps, "N")]);
    expect(scoreO5(first, round(many(2, pays, "X"), false)).verdict).toBe("extra round");
    expect(scoreO5(first, round(many(2, pays, "X"), true)).verdict).toBe("not tested");
  });
  it("62. the group: a practice whose number of staff isn't known is not in it, and neither is one with 0", () => {
    expect(practiceInGroup(practice("P", { staff: null }))).toBe(false);
    expect(practiceInGroup(practice("P", { staff: 0 }))).toBe(false);
    expect(practiceInGroup(practice("P", { staff: 1 }))).toBe(true);
  });
  it("68. P1: a month in which no client was closed is not a late month", () => {
    expect(monthStatus(month(0, 0))).toBe("not late");
    expect(practiceP1(practice("P", { months: [month(0, 0), month(0, 0), month(8, 1)], turnedAwayForRoom: 2, fees: [4000, 4000] }))).toBe("does not count");
  });
  it("77. P1, mostly no dates: read over all the months given, not the newest alone", () => {
    expect(mostlyNoDates(practice("OLD", { months: [month(6, 1, 0), month(6, 0, 6), month(6, 0, 6)] }))).toBe(true);
    expect(mostlyNoDates(practice("NEW", { months: [month(6, 0, 6), month(6, 1, 0), month(6, 1, 0)] }))).toBe(false);
  });
  it("85. P1: an extra round that closes short of 5 practices is not tested, and one still open waits", () => {
    const first = round([...many(1, p1Counting(), "C"), ...many(4, quiet, "Q")]);
    expect(scoreP1(first, round(many(3, p1Counting(), "X"), false)).verdict).toBe("extra round");
    expect(scoreP1(first, round(many(3, p1Counting(), "X"), true)).verdict).toBe("not tested");
  });
  it("91. the hand-over sign: a practice that couldn't say is not counted as a yes", () => {
    const said = (id: string, handedOverAWholeClose: boolean | null): Practice => practice(id, { ...p1Counting()(id), handedOverAWholeClose });
    expect(handOverSign(round([said("Y", true), said("N", false), said("U", null), quiet("Q1"), quiet("Q2")]))).toEqual({ countForP1: 3, handedOver: 1 });
  });
  const middles = (fees: number[]) => p1Figures(round([...many(3, p1Counting(fees), "C"), ...many(2, quiet, "Q")]));
  it("95, 96. P1's fee holds from $4,000 to $6,000, both ends in, and is rewritten just outside", () => {
    expect(middles([4000, 4000]).fee).toEqual({ status: "holds", middle: 4000 });
    expect(middles([6000, 6000]).fee).toEqual({ status: "holds", middle: 6000 });
    expect(middles([3999, 3999]).fee).toEqual({ status: "rewritten", middle: 3999 });
    expect(middles([6001, 6001]).fee).toEqual({ status: "rewritten", middle: 6001 });
  });
  it("97, 98. P1's yearly total holds from $12,000 to $18,000, both ends in, and is rewritten just outside", () => {
    expect(middles([6000, 6000]).total).toEqual({ status: "holds", middle: 12000 });
    expect(middles([6000, 6000, 6000]).total).toEqual({ status: "holds", middle: 18000 });
    expect(middles([6000, 5999]).total).toEqual({ status: "rewritten", middle: 11999 });
    expect(middles([6000, 6000, 6001]).total).toEqual({ status: "rewritten", middle: 18001 });
  });
  it("105. P4: a practice that says closes are still late doesn't count, even when its own months show none", () => {
    expect(practiceP4(practice("P", { tools: [tool({ lateSince: true })] }))).toBe("does not count");
  });
  it("107. P4: a practice that turned nobody away before the tool doesn't count: that problem had nothing to end", () => {
    expect(practiceP4(practice("P", { tools: [tool({ turnedAwayBefore: false })] }))).toBe("does not count");
  });
  it("127. P4 and P5: a practice outside the group is in no share, in either round", () => {
    const abroad = (p: Practice): Practice => ({ ...p, workSentOutsideUS: true });
    const tools = round([ended("E"), noTool("N1"), noTool("N2"), abroad(ended("O1")), abroad(ended("O2"))]);
    expect(scoreP4(tools)).toMatchObject({ verdict: "pass", share: 3, counts: 1 });
    const no = asked({ reason: "price" });
    const answers = round([asked()("C"), no("N1"), no("N2"), abroad(asked()("O1")), abroad(asked()("O2"))]);
    expect(scoreP5(answers)).toMatchObject({ verdict: "fail", share: 3, counts: 1 });
    const tie = round([...many(2, ended, "E"), ...many(2, noTool, "N")]);
    expect(scoreP4(tie, round([noTool("X"), abroad(ended("O1")), abroad(ended("O2"))]))).toMatchObject({ verdict: "pass", share: 5, counts: 2 });
  });
  it("130. P4 and P5: an extra round still open and short of 5 is not read yet", () => {
    const tie = round([...many(2, ended, "E"), ...many(2, noTool, "N")]);
    expect(scoreP4(tie, round([noTool("X")], false))).toMatchObject({ verdict: "extra round", stage: "first round", share: 4 });
    const few = round([asked()("C"), ...many(4, quiet, "Q")]);
    expect(scoreP5(few, round(many(4, asked(), "X"), false))).toMatchObject({ verdict: "too few to judge", stage: "first round", share: 1 });
  });
  it("131. P4 and P5: an extra round that has its 5 practices is read at once, before its closing day", () => {
    const tie = round([...many(2, ended, "E"), ...many(2, noTool, "N")]);
    expect(scoreP4(tie, round(many(5, noTool, "X"), false))).toMatchObject({ verdict: "pass", stage: "after the extra round", share: 9 });
    const few = round([asked()("C"), ...many(4, quiet, "Q")]);
    expect(scoreP5(few, round(many(5, asked(), "X"), false))).toMatchObject({ verdict: "pass", stage: "after the extra round", share: 6 });
  });
});
