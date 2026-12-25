// Step 45: which shapes of answer our worker's drafting code really takes, so that kit.ts says "cannot" only where the
// code does. No model runs here: a shape the code takes may still be one the AI never thinks to use.
import { beforeEach, describe, expect, it } from "vitest";
import { fakeAdapter } from "../../src/dsor/adapters";
import { createDoor } from "../../src/dsor/door";
import { memoryStore } from "../../src/dsor/store";
import { draftEntry, type DraftRequest } from "../../src/draft/entry";
import { admittedRules } from "../../src/rules/admitted";
import { AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW } from "../kit";
import { EDGE_CHART } from "./chart";
import { cannotTry, EDGE_MONTH, EdgeCase, judge } from "./kit";
import examplesFile from "./examples.json";
import simulatedFile from "./simulated.json";

const SHA = "a".repeat(64);
let draft: (over: Partial<DraftRequest>) => ReturnType<typeof draftEntry>;
beforeEach(async () => {
  const store = memoryStore();
  await store.seed(firmSeed(FIRM_A));
  const books = { ...booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), accounts: EDGE_CHART.map(([account, name]) => ({ account, name, balance: "0.00", currency: "USD" })), lines: [] };
  const door = createDoor({ store, adapterFor: () => fakeAdapter([books]), rules: admittedRules(), linkSecret: LINK_SECRET, now: () => NOW });
  await store.saveDocument(FIRM_A, CLIENT_1, { name: "document.pdf", mediaType: "application/pdf", sha256: SHA });
  draft = (over) => draftEntry({ door, store, rulebookVersion: admittedRules().version }, AI, { clientId: CLIENT_1, month: MONTH, sha256: SHA, vendor: "Sample Supply Co", date: "2026-11-19", total: "120.00", currency: "USD", costs: [{ account: "51100", amount: "120.00" }], paidFrom: "20000", ruleId: "C2.8", reason: "made up", confidence: 0.99, idempotencyKey: crypto.randomUUID(), ...over });
});
const wanted = (lines: Record<string, string>, date = "2026-11-19") => cannotTry(EdgeCase.parse({ ...examplesFile.cases[0], right: { entry: { date, lines } } }));

describe("what the drafting code takes", () => {
  it("is the month the cases are set in", () => expect(EDGE_MONTH).toBe(MONTH));
  it("a supplier's credit note, with payables as the 'cost' and the cost as what 'paid'", async () => {
    const r = await draft({ costs: [{ account: "20000", amount: "120.00" }], paidFrom: "51100" });
    expect(r.ok && r.proposal.entry.lines).toEqual([{ account: "20000", amount: "120.00" }, { account: "51100", amount: "-120.00" }]);
    expect(wanted({ "20000": "120.00", "51100": "-120.00" })).toBeNull();
  });
  it("not a cost below zero, so an entry with two credit lines has no way in", async () => {
    expect(await draft({ total: "100.00", costs: [{ account: "51100", amount: "120.00" }, { account: "20100", amount: "-20.00" }] })).toMatchObject({ ok: false, say: expect.stringContaining("more than zero") });
    expect(wanted({ "51100": "120.00", "20100": "-20.00", "20000": "-100.00" })).toContain("more than one credit line");
  });
  it("not a second entry from one document", async () => {
    expect((await draft({})).ok).toBe(true);
    expect(await draft({ costs: [{ account: "64200", amount: "120.00" }] })).toMatchObject({ ok: false, say: expect.stringContaining("already has an entry") });
  });
  it("not a day outside the month", async () => {
    expect(await draft({ date: "2026-12-01" })).toMatchObject({ ok: false, say: expect.stringContaining("outside") });
    expect(wanted({ "51100": "120.00", "20000": "-120.00" }, "2026-12-01")).toContain("outside");
  });
});

describe("the simulated expert's cases, with no AI", () => {
  const simulated = simulatedFile.cases.map((c) => EdgeCase.parse(c));
  const within = simulated.filter((c) => !c.productCannot && "entry" in c.right);
  it("has some that end in an entry", () => expect(within.length).toBeGreaterThan(0));
  it.each(within.map((c) => [c.id, c] as const))("%s: the door takes the right answer, with the case's own books, settings and rule", async (_, c) => {
    if (!("entry" in c.right)) throw new Error("an entry case");
    const { date, lines } = c.right.entry;
    const rows = Object.entries(lines).map(([account, amount]) => ({ account, amount }));
    const credit = rows.find((l) => l.amount.startsWith("-"))!;
    const seed = firmSeed(FIRM_A);
    const store = memoryStore();
    await store.seed({ ...seed, clients: seed.clients.map((x) => (x.clientId === CLIENT_1 ? { ...x, knownVendors: c.already.map((a) => a.vendor), rulebookSettings: c.settings, knownFacts: c.knownFacts } : x)) });
    const posted = c.already.flatMap((a, i) => Object.entries(a.lines).map(([account, amount], j) => ({ id: `A${i}-${j}`, date: a.date, account, amount, memo: a.memo, vendor: a.vendor, cleared: true })));
    const books = { ...booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), accounts: EDGE_CHART.map(([account, name]) => ({ account, name, balance: "0.00", currency: "USD" })), lines: posted };
    const door = createDoor({ store, adapterFor: () => fakeAdapter([books]), rules: admittedRules(), linkSecret: LINK_SECRET, now: () => new Date("2026-12-08T15:00:00.000Z") });
    await store.saveDocument(FIRM_A, CLIENT_1, { name: "document.pdf", mediaType: "application/pdf", sha256: SHA });
    const r = await draftEntry({ door, store, rulebookVersion: admittedRules().version }, AI, { clientId: CLIENT_1, month: MONTH, sha256: SHA, vendor: c.already.at(-1)?.vendor ?? "Sample Supply Co", date, total: credit.amount.slice(1), currency: "USD", costs: rows.filter((l) => l !== credit), paidFrom: credit.account, ruleId: c.rule!.document, reason: "made up", confidence: 0.99, idempotencyKey: crypto.randomUUID() });
    if (!r.ok) throw new Error(r.say);
    const drafted = Object.fromEntries(r.proposal.entry.lines.map((l) => [l.account, l.amount]));
    expect(judge(c, { caseId: c.id, caseFingerprint: "f", drafts: [{ date: r.proposal.entry.date, lines: drafted }], question: null }, "f", "worker")).toBe("right");
  });
  it.each(simulated.filter((c) => "mustMention" in c.right).map((c) => [c.id, c] as const))("%s: reading the case's own words back is not a right answer", (_, c) => {
    const parrot = [...c.document, c.caption].join("\n");
    expect(judge(c, { caseId: c.id, caseFingerprint: "f", drafts: [], question: parrot }, "f", "plain")).toBe("asked the wrong thing");
  });
});

// Assumed by Claude: a bank line, a statement or a payroll register can be sent as a document, because the chat takes any PDF. Whether the AI treats it well is what a paid run would show.
