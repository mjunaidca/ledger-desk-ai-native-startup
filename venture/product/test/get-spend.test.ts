// get_spend: the read-only tool. Spec: venture/product/spec.md, "The one tool".
import { describe, expect, it } from "vitest";
import { ZodError } from "zod";
import { formatSpend, getSpend } from "../src/tools/get-spend";
import { SAMPLE_BOOKS } from "../src/data/sample-books";

// Fixed figures, added up by hand from src/data/sample-books.ts on 8 December 2026,
// so a change to the made-up books can't pass silently.
const NOV_PARTS_CENTS = 854_652; // $8,546.52, 13 lines, one of them a $150.00 return credit
const NOV_FUEL_CENTS = 96_195; // $961.95, 2 lines

describe("get_spend", () => {
  it("adds up November's parts and materials exactly, in cents, with the line count", () => {
    const r = getSpend({ category: "parts_materials", month: "2026-11" });
    expect(r).toEqual({
      found: true, category: "parts_materials", month: "2026-11",
      total_cents: NOV_PARTS_CENTS, line_count: 13, as_of: "2026-12-07",
    });
  });

  it("counts the return credit as a minus, and leaves out 31 October and 1 December", () => {
    const r = getSpend({ category: "parts_materials", month: "2026-11" });
    if (!r.found) throw new Error("expected books");
    expect(r.total_cents).toBe(NOV_PARTS_CENTS); // with the credit; without it, 869,652
    expect(r.total_cents).not.toBe(869_652);
  });

  it("answers another category from the same books", () => {
    const r = getSpend({ category: "fuel", month: "2026-11" });
    expect(r).toMatchObject({ found: true, total_cents: NOV_FUEL_CENTS, line_count: 2 });
  });

  it("says there are no books for a month it doesn't have, never zero", () => {
    const r = getSpend({ category: "parts_materials", month: "2026-09" });
    expect(r).toEqual({ found: false, category: "parts_materials", month: "2026-09", message: "no books for that month" });
  });

  it("refuses a category that isn't on the list, so the model can't invent one", () => {
    expect(() => getSpend({ category: "meals", month: "2026-11" })).toThrow(ZodError);
  });

  it("refuses a month that isn't YYYY-MM", () => {
    expect(() => getSpend({ category: "fuel", month: "2026-13" })).toThrow(ZodError);
    expect(() => getSpend({ category: "fuel", month: "November" })).toThrow(ZodError);
  });

  it("changes nothing: the books are the same after two calls, and both calls agree", () => {
    const before = JSON.stringify(SAMPLE_BOOKS);
    const a = getSpend({ category: "parts_materials", month: "2026-11" });
    const b = getSpend({ category: "parts_materials", month: "2026-11" });
    expect(a).toEqual(b);
    expect(JSON.stringify(SAMPLE_BOOKS)).toBe(before);
  });

  it("formats the answer the model sees with dollars and cents, the month by name and the line count", () => {
    const text = formatSpend(getSpend({ category: "parts_materials", month: "2026-11" }));
    expect(text).toContain("$8,546.52");
    expect(text).toContain("November 2026");
    expect(text).toContain("13 lines");
    expect(text).toContain("made-up");
  });
});
