// Tests for the price check page's blank start: what the reader has given, when a result may show, how the
// headline is worded, and what each plan's name means. Written by Claude on 11 December 2026, before the code, as
// the founder's developer, after the founder said the pages were hard to follow ("they are really bad or I can not
// understand the entry") and accepted Claude's proposal: no figure until the reader has put in their own numbers.
// Every figure below is worked by hand from the examples in customer.ts; none is evidence about a real firm.

// Changed and added on 11 December 2026, before the fixes, after Codex's review (one fix round): a box the page can't
// use says what to type instead and stops counting; counts take whole numbers; an example's headline names it.

import { describe, expect, it } from "vitest";
import {
  OWNER_EXAMPLE,
  OWNER_QUESTION,
  PRACTICE_EXAMPLE,
  PRACTICE_QUESTION,
  WHOLE,
  given,
  missing,
  ownerHeadline,
  planNote,
  practiceHeadline,
  readBox,
  ready,
} from "./customer.ts";
import type { Given, PracticeInputs } from "./customer.ts";
import { plan } from "./model.ts";

const mine = { example: null, changed: false };

describe("what the reader has given", () => {
  it("keeps only the page's own boxes that hold a number of 0 or more", () => {
    const raw = { ownerHours: 5, staffHours: -1, outsideMonthly: "100", catchUpYearly: Number.NaN, transactions: 0, minutesPerQuestion: Infinity, extra: 3 };
    expect(given(OWNER_EXAMPLE, raw)).toEqual({ ownerHours: 5, transactions: 0 });
  });

  it("keeps nothing from something that isn't a set of boxes", () => {
    for (const raw of [null, undefined, "400", 400, true]) expect(given(OWNER_EXAMPLE, raw)).toEqual({});
  });

  it("lists the boxes still empty in the page's order, and counts 0 as filled", () => {
    expect(missing(OWNER_EXAMPLE, {})).toEqual(Object.keys(OWNER_EXAMPLE));
    const { ownerHours: _left, ...rest } = OWNER_EXAMPLE;
    expect(missing(OWNER_EXAMPLE, { ...rest, outsideMonthly: 0 })).toEqual(["ownerHours"]);
  });

  it("keeps no fraction a browser kept for a count", () => {
    expect(given(PRACTICE_EXAMPLE, { clients: 2.5, transactions: 400.5, turnedAway: 1, prepHours: 2.5 })).toEqual({ turnedAway: 1, prepHours: 2.5 });
    expect(missing(PRACTICE_EXAMPLE, { ...PRACTICE_EXAMPLE, clients: 2.5 })).toEqual(["clients"]);
  });
});

describe("what a box holds", () => {
  it("is a number the page can use, nothing yet, or something it can't use, with what to type instead", () => {
    expect(readBox("ownerHours", " 12.5 ")).toEqual({ value: 12.5 });
    expect(readBox("ownerHours", "0")).toEqual({ value: 0 });
    expect(readBox("ownerHours", "")).toEqual({ blank: true });
    expect(readBox("ownerHours", "   ")).toEqual({ blank: true });
    for (const bad of ["-1", "abc", "Infinity", "-0.5"]) expect(readBox("ownerHours", bad), bad).toEqual({ error: "enter a number of 0 or more" });
  });

  it("takes whole numbers only for counts: transactions, clients and clients turned away", () => {
    expect([...WHOLE]).toEqual(["transactions", "clients", "turnedAway"]);
    for (const k of WHOLE) {
      expect(readBox(k, "2.5"), k).toEqual({ error: "enter a whole number of 0 or more" });
      expect(readBox(k, "-3"), k).toEqual({ error: "enter a whole number of 0 or more" });
      expect(readBox(k, "3"), k).toEqual({ value: 3 });
    }
  });
});

describe("a result shows only when every box is filled", () => {
  it("is not ready with nothing, or with one box short", () => {
    expect(ready(OWNER_EXAMPLE, {})).toBeNull();
    const { minutesPerQuestion: _q, ...seven } = OWNER_EXAMPLE;
    expect(ready(OWNER_EXAMPLE, seven)).toBeNull();
    const { turnedAway: _t, ...sevenP } = PRACTICE_EXAMPLE;
    expect(ready(PRACTICE_EXAMPLE, sevenP)).toBeNull();
  });

  it("is ready with every box filled, zeros included, and keeps only the page's boxes", () => {
    const zeros = Object.fromEntries(Object.keys(OWNER_EXAMPLE).map((k) => [k, 0]));
    expect(ready(OWNER_EXAMPLE, zeros)).toEqual(zeros);
    expect(ready(PRACTICE_EXAMPLE, { ...PRACTICE_EXAMPLE, extra: 1 } as Given<PracticeInputs>)).toEqual(PRACTICE_EXAMPLE);
  });
});

describe("the headline", () => {
  it("asks its question, with no figure, until every box is filled", () => {
    for (const q of [OWNER_QUESTION, PRACTICE_QUESTION]) {
      expect(q).toMatch(/\?$/);
      expect(q).not.toMatch(/[$%\d]/);
    }
    expect(ownerHeadline({}, mine)).toBe(OWNER_QUESTION);
    expect(ownerHeadline({ ownerHours: 5, ownerHourly: 75 }, mine)).toBe(OWNER_QUESTION);
    expect(ownerHeadline({}, { example: "Pays a bookkeeper", changed: false })).toBe(OWNER_QUESTION);
    expect(practiceHeadline({}, mine)).toBe(PRACTICE_QUESTION);
  });

  it("gives the reader's own cost once every box is filled", () => {
    // 5 h at $75 = $375, plus 16 h at $24.36 = $389.76: $764.76, about $765
    expect(ownerHeadline(OWNER_EXAMPLE, mine)).toBe("Your books cost about $765 a month today");
    // 3 h at $24.36 = $73.08, plus 1 h at $40.23: $113.31, about $113
    expect(practiceHeadline(PRACTICE_EXAMPLE, mine)).toBe("One close costs your firm about $113 today");
  });

  it("names the example when the numbers are one, and says when the reader changed one", () => {
    expect(ownerHeadline(OWNER_EXAMPLE, { example: "Pays a bookkeeper", changed: false })).toBe("In the “Pays a bookkeeper” example, the books cost about $765 a month today");
    expect(ownerHeadline(OWNER_EXAMPLE, { example: "Pays a bookkeeper", changed: true })).toBe("In the “Pays a bookkeeper” example, with your changes, the books cost about $765 a month today");
    expect(practiceHeadline(PRACTICE_EXAMPLE, { example: "Small practice", changed: false })).toBe("In the “Small practice” example, one close costs the firm about $113 today");
    expect(practiceHeadline(PRACTICE_EXAMPLE, { example: "Small practice", changed: true })).toBe("In the “Small practice” example, with your changes, one close costs the firm about $113 today");
  });
});

describe("each plan's name comes with what it is", () => {
  it("says the price, what it covers and who checks", () => {
    expect(planNote("books")).toBe("Books: $149 a month for up to 400 transactions, then $0.25 each. A person spot-checks the lines the AI flags and the totals.");
    expect(planNote("booksChecked")).toBe("Books checked: $249 a month for up to 400 transactions, then $0.25 each. An accountant checks the whole month.");
    expect(planNote("practiceFile")).toBe("Practice file: $25 a client a month for up to 400 transactions, then $0.25 each. Your firm checks every file.");
  });

  it("takes its numbers from the cost model", () => {
    for (const name of ["books", "booksChecked", "practiceFile"] as const) {
      const a = plan(name).inputs;
      expect(planNote(name)).toContain(`$${a.tierMonthlyPrice.value} a`);
      expect(planNote(name)).toContain(`up to ${a.tierIncludedLines.value} transactions, then $${a.tierExtraPerLine.value.toFixed(2)} each`);
    }
  });
});
