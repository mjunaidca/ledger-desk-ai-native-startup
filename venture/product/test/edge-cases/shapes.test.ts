// Step 45: which shapes of answer our own chat's drafting code (propose_entries) really takes, so that kit.ts says "cannot" only where the
// code does. No model runs here: a shape the code takes may still be one the AI never thinks to use.
import { beforeEach, describe, expect, it } from "vitest";
import { fakeAdapter } from "../../src/dsor/adapters";
import { createDoor } from "../../src/dsor/door";
import { memoryStore } from "../../src/dsor/store";
import { type FreeEntry, proposeEntries } from "../../src/draft/propose";
import { admittedRules, documentOf } from "../../src/rules/admitted";
import { AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW } from "../kit";
import { EDGE_CHART } from "./chart";
import { cannotTry, EDGE_MONTH, EdgeCase, judge } from "./kit";
import examplesFile from "./examples.json";
import simulatedFile from "./simulated.json";

const SHA = "a".repeat(64);
type Lines = Record<string, string>;
/** A case's entry, as the AI gives one. */
const asGiven = ({ date, lines }: { date: string; lines: Lines }): FreeEntry => ({ date, vendor: "Sample Supply Co", lines: Object.entries(lines).map(([account, amount]) => ({ account, side: amount.startsWith("-") ? "credit" : "debit", amount: amount.replace("-", "") })), ruleId: "C2.1", reason: "a test", working: null, openQuestion: null, confidence: 1 });
const deps = (store: ReturnType<typeof memoryStore>, door: ReturnType<typeof createDoor>) => ({ door, store, rulebookVersion: admittedRules().version, isAdmitted: (id: string) => admittedRules().admitted.has(documentOf(id)) });
let draft: (...entries: Array<{ date: string; lines: Lines }>) => ReturnType<typeof proposeEntries>;
beforeEach(async () => {
  const store = memoryStore();
  await store.seed(firmSeed(FIRM_A));
  const books = { ...booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), accounts: EDGE_CHART.map(([account, name]) => ({ account, name, balance: "0.00", currency: "USD" })), lines: [] };
  const door = createDoor({ store, adapterFor: () => fakeAdapter([books]), rules: admittedRules(), linkSecret: LINK_SECRET, now: () => NOW });
  await store.saveDocument(FIRM_A, CLIENT_1, { name: "document.pdf", mediaType: "application/pdf", sha256: SHA });
  draft = (...entries) => proposeEntries(deps(store, door), AI, { clientId: CLIENT_1, month: MONTH, sha256: SHA, entries: entries.map(asGiven), attemptId: "a" });
});
const wanted = (...entries: Array<{ date: string; lines: Lines }>) => cannotTry(EdgeCase.parse({ ...examplesFile.cases[0], right: entries.length === 1 ? { entry: entries[0] } : { entries } }));
const DAY = "2026-11-19";

describe("what the drafting code takes", () => {
  it("is the month the cases are set in", () => expect(EDGE_MONTH).toBe(MONTH));
  it.each<[string, Array<{ date: string; lines: Lines }>]>([
    ["a supplier's credit note", [{ date: DAY, lines: { "20000": "120.00", "51100": "-120.00" } }]],
    ["an entry with two credit lines", [{ date: DAY, lines: { "51100": "120.00", "20100": "-20.00", "20000": "-100.00" } }]],
    ["two entries from one document", [{ date: DAY, lines: { "51100": "120.00", "20000": "-120.00" } }, { date: "2026-11-30", lines: { "20000": "120.00", "10100": "-120.00" } }]],
  ])("%s", async (_n, entries) => {
    const r = await draft(...entries);
    expect(r.ok && r.proposals.map((p) => Object.fromEntries(p.proposal.entry.lines.map((l) => [l.account, l.amount])))).toEqual(entries.map((e) => e.lines));
    expect(wanted(...entries)).toBeNull();
  });
  it("not a day outside the month", async () => {
    const late = { date: "2026-12-01", lines: { "51100": "120.00", "20000": "-120.00" } };
    expect(await draft(late)).toMatchObject({ ok: false, say: expect.stringContaining("outside") });
    expect(wanted(late)).toContain("outside");
  });
});

describe("the simulated expert's cases, with no AI", () => {
  const simulated = simulatedFile.cases.map((c) => EdgeCase.parse(c));
  const within = simulated.filter((c) => !c.productCannot && !("mustMention" in c.right));
  it("has some that end in an entry", () => expect(within.length).toBeGreaterThan(0));
  it.each(within.map((c) => [c.id, c] as const))("%s: the door takes the right answer, with the case's own books, settings and rule", async (_, c) => {
    if ("mustMention" in c.right) throw new Error("an entry case");
    const entries = "entry" in c.right ? [c.right.entry] : c.right.entries;
    const seed = firmSeed(FIRM_A);
    const store = memoryStore();
    await store.seed({ ...seed, clients: seed.clients.map((x) => (x.clientId === CLIENT_1 ? { ...x, knownVendors: c.already.map((a) => a.vendor), rulebookSettings: c.settings, knownFacts: c.knownFacts } : x)) });
    const posted = c.already.flatMap((a, i) => Object.entries(a.lines).map(([account, amount], j) => ({ id: `A${i}-${j}`, date: a.date, account, amount, memo: a.memo, vendor: a.vendor, cleared: true })));
    const books = { ...booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), accounts: EDGE_CHART.map(([account, name]) => ({ account, name, balance: "0.00", currency: "USD" })), lines: posted };
    const door = createDoor({ store, adapterFor: () => fakeAdapter([books]), rules: admittedRules(), linkSecret: LINK_SECRET, now: () => new Date("2026-12-08T15:00:00.000Z") });
    await store.saveDocument(FIRM_A, CLIENT_1, { name: "document.pdf", mediaType: "application/pdf", sha256: SHA });
    const r = await proposeEntries(deps(store, door), AI, { clientId: CLIENT_1, month: MONTH, sha256: SHA, entries: entries.map(asGiven), attemptId: "a" });
    if (!r.ok) throw new Error(r.say);
    const drafts = r.proposals.map(({ proposal: p }) => ({ date: p.entry.date, lines: Object.fromEntries(p.entry.lines.map((l) => [l.account, l.amount])) }));
    expect(judge(c, { caseId: c.id, caseFingerprint: "f", drafts, question: null }, "f", "worker")).toBe("right");
  });
  it.each(simulated.filter((c) => "mustMention" in c.right).map((c) => [c.id, c] as const))("%s: reading the case's own words back is not a right answer", (_, c) => {
    const parrot = [...c.document, c.caption].join("\n");
    expect(judge(c, { caseId: c.id, caseFingerprint: "f", drafts: [], question: parrot }, "f", "plain")).toBe("asked the wrong thing");
  });
});

// Assumed by Claude: a bank line, a statement or a payroll register can be sent as a document, because the chat takes any PDF. Whether the AI treats it well is what a paid run would show.
