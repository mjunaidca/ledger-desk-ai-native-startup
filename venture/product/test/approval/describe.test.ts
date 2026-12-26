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

// A second reading, 25 December 2026: the door had found more than the page showed.
describe("the page for one entry shows everything the approval counts for", () => {
  const subject = "document:abc";
  const p: Proposal = { ...entry("prop_1", "PENDING_APPROVAL", "exception"), forReviewer: { ownDecision: true, notes: ["A guess"], part: { n: 1, of: 2 } },
    possibleDuplicates: [{ where: "books", ref: "E1", date: "2026-11-20", amount: "50.00", memo: "slip" }, { where: "books", ref: "E2", date: "2026-11-22", amount: "50.00", memo: "BILL 4471" }],
    categoryChange: { where: "books", ref: "E0", date: "2026-10-05", memo: "Fuel", from: ["62100"], to: ["51100"] } };
  p.entry = { ...p.entry, subject };
  const other = { ...entry("prop_2", "APPROVED", "exception"), forReviewer: { ownDecision: true, notes: [], part: { n: 2, of: 2 } } };
  other.entry = { ...other.entry, subject: `${subject}#2`, memo: "The second half" };
  const stranger = { ...entry("prop_3", "PENDING_APPROVAL", "exception"), forReviewer: { ownDecision: true, notes: [], part: { n: 2, of: 2 } } };
  stranger.entry = { ...stranger.entry, subject: "document:abcd#2", memo: "Another paper" };
  const text = describeLink(claims({ kind: "exception", proposalId: "prop_1" }), month({ proposals: [p, other, stranger] })).lines.join("\n");
  it.each(["slip", "BILL 4471", "last time this vendor was under 62100", "number 2, approved: prop_2", "The second half", "A guess"])("%s", (words) => expect(text).toContain(words));
  it("PART: when the rest of the set was never drafted, the page says so before anything else", () => {
    const alone = describeLink(claims({ kind: "exception", proposalId: "prop_1" }), month({ proposals: [p, stranger] })).lines.join("\n");
    expect(alone).toContain("1 of this document's 2 entries is missing: nothing of this document can be approved until the rest is here");
    expect(text).not.toContain("missing");
  });
  it("and nothing of another document's set", () => expect(text).not.toContain("Another paper"));
  // The page hides lines that begin with an entry's ID and a comma, because the card shows those.
  it("on lines that the page does not hide", () => expect(text.split("\n").filter((l) => /^prop_\d, /.test(l))).toHaveLength(1));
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

  // The founder, 19 December 2026, on staging: the note ended "… (cut)", so the reviewer could not read what the AI
  // said last. The page now folds the note away instead; its words are never shortened.
  it("never cuts the model's answer, however long", () => {
    const long = `${"The bank line of 3 November is in the books twice. ".repeat(100)}Last sentence.`;
    const d = describeLink(claims({ kind: "workpapers" }), month({ said: long }));
    expect(d.lines).toContain(`What the AI preparer said (its words, not checked): "${long}"`);
    expect(d.lines.join("\n")).not.toContain("(cut)");
  });
});

// The founder, 19 December 2026, on staging: "Signing page is a wall of text. Make it: a table of balances to sign
// (code, account, books, document, difference), a separate 'handed over, not signed' box (breaks + open questions),
// the AI's note collapsed and NOT cut off, then the button." The page draws these parts; the words are unchanged.
describe("the signing page in parts: a table to sign, what is handed over, the AI's note", () => {
  const accounts = { "10100": "Operating bank account", "21100": "Company card", "26100": "Vehicle loan", "14100": "Processor clearing" };
  const question = { lineId: "L9", date: "2026-11-20", account: "14100", amount: "310.25", question: "Line L9 of 2026-11-20 for 310.25 sits in holding account 14100. Which account does it belong to?" };

  it("each balance signed is one row: code, account and its name, books, document, difference, and its reconciling items", () => {
    const d = describeLink(claims({ kind: "workpapers" }), month({ accounts }));
    expect(d.signing?.toSign).toEqual([
      { recon: "R01", account: "10100", name: "Operating bank account", books: "18250.40", document: "18550.40", difference: "0.00", items: ["-300.00 (Cheque 1042 not yet cleared)"], why: null },
      { recon: "R04", account: "26100", name: "Vehicle loan", books: "-9000.00", document: "-9000.00", difference: "0.00", items: [], why: null },
    ]);
  });

  it("breaks, held holding accounts, open questions and other open items are handed over apart, each with why", () => {
    const d = describeLink(claims({ kind: "workpapers" }), month({
      accounts,
      workpapers: [...month().workpapers, paper("R05", "14100", "310.25", "310.25"), paper("R06", "14200", "4.00", "4.00", { booksMoved: true })],
      openQuestions: [question],
      notEmpty: [{ account: "14100", balance: "310.25" }],
      holdingNotChecked: "The month's ledger lines could not be read, so holding accounts were not checked: the books did not answer",
    }));
    expect(d.signing?.toSign.map((r) => r.recon)).toEqual(["R01", "R04"]);
    expect(d.signing?.handedOver.balances).toEqual([
      { recon: "R03", account: "21100", name: "Company card", books: "-940.10", document: "-990.10", difference: "50.00", items: [], why: "break" },
      { recon: "R05", account: "14100", name: "Processor clearing", books: "310.25", document: "310.25", difference: "0.00", items: [], why: "a holding account that is not settled" },
      { recon: "R06", account: "14200", name: "name not found", books: "4.00", document: "4.00", difference: "0.00", items: [], why: "the books moved since it was proved" },
    ]);
    expect(d.signing?.handedOver.questions).toEqual(["Holding account 14100, 310.25: Line L9 of 2026-11-20 for 310.25 sits in holding account 14100. Which account does it belong to?"]);
    expect(d.signing?.handedOver.notes).toEqual([
      "Holding account 14100 is not empty (310.25), with no line of this month to ask about: an amount left from an earlier month. Handed over as an open item.",
      "The month's ledger lines could not be read, so holding accounts were not checked: the books did not answer. Their balances are not part of this signature.",
    ]);
  });

  it("step 26: the page lists every open item the reviewer answers for, as the month counts them", () => {
    const d = describeLink(claims({ kind: "workpapers" }), month({
      accounts,
      workpapers: [...month().workpapers, paper("R05", "14100", "310.25", "310.25")],
      openQuestions: [question],
      proposals: [entry("p1", "FAILED"), entry("p2", "COMMITTED"), { ...entry("p3", "FAILED"), month: "2026-10" }],
    }));
    expect(d.signing?.openItems.every((i) => /^[0-9a-f]{16}$/.test(i.mark))).toBe(true);
    expect(d.signing?.openItems.map(({ key, what }) => ({ key, what }))).toEqual([
      { key: "R03", what: "R03, account 21100 Company card: the books and the document differ by 50.00" },
      { key: "R05", what: "R05, account 14100 Processor clearing: not part of this signature, 1 line nobody has placed" },
      { key: "entry:p1", what: "Entry p1: approved, and not in the books" },
    ]);
  });

  it("a balance with no document, or a document from another month, says so in its row", () => {
    const d = describeLink(claims({ kind: "workpapers" }), month({ workpapers: [
      paper("R08", "23100", "-1200.00", "", { document: undefined, status: "missing_document" }),
      paper("R09", "24100", "-388.15", "-388.15", { document: { id: "doc-R09", asOf: "2026-10-31", pulledAt: "2026-12-02T10:00:00.000Z", balance: "-388.15", fingerprint: "sha256:x", origin: "observed" } }),
    ] }));
    expect(d.signing?.toSign).toEqual([]);
    expect(d.signing?.handedOver.balances).toEqual([
      { recon: "R08", account: "23100", name: null, books: "-1200.00", document: null, difference: "0.00", items: [], why: "no document" },
      { recon: "R09", account: "24100", name: null, books: "-388.15", document: "-388.15", difference: "0.00", items: [], why: "the document is dated 2026-10-31, not in 2026-11" },
    ]);
  });

  it("the AI's note comes whole, apart from the rest, so the page can fold it away; none on record is null", () => {
    const long = `${"x".repeat(5000)} the end`;
    expect(describeLink(claims({ kind: "workpapers" }), month({ said: long })).signing?.said).toBe(long);
    expect(describeLink(claims({ kind: "workpapers" }), month({ said: undefined })).signing?.said).toBeNull();
    expect(describeLink(claims({ kind: "workpapers" }), month({ said: "   " })).signing?.said).toBeNull();
  });

  it("keeps what is already signed and the entries drafted", () => {
    const d = describeLink(claims({ kind: "workpapers" }), month({
      workpapers: [paper("R01", "10100", "1.00", "1.00", { signedBy: "u-rev" }), paper("R04", "26100", "2.00", "2.00")],
      proposals: [entry("p1", "COMMITTED"), { ...entry("p2", "COMMITTED"), month: "2026-10" }],
    }));
    expect(d.signing?.alreadySigned).toEqual(["R01"]);
    expect(d.signing?.drafted).toBe("Entries drafted this month: 1 (p1 COMMITTED).");
  });

  it("nothing the page showed as lines is lost: every balance is in the table or handed over, never both", () => {
    const m = month({ accounts, workpapers: [...month().workpapers, paper("R05", "14100", "310.25", "310.25")], openQuestions: [question] });
    const d = describeLink(claims({ kind: "workpapers" }), m);
    const inLines = d.lines.filter((l) => /^R\d\d, account /.test(l)).map((l) => l.slice(0, 3)).sort();
    const signed = d.signing!.toSign.map((r) => r.recon);
    const over = d.signing!.handedOver.balances.map((r) => r.recon);
    expect([...signed, ...over].sort()).toEqual(inLines);
    expect(signed.filter((r) => over.includes(r))).toEqual([]);
    // The count the lines give is the table's.
    expect(d.lines).toContain(`You sign ${signed.length} balances that agree with their documents:`);
  });

  it("approving and rejecting pages have no signing part: they keep their entries and lines", () => {
    expect(describeLink(claims({ kind: "batch" }), month({ proposals: [entry("p1", "PENDING_APPROVAL")] })).signing).toBeUndefined();
    expect(describeLink(claims({ kind: "exception", proposalId: "p9" }), month()).signing).toBeUndefined();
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

  // 19 December 2026: the note is folded on the batch page too, as on the signing page, so the page needs it apart.
  it("the batch page carries the AI's note whole, apart from its lines, for the page to fold", () => {
    const said = `${"A long note. ".repeat(200)}The last words.`;
    const d = describeLink(claims({ kind: "batch" }), month({ proposals: [entry("p1", "PENDING_APPROVAL")], said }));
    expect(d.said).toBe(said.trim());
    expect(describeLink(claims({ kind: "batch" }), month({ proposals: [entry("p1", "PENDING_APPROVAL")], said: undefined })).said).toBeNull();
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
// Codex's review of the new design, 25 December 2026, finding 2: the page listed every entry waiting now, and the touch
// covered only the ones the link was made for.
describe("the page shows exactly what the link's touch decides", () => {
  const all = ["A", "B", "C"].map((id) => ({ ...entry(id, "PENDING_APPROVAL"), payloadHash: `hash-${id}` }));
  const linked = { A: "hash-A", B: "hash-B" };
  it("an entry that arrived after the link was made is not listed, and the page says it is asked about separately", () => {
    const d = describeLink(claims({ kind: "batch" }), month({ proposals: all, linked }));
    expect(d.entries.map((e) => e.id)).toEqual(["A", "B"]);
    expect(d.lines[0]).toBe("2 entries wait in this batch:");
    expect(d.lines.join("\n")).not.toContain("C, ");
    expect(d.lines).toContain("1 more entry arrived after this link was made. It is not part of this decision, and you are asked about it by itself.");
  });
  it("an entry of the link that is decided already is not listed, and the page says how many", () => {
    const d = describeLink(claims({ kind: "batch" }), month({ proposals: [{ ...all[0]!, state: "APPROVED" as const }, all[1]!], linked }));
    expect(d.entries.map((e) => e.id)).toEqual(["B"]);
    expect(d.lines).toContain("1 entry of this link is decided already and is not part of this decision.");
  });
  it("an entry that is not as it was when the link was made is not listed as part of it", () => {
    const d = describeLink(claims({ kind: "batch" }), month({ proposals: [all[0]!, { ...all[1]!, payloadHash: "another" }], linked }));
    expect(d.entries.map((e) => e.id)).toEqual(["A"]);
  });
  it("a balance that came to agree after the signing link was made is not in the signature, and says why", () => {
    const d = describeLink(claims({ kind: "workpapers" }), month({ linked: { "wp-R01": "x" } }));
    expect(d.signing!.toSign.map((r) => r.recon)).toEqual(["R01"]);
    expect(d.signing!.handedOver.balances.find((r) => r.recon === "R04")?.why).toBe("it came to agree after this link was made");
    expect(d.lines[0]).toBe("You sign 1 balance that agrees with its document:");
  });
});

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

// Design round 2 (25 December 2026): the chat told the reviewer that a vendor's category changed; the page they decide on did not.
describe("a vendor that was under another category last time", () => {
  const change = { where: "books" as const, ref: "e-1", date: "2026-10-05", memo: "Brakes", from: ["51000", "66400"], to: ["51100"] };
  const accounts = { "51000": "Job materials", "51100": "Vehicle fuel", "21100": "Company card" };
  it("is marked on its card, for a batch and for one held back, with the account's name where it is known", () => {
    const m = month({ proposals: [{ ...entry("p1", "PENDING_APPROVAL"), categoryChange: change }, entry("p2", "PENDING_APPROVAL"), { ...entry("p3", "PENDING_APPROVAL", "exception"), categoryChange: change }], accounts });
    const told = { date: "2026-10-05", memo: "Brakes", accounts: ["51000 Job materials", "66400"] };
    expect(describeLink(claims({ kind: "batch" }), m).entries.map((e) => e.lastTime)).toEqual([told, undefined]);
    expect(describeLink(claims({ kind: "exception", proposalId: "p3" }), m).entries[0]?.lastTime).toEqual(told);
  });
  it("another client's entry never reaches the page, mark or no mark", () => {
    const other = { ...entry("p9", "PENDING_APPROVAL"), clientId: "madeup-hvac-3", categoryChange: change };
    expect(describeLink(claims({ kind: "batch" }), month({ proposals: [other], accounts })).entries).toEqual([]);
    expect(describeLink(claims({ kind: "exception", proposalId: "p9" }), month({ proposals: [other], accounts })).entries).toEqual([]);
  });
});
