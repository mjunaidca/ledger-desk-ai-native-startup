import { describe, expect, it } from "vitest";
import { score } from "../../evals/privacy/score";
import { cleaner, FILTER_DOWN, maskDocument } from "../../src/privacy/clean";
import { mask, merge } from "../../src/privacy/mask";
import { fixedFormats } from "../../src/privacy/rules";

const hide = (t: string) => mask(t, fixedFormats(t));

describe("fixed formats", () => {
  it.each([
    ["Call (305) 555-0142 now", "Call [PRIVATE_PHONE] now"],
    ["call 786.555.0133.", "call [PRIVATE_PHONE]."],
    ["Tel +47 55 55 01 23", "Tel [PRIVATE_PHONE]"],
    ["to l.farrow@example.com.", "to [PRIVATE_EMAIL]."],
    ["social 900-55-0143", "social [ACCOUNT_NUMBER]"],
    ["CARD 4000 0000 0000 0002", "CARD [ACCOUNT_NUMBER]"],
    ["ACCT 5512009837 760.00", "ACCT [ACCOUNT_NUMBER] 760.00"],
  ])("hides %s", (from, to) => expect(hide(from)).toBe(to));
  it.each(["Paid $1,280.00 on 12/03/2026", "Invoice INV-2041, qty 100", "TOTAL 4,850.00", "2026-12-22", "Paid 45,000 for October"])("leaves %s", (t) => expect(hide(t)).toBe(t));
});
describe("hiding", () => {
  it("joins marks that overlap, so no half is left", () => {
    expect(mask("Ana Ruiz 55", [{ label: "private_person", start: 0, end: 5 }, { label: "private_person", start: 4, end: 8 }])).toBe("[PRIVATE_PERSON] 55");
    expect(merge([{ label: "private_phone", start: 0, end: 4 }, { label: "account_number", start: 1, end: 9 }])).toEqual([{ label: "account_number", start: 0, end: 9 }]);
  });
  it("refuses a mark outside the text", () => expect(() => mask("ab", [{ label: "secret", start: 1, end: 5 }])).toThrow());
});
describe("the scorer", () => {
  const t = { line: 1, shape: "message", group: "g", text: "Paid Ana Ruiz at Garcia Tile", find: [{ kind: "private_person", start: 5, end: 13 }], keep: [{ kind: "business", start: 17, end: 28 }] };
  it("counts half a name as missed", () => {
    const r = score([t], [[{ label: "private_person", start: 5, end: 8 }]]);
    expect(r.found).toEqual({ found: 0, of: 1 });
    expect(r.missed[0]).toMatchObject({ piece: "Ana Ruiz", partly: true });
  });
  it("counts a hidden business as a mistake", () => {
    const r = score([t], [[{ label: "private_person", start: 5, end: 13 }, { label: "private_person", start: 17, end: 28 }]]);
    expect(r.found.found).toBe(1);
    expect(r.wrong[0]).toMatchObject({ piece: "Garcia Tile", on: "business" });
    expect(r.kept.business).toEqual({ hidden: 1, of: 1 });
  });
});

describe("the books keep working (found by the second set of texts, 22 December 2026)", () => {
  it.each(["Did we book account 6100 for November?", "Move it to account 51000", "accounts 14900 and 51000"])("a code from the client's chart stays: %s", async (t) => {
    expect(await cleaner(async () => [])("typed", t)).toEqual({ ok: true, text: t });
  });
  it("an amount stays, even when the filter marks it as a password", async () => {
    const t = "AUTH / $88.20 / 1,020.00";
    expect(await cleaner(async () => [{ label: "secret", start: 7, end: 13 }, { label: "secret", start: 16, end: 24 }])("typed", t)).toEqual({ ok: true, text: t });
  });
});

describe("a document for the search index", () => {
  const text = `Bill to\r\n9182 Fennimarsh Loop,\r\nMesa\r\n\r\n${"Fuel 40.00\n".repeat(400)}\n\nCall (480) 555-0191\n`;
  it("keeps every line where it was, when a hidden piece runs over two lines too", async () => {
    const start = text.indexOf("9182");
    const seen: number[] = [];
    const out = await maskDocument(cleaner(async (t) => (seen.push(t.length), t.startsWith("Bill") ? [{ label: "private_address", start, end: text.indexOf("Mesa") + 4 }] : [])), text);
    expect(out.split(/\r?\n/)).toHaveLength(text.split(/\r?\n/).length);
    expect(out).not.toMatch(/Fennimarsh|Mesa|555-0191/);
    expect(seen.length).toBeGreaterThan(1);
  });
  it("throws when the check can't answer", async () => {
    await expect(maskDocument(cleaner(async () => { throw new Error("stopped"); }), text)).rejects.toThrow(FILTER_DOWN);
  });
});

describe("found by the second review (Codex, 22 December 2026)", () => {
  it.each([["call her on 555 0142", "call her on [PRIVATE_PHONE]"], ["Invoice 555 0142 paid", "Invoice 555 0142 paid"], ["Move it to account 51000 450 for October", "Move it to account 51000 450 for October"], ["account 7719 0042", "account [ACCOUNT_NUMBER]"]])("%s", (t, out) => expect(hide(t)).toBe(out));
});
