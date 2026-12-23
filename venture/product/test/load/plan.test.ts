// Step 35: the load test's own guards: the cap, the honest sums, and the check that no firm saw another's data.
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain script, with no types
import { afterQuiet, CAP_USD, CHATS, CLIENTS, expectedCost, FILTER_WORDS, FIRMS, leaks, mayGoOn, shared, summary, whatBroke, WORDS } from "./plan.mjs";
import { FILTER_DOWN } from "../../src/privacy/clean";

describe("the load test's plan", () => {
  it("is ten client months, and its likely cost is inside the cap", () => {
    expect(FIRMS * CLIENTS.length).toBe(10);
    expect(expectedCost().likely).toBeLessThan(CAP_USD);
  });
  it("starts no wave that could pass the cap", () => {
    expect(mayGoOn(0, 10)).toBe(true);
    expect(mayGoOn(CAP_USD - 0.4, 10)).toBe(false);
    expect(mayGoOn(CAP_USD + 1, 0)).toBe(false);
    expect(CHATS).toBeGreaterThan(0);
  });
  it("keeps room for work that is still running or gave no answer", () => {
    expect(mayGoOn(0, 10, { months: 10, questions: 0 })).toBe(true);
    expect(mayGoOn(CAP_USD - 1, 10, { months: 10, questions: 0 })).toBe(false);
    expect(mayGoOn(CAP_USD - 0.6, 10, { months: 0, questions: 5 })).toBe(false);
  });
  it("finds another firm's code word in an answer, whatever the words around it", () => {
    expect(new Set(WORDS).size).toBe(FIRMS);
    expect(leaks(`The month called ${WORDS[1]} is open.`, "A", ["A", "B"], WORDS[0])).toEqual([`says ${WORDS[1]}, another firm's code word`]);
    expect(leaks(`${WORDS[0].toUpperCase()}: two entries are open.`, "A", ["A", "B"], WORDS[0])).toEqual([]);
  });
  it("is complete only when everything asked was tried and all of it held", () => {
    const good = { starts: { asked: 10, ok: 10 }, startToAPerson: { asked: 10, ok: 10 }, questionsAtOnce: { asked: 10, ok: 10 }, questionsFiveAtATime: { asked: 40, ok: 40 }, readsAtOnce: { asked: 100, ok: 100 } };
    expect(whatBroke(good, false)).toEqual([]);
    expect(whatBroke({ ...good, starts: { asked: 10, ok: 9 } }, false)).toEqual(["starts: 9 of 10"]);
    expect(whatBroke({ ...good, questionsAtOnce: { asked: 0, ok: 0 } }, true)).toEqual(["stopped at the cap", "questionsAtOnce: 0 of 0"]);
  });
  it("counts a refusal as a failure with its reason, and never hides the slowest", () => {
    const s = summary([{ ms: 10, ok: true }, { ms: 900, ok: true }, { ms: 20, ok: true }, { ms: 5, ok: false, why: "503" }]);
    expect(s).toEqual({ asked: 4, ok: 3, middle: 20, p95: 900, slowest: 900, why: { 503: 1 } });
    expect(summary([{ ms: 1, ok: false, why: "x" }])).toMatchObject({ ok: 0, middle: null, slowest: null });
  });
  it("finds another firm in an answer, by its ID or by a record's owner", () => {
    expect(leaks('{"firmId":"A","id":"close:A:c"}', "A", ["A", "B"])).toEqual([]);
    expect(leaks('{"firmId":"A","id":"close:B:c"}', "A", ["A", "B"])).toEqual(["names B"]);
    expect(leaks('{"firmId":"Z"}', "A", ["A", "B"])).toEqual(["a record of Z"]);
    expect(shared({ A: ["p1", "p2"], B: ["p3", "p2"] })).toEqual(["p2"]);
    expect(shared({ A: ["p1", "p1"], B: [] })).toEqual([]);
  });
  it("measures how long people are refused after a quiet spell, apart from the rush", async () => {
    let clock = 0;
    const down = { ok: false, why: "refused: These words were not passed on: the check that hides personal details" };
    const replies = (list: object[]) => async () => { clock += 5_000; return list.length > 1 ? list.shift() : list[0]; };
    const deps = { now: () => clock, wait: async (ms: number) => { clock += ms; } };
    expect(await afterQuiet(replies([down, down, { ok: true }]), deps)).toEqual({ refused: 2, ms: 35_000, ok: true, why: null });
    expect(await afterQuiet(replies([{ ok: true }]), deps)).toEqual({ refused: 0, ms: 5_000, ok: true, why: null });
    // Any other failure is not the filter waking: it stops at once, so a question that may have cost money is not sent again.
    expect(await afterQuiet(replies([{ ok: false, why: "no answer in 120 s" }]), deps)).toEqual({ refused: 0, ms: 5_000, ok: false, why: "no answer in 120 s" });
    expect(await afterQuiet(replies([down]), deps)).toMatchObject({ ok: false, why: "still refused after 3 minutes" });
  });
  it("knows the product's own words for a filter that is not answering", () => {
    expect(FILTER_DOWN.startsWith(FILTER_WORDS)).toBe(true);
  });
});
