// Codex's second review (18 December 2026) of the founder's signing decision: one check says which holding
// accounts may not be signed now, and every path (the month, the signing page, the moment of signing, the month
// screen) uses it. Everything is made up; no model runs here.
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/dsor/adapters";
import { createDoor } from "../src/dsor/door";
import { memoryStore } from "../src/dsor/store";
import type { Door, LedgerLine } from "../src/dsor/types";
import { whatNeedsMe } from "../src/needs/needs";
import { holdingCheck } from "../src/prepare/reclassify";
import { proveMonth } from "../src/prove/prove";
import { agreeingDocuments, AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, RULES } from "./kit";

const M = { clientId: CLIENT_1, month: MONTH };
const L9: LedgerLine = { id: "L9", date: "2026-11-20", account: "14100", amount: "310.25", memo: "Processor payout, no category", vendor: "Sample Processor", cleared: true };

/** Client one's books from the kit, proved; `holding` names its holding accounts and `lines` adds to this month's lines. */
async function world(o: { holding?: string[]; lines?: LedgerLine[] } = {}) {
  const store = memoryStore();
  const firm = firmSeed(FIRM_A);
  await store.seed({ ...firm, clients: firm.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, holdingAccounts: o.holding ?? [] } : c)) });
  const seed = booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 });
  const books = fakeAdapter([{ ...seed, lines: [...seed.lines, ...(o.lines ?? [])] }]);
  const door = createDoor({ store, adapterFor: () => books, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
  await proveMonth({ door, store, rulebookVersion: RULES.version, now: () => NOW }, AI, { ...M, documents: agreeingDocuments() });
  return { store, door, deps: { door, store } };
}
/** The same door, except that this month's ledger lines cannot be read. */
const linesDown = (door: Door): Door =>
  new Proxy(door, { get: (t, p) => (p === "read" ? (c: Parameters<Door["read"]>[0], r: Parameters<Door["read"]>[1]) => (r.what === "ledger_lines" ? Promise.resolve({ ok: false, code: "UPSTREAM_UNAVAILABLE", message: "the books did not answer", decisionId: "d", requestId: "r" }) : t.read(c, r)) : Reflect.get(t, p)) }) as Door;

describe("which holding accounts may not be signed now", () => {
  it("a line of this month nobody has placed holds its account, with the question; it is not listed again as not empty", async () => {
    const w = await world({ holding: ["14100"], lines: [L9] });
    const c = await holdingCheck(w.deps, AI, M);
    expect(c.questions).toMatchObject([{ lineId: "L9", account: "14100", amount: "310.25" }]);
    expect(c.notEmpty).toEqual([]);
    expect([...c.held]).toEqual(["14100"]);
  });
  it("Codex finding 3: an amount left from an earlier month (no line this month) still holds the account", async () => {
    const w = await world({ holding: ["14100"] });
    const c = await holdingCheck(w.deps, AI, M);
    expect(c.questions).toEqual([]);
    expect(c.notEmpty).toEqual([{ account: "14100", balance: "310.25" }]);
    expect([...c.held]).toEqual(["14100"]);
  });
  it("Codex finding 2: when the lines cannot be read, every holding account is held, and that is said", async () => {
    const w = await world({ holding: ["14100", "69999"], lines: [L9] });
    const c = await holdingCheck({ ...w.deps, door: linesDown(w.door) }, AI, M);
    expect(c.notChecked).toMatch(/could not be read/);
    expect([...c.held].sort()).toEqual(["14100", "69999"]);
  });
  it("an empty holding account, or none, holds nothing", async () => {
    expect([...(await holdingCheck((await world({ holding: ["69999"] })).deps, AI, M)).held]).toEqual([]);
    expect([...(await holdingCheck((await world()).deps, AI, M)).held]).toEqual([]);
  });
});

describe("Codex finding 4: the month screen does not count a held balance as waiting to be signed", () => {
  const waitingToSign = (say: string) => Number(/(\d+) balances? agrees? and waits? for the reviewer to sign/.exec(say)?.[1] ?? 0);
  it("one fewer waits, and the held one is named with why", async () => {
    const plain = await world();
    const held = await world({ holding: ["14100"], lines: [L9] });
    const a = await whatNeedsMe(plain.deps, AI, M);
    const b = await whatNeedsMe(held.deps, AI, M);
    if (!a.ok || !b.ok) throw new Error("the month screen could not be read");
    expect(waitingToSign(b.say)).toBe(waitingToSign(a.say) - 1);
    expect(b.say).toMatch(/Not signed while holding account 14100 is not settled[^]*R05, account 14100/);
  });
});

describe("a line that a lesson names, whose look-up ran out of time (27 December 2026)", () => {
  it("the month screen says so in the question, and offers no suggestion to use", async () => {
    const w = await world({ holding: ["14100"], lines: [L9] });
    const suggest = async () => Object.assign(new Map<string, string>(), { notReady: new Set(["L9"]) });
    const r = await whatNeedsMe({ ...w.deps, suggest }, AI, M);
    if (!r.ok) throw new Error("the month screen could not be read");
    const q = r.view.questions.find((x) => x.id === "line:L9");
    expect(q).toMatchObject({ suggestion: null, ask: expect.stringContaining("Which account does it belong to? Past months may say where this line goes, but that could not be looked up this time. Ask again in a minute.") });
    expect(r.say).toContain("could not be looked up this time");
    const plain = await whatNeedsMe({ ...w.deps, suggest: async () => new Map<string, string>() }, AI, M);
    expect(plain.ok && plain.say).not.toContain("Past months");
  });
});
