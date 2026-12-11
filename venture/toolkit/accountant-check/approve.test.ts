// Guards for "Would you approve it?", written by Claude on 11 December 2026, before approve.ts.
// The founder chose (11 December 2026): one page, our rules only, ten items, answers copied to send.
// 1. The ten items are draft Rulebook v1's worked examples: the five rules Codex disputed and five more.
// 2. "Our rules only": what the AI recorded on each item is the rulebook's own entry, never a planted slip.
// 3. The plain-words lines (Claude's wording) carry the entry's amounts and no others, and use no codes or
//    bookkeeping terms, so a reader who isn't an accountant can follow them.
// 4. A send back needs a reason; the copy text asks for no name and says the answers approve nothing.

// Added on 11 December 2026, before the fixes, after Codex's review of the page (one fix round): answers a browser
// kept are checked with approve.ts; each entry is checked against postings written by hand from the worked examples
// file, not read from book.ts; the plain words give each event's date and say what four entries mean; and the copy
// text is checked row by row.

import { describe, expect, it } from "vitest";
import { EXAMPLES, balance } from "./book.ts";
import { DISPUTED, ITEMS, REASONS, ROLES, answerText, cleanAnswers, cleanNote, complete, isVerdict, tally } from "./approve.ts";

const cents = (s: string) => Math.round(Number(s.replace(/,/g, "")) * 100);
const amounts = (text: string) => new Set([...text.matchAll(/\$(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/g)].map((m) => cents(m[1]!)));
const lineAmounts = (lines: { dr?: number; cr?: number }[]) => new Set(lines.map((l) => l.dr ?? l.cr ?? 0));
// Words and codes a reader outside bookkeeping wouldn't know. They may appear in the entry, never in the plain words.
const JARGON = /\b(debit|credit|dr|cr|ledger|journal|reconcil\w*|accrual|receivable|payable|retainage|clearing|draw|memo)\b|\b\d{5}\b|\b[JW]-\d{4}\b|\bC\d+\.\d+\b|\bS\d{2}\b/i;

describe("the ten items", () => {
  it("are the five disputed rules and five more, in the rulebook's order", () => {
    expect(ITEMS.map((i) => i.n)).toEqual([1, 6, 7, 9, 10, 11, 14, 16, 18, 19]);
    for (const n of DISPUTED) expect(ITEMS.some((i) => i.n === n), `example ${n}`).toBe(true);
  });

  it("are each worked example's rule, event, entry and check, word for word", () => {
    for (const item of ITEMS) {
      const e = EXAMPLES.find((x) => x.n === item.n)!;
      expect([item.rule, item.event, item.entry, item.check], `example ${item.n}`).toEqual([e.rule, e.event, e.entry, e.check]);
    }
  });

  it("show what the rulebook records, never a planted slip", () => {
    for (const item of ITEMS) {
      const e = EXAMPLES.find((x) => x.n === item.n)!;
      expect(item.lines, `example ${item.n}`).toEqual(e.options[e.right]!.lines);
      expect(item.memo, `example ${item.n}`).toBe(e.options[e.right]!.memo);
    }
  });

  it("each balance, debits equal to credits, with at least two lines", () => {
    for (const item of ITEMS) {
      const { dr, cr } = balance(item.lines);
      expect(item.lines.length, `example ${item.n}`).toBeGreaterThanOrEqual(2);
      expect(dr, `example ${item.n}`).toBeGreaterThan(0);
      expect(dr, `example ${item.n}`).toBe(cr);
    }
  });

  // Written by hand from venture/docs/rulebook/worked-examples-v1.md, not read from book.ts, so a wrong account,
  // side or amount in book.ts fails here. PAYROLL is the payroll run's own entry, shown so the split balances.
  const POSTINGS: Record<number, string[]> = {
    1: ["11000 dr 385.00", "40200 cr 385.00"],
    6: ["40400 cr 20000.00", "11100 dr 2000.00", "11000 dr 18000.00"],
    7: ["14100 dr 240.00", "22300 cr 240.00"],
    9: ["49100 dr 150.00", "11000 cr 150.00"],
    10: ["56100 dr 42.00", "12100 cr 42.00"],
    11: ["51100 dr 1260.00", "21100 cr 1260.00"],
    14: ["51100 dr 2340.00", "20000 cr 2340.00"],
    16: ["53100 dr 896.00", "53100 dr 168.00", "61100 dr 56.00", "PAYROLL cr 1120.00"],
    18: ["30200 dr 15.99", "21100 cr 15.99"],
    19: ["55100 dr 96.00", "25300 cr 96.00"],
  };

  it("post the accounts, sides and amounts the worked examples file gives", () => {
    for (const item of ITEMS) {
      const got = item.lines.map((l) => `${l.acct} ${l.dr ? "dr" : "cr"} ${((l.dr ?? l.cr ?? 0) / 100).toFixed(2)}`);
      expect(got.sort(), `example ${item.n}`).toEqual([...POSTINGS[item.n]!].sort());
    }
  });

  it("split example 16's wages to the jobs the timesheet gives", () => {
    const jobs = ITEMS.find((i) => i.n === 16)!.lines.filter((l) => l.acct === "53100").map((l) => `${l.job} ${l.dr}`);
    expect(jobs.sort()).toEqual(["J-2041 89600", "J-2055 16800"]);
  });
});

describe("the plain words", () => {
  it("name only amounts that are in the event or the entry", () => {
    for (const item of ITEMS) {
      const known = new Set([...amounts(item.event), ...lineAmounts(item.lines)]);
      for (const a of [...amounts(item.happened), ...amounts(item.recorded)]) expect(known.has(a), `example ${item.n}: $${a / 100}`).toBe(true);
    }
  });

  it("say every amount the entry records", () => {
    for (const item of ITEMS) {
      const said = amounts(item.recorded);
      for (const a of lineAmounts(item.lines)) expect(said.has(a), `example ${item.n}: $${a / 100} missing`).toBe(true);
    }
  });

  it("use no codes or bookkeeping terms", () => {
    for (const item of ITEMS) {
      for (const text of [item.happened, item.recorded]) expect(text, `example ${item.n}`).not.toMatch(JARGON);
    }
  });

  it("give the event's date", () => {
    for (const item of ITEMS) {
      const day = item.event.match(/\b(\d{1,2}) Nov\b/)?.[1];
      expect(day, `example ${item.n}: no date in the event`).toBeTruthy();
      expect(item.happened, `example ${item.n}`).toContain(`${day} November`);
    }
  });
});

// Codex's review (11 December 2026) found plain words that changed what an entry means. Each guard keeps one fix.
describe("the plain words say what the entry means", () => {
  const by = (n: number) => ITEMS.find((i) => i.n === n)!;

  it("example 6 sets no due date and claims no listing the entry doesn't make", () => {
    expect(by(6).recorded).not.toMatch(/due now|listed by job/);
  });

  it("example 7 says when the plan becomes income", () => {
    expect(by(7).recorded).toMatch(/until the visits are done/);
  });

  it("example 9 says the part of the bill reduced had no sales tax, not the whole bill", () => {
    expect(by(9).happened).not.toMatch(/That bill had no sales tax/);
    expect(by(9).happened).toMatch(/part of the bill/);
  });

  it("example 14 is entered once", () => {
    expect(by(14).recorded).toMatch(/entered once/);
  });

  it("example 16 gives wages before deductions, shared out from what payroll recorded", () => {
    expect(by(16).happened).toMatch(/before deductions/);
    expect(by(16).recorded).toMatch(/payroll/);
  });

  it("example 18 is the owner's personal spending and a debt on the business card, not money taken out", () => {
    expect(by(18).recorded).not.toMatch(/money the owner took/);
    expect(by(18).recorded).toMatch(/owed on the business card/);
  });

  it("example 19's repayment clears the debt to the owner", () => {
    expect(by(19).recorded).toMatch(/clears that debt/);
  });
});

describe("answers", () => {
  it("a send back needs one of the page's reasons; approve and not sure don't", () => {
    expect(complete(undefined)).toBe(false);
    expect(complete({ verdict: "approve" })).toBe(true);
    expect(complete({ verdict: "unsure" })).toBe(true);
    expect(complete({ verdict: "send" })).toBe(false);
    expect(complete({ verdict: "send", reason: "Because" })).toBe(false);
    expect(complete({ verdict: "send", reason: "The rule itself is wrong" })).toBe(true);
    expect(REASONS).toContain("The rule itself is wrong");
  });

  it("tally counts each verdict, and an unfinished send back as still open", () => {
    expect(tally({ 1: { verdict: "approve" }, 6: { verdict: "send", reason: "Wrong account" }, 7: { verdict: "unsure" }, 9: { verdict: "send" } }))
      .toEqual({ approve: 1, send: 1, unsure: 1, open: 7 });
  });

  it("a note is trimmed, kept on one line and cut at 400 characters", () => {
    expect(cleanNote("  first line\n\nsecond   line ")).toBe("first line second line");
    expect(cleanNote("x".repeat(500))).toHaveLength(400);
  });

  it("count only the page's own verdicts, never a name every object has", () => {
    for (const v of ["toString", "constructor", "__proto__", "hasOwnProperty", "", 1, null]) {
      expect(isVerdict(v), String(v)).toBe(false);
      expect(complete({ verdict: v } as never), String(v)).toBe(false);
    }
    for (const v of ["approve", "send", "unsure"]) expect(isVerdict(v)).toBe(true);
    expect(tally({ 1: { verdict: "toString" } } as never)).toEqual({ approve: 0, send: 0, unsure: 0, open: 10 });
  });
});

describe("answers a browser kept", () => {
  it("keep only the page's items, verdicts, reasons and written notes", () => {
    const raw = {
      1: { verdict: "approve", note: "  fine as is " },
      2: { verdict: "approve" },
      6: { verdict: "send", reason: "Wrong account", note: "x".repeat(500) },
      7: { verdict: "send", reason: "Because" },
      9: { verdict: "toString" },
      10: { verdict: "unsure", reason: "Wrong account", note: 42 },
      11: "approve",
      14: { verdict: "approve", note: "   " },
    };
    expect(cleanAnswers(raw)).toEqual({
      1: { verdict: "approve", note: "  fine as is " },
      6: { verdict: "send", reason: "Wrong account", note: "x".repeat(400) },
      7: { verdict: "send" },
      10: { verdict: "unsure" },
      14: { verdict: "approve" },
    });
  });

  it("keep nothing from something that isn't a set of answers", () => {
    for (const raw of [null, undefined, "approve", 3, true, JSON.parse('{"__proto__":{"verdict":"approve"}}')]) expect(cleanAnswers(raw)).toEqual({});
  });
});

describe("the text a reader copies to send", () => {
  const answers = {
    1: { verdict: "approve" as const },
    6: { verdict: "send" as const, reason: "The rule itself is wrong", note: "Show retainage\napart from the stage." },
    14: { verdict: "unsure" as const },
  };
  const text = answerText(answers, "Bookkeeper");

  it("lists every item, with each answer, reason and note", () => {
    expect(text).toContain("Approved 1, sent back 1, not sure 1, not answered 7.");
    expect(text).toContain("I am: Bookkeeper");
    expect(text.split("\n").filter((l) => /^\d+\. /.test(l))).toEqual([
      "1. C1.1 Customer invoice: Approve",
      "6. C1.7 Invoice with retainage: Send back (The rule itself is wrong). Note: Show retainage apart from the stage.",
      "7. C1.9 Maintenance plan sold: not answered",
      "9. C1.13 Allowance to a customer: not answered",
      "10. C1.16 Warranty callback, free: not answered",
      "11. C2.1 Job costs for a named job: not answered",
      "14. C2.8 Supplier bill entered: Not sure",
      "16. C2.17 Labor charged to jobs: not answered",
      "18. C3.3 Personal bill on a business account: not answered",
      "19. C3.4 Business bill paid personally by the owner: not answered",
    ]);
  });

  it("asks for no name and says the answers approve nothing", () => {
    expect(text).not.toMatch(/\b(name|e-?mail|phone)\s*:/i);
    expect(text).toMatch(/approve nothing/);
    expect(text).toMatch(/made-up/);
  });

  it("leaves out a role the page doesn't offer", () => {
    expect(ROLES).toContain("Accountant");
    expect(answerText(answers, "Jane at Acme CPA")).not.toContain("I am:");
  });
});
