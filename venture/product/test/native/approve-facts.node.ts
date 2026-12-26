// What the approval page says about its entries (design round 2, 25 December 2026): what is unusual comes first and is
// named, amounts are added exactly, and a failed press never says more than is known.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { approvalUrl } from "../../src/approval/press-flow";
import type { EntryItem } from "../../src/needs/view";
import { changedSince, DOCUMENT_LINK, DOCUMENT_PAGE, grouped, inOrder, inWords, lastTimeSays, oddOnes, rejecting, totals, unusual, whyFailed } from "../../web/screens/approve/facts";

const entry = (id: string, over: Partial<EntryItem> = {}): EntryItem => ({
  id, date: "2026-11-21", memo: "Fuel", vendor: "Sample Fuel Stop", amount: "50.00", currency: "USD", lane: "batch", reasons: [], duplicateOf: null, rule: "C1",
  lines: [{ account: "62100", amount: "50.00", name: "Vehicle fuel" }, { account: "21100", amount: "-50.00", name: "Card" }], documents: [{ name: "a.jpg", sha256: "a", from: null }], ...over,
});
const three = [entry("p1"), entry("p2"), entry("p3")];

describe("what the approval page says about its entries", () => {
  it("the O key presses a document's link and nothing else: not the reject button of an entry with no document (Codex, 25 December 2026)", () => {
    expect(DOCUMENT_LINK).toBe(`article a[href^="${DOCUMENT_PAGE}"]`);
    expect(approvalUrl("", "a-link", "reject", "p1").startsWith(DOCUMENT_PAGE)).toBe(false);
    const read = (f: string) => readFileSync(`web/screens/approve/${f}`, "utf8");
    expect(read("Entries.tsx").match(/querySelector[^;]*\.click\(\)/g)).toEqual(["querySelector<HTMLAnchorElement>(DOCUMENT_LINK)?.click()"]);
    expect(read("main.tsx")).toContain("documentHref={(sha256) => `${DOCUMENT_PAGE}");
  });
  it("counts and names the unusual ones, and says nothing when there are none", () => {
    expect(oddOnes([entry("p1"), entry("p2", { documents: [] }), entry("p3", { documents: [], duplicateOf: "p9" })])).toBe("Look closely at 2 of them: no document, possible duplicate.");
    expect(oddOnes(three)).toBe("");
  });
  it("sees an entry that changed, came or went since it was read; another order is no change", () => {
    expect(changedSince(three, [...three].reverse())).toBe(false);
    expect(changedSince(three, [entry("p1", { amount: "51.00" }), three[1]!, three[2]!])).toBe(true);
    expect(changedSince(three, [entry("p1", { documents: [] }), three[1]!, three[2]!])).toBe(true);
    expect(changedSince(three, three.slice(1))).toBe(true);
  });
  it("what is unusual is named and comes first; the rest keep the month's order", () => {
    const list = [entry("p1"), entry("p2", { documents: [] }), entry("p3"), entry("p4", { duplicateOf: "p9", reasons: ["possible duplicate"] }), entry("p5", { lines: [{ account: "9", amount: "1.00", name: "name not found" }] })];
    expect(inOrder(list).map((e) => e.id)).toEqual(["p2", "p4", "p5", "p1", "p3"]);
    expect(list.map(unusual)).toEqual([[], ["no document"], [], ["possible duplicate"], ["account name not found"]]);
  });
  it("adds the debits exactly, one figure for each currency, and none when an amount is not exact", () => {
    expect(totals([entry("a", { amount: "1284.60" }), entry("b", { amount: "0.10" }), entry("c", { amount: "7.00", currency: "EUR" })])).toBe("1,284.70 USD and 7.00 EUR");
    expect(totals([entry("a", { amount: "about 5" })])).toBe("");
    expect([grouped("999.00"), grouped("-1234567.05")]).toEqual(["999.00", "-1,234,567.05"]);
  });
  it("a vendor that was under another category last time is unusual, and where it was is said", () => {
    const e = entry("p2", { lastTime: { date: "2026-11-05", memo: "Brakes", accounts: ["51000 Job materials", "66400"] } });
    expect(oddOnes([entry("p1"), e])).toBe("Look closely at 1 of them: another category last time.");
    expect(inOrder([entry("p1"), e])[0]).toBe(e);
    expect(lastTimeSays(e)).toBe('Last time this vendor was under 51000 Job materials and 66400 (2026-11-05, "Brakes").');
    expect(lastTimeSays(entry("p1"))).toBe("");
  });
  it("says what rejecting does: a batch goes whole and may end the month, a held-back entry goes alone", () => {
    expect(rejecting(three).join(" ")).toMatch(/All 3 entries are rejected together, the right ones too.*the month ends here and cannot be started again/);
    expect(rejecting([entry("p1", { lane: "exception" })])).toEqual(["Only this entry is rejected. It is not posted, and the month goes on without it."]);
    expect(rejecting([])).toEqual([]);
    expect(rejecting([three[0]!], { others: 9 }).join(" ")).toMatch(/Only this entry is rejected.*cannot be approved afterwards.*The other 9 entries are not approved by this/);
    expect(rejecting([three[0]!], { others: 0 }).join(" ")).toMatch(/the month goes on without it/);
  });
  it("says why an entry was held back in words, and keeps a code it does not know", () => {
    expect(inWords("Held back because: new_vendor, brand_new_code.")).toBe("Held back because: the vendor is not on this client's list of known vendors; brand_new_code.");
    expect(inWords("Another line.")).toBe("Another line.");
  });
  it("never says nothing was sent when the decision may have arrived", () => {
    expect(whyFailed({ name: "TypeError", message: "Failed to fetch" }, true)).toMatch(/may or may not have arrived/);
    expect(whyFailed({ name: "NotAllowedError", message: "x" }, false)).toMatch(/Nothing was sent/);
    expect(whyFailed({ status: 403, message: "Only a reviewer can do this." }, true)).toBe("Only a reviewer can do this.");
  });
});
