// Tests for "How would you book it?" (book.ts), written by Claude on 10 December 2026, before the code.
// The rulebook's entries come from the 20 worked examples (checked word for word in sources.test.ts);
// the other choices are Claude's, made to look like real mistakes. Every choice must balance.

import { describe, expect, it } from "vitest";
import { EXAMPLES, ACCOUNTS, balance, ledger, rulebookPicks, differences, money, projectOnly } from "./book.ts";

describe("the twenty examples", () => {
  it("are numbered 1 to 20", () => {
    expect(EXAMPLES.map((e) => e.n)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
  });

  it("each structured line matches the entry as written", () => {
    for (const e of EXAMPLES) {
      for (const l of e.lines.filter((x) => !x.outside)) {
        expect(e.entry, `example ${e.n}`).toContain(l.acct);
        expect(e.entry, `example ${e.n}`).toContain(money(l.dr ?? l.cr ?? 0));
      }
    }
  });

  it("every entry balances; example 16 shows only the split of $1,120 of wages", () => {
    for (const e of EXAMPLES) {
      const b = balance(e.lines);
      expect(b.dr, `example ${e.n}`).toBe(b.cr);
    }
    const ex16 = EXAMPLES.find((e) => e.n === 16)!;
    expect(ex16.lines.filter((l) => !l.outside).reduce((s, l) => s + (l.dr ?? 0), 0)).toBe(40 * 2800);
  });
});

describe("the choices", () => {
  it("exactly one choice is the rulebook's entry, at the place the page says", () => {
    for (const e of EXAMPLES) {
      const same = e.options.filter((o) => o.text === e.entry);
      expect(same, `example ${e.n}`).toHaveLength(1);
      expect(e.options[e.right]!.text).toBe(e.entry);
      expect(e.options[e.right]!.lines).toEqual(e.lines);
      expect(e.options.length).toBeGreaterThanOrEqual(3);
      expect(new Set(e.options.map((o) => o.text)).size).toBe(e.options.length);
    }
  });

  it("every other choice balances and says why the rulebook doesn't book it that way", () => {
    for (const e of EXAMPLES) {
      e.options.forEach((o, i) => {
        const b = balance(o.lines);
        expect(b.dr, `example ${e.n} choice ${i}`).toBe(b.cr);
        if (i !== e.right) expect(o.note?.length ?? 0, `example ${e.n} choice ${i}`).toBeGreaterThan(20);
      });
    }
  });

  it("the rulebook's choice is not always in the same place", () => {
    const at = [0, 1, 2].map((p) => EXAMPLES.filter((e) => e.right === p).length);
    expect(Math.min(...at)).toBeGreaterThanOrEqual(5);
  });

  it("uses only accounts the page can name", () => {
    for (const e of EXAMPLES) for (const o of e.options) for (const l of o.lines) expect(ACCOUNTS[l.acct], l.acct).toBeTruthy();
  });
});

describe("the month the twenty entries make", () => {
  const all = ledger(rulebookPicks());

  it("balances, and the checks in the examples hold", () => {
    const dr = [...all.values()].filter((v) => v > 0).reduce((s, v) => s + v, 0);
    const cr = [...all.values()].filter((v) => v < 0).reduce((s, v) => s - v, 0);
    expect(dr).toBe(cr);
    expect(all.get("14100")).toBe(24000); // the card payment and its payout leave 14100 at zero; the plan sale waits
    expect(all.get("22100") ?? 0).toBe(0); // the deposit is applied on the same Project
    expect(all.get("22300")).toBe(-12000); // one plan visit still owed
    expect(all.get("25300")).toBe(-9600); // the business owes the owner for the permit
    expect(all.get("30200")).toBe(201599); // the draw and the personal subscription
    expect(all.get("20000")).toBe(-377100); // 1,620 + 2,340 - 189
    expect(all.get("11000")).toBe(1823500);
  });

  it("shows where your books and the rulebook's differ", () => {
    const right = rulebookPicks();
    expect(differences(right)).toEqual([]);
    const ex2 = EXAMPLES.find((e) => e.n === 2)!;
    const revenueChoice = ex2.options.findIndex((o) => o.lines.some((l) => l.acct === "40100"));
    expect(revenueChoice).toBeGreaterThanOrEqual(0);
    const mine = { ...right, 2: revenueChoice };
    expect(differences(mine).map((d) => d.acct).sort()).toEqual(["22100", "40100"]);
  });
});

// Added after the second AI's accountant review (10 December 2026), before the code: a choice that differs
// from the rulebook only by Project leaves the trial balance the same, so the page must name it.
describe("differences the trial balance can't show", () => {
  it("names the examples where your choice differs from the rulebook's only by Project or memo", () => {
    const picks = rulebookPicks();
    expect(projectOnly(picks)).toEqual([]);
    const ten = EXAMPLES.find((e) => e.n === 10)!;
    const other = ten.options.findIndex((o, i) => i !== ten.right && o.lines.some((l) => l.job === "W-2041"));
    expect(other).toBeGreaterThanOrEqual(0);
    expect(projectOnly({ ...picks, [10]: other })).toEqual([10]);
    expect(differences({ ...picks, [10]: other })).toEqual([]);
  });
});
