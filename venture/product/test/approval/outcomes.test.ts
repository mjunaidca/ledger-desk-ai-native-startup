// Step 26, change heard in rehearsal cycle 2 (Rehearsal with an AI-played client, not a pilot; 20 December 2026): a
// month is signed only once the reviewer has written what happens to each open item. These are the rules the page and
// the month share; test/month/outcomes.test.ts tests that the month refuses by itself.
import { describe, expect, it } from "vitest";
import { isWritten, OUTCOME_MAX, readOutcomes, unanswered } from "../../src/approval/outcomes";
import { handOverItems, itemsToAnswer } from "../../src/month/end-state";

const ITEMS = [{ key: "R03", what: "R03", mark: "m" }, { key: "14900", what: "14900", mark: "n" }];

describe("what counts as written", () => {
  it("a few words do; nothing, blank space, marks alone and a text over the limit do not", () => {
    for (const t of ["Void it", "Le client confirme lundi.", "مؤكد"]) expect(isWritten(t), t).toBe(true);
    for (const t of ["", "   ", "-", "...", "?", "12", "x", undefined, null, 4, {}, "a".repeat(OUTCOME_MAX + 1)]) expect(isWritten(t), JSON.stringify(t)).toBe(false);
  });
  it("every open item needs its own: one left out, or one left blank, is named", () => {
    expect(unanswered(ITEMS, { R03: "Ask the bank", "14900": "Client answers by Friday" })).toEqual([]);
    expect(unanswered(ITEMS, { R03: "Ask the bank" }).map((i) => i.key)).toEqual(["14900"]);
    expect(unanswered(ITEMS, { R03: " ", "14900": "Client answers by Friday" }).map((i) => i.key)).toEqual(["R03"]);
    expect(unanswered(ITEMS, undefined)).toEqual(ITEMS);
    // A name every object has is not an answer somebody wrote.
    expect(unanswered([{ key: "constructor", what: "x", mark: "m" }], {})).toHaveLength(1);
  });
});

describe("Codex finding 3: an answer is for the item as it was shown", () => {
  const item = { key: "14900", what: "Account 14900: 2 lines nobody has placed", mark: "a1" };
  it("words written for an item that has changed since do not count; with the same mark they do", () => {
    const words = { "14900": "The client answers by Friday" };
    expect(unanswered([item], words, { "14900": "a1" })).toEqual([]);
    expect(unanswered([item], words, { "14900": "b2" })).toEqual([item]);
    expect(unanswered([item], words, {})).toEqual([item]);
  });
  it("one more payment in the account, or another amount on a balance, changes the mark; the same item keeps it", () => {
    const q = (lineId: string) => ({ lineId, date: "2026-11-20", account: "14900", amount: "87.50", question: "Which account?" });
    const marks = (lines: string[], difference = "45.00") => itemsToAnswer({ open: handOverItems([{ recon: "R01", account: "10100", difference, status: "break" }], { questions: lines.map(q), notEmpty: [] }), notPosted: ["p1"], unanswered: [] }).map((i) => i.mark);
    const [r01, held, entry] = marks(["L9", "L10"]);
    expect(marks(["L9", "L10"])).toEqual([r01, held, entry]);
    expect(marks(["L9", "L11"])).toEqual([r01, expect.not.stringMatching(`^${held}$`), entry]);
    expect(marks(["L9", "L10"], "46.00")[0]).not.toBe(r01);
  });
});

describe("what the page may send", () => {
  it("words by item, and nothing else", () => {
    expect(readOutcomes(undefined)).toEqual({});
    expect(readOutcomes({ R03: "  Ask the bank  " })).toEqual({ R03: "Ask the bank" });
    for (const bad of [null, "text", [], ["a"], { R03: 4 }, { R03: { a: 1 } }, { R03: "a".repeat(OUTCOME_MAX + 1) }, Object.fromEntries(Array.from({ length: 201 }, (_, i) => [`k${i}`, "ok then"]))]) expect(readOutcomes(bad), JSON.stringify(bad)?.slice(0, 40)).toBeNull();
  });
});

describe("the open items a reviewer answers for are the ones the hand-over counts", () => {
  const question = { lineId: "L9", date: "2026-11-20", account: "14900", amount: "87.50", question: "Which account?" };
  it("each break, balance with no document, holding account, entry not posted and entry not answered, once each", () => {
    const open = handOverItems([
      { recon: "R01", account: "10100", difference: "45.00", status: "break" },
      { recon: "R08", account: "23100", difference: "0.00", status: "missing_document" },
      { recon: "R05", account: "14100", difference: "0.00", status: "proved" },
    ], { questions: [question, { ...question, lineId: "L10" }], notEmpty: [{ account: "14100", balance: "12.00" }] });
    const items = itemsToAnswer({ open, notPosted: ["p1"], unanswered: ["p2"], holdingNotChecked: "The lines could not be read" }, { "10100": "Operating bank account" });
    expect(items.map(({ key, what }) => ({ key, what }))).toEqual([
      { key: "R01", what: "R01, account 10100 Operating bank account: the books and the document differ by 45.00" },
      { key: "R08", what: "R08, account 23100: there is no document to compare with" },
      { key: "R05", what: "R05, account 14100: not part of this signature, 12.00 left from an earlier month" },
      { key: "14900", what: "Account 14900: 2 lines nobody has placed" },
      { key: "entry:p1", what: "Entry p1: approved, and not in the books" },
      { key: "entry:p2", what: "Entry p2: nobody has decided on it" },
      { key: "holding_not_checked", what: "Holding accounts: The lines could not be read" },
    ]);
  });
  it("none open, none to answer", () => expect(itemsToAnswer({ open: [], notPosted: [], unanswered: [] })).toEqual([]));
});
