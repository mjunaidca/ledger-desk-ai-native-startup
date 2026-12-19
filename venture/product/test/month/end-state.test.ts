// How the end of a month is said (the founder's decision, 18 December 2026): "signed with N open items".
import { describe, expect, it } from "vitest";
import { countOpen, handOverItems, openItemsOf, selfSignedOf, signedWith } from "../../src/month/end-state";

const handOver = (body: Record<string, unknown>) => ({ kind: "episode" as const, body: { step: "hand-over", ...body } });

describe("the month's end, in words", () => {
  it("counts from the hand-over record; an older one without a count is counted from its lists", () => {
    expect(openItemsOf([handOver({ openItems: 2, open: [] })])).toBe(2);
    expect(openItemsOf([handOver({ open: [{ recon: "R03" }], notPosted: ["p1"], unanswered: [] })])).toBe(2);
    expect(openItemsOf([{ kind: "episode", body: { step: "read-books" } }])).toBeNull();
    expect(openItemsOf([handOver({ openItems: 3 }), handOver({ openItems: 1 })])).toBe(1);
  });
  it("Codex's second review: an amount left in a holding account goes over too, and an unchecked holding account counts as open", () => {
    const papers = [{ recon: "R05", account: "14100", difference: "0.00", status: "proved" as const }];
    const check = { questions: [{ lineId: "L9", date: "2026-11-20", account: "69999", amount: "87.50", question: "Which account?" }], notEmpty: [{ account: "14100", balance: "310.25" }, { account: "49999", balance: "-12.00" }] };
    expect(handOverItems(papers, check)).toEqual([
      { recon: "R05", account: "14100", difference: "0.00", status: "proved", notEmpty: "310.25" },
      { account: "69999", status: "question_open", questions: [{ lineId: "L9", date: "2026-11-20", amount: "87.50", question: "Which account?" }] },
      { account: "49999", status: "not_empty", balance: "-12.00" },
    ]);
    expect(countOpen({ open: [{}, {}], notPosted: ["p"], unanswered: [] })).toBe(3);
    expect(countOpen({ open: [], notPosted: [], unanswered: [], holdingNotChecked: "The month's ledger lines could not be read" })).toBe(1);
  });
  it("is never only 'finished'", () => {
    expect(signedWith(0)).toBe("signed with 0 open items");
    expect(signedWith(1)).toBe("signed with 1 open item");
    expect(signedWith(4)).toBe("signed with 4 open items");
    expect(signedWith(null)).toBe("signed and handed over; its open items are in the handover");
  });
});

// Step 24 (founder's decision, 18 December 2026): a signature by a self-confirmed reviewer always says so.
describe("a month signed by a self-confirmed reviewer", () => {
  it("says so in the words for its end", () => {
    expect(signedWith(2, true)).toBe("signed by a self-confirmed reviewer with 2 open items");
    expect(signedWith(1, true)).toBe("signed by a self-confirmed reviewer with 1 open item");
    expect(signedWith(null, true)).toBe("signed by a self-confirmed reviewer and handed over; its open items are in the handover");
    expect(signedWith(2)).toBe("signed with 2 open items");
  });
  it("is read from the last hand-over", () => {
    expect(selfSignedOf([{ body: { step: "hand-over", openItems: 1, signedBySelfConfirmed: true } }])).toBe(true);
    expect(selfSignedOf([{ body: { step: "hand-over", openItems: 1 } }])).toBe(false);
    expect(selfSignedOf([])).toBe(false);
  });
});

