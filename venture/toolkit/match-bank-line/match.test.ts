// Failure tests for match-bank-line, written before match.ts exists.
// Every expected answer was decided by the founder (3 Dec 2026); Claude wrote the test code from those answers.
// Claude must not change, skip or delete any test in this file.
import { describe, expect, it } from "vitest";
import { matchBankLine, type BankLine, type RecordedTransaction } from "./match.ts";

const USD = "USD";
const line = (amountCents: number, date: string, extra: Partial<BankLine> = {}): BankLine => ({
  id: "B1", date, amountCents, currency: USD, ...extra,
});
const tx = (id: string, amountCents: number, date: string, extra: Partial<RecordedTransaction> = {}): RecordedTransaction => ({
  id, date, amountCents, currency: USD, alreadyMatched: false, ...extra,
});

describe("matchBankLine", () => {
  it("1. exact amount, 1 day apart, same reference: matched", () => {
    const r = matchBankLine(line(-12000, "2026-11-10", { reference: "INV-101" }), [tx("T1", -12000, "2026-11-09", { reference: "INV-101" })], USD);
    expect(r).toEqual({ status: "matched", transactionIds: ["T1"] });
  });

  it("2. 5 days apart: no match", () => {
    const r = matchBankLine(line(-8000, "2026-11-20"), [tx("T2", -8000, "2026-11-15")], USD);
    expect(r).toEqual({ status: "no_match" });
  });

  it("3. amount 10 cents different: no match", () => {
    const r = matchBankLine(line(-4510, "2026-11-04"), [tx("T3", -4500, "2026-11-04")], USD);
    expect(r).toEqual({ status: "no_match" });
  });

  it("4. references differ: no match, note reference_differs", () => {
    const r = matchBankLine(line(-20000, "2026-11-05", { reference: "INV-7" }), [tx("T4", -20000, "2026-11-05", { reference: "INV-8" })], USD);
    expect(r).toEqual({ status: "no_match", note: "reference_differs", candidateIds: ["T4"] });
  });

  it("5. two fit: the closer date wins, note closest_date", () => {
    const r = matchBankLine(line(-6000, "2026-11-12"), [tx("T5", -6000, "2026-11-10"), tx("T6", -6000, "2026-11-13")], USD);
    expect(r).toEqual({ status: "matched", transactionIds: ["T6"], note: "closest_date" });
  });

  it("6. two equally close: no match, note ambiguous", () => {
    const r = matchBankLine(line(-6000, "2026-11-12"), [tx("T7", -6000, "2026-11-10"), tx("T8", -6000, "2026-11-14")], USD);
    expect(r).toEqual({ status: "no_match", note: "ambiguous", candidateIds: ["T7", "T8"] });
  });

  it("7. split payment: two bills add up exactly, note split", () => {
    const r = matchBankLine(line(-30000, "2026-11-03"), [tx("T9", -12000, "2026-11-02"), tx("T10", -18000, "2026-11-03")], USD);
    expect(r).toEqual({ status: "matched", transactionIds: ["T9", "T10"], note: "split" });
  });

  it("8. refund (money in) never matches a purchase (money out)", () => {
    const r = matchBankLine(line(5000, "2026-11-08"), [tx("T11", -5000, "2026-11-08")], USD);
    expect(r).toEqual({ status: "no_match" });
  });

  it("9. bank line in EUR for a USD business: no match", () => {
    const r = matchBankLine(line(-10000, "2026-11-06", { currency: "EUR" }), [tx("T12", -10000, "2026-11-06")], USD);
    expect(r).toEqual({ status: "no_match" });
  });

  it("10. transaction already matched elsewhere is skipped", () => {
    const r = matchBankLine(line(-7500, "2026-11-07"), [tx("T13", -7500, "2026-11-07", { alreadyMatched: true })], USD);
    expect(r).toEqual({ status: "no_match" });
  });

  it("11. split of 0.10 + 0.20 matches 0.30 exactly (no float rounding)", () => {
    const r = matchBankLine(line(-30, "2026-11-09"), [tx("T14", -10, "2026-11-09"), tx("T15", -20, "2026-11-09")], USD);
    expect(r).toEqual({ status: "matched", transactionIds: ["T14", "T15"], note: "split" });
  });

  it("12. nothing recorded: no match", () => {
    const r = matchBankLine(line(-1000, "2026-11-01"), [], USD);
    expect(r).toEqual({ status: "no_match" });
  });

  it("13. impossible bank date (30 Feb) never matches: no match, note invalid_date", () => {
    const r = matchBankLine(line(-12000, "2026-02-30"), [tx("T16", -12000, "2026-03-02")], USD);
    expect(r).toEqual({ status: "no_match", note: "invalid_date" });
  });

  it("14. a single with a different reference doesn't block a valid split (rule 7)", () => {
    const r = matchBankLine(line(-30000, "2026-11-03", { reference: "INV-7" }), [
      tx("X", -30000, "2026-11-03", { reference: "INV-8" }),
      tx("P", -10000, "2026-11-03"),
      tx("Q", -20000, "2026-11-03"),
    ], USD);
    expect(r).toEqual({ status: "matched", transactionIds: ["P", "Q"], note: "split" });
  });

  it("15. exactly 3 days apart still matches", () => {
    const r = matchBankLine(line(-5000, "2026-11-10"), [tx("T17", -5000, "2026-11-07")], USD);
    expect(r).toEqual({ status: "matched", transactionIds: ["T17"] });
  });

  it("16. a recorded transaction in EUR never matches a USD bank line", () => {
    const r = matchBankLine(line(-10000, "2026-11-06"), [tx("T18", -10000, "2026-11-06", { currency: "EUR" })], USD);
    expect(r).toEqual({ status: "no_match" });
  });

  it("17. a recorded transaction with an impossible date is skipped", () => {
    const r = matchBankLine(line(-12000, "2026-03-02"), [tx("T19", -12000, "2026-02-30")], USD);
    expect(r).toEqual({ status: "no_match" });
  });
});
