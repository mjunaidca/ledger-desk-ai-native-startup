// The rules read a person's own words, so a text made to be slow must not hold the Worker. Run in Node, because a Worker's clock stands still inside a test.
import { describe, expect, it } from "vitest";
import { calm } from "../../src/privacy/calm";
import { toHide } from "../../src/privacy/clean";
import type { Span } from "../../src/privacy/mask";
import { NAME_RULES } from "../../src/privacy/names";
import { PLACE_RULES } from "../../src/privacy/places";
import { FORMAT_RULES } from "../../src/privacy/rules";

const LONG = 20_000;
const full = (piece: string, before = "", after = "") => before + piece.repeat(Math.ceil(LONG / piece.length)).slice(0, LONG - before.length - after.length) + after;
const took = (text: string, spans: readonly Span[] = []) => {
  const from = performance.now();
  toHide("names_too", text, spans);
  return performance.now() - from;
};
const LIMIT = 500;

describe("no pattern has a part without a longest length", () => {
  // Outside [ ] and not escaped: *, + or {3,}. This is what holds for any text, where a timing only holds for the texts tried.
  const endless = (re: RegExp) => /[*+]|\{\d+,\}/.test(re.source.replace(/\\[pP]\{[^}]*\}/g, "L").replace(/\\./g, "e").replace(/\[[^\]]*\]/g, "c"));
  it("the check itself sees one", () => { for (const re of [/a+/, /[ab]*c/, /a{2,}/, /(?:a|b)+/]) expect(endless(re)).toBe(true); expect(endless(/a\+[*+]{1,3}\p{L}?/u)).toBe(false); });
  it.each([["places", PLACE_RULES], ["names", NAME_RULES], ["formats", FORMAT_RULES]] as const)("%s", (_file, rules) => {
    expect(rules.length).toBeGreaterThan(3);
    for (const re of rules) expect(endless(re), re.source.slice(0, 80)).toBe(false);
  });
});

const PIECES = ["dob", "date of birth is", "born on 3", "12 Oak Rd", "12 Oak Rd, apt", "12 Oak suite #", "12 Oak Rd\napt", "12 Oak Rd, Mesa", "job at 123 oak", "PO Box", "Rt 4 Box", "Calle Naranjo", "invoice no", "ZELLE TO", "Customer:", "check #12", "account number", "account no", "number", "gate code is", "password is", "wifi", "call", "MIRA HOLLIS"];
describe(`${LONG} characters are read in under ${LIMIT} ms`, () => {
  it.each(PIECES)("a field left open, then blanks, and the field again and again: %s", (piece) => {
    for (const blank of [" ", "\t", "\n", " \n"]) for (const text of [full(blank, piece), full(blank, piece, "x"), full(piece + blank), full(piece + blank.repeat(6)), full(blank, "", piece)]) expect(took(text), JSON.stringify(text.slice(0, 40))).toBeLessThan(LIMIT);
  });
  it.each(["12 MAIN OAK ", ", Aa", "Aa ", "a", "A", "-", ".", "1 ", "9", "a.", "a@", "a@a.", "$1,", "1.00 ", "is the ", "12 Oak\n", "at 123 aa ", "ZELLE TO ", "Aa-Aa'"])("one piece over and over: %s", (piece) => {
    for (const before of ["", "password ", "12 Oak Rd", "x@", "account "]) expect(took(full(piece, before))).toBeLessThan(LIMIT);
  });
  it("a mark for every amount and date", () => {
    const text = full("Mira 1.00 1/2/2026 ");
    const spans = Array.from({ length: Math.floor(LONG / 19) }, (_, i): Span => ({ label: "private_person", start: i * 19, end: i * 19 + 18 }));
    expect(took(text, spans)).toBeLessThan(LIMIT);
  });
  it("with as many marks from the filter as a text can hold", () => {
    for (const piece of ["MIRA POWER ", "customer mira ", "A", "12.00 A "]) {
      const text = full(piece);
      const spans = Array.from({ length: LONG / 4 }, (_, i): Span => ({ label: i % 3 ? "private_person" : "private_address", start: i * 4, end: i * 4 + 4 }));
      expect(took(text, spans), piece).toBeLessThan(3 * LIMIT);
      const all: Span[] = [{ label: "private_person", start: 0, end: LONG }];
      expect(took(text, all), piece).toBeLessThan(LIMIT);
      const from = performance.now(); calm(text);
      expect(performance.now() - from).toBeLessThan(LIMIT);
    }
  });
});

// Assumed by Claude:
// - Half a second is a wide margin for a slower computer: the slowest text here takes well under it on a 4-core server.
