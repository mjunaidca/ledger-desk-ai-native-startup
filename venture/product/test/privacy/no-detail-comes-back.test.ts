// Compares today's privacy step with the one of 23 December 2026, on the same marks. A detail that the old one hid must never show
// now. The texts are every made-up text of evals/privacy, and sentences put together here from parts, each with the marks a filter
// could give: the detail alone, half of it, and more than it. It says nothing about details that neither version hides.
import { describe, expect, it } from "vitest";
import { parse } from "../../evals/privacy/texts";
import { toHide, type Use } from "../../src/privacy/clean";
import type { Label, Span } from "../../src/privacy/mask";
import { hidOn23December } from "./version-23-december";

// Read by Vite, because the tests run where there are no files.
const TEXTS = (import.meta as unknown as { glob(p: string, o: object): Record<string, string> }).glob("../../evals/privacy/texts*.txt", { query: "?raw", import: "default", eager: true });
const USES: readonly Use[] = ["typed", "question", "names_too"];
interface Detail { start: number; end: number; label: Label }
const covered = (length: number, spans: readonly Span[]) => { const c = new Uint8Array(length); for (const s of spans) c.fill(1, s.start, s.end); return c; };
/** The characters of the detail, letters and digits only, that the old version hid and today's shows. */
function back(text: string, detail: Detail, marks: readonly Span[]): string[] {
  return USES.flatMap((use) => {
    const [was, now] = [covered(text.length, hidOn23December(use, text, marks)), covered(text.length, toHide(use, text, marks))];
    let shown = "";
    for (let i = detail.start; i < detail.end; i++) if (was[i] && !now[i] && /[\p{L}\d]/u.test(text[i]!)) shown += text[i];
    return shown ? [`${use}: ${JSON.stringify(text)} marked ${marks.map((m) => `${m.label} "${text.slice(m.start, m.end)}"`).join(", ")} shows ${shown}`] : [];
  });
}
/** The marks a filter could give for one detail: exact, without its first or last word, with one or two words more on either side, and its line. */
function marksFor(text: string, d: Detail): Span[] {
  const words = [...text.matchAll(/\S+/gu)].map((m) => ({ start: m.index, end: m.index + m[0].length }));
  const [first, last] = [words.findIndex((w) => w.end > d.start), words.findLastIndex((w) => w.start < d.end)];
  const out = new Map<string, Span>();
  const add = (start: number, end: number) => { if (end > start) out.set(`${start}-${end}`, { label: d.label, start, end }); };
  add(d.start, d.end);
  if (last > first) add(words[first + 1]!.start, d.end), add(d.start, words[last - 1]!.end);
  for (const [l, r] of [[0, 1], [0, 2], [1, 0], [2, 0], [1, 1]] as const) add(l ? words[Math.max(0, first - l)]!.start : d.start, r ? words[Math.min(words.length - 1, last + r)]!.end : d.end);
  add(text.lastIndexOf("\n", d.start - 1) + 1, (text.indexOf("\n", d.end) + text.length + 1) % (text.length + 1) || text.length);
  return [...out.values()];
}
const all = (text: string, d: Detail) => marksFor(text, d).flatMap((m) => back(text, d, [m]));

describe("a detail that the version of 23 December hid is hidden today too", () => {
  it("reads all six files", () => expect(Object.keys(TEXTS).length).toBe(6));
  it.each(Object.keys(TEXTS))("in %s, whatever the filter marks around it", (file) => {
    const found = TEXTS[file]!.split("\n").flatMap((l, i) => (l.trim() && !l.startsWith("#") ? [parse(l, i + 1)] : [])).flatMap((t) => t.find.flatMap((f) => all(t.text, { start: f.start, end: f.end, label: f.kind as Label })));
    expect(found.slice(0, 40)).toEqual([]);
  }, 60_000);

  const say = (before: string, piece: string, after: string, label: Label) => all(before + piece + after, { start: before.length, end: before.length + piece.length, label });
  it("a person's name, beside every kind of word a business could have", () => {
    const names = ["Mira", "Mira Hollis", "Dana Steel", "Priya Glass", "Omar Reyes", "Joe Market"];
    const before = ["", "Call ", "ACH ", "CARD PURCHASE ", "VISA ", "POS DEBIT 4417 ", "CHECK 1206 ", "ZELLE TO ", "PAYROLL ", "Customer: ", "Owner: ", "Received from ", "Thanks, ", "2026-12-03 "];
    const after = ["", " Insurance", " Roofing", " Steel", " Supply", " Travel", " Market", " Construction Manager", " Plumbing Supply", " Fee", " Company"].flatMap((w) => [w, `${w} -120.00`, `${w} starts Monday`, `${w} wants $2,200`]);
    const found = names.flatMap((n) => before.flatMap((b) => after.flatMap((a) => (/^[A-Z ]{4,}/.test(b) ? say(b, n.toUpperCase(), a.toUpperCase(), "private_person") : say(b, n, a, "private_person")))));
    expect(found.slice(0, 40)).toEqual([]);
  }, 60_000);
  it("an account, ID or phone number, beside a bill's words", () => {
    const own = ["Bank account", "Acct", "Routing number", "Savings", "Driver's license", "EIN", "Cell", "Phone"];
    const bill = ["on this invoice", "for order", "ref", "on receipt", "check", "for PO"];
    const found = own.flatMap((o) => bill.flatMap((b) => ["12345678", "4410-2988", "555-0142", "602 555 0142"].flatMap((n) => (["account_number", "private_phone"] as const).flatMap((label) => [
      ...say(`${o} ${b}: `, n, "", label), ...say(`${b} no. `, n, ` is the ${o.toLowerCase()}`, label), ...say(`${o}\n${b}: `, n, "\n40.00", label), ...say(`${b} `, n, `, ${o.toLowerCase()} on file`, label),
    ]))));
    expect(found.slice(0, 40)).toEqual([]);
  }, 60_000);
  it("a birth date of any year that is marked with a name", () => {
    const found = ["1986", "2004", "2015", "2019", "2025", "2026"].flatMap((y) => [`04/02/${y}`, `${y}-04-02`].flatMap((d) => ["", "daycare for ", "2026-12-03 ", "ACH "].flatMap((b) => ["", " 45.00", " starts school", "\n45.00"].flatMap((a) =>
      [say(`${b}Emma Hollis `, d, a, "private_person"), say(b, d, ` Emma Hollis${a}`, "private_person")].flat().filter((x) => !new RegExp(`"${d} Emma Hollis 45\\.00"`).test(x))))));
    expect(found.slice(0, 40)).toEqual([]);
  });
  it("an address or a lone number that the filter took for one", () => {
    const found = ["", "Order: ", "Deliver to ", "Invoice ", "POS DEBIT ", "the house is "].flatMap((b) => ["2041 First Street", "77 Quill Ct, Mesa, AZ 85201", "61 Wexcombe"].flatMap((p) => ["", " 40.00", " tomorrow"].flatMap((a) => say(b, p, a, "private_address"))));
    expect(found.slice(0, 40)).toEqual([]);
    for (const t of ["the number is 4418", "code 4963 for the yard", "unit 12", "she is at 482731"]) expect(all(t, { start: /\d/.exec(t)!.index, end: /\d+/.exec(t)!.index + /\d+/.exec(t)![0].length, label: "private_address" }), t).toEqual([]);
  });
});

// Assumed by Claude:
// - A statement's own date, first on its line with a sum after it, is not a birth date, so it may show although the old version hid it with the name.
