// Step 20, stage 8k (14 December 2026): what the approval page shows before a passkey is touched.
// Found in the first live month on staging (madeup-hvac-2, November 2026): the signing page said only
// "The month's own record shows each entry and break before you decide." A reviewer was asked to sign
// without seeing the balances, the 50.00 card break or what the AI preparer said. Written before the code.
import { describe, expect, it } from "vitest";
import type { LinkClaims } from "../../src/approval/link";
import { describeLink, type MonthRead } from "../../src/approval/describe";
import type { Proposal } from "../../src/dsor/types";
import type { Workpaper } from "../../src/prove/types";

const meta = { source: "native-postgres", readAt: "2026-12-14T09:15:00.000Z" } as unknown as Workpaper["bookRead"];
const paper = (recon: Workpaper["recon"], account: string, books: string, doc: string, over: Partial<Workpaper> = {}): Workpaper => ({
  id: `wp-${recon}`, clientId: "madeup-hvac-2", month: "2026-11", recon, account, bookBalance: books, bookRead: meta,
  document: { id: `doc-${recon}`, asOf: "2026-11-30", pulledAt: "2026-12-02T10:00:00.000Z", balance: doc, fingerprint: "sha256:x", origin: "observed" },
  reconcilingItems: [], difference: "0.00", status: "proved", draft: false, booksMoved: false, ruleIds: [], rulebookVersion: "v1", preparedBy: "ai-madeup-hvac-2", ...over,
});
const claims = (target: LinkClaims["target"]): LinkClaims => ({ reviewerId: "u-rev", firmId: "firm-1", clientId: "madeup-hvac-2", month: "2026-11", target, payloadHash: "h", expiresAt: 0 });
const SAID = "I found one difference: the company card statement shows 990.10 owed and the books 940.10. There is no receipt, so I drafted nothing.";
const month = (over: Partial<MonthRead> = {}): MonthRead => ({
  workpapers: [
    paper("R01", "10100", "18250.40", "18550.40", { reconcilingItems: [{ date: "2026-11-28", amount: "-300.00", memo: "Cheque 1042 not yet cleared", ageDays: 2 }] }),
    paper("R03", "21100", "-940.10", "-990.10", { difference: "50.00", status: "break" }),
    paper("R04", "26100", "-9000.00", "-9000.00"),
  ],
  proposals: [],
  said: SAID,
  ...over,
});
const entry = (id: string, state: Proposal["state"], lane: Proposal["lane"] = "batch"): Proposal => ({
  id, clientId: "madeup-hvac-2", month: "2026-11", payloadHash: "h", state, lane, exceptionReasons: [], preparedBy: "ai-madeup-hvac-2",
  entry: { clientId: "madeup-hvac-2", month: "2026-11", date: "2026-11-21", memo: "Fuel", vendor: "Sample Fuel Stop", currency: "USD", ruleId: "C1", rulebookVersion: "v1", lines: [{ account: "51100", amount: "50.00" }, { account: "21100", amount: "-50.00" }] },
});

describe("the signing page shows what is signed and what is not", () => {
  it("the founder's decision, 18 December 2026: a holding balance with an open question is not signed; the question and amount go over with it", () => {
    const q = { lineId: "L9", date: "2026-11-20", account: "14100", amount: "310.25", question: "Line L9 of 2026-11-20 for 310.25 sits in holding account 14100. Which account does it belong to?" };
    const d = describeLink(claims({ kind: "workpapers" }), month({ workpapers: [...month().workpapers, paper("R05", "14100", "310.25", "310.25")], openQuestions: [q] }));
    expect(d.lines).toContain("You sign 2 balances that agree with their documents:");
    const out = d.lines.indexOf("Not part of this signature, handed over as they are:");
    const held = d.lines.indexOf("R05, account 14100: books 310.25, document 310.25. Difference 0.00.");
    expect(out).toBeGreaterThan(-1);
    expect(held).toBeGreaterThan(out);
    expect(d.lines).toContain("Open questions, handed over with the month as open items:");
    expect(d.lines).toContain("Holding account 14100, 310.25: Line L9 of 2026-11-20 for 310.25 sits in holding account 14100. Which account does it belong to?");
  });
  it("Codex's second review: an amount left in a holding account, or a holding account that could not be checked, is not signed and is said", () => {
    const d = describeLink(claims({ kind: "workpapers" }), month({ workpapers: [...month().workpapers, paper("R05", "14100", "310.25", "310.25")], held: ["14100"], notEmpty: [{ account: "14100", balance: "310.25" }], holdingNotChecked: "The month's ledger lines could not be read, so holding accounts were not checked: the books did not answer" }));
    expect(d.lines).toContain("You sign 2 balances that agree with their documents:");
    expect(d.lines.indexOf("R05, account 14100: books 310.25, document 310.25. Difference 0.00.")).toBeGreaterThan(d.lines.indexOf("Not part of this signature, handed over as they are:"));
    expect(d.lines).toContain("Holding account 14100 is not empty (310.25), with no line of this month to ask about: an amount left from an earlier month. Handed over as an open item.");
    expect(d.lines).toContain("The month's ledger lines could not be read, so holding accounts were not checked: the books did not answer. Their balances are not part of this signature.");
  });

  it("lists each balance that will be signed, with books, document, items and difference", () => {
    const d = describeLink(claims({ kind: "workpapers" }), month());
    expect(d.title).toBe("Sign the workpapers: 2026-11, client madeup-hvac-2");
    expect(d.lines).toContain("You sign 2 balances that agree with their documents:");
    expect(d.lines).toContain("R01, account 10100: books 18250.40, document 18550.40, reconciling items -300.00 (Cheque 1042 not yet cleared). Difference 0.00.");
    expect(d.lines).toContain("R04, account 26100: books -9000.00, document -9000.00. Difference 0.00.");
  });

  it("names each break that is left out of the signature, with its amount", () => {
    const d = describeLink(claims({ kind: "workpapers" }), month());
    expect(d.lines).toContain("Not part of this signature, handed over as they are:");
    expect(d.lines).toContain("R03, account 21100: books -940.10, document -990.10. Difference 50.00 (break).");
    // The break is never listed as signed.
    const signedPart = d.lines.slice(d.lines.indexOf("You sign 2 balances that agree with their documents:"), d.lines.indexOf("Not part of this signature, handed over as they are:"));
    expect(signedPart.join("\n")).not.toContain("R03");
  });

  it("shows the AI preparer's own words, marked as its words, and the entries drafted", () => {
    const d = describeLink(claims({ kind: "workpapers" }), month());
    expect(d.lines).toContain(`What the AI preparer said (its words, not checked): "${SAID}"`);
    expect(d.lines).toContain("Entries drafted this month: none.");
  });

  it("a balance already signed, a draft or one whose books moved is not offered for signing", () => {
    const d = describeLink(claims({ kind: "workpapers" }), month({ workpapers: [
      paper("R01", "10100", "1.00", "1.00", { signedBy: "u-rev" }),
      paper("R04", "26100", "2.00", "2.00", { draft: true }),
      paper("R05", "14100", "3.00", "3.00", { booksMoved: true }),
      paper("R06", "14200", "4.00", "4.00"),
    ] }));
    expect(d.lines).toContain("You sign 1 balance that agrees with its document:");
    expect(d.lines.filter((l) => l.startsWith("R06"))).toHaveLength(1);
    expect(d.lines).toContain("Already signed: R01.");
    expect(d.lines).toContain("R04, account 26100: books 2.00, document 2.00. Difference 0.00 (a draft: a figure is only reported).");
    expect(d.lines).toContain("R05, account 14100: books 3.00, document 3.00. Difference 0.00 (the books moved since it was proved).");
  });

  it("uses the newest workpaper for each balance when one was proved again", () => {
    const d = describeLink(claims({ kind: "workpapers" }), month({ workpapers: [
      paper("R03", "21100", "-940.10", "-990.10", { difference: "50.00", status: "break" }),
      paper("R03", "21100", "-990.10", "-990.10", { id: "wp-R03-again" }),
    ] }));
    expect(d.lines).toContain("R03, account 21100: books -990.10, document -990.10. Difference 0.00.");
    expect(d.lines.join("\n")).not.toContain("Difference 50.00");
  });

  it("with no word from the AI preparer, says so rather than showing nothing", () => {
    const d = describeLink(claims({ kind: "workpapers" }), month({ said: undefined }));
    expect(d.lines).toContain("The AI preparer's words are not in the month's record.");
  });

  it("cuts a very long answer from the model", () => {
    const d = describeLink(claims({ kind: "workpapers" }), month({ said: "x".repeat(5000) }));
    const line = d.lines.find((l) => l.startsWith("What the AI preparer said"))!;
    expect(line.length).toBeLessThan(1200);
    expect(line).toContain("(cut)");
  });
});

describe("the approval pages show the entries", () => {
  it("the batch lists every entry waiting in it, with date, vendor, memo and each line", () => {
    const d = describeLink(claims({ kind: "batch" }), month({ proposals: [entry("p1", "PENDING_APPROVAL"), entry("p2", "COMMITTED"), entry("p3", "PENDING_APPROVAL", "exception")] }));
    expect(d.title).toBe("Approve the month's entries: 2026-11, client madeup-hvac-2");
    expect(d.lines).toContain("1 entry waits in this batch:");
    expect(d.lines).toContain("p1, 2026-11-21, Sample Fuel Stop, Fuel: 51100 50.00, 21100 -50.00 (USD).");
    expect(d.lines.join("\n")).not.toContain("p2,");
    expect(d.lines.join("\n")).not.toContain("p3,");
  });

  it("one held-back entry shows that entry and why it was held back", () => {
    const held = { ...entry("p3", "PENDING_APPROVAL", "exception"), exceptionReasons: ["over_limit"] as Proposal["exceptionReasons"] };
    const d = describeLink(claims({ kind: "exception", proposalId: "p3" }), month({ proposals: [entry("p1", "PENDING_APPROVAL"), held] }));
    expect(d.title).toBe("One entry held back: 2026-11, client madeup-hvac-2");
    expect(d.lines).toContain("p3, 2026-11-21, Sample Fuel Stop, Fuel: 51100 50.00, 21100 -50.00 (USD).");
    expect(d.lines).toContain("Held back because: over_limit.");
    expect(d.lines.join("\n")).not.toContain("p1,");
  });

  // Step 22: one screen, two faces. The page draws each entry with the same card as the month screen in the chat,
  // so the page gets each entry as the same fields the chat screen gets.
  it("the batch also gives each entry as the month screen's fields, amount added in code", () => {
    const d = describeLink(claims({ kind: "batch" }), month({ proposals: [entry("p1", "PENDING_APPROVAL"), entry("p2", "COMMITTED")] }));
    expect(d.entries).toEqual([{ id: "p1", date: "2026-11-21", memo: "Fuel", vendor: "Sample Fuel Stop", amount: "50.00", currency: "USD", lane: "batch", reasons: [], duplicateOf: null, rule: "C1", lines: [{ account: "51100", amount: "50.00" }, { account: "21100", amount: "-50.00" }] }]);
  });
  it("a held-back entry gives its fields with its reasons in words; signing gives no entries", () => {
    const held = { ...entry("p3", "PENDING_APPROVAL", "exception"), exceptionReasons: ["over_limit"] as Proposal["exceptionReasons"] };
    expect(describeLink(claims({ kind: "exception", proposalId: "p3" }), month({ proposals: [held] })).entries).toEqual([expect.objectContaining({ id: "p3", lane: "exception", reasons: ["over limit"] })]);
    expect(describeLink(claims({ kind: "workpapers" }), month()).entries).toEqual([]);
  });

  // Step 24, F-20: the page showed only the AI's version of a receipt, and account codes without names.
  it("each entry comes with its own document, who sent it and the accounts' names", () => {
    const p1 = entry("p1", "PENDING_APPROVAL");
    p1.entry.evidenceIds = ["doc_7"];
    const documents = [{ documentId: "doc_7", name: "fuel.jpg", sha256: "a".repeat(64), from: "Sample Owner (client)" }, { documentId: "doc_8", name: "other.jpg", sha256: "b".repeat(64), from: null }];
    const d = describeLink(claims({ kind: "batch" }), month({ proposals: [p1], documents, accounts: { "51100": "Fuel", "21100": "Company card" } }));
    expect(d.entries[0]!.documents).toEqual([{ name: "fuel.jpg", sha256: "a".repeat(64), from: "Sample Owner (client)" }]);
    expect(d.entries[0]!.lines).toEqual([{ account: "51100", amount: "50.00", name: "Fuel" }, { account: "21100", amount: "-50.00", name: "Company card" }]);
  });
  it("an entry with no document, or whose document is not on record, says it has none, and an unknown account says so", () => {
    const p2 = entry("p2", "PENDING_APPROVAL");
    p2.entry.evidenceIds = ["doc_gone"];
    const d = describeLink(claims({ kind: "batch" }), month({ proposals: [entry("p1", "PENDING_APPROVAL"), p2], documents: [], accounts: { "51100": "Fuel" } }));
    expect(d.entries.map((e) => e.documents)).toEqual([[], []]);
    expect(d.entries[0]!.lines[1]!.name).toBe("name not found");
  });

  it("an entry the link names that is not in the month says so", () => {
    const d = describeLink(claims({ kind: "exception", proposalId: "p9" }), month());
    expect(d.lines).toContain("Entry p9 is not in this month's record. Do not approve; tell us.");
  });
});

// Step 24 (founder's decision, 18 December 2026): every entry records who reported the fact behind it, and the page
// says so beside the entry. The line does not start with the entry's ID and a comma, because the page hides those
// lines when it draws the entry as a card (web/screens/approve), and this one must still be read.
describe("who reported each entry", () => {
  const reported = (id: string, by: string, lane: Proposal["lane"] = "batch") => ({ ...entry(id, "PENDING_APPROVAL", lane), reportedBy: by });
  const reporters = { "u-rev-2": "Sample Reviewer (reviewer)", "u-gone": "someone no longer in the firm" };

  it("an entry a person reported says who, by name and roles; one nobody reported says nothing more", () => {
    const without = describeLink(claims({ kind: "batch" }), month({ proposals: [entry("p1", "PENDING_APPROVAL"), entry("p2", "PENDING_APPROVAL")] }));
    const d = describeLink(claims({ kind: "batch" }), month({ proposals: [reported("p1", "u-rev-2"), entry("p2", "PENDING_APPROVAL")], reporters }));
    expect(d.lines).toEqual([...without.lines.slice(0, 2), "Entry p1. Reported by Sample Reviewer (reviewer).", ...without.lines.slice(2)]);
    expect(d.lines.filter((l) => l.includes("Reported by"))).toEqual(["Entry p1. Reported by Sample Reviewer (reviewer)."]);
    expect(d.lines.some((l) => l.startsWith("p1, ") && l.includes("Reported"))).toBe(false);
    expect(d.entries).toEqual(without.entries.map((e) => ({ ...e })));
  });
  it("a held-back entry says who reported it too, and a reporter no longer in the firm is named so", () => {
    const d = describeLink(claims({ kind: "exception", proposalId: "p3" }), month({ proposals: [reported("p3", "u-gone", "exception")], reporters }));
    expect(d.lines).toContain("Entry p3. Reported by someone no longer in the firm.");
  });
  it("a reporter the app did not name is not given a name the page made up", () => {
    const d = describeLink(claims({ kind: "batch" }), month({ proposals: [reported("p1", "u-unnamed")] }));
    expect(d.lines).toContain("Entry p1. Reported by a person whose name was not looked up.");
  });
});
