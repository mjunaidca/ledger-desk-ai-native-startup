// @ts-nocheck: React lives in web/, whose own tsconfig checks the page; this file only renders it in Node.
// The founder, 19 December 2026, on staging: "Signing page is a wall of text. Make it: a table of balances to sign
// (code, account, books, document, difference), a separate 'handed over, not signed' box (breaks + open questions),
// the AI's note collapsed and NOT cut off, then the button." Rendered for real, as the entry card's test does.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "../../web/node_modules/react";
import { renderToStaticMarkup } from "../../web/node_modules/react-dom/server";
import { describe, expect, it } from "vitest";
import { SaidNote, SigningParts } from "../../web/screens/approve/Signing";
import { describeLink, type MonthRead } from "../../src/approval/describe";
import type { LinkClaims } from "../../src/approval/link";
import type { Workpaper } from "../../src/prove/types";

const meta = { source: "native-postgres", readAt: "2026-12-14T09:15:00.000Z" } as unknown as Workpaper["bookRead"];
const paper = (recon: Workpaper["recon"], account: string, books: string, doc: string, over: Partial<Workpaper> = {}): Workpaper => ({
  id: `wp-${recon}`, clientId: "madeup-hvac-2", month: "2026-11", recon, account, bookBalance: books, bookRead: meta,
  document: { id: `doc-${recon}`, asOf: "2026-11-30", pulledAt: "2026-12-02T10:00:00.000Z", balance: doc, fingerprint: "sha256:x", origin: "observed" },
  reconcilingItems: [], difference: "0.00", status: "proved", draft: false, booksMoved: false, ruleIds: [], rulebookVersion: "v1", preparedBy: "ai-madeup-hvac-2", ...over,
});
const claims: LinkClaims = { reviewerId: "u-rev", firmId: "firm-1", clientId: "madeup-hvac-2", month: "2026-11", target: { kind: "workpapers" }, payloadHash: "h", expiresAt: 0 };
const LONG = `${"The bank line of 3 November is in the books twice, as L1 and L1-again. ".repeat(40)}This is the last sentence.`;
const month: MonthRead = {
  workpapers: [
    paper("R01", "10100", "18250.40", "18550.40", { reconcilingItems: [{ date: "2026-11-28", amount: "-300.00", memo: "Cheque 1042 not yet cleared", ageDays: 2 }] }),
    paper("R03", "21100", "-940.10", "-990.10", { difference: "50.00", status: "break" }),
    paper("R04", "26100", "-9000.00", "-9000.00"),
    paper("R05", "14100", "310.25", "310.25"),
  ],
  proposals: [],
  said: LONG,
  accounts: { "10100": "Operating bank account", "21100": "Company card", "26100": "Vehicle loan", "14100": "Processor clearing" },
  openQuestions: [{ lineId: "L9", date: "2026-11-20", account: "14100", amount: "310.25", question: "Line L9 of 2026-11-20 for 310.25 sits in holding account 14100. Which account does it belong to?" }],
};
const d = describeLink(claims, month);
const html = renderToStaticMarkup(createElement(SigningParts, { s: d.signing }));
const part = (from: string, to: string) => html.slice(html.indexOf(from), to ? html.indexOf(to) : undefined);
const toSign = part('aria-labelledby="to-sign"', 'aria-labelledby="handed-over"');
const handedOver = part('aria-labelledby="handed-over"', "<details");

describe("the signing page in parts", () => {
  it("a table of the balances signed: code, account and name, books, document, difference, with its reconciling items", () => {
    expect(toSign).toContain("<table");
    for (const h of ["Code", "Account", "Books", "Document", "Difference"]) expect(toSign).toContain(`>${h}</th>`);
    for (const t of ["R01", "10100 Operating bank account", "18250.40", "18550.40", "-300.00 (Cheque 1042 not yet cleared)", "R04", "26100 Vehicle loan", "-9000.00"]) expect(toSign).toContain(t);
    expect(toSign).toContain("You sign 2 balances that agree with their documents");
  });

  it("breaks and open questions are in their own box, never in the table signed", () => {
    expect(handedOver).toContain("Handed over, not signed");
    for (const t of ["R03", "21100 Company card", "-990.10", "50.00", "break", "R05", "a holding account that is not settled", "Which account does it belong to?"]) expect(handedOver).toContain(t);
    for (const t of ["R03", "R05", "Company card", "Which account"]) expect(toSign).not.toContain(t);
  });

  it("step 26: each open item has its own box for what happens to it, named by the item, inside the part not signed", () => {
    const boxes = [...handedOver.matchAll(/<label[^>]*for="([^"]+)"[^>]*>(.*?)<\/label><textarea[^>]*id="([^"]+)"/g)];
    expect(boxes.map((b) => b[1])).toEqual(["outcome-R03", "outcome-R05"]);
    for (const b of boxes) expect(b[1]).toBe(b[3]);
    expect(boxes[0]![2]).toContain("differ by 50.00");
    expect(handedOver).toContain("Write what happens to each open item. You can sign once every box is filled.");
    expect(toSign).not.toContain("<textarea");
  });
  it("step 26: with nothing open there is no box and no instruction", () => {
    const none = renderToStaticMarkup(createElement(SigningParts, { s: { ...d.signing!, handedOver: { balances: [], questions: [], notes: [] }, openItems: [] } }));
    expect(none).not.toContain("<textarea");
    expect(none).not.toContain("Write what happens");
  });

  it("the AI's note is folded away, labelled as its own words, and whole: never cut", () => {
    expect(html).toMatch(/<details[^>]*>\s*<summary[^>]*>What the AI preparer said \(its words, not checked\)<\/summary>/);
    expect(html).not.toMatch(/<details[^>]*\bopen\b/);
    expect(html).toContain("This is the last sentence.");
    expect(html).not.toContain("(cut)");
  });

  it("in this order: the table, the box, the note; and the button comes after them on the page", () => {
    const at = [html.indexOf('aria-labelledby="to-sign"'), html.indexOf('aria-labelledby="handed-over"'), html.indexOf("<details")];
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    const main = readFileSync(join(import.meta.dirname, "../../web/screens/approve/main.tsx"), "utf8");
    expect(main.indexOf("<SigningParts")).toBeGreaterThan(-1);
    expect(main.indexOf("<SigningParts")).toBeLessThan(main.indexOf('<button id="go"'));
  });

  it("nothing the lines said is lost: every balance, question, signed balance and the drafted count is on the page", () => {
    const more = describeLink(claims, { ...month, workpapers: [...month.workpapers, paper("R06", "14200", "4.00", "4.00", { signedBy: "u-rev" })], notEmpty: [{ account: "14100", balance: "310.25" }] });
    const page = renderToStaticMarkup(createElement(SigningParts, { s: more.signing }));
    for (const r of more.lines.flatMap((l) => l.match(/^R\d\d/) ?? [])) expect(page).toContain(r);
    expect(page).toContain("Already signed: R06.");
    expect(page).toContain("Holding account 14100 is not empty (310.25)");
    expect(page).toContain("Entries drafted this month: none.");
  });

  it("with no note on record, says so instead of an empty fold", () => {
    const none = renderToStaticMarkup(createElement(SigningParts, { s: describeLink(claims, { ...month, said: undefined }).signing }));
    expect(none).not.toContain("<details");
    expect(none).toContain("The AI preparer&#x27;s words are not in the month&#x27;s record.");
  });

  it("the batch page's note is folded the same way, whole (19 December 2026)", () => {
    const folded = renderToStaticMarkup(createElement(SaidNote, { said: LONG }));
    expect(folded).toContain("<details");
    expect(folded).not.toContain("<details open");
    expect(folded).toContain("This is the last sentence.");
    expect(folded).not.toContain("(cut)");
    expect(renderToStaticMarkup(createElement(SaidNote, { said: null }))).toContain("The AI preparer&#x27;s words are not in the month&#x27;s record.");
  });

  // The founder on staging, 19 December 2026: 'R27 says "journal-register name not found". It needs a proper name,
  // such as "Journal register".' R27 checks the journal register, which is not an account on the trial balance.
  it("R27 is named the journal register, not an account code with no name", () => {
    const r27 = describeLink(claims, { ...month, workpapers: [paper("R27", "journal-register", "0.00", "0.00")] });
    const cell = renderToStaticMarkup(createElement(SigningParts, { s: r27.signing }));
    expect(cell).toContain("Journal register");
    expect(cell).not.toContain("name not found");
    expect(cell).not.toContain("journal-register");
    expect(r27.lines.join("\n")).not.toContain("account journal-register");
  });
});

