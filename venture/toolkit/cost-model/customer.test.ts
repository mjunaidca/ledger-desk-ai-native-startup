// Tests for customer.ts: the owner's and the practice's side of the price check page.
// Written by Claude on 10 December 2026, before customer.ts, as the founder's developer.
// Every figure below is worked by hand from the inputs in each test; none is evidence about a real firm.

import { describe, expect, it } from "vitest";
import {
  OWNER_EXAMPLE,
  PRACTICE_EXAMPLE,
  ownerCompare,
  ownerToday,
  ownerWithPlan,
  practiceCompare,
} from "./customer.ts";

const cents = (n: number) => Math.round(n * 100) / 100;

describe("the owner today", () => {
  it("adds the owner's time, the office's time, an outside fee and a twelfth of the yearly catch-up", () => {
    const t = ownerToday({ ...OWNER_EXAMPLE, ownerHours: 5, ownerHourly: 75, staffHours: 16, staffHourly: 24.36, outsideMonthly: 100, catchUpYearly: 1200 });
    expect(cents(t.ownerTime)).toBe(375);
    expect(cents(t.staffTime)).toBe(389.76);
    expect(t.outside).toBe(100);
    expect(t.catchUp).toBe(100);
    expect(cents(t.total)).toBe(964.76);
  });

  it("refuses a negative or missing number, and says which", () => {
    expect(() => ownerToday({ ...OWNER_EXAMPLE, staffHours: -1 })).toThrow(/staffHours/);
    expect(() => ownerToday({ ...OWNER_EXAMPLE, ownerHourly: Number.NaN })).toThrow(/ownerHourly/);
  });
});

describe("the owner with a plan", () => {
  it("charges the plan's fee from the cost model and counts the time to answer its questions", () => {
    const b = ownerWithPlan({ ...OWNER_EXAMPLE, transactions: 400, minutesPerQuestion: 3, ownerHourly: 75 }, "books");
    expect(b.fee).toBe(149);
    expect(b.questions).toBe(20); // 5% of 400 lines, the model's guessed share
    expect(cents(b.questionTime)).toBe(75); // 20 x 3 minutes at $75 an hour
    expect(cents(b.total)).toBe(224);
  });

  it("adds $0.25 for each transaction above the 400 the fee includes", () => {
    const b = ownerWithPlan({ ...OWNER_EXAMPLE, transactions: 800 }, "books");
    const c = ownerWithPlan({ ...OWNER_EXAMPLE, transactions: 800 }, "booksChecked");
    expect(b.fee).toBe(249);
    expect(c.fee).toBe(349);
    expect(b.questions).toBe(40);
  });

  it("says plainly when a plan costs more than today", () => {
    const x = ownerCompare({ ...OWNER_EXAMPLE, ownerHours: 0, staffHours: 1, outsideMonthly: 0, catchUpYearly: 0 });
    expect(x.books.saving).toBeLessThan(0);
    expect(x.cheaper).toBe("today");
  });

  it("names the cheaper of the two plans and today", () => {
    const x = ownerCompare({ ...OWNER_EXAMPLE, ownerHours: 5, ownerHourly: 75, staffHours: 16, staffHourly: 24.36, outsideMonthly: 0, catchUpYearly: 0, transactions: 400, minutesPerQuestion: 3 });
    expect(cents(x.today.total)).toBe(764.76);
    expect(cents(x.books.saving)).toBe(540.76);
    expect(cents(x.booksChecked.saving)).toBe(440.76);
    expect(x.cheaper).toBe("books");
  });
});

describe("the practice", () => {
  const p = { ...PRACTICE_EXAMPLE, clients: 12, prepHours: 3, prepHourly: 24.36, reviewHours: 1, reviewHourly: 40.23, feeMonthly: 417, transactions: 400, turnedAway: 3 };

  it("costs a close today as preparing plus reviewing, and keeps the review when Ledger Desk prepares", () => {
    const x = practiceCompare(p);
    expect(cents(x.today.perClose)).toBe(113.31);
    expect(cents(x.today.monthly)).toBe(1359.72);
    expect(cents(x.today.marginPerClient)).toBe(303.69);
    expect(x.withFile.fee).toBe(25);
    expect(cents(x.withFile.perClose)).toBe(65.23);
    expect(cents(x.withFile.monthly)).toBe(782.76);
    expect(cents(x.withFile.marginPerClient)).toBe(351.77);
  });

  it("frees the preparing hours and counts the turned-away clients they could take back, after the fee and the review", () => {
    const x = practiceCompare(p);
    expect(x.hoursFreed).toBe(36);
    expect(x.closesTheHoursCouldReview).toBe(36);
    expect(x.takenBack).toBe(3);
    expect(cents(x.takenBackFeesYearly!)).toBe(15012);
    expect(cents(x.takenBackKeptYearly!)).toBe(12663.72);
  });

  it("takes back no more clients than the freed hours can review", () => {
    const x = practiceCompare({ ...p, clients: 2, prepHours: 1, reviewHours: 1, turnedAway: 5 });
    expect(x.closesTheHoursCouldReview).toBe(2);
    expect(x.takenBack).toBe(2);
  });

  // Changed by Claude on 11 December 2026, before the fix, after Codex's review: this test used to say that zero
  // review hours meant no limit, so all 3 turned-away clients came back (takenBack 3) and the page said the hours
  // could review "any number of closes". With no review time the page now gives no estimate of either.
  it("gives no estimate of closes the freed hours could review, or of clients taken back, with no review time", () => {
    const x = practiceCompare({ ...p, reviewHours: 0 });
    expect(x.hoursFreed).toBe(36);
    expect(x.closesTheHoursCouldReview).toBeNull();
    expect(x.takenBack).toBeNull();
    expect(x.takenBackFeesYearly).toBeNull();
    expect(x.takenBackKeptYearly).toBeNull();
  });

  it("charges $0.25 a transaction above 400 in a file, as the model does", () => {
    expect(practiceCompare({ ...p, transactions: 800 }).withFile.fee).toBe(125);
  });

  it("refuses a negative number of clients, and says which", () => {
    expect(() => practiceCompare({ ...p, clients: -2 })).toThrow(/clients/);
  });
});
