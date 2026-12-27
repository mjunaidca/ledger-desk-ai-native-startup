// An account may come as its code with its own name after it. Until 27 December 2026 "13100 Prepaid insurance" was refused
// as "not on this client's chart", which was untrue. Everything is made up; no model runs.
import { beforeEach, describe, expect, it } from "vitest";
import { monthEntries } from "../src/books/month-entries";
import { accountOn } from "../src/draft/chart";
import { draftEntry } from "../src/draft/entry";
import { proposeEntries } from "../src/draft/propose";
import { fakeAdapter } from "../src/dsor/adapters";
import { createDoor } from "../src/dsor/door";
import { memoryStore } from "../src/dsor/store";
import { recordExpense } from "../src/expense/expense";
import { proposeReclassification } from "../src/prepare/reclassify";
import { admittedRules, documentOf } from "../src/rules/admitted";
import { AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW } from "./kit";

const CHART = [["10100", "Operating checking"], ["13100", "Prepaid insurance"], ["13200", "Prepaid rent"], ["14900", "Ask the owner"], ["20000", "Accounts payable"], ["62300", "Vehicle insurance"]] as const;
const SHA = "a".repeat(64);
const DOC = { name: "policy.pdf", mediaType: "application/pdf", sha256: SHA };
const LINES = [
  { id: "L1", entryId: "E1", date: "2026-11-05", account: "14900", amount: "75.00", memo: "Card payment", vendor: "Sample Insurer", cleared: true },
  { id: "L2", entryId: "E1", date: "2026-11-05", account: "10100", amount: "-75.00", memo: "Card payment", vendor: "Sample Insurer", cleared: true },
];
async function setUp() {
  const store = memoryStore();
  const seed = firmSeed(FIRM_A);
  await store.seed({ ...seed, clients: seed.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, holdingAccounts: ["14900", "13200"] } : c)) });
  const fake = fakeAdapter([{ ...booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), accounts: CHART.map(([account, name]) => ({ account, name, balance: "0.00", currency: "USD" })), lines: LINES }]);
  const rules = admittedRules();
  const door = createDoor({ store, adapterFor: () => fake, rules, linkSecret: LINK_SECRET, now: () => NOW });
  await store.saveDocument(FIRM_A, CLIENT_1, DOC);
  return { door, deps: { door, store, rulebookVersion: rules.version, isAdmitted: (id: string) => rules.admitted.has(documentOf(id)) } };
}
let t: Awaited<ReturnType<typeof setUp>>;
beforeEach(async () => { t = await setUp(); });
const on = { clientId: CLIENT_1, month: MONTH };
const entry = (cost: string, paid: string) => ({ date: "2026-11-19", vendor: "Sample Insurer", lines: [{ account: cost, side: "debit" as const, amount: "1200.00" }, { account: paid, side: "credit" as const, amount: "1200.00" }], ruleId: "C2.1", reason: "A year's policy", working: null, openQuestion: null, confidence: 0.99 });
const propose = (cost: string, paid = "20000", attemptId = "a1") => proposeEntries(t.deps, AI, { ...on, sha256: SHA, entries: [entry(cost, paid)], attemptId });
const draft = (cost: string, paidFrom = "20000") => draftEntry(t.deps, AI, { ...on, sha256: SHA, vendor: "Sample Insurer", date: "2026-11-19", total: "1200.00", currency: "USD", costs: [{ account: cost, amount: "1200.00" }], paidFrom, ruleId: "C2.1", reason: "A year's policy", confidence: 0.99, idempotencyKey: "k1" });
const BOOKED = [{ account: "13100", amount: "1200.00" }, { account: "20000", amount: "-1200.00" }];
const said = (r: { ok: boolean; say?: string }) => (r.ok ? "drafted" : r.say!);

describe("reading an account", () => {
  const chart = CHART.map(([account, name]) => ({ account, name }));
  it.each(["13100", " 13100 ", "13100 Prepaid insurance", "13100: prepaid  INSURANCE", "13100 - Prepaid insurance", "13100 (Prepaid insurance)"])("%j is 13100", (w) => expect(accountOn(chart, w)).toEqual({ ok: true, account: "13100" }));
  it("a code with another account's name is not guessed at, and the answer says what the chart holds", () => {
    const r = accountOn(chart, "13100 Prepaid rent");
    expect(r).toMatchObject({ ok: false, known: true, say: expect.stringContaining("on this client's chart 13100 is Prepaid insurance") });
    expect(JSON.stringify(r)).not.toContain("not on this client's chart");
  });
  it.each(["99999", "99999 Prepaid insurance", "Prepaid insurance", "1310", ""])("%j is not on the chart", (w) => expect(accountOn(chart, w)).toMatchObject({ ok: false, known: false, say: expect.stringContaining("is not on this client's chart") }));
  it("a chart that writes its accounts with a space keeps them as they are", () => expect(accountOn([{ account: "13100 East", name: "Prepaid" }, { account: "13100", name: "East" }], "13100 East")).toEqual({ ok: true, account: "13100 East" }));
});

describe("every tool that takes an account", () => {
  it("propose_entries books the code, never the words, and the same document again is the same entry", async () => {
    const r = await propose("13100 Prepaid insurance", "20000 Accounts payable");
    if (!r.ok) throw new Error(r.say);
    expect(r.proposals[0]!.proposal.entry.lines).toEqual(BOOKED);
    const again = await propose("13100", "20000", "a2");
    expect(again.ok && again.proposals.map((p) => [p.already, p.proposal.id])).toEqual([[true, r.proposals[0]!.proposal.id]]);
  });
  it("propose_entries says what is wrong with a code and a name that don't belong together, and drafts nothing", async () => {
    expect(said(await propose("13100 Prepaid rent"))).toMatch(/13100 is Prepaid insurance.*Nothing was drafted\.$/);
    expect(said(await propose("99999 Prepaid insurance"))).toMatch(/not on this client's chart\. Nothing was drafted\. Use one that is/);
  });
  it("draft_entry too, on both sides", async () => {
    expect(said(await draft("13100 Prepaid rent"))).toContain("13100 is Prepaid insurance");
    expect(said(await draft("13100 Prepaid insurance", "13100"))).toBe("Account 13100 is on both sides of the entry.");
    const r = await draft("13100 Prepaid insurance", "20000 Accounts payable");
    expect(r.ok && r.proposal.entry.lines).toEqual(BOOKED);
  });
  it("record_expense too", async () => {
    const reading = (account: string) => ({ vendor: "Sample Insurer", date: "2026-11-19", total: "1200.00", currency: "USD", account, rawText: "" });
    const wrong = await recordExpense(t.deps, AI, { ...on, document: DOC, reading: reading("13100 Prepaid rent"), idempotencyKey: "x1" });
    expect(wrong.questions.join()).toMatch(/13100 is Prepaid insurance.*Nothing was recorded\.$/);
    const r = await recordExpense(t.deps, AI, { ...on, document: DOC, reading: reading("13100 Prepaid insurance"), idempotencyKey: "x2" });
    expect(r.proposal?.entry.lines).toEqual(BOOKED);
  });
  it("reclassify_line moves a line to the account named, and a holding account stays refused however it is written", async () => {
    const move = (toAccount: string) => proposeReclassification(t.deps, AI, { ...on, lineId: "L1", toAccount, reason: "It is the van's policy", document: DOC });
    expect((await move("14900 Ask the owner")).questions.join()).toContain("already in account 14900");
    expect((await move("13200 Prepaid rent")).questions.join()).toContain("itself a holding account");
    expect((await move("13100 Prepaid rent")).questions.join()).toContain("13100 is Prepaid insurance");
    expect((await move("62300 Vehicle insurance")).proposal?.entry.lines).toEqual([{ account: "14900", amount: "-75.00" }, { account: "62300", amount: "75.00" }]);
  });
  it("month_entries finds an account by its code and name, and says when there is no such account", async () => {
    const find = (account: string) => monthEntries(t.door, AI, { ...on, account, amount: null, words: null });
    expect(await find("14900 Ask the owner")).toMatchObject({ ok: true, text: expect.stringContaining("E1 | 2026-11-05") });
    expect(await find("13100")).toMatchObject({ ok: true, text: expect.stringContaining("None of the 1 entries") });
    expect(await find("99999")).toMatchObject({ ok: false, say: expect.stringContaining("not on this client's chart") });
  });
});

// Assumed by Claude: C2.1 stands in for the rule of a prepaid policy, because only the account is looked at here.
