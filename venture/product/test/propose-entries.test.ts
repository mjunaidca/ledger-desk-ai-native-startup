// Step 45 (the founder's pick, 25 December 2026): our own chat's worker does the accounting and proposes any entry. Code
// refuses only what can't be an entry, or could reach the books twice or without a person. Everything here is made up, and
// no model runs. The situations are written for this file: none is one of the simulated expert's cases.
import { beforeEach, describe, expect, it } from "vitest";
import { describeLink } from "../src/approval/describe";
import { type EntriesAsked, monthEntries } from "../src/books/month-entries";
import { draftEntry } from "../src/draft/entry";
import { type FreeEntry, isPlainPurchase, proposeEntries, type ProposeRequest } from "../src/draft/propose";
import { fakeAdapter } from "../src/dsor/adapters";
import { createDoor } from "../src/dsor/door";
import { memoryStore } from "../src/dsor/store";
import { payloadHash } from "../src/dsor/door";
import { admittedRules, documentOf } from "../src/rules/admitted";
import { ALL_RULES } from "../src/rules/all-rules.generated";
import { CHAT_TOOLS, PERSON_TOOLS, runTool, type ToolContext } from "../src/tools/index";
import { CHAT_INSTRUCTIONS, CLOSE_INSTRUCTIONS } from "../src/worker/instructions";
import { EDGE_CHART } from "./edge-cases/chart";
import { AI, booksSeed, CLIENT_1, CLIENT_2, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, PREPARER, REVIEWER } from "./kit";
import { testClean } from "./privacy/kit";

const SHA = "a".repeat(64);
const BOOKED = [
  { id: "L1", entryId: "E1", date: "2026-11-05", account: "10100", amount: "900.00", memo: "Deposit\nfrom card settlement", vendor: "Sample Card Processor", cleared: true },
  { id: "L2", entryId: "E1", date: "2026-11-05", account: "40000", amount: "-900.00", memo: "Deposit\nfrom card settlement", vendor: "Sample Card Processor", cleared: true },
  { id: "L3", entryId: "E2", date: "2026-11-09", account: "62100", amount: "75.00", memo: "Fuel", vendor: "Sample Fuel Stop", cleared: true },
  { id: "L4", entryId: "E2", date: "2026-11-09", account: "21100", amount: "-75.00", memo: "Fuel", vendor: "Sample Fuel Stop", cleared: true },
];

async function setUp() {
  const store = memoryStore();
  const seed = firmSeed(FIRM_A);
  await store.seed({ ...seed, clients: seed.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, holdingAccounts: ["14900"] } : c)) });
  const books = { ...booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), accounts: EDGE_CHART.map(([account, name]) => ({ account, name, balance: "0.00", currency: "USD" })), lines: BOOKED };
  const fake = fakeAdapter([books]);
  const rules = admittedRules();
  const door = createDoor({ store, adapterFor: () => fake, rules, linkSecret: LINK_SECRET, now: () => NOW });
  await store.saveDocument(FIRM_A, CLIENT_1, { name: "paper.pdf", mediaType: "application/pdf", sha256: SHA });
  return { store, door, fake, deps: { door, store, rulebookVersion: rules.version, isAdmitted: (id: string) => rules.admitted.has(documentOf(id)) } };
}
let t: Awaited<ReturnType<typeof setUp>>;
beforeEach(async () => { t = await setUp(); });

const dr = (account: string, amount: string) => ({ account, side: "debit" as const, amount });
const cr = (account: string, amount: string) => ({ account, side: "credit" as const, amount });
const one = (over: Partial<FreeEntry> = {}): FreeEntry => ({ date: "2026-11-19", vendor: "Sample Supply Co", lines: [dr("51100", "310.00"), cr("20000", "310.00")], ruleId: "C2.1", reason: "Parts for a job", working: null, openQuestion: null, confidence: 0.99, ...over });
/** A loan payment: three lines, and a split the AI worked out. */
const LOAN = one({ vendor: "Sample Bank", lines: [dr("27100", "412.50"), dr("71100", "87.50"), cr("10100", "500.00")], ruleId: "C2.6", reason: "Monthly loan payment", working: "500.00 paid less 87.50 interest is 412.50 principal" });
/** Two credits and two debits. */
const MIXED = one({ vendor: null, date: "2026-11-30", lines: [dr("51100", "200.00"), dr("62100", "50.00"), cr("20000", "150.00"), cr("21100", "100.00")], ruleId: "D3.1" });
const ask = (entries: FreeEntry[], over: Partial<ProposeRequest> = {}) => proposeEntries(t.deps, AI, { clientId: CLIENT_1, month: MONTH, sha256: SHA, entries, attemptId: "a1", ...over });
const ok = async (r: ReturnType<typeof ask>) => { const x = await r; if (!x.ok) throw new Error(x.say); return x; };
const said = async (r: ReturnType<typeof ask>) => { const x = await r; return x.ok ? "drafted" : x.say; };

describe("the AI does the accounting", () => {
  const known = new Set<string>(EDGE_CHART.map(([a]) => a));
  it("the accounts these tests use are on the chart", () => expect([LOAN, MIXED, one()].flatMap((e) => e.lines.map((l) => l.account)).filter((a) => !known.has(a))).toEqual([]));

  // Codex, 26 December 2026: a category or a figure the AI only inferred could ride in the batch, because code sees no difference.
  it("BATCH: nothing the AI drafts here rides in the batch, not even a plain purchase", async () => {
    const { proposals: [p] } = await ok(ask([one()]));
    expect(p!.proposal).toMatchObject({ lane: "exception", exceptionReasons: ["accounting_judgement"], state: "PENDING_APPROVAL", entry: { lines: [{ account: "51100", amount: "310.00" }, { account: "20000", amount: "-310.00" }] } });
    expect(p!.proposal.forReviewer).toEqual({ ownDecision: true, notes: [] });
  });

  // A second reading, 25 December 2026: each of these had landed in the batch, and nobody was told anything.
  it.each<[string, Partial<FreeEntry>]>([
    ["it names nobody", { vendor: null }],
    ["it names nobody but a space", { vendor: " " }],
    ["a cost against receivables, which writes a debt off", { lines: [dr("62100", "310.00"), cr("11000", "310.00")] }],
    ["a cost against a loan", { lines: [dr("71100", "310.00"), cr("27100", "310.00")] }],
    ["the AI worked a figure out", { working: "620.00 for two jobs, half each" }],
    ["the AI left a question open", { openQuestion: "Which job was it for?" }],
  ])("not a plain purchase, so the reviewer decides it alone: %s", async (_n, over) => {
    const { proposals: [p] } = await ok(ask([one(over)]));
    expect(p!.proposal).toMatchObject({ lane: "exception", forReviewer: { ownDecision: true } });
  });
  it("without a name it is not plain by itself either, whatever else is said of it", () => {
    const lines = [{ account: "51100", amount: "310.00" }, { account: "10100", amount: "-310.00" }];
    expect([isPlainPurchase({ lines, vendor: "Made-up Depot" }), isPlainPurchase({ lines, vendor: " " }), isPlainPurchase({ lines })]).toEqual([true, false, false]);
    // A cost against receivables writes a debt off: it is not paid from anything.
    expect(isPlainPurchase({ lines: [lines[0]!, { account: "11000", amount: "-310.00" }], vendor: "Made-up Depot" })).toBe(false);
  });
  it.each(["10100", "20000", "21100"])("a purchase paid from %s is plain, so its accounts need no note", async (from) => expect((await ok(ask([one({ lines: [dr("51100", "310.00"), cr(from, "310.00")] })]))).proposals[0]!.proposal.forReviewer!.notes).toEqual([]));
  it.each(["11000", "14000", "20000", "24100"])("an entry that uses %s without naming the correction rule tells the reviewer it has a form or procedure of its own", async (on) => expect((await ok(ask([one({ lines: [dr(on, "310.00"), cr("51100", "310.00")] })]))).proposals[0]!.proposal.forReviewer!.notes.join(" ")).toContain(`It uses ${on}. If it corrects a booked entry`));
  it("an entry that names nobody tells the reviewer that nobody looked for the same cost", async () => expect((await ok(ask([one({ vendor: null })]))).proposals[0]!.proposal.forReviewer?.notes.join(" ")).toContain("nobody could check whether the same cost is already recorded"));

  it("two entries with several credits from one document, each waiting for its own decision and posting nothing", async () => {
    const r = await ok(ask([LOAN, MIXED]));
    expect(r.proposals.map((p) => p.proposal.entry.lines.length)).toEqual([3, 4]);
    for (const [i, { proposal }] of r.proposals.entries()) {
      expect(proposal.lane).toBe("exception");
      expect(proposal.exceptionReasons).toContain("accounting_judgement");
      expect(proposal.forReviewer?.part).toEqual({ n: i + 1, of: 2 });
    }
    expect(t.fake.posted()).toEqual([]);
  });

  it("the reviewer reads the working and the notes; the client's books never get them", async () => {
    const { proposals: [p] } = await ok(ask([LOAN]));
    expect(p!.proposal.forReviewer?.notes[0]).toContain("412.50 principal");
    expect(p!.proposal.entry.memo).toBe("Sample Bank: Monthly loan payment");
    const page = describeLink({ firmId: FIRM_A, clientId: CLIENT_1, month: MONTH, reviewerId: "r", target: { kind: "exception", proposalId: p!.proposal.id }, payloadHash: "h", expiresAt: 0 } as never, { workpapers: [], proposals: [p!.proposal] });
    expect(page.lines.join("\n")).toContain("412.50 principal");
    expect(page.lines.join("\n")).toContain("accounting_judgement");
  });

  it.each<[string, Partial<FreeEntry>, RegExp]>([
    ["low confidence", { confidence: 0.6 }, /0\.6 sure.*0\.95.*A2\.6/],
    ["a holding account", { lines: [dr("14900", "310.00"), cr("10100", "310.00")] }, /14900, a holding account/],
    ["payables in something other than a purchase, that nothing booked matches", { lines: [dr("20000", "310.00"), cr("51100", "310.00")] }, /20000.*its own form/],
    ["the same line already in the books", { lines: [dr("62100", "75.00"), cr("21100", "75.00")], vendor: "Another Name" }, /already have 75\.00 in 62100 on 2026-11-09/],
  ])("%s is drafted, never refused, and the reviewer is told and decides it alone", async (_n, over, note) => {
    const { proposals: [p] } = await ok(ask([one(over)]));
    expect(p!.proposal.forReviewer?.notes.join(" ")).toMatch(note);
    expect(p!.proposal.lane).toBe("exception");
  });

  it("an entry that puts a booked one right: income recorded net of a fee, with the fee brought back", async () => {
    const { proposals: [p] } = await ok(ask([one({ vendor: "Sample Card Processor", date: "2026-11-05", ruleId: "D3.16", lines: [dr("60300", "30.00"), cr("40200", "30.00")] })]));
    expect(p!.proposal).toMatchObject({ lane: "exception", entry: { lines: [{ account: "60300", amount: "30.00" }, { account: "40200", amount: "-30.00" }] } });
  });
});

describe("a correction through an account that has its own form (D3.16; Codex, 26 December 2026)", () => {
  const took = (account: string, amount: string) => ({ id: `B-${account}`, entryId: `B-${account}`, date: "2026-11-04", account, amount, memo: "Booked before", cleared: false });
  const booked = (...lines: ReturnType<typeof took>[]) => { const read = t.fake.ledgerLines.bind(t.fake); t.fake.ledgerLines = async (...a) => { const r = await read(...a); return { ...r, data: [...r.data, ...lines] }; }; };
  const BYFORM = /through its own form or procedure, never by a journal/;
  it.each<[string, FreeEntry["lines"]]>([
    ["receivables", [cr("11000", "50.00"), dr("40200", "50.00")]],
    ["undeposited funds", [cr("14000", "50.00"), dr("40200", "50.00")]],
    ["payables", [dr("20000", "50.00"), cr("51100", "50.00")]],
    ["sales tax", [dr("24100", "50.00"), cr("40200", "50.00")]],
  ])("%s: refused with its document, and nothing is drafted", async (_n, lines) => {
    expect(await said(ask([LOAN, one({ ruleId: "D3.16", lines })]))).toMatch(BYFORM);
    expect(await t.store.proposals()).toEqual([]);
  });
  it("an entry under another rule that takes back exactly what was booked there is one too", async () => {
    booked(took("20000", "-310.00"));
    expect(await said(ask([one({ lines: [dr("20000", "310.00"), cr("51100", "310.00")] })]))).toMatch(BYFORM);
    expect(await t.store.proposals()).toEqual([]);
  });
  it("the door refuses it whoever calls it", async () => {
    const entry = { clientId: CLIENT_1, month: MONTH, date: "2026-11-05", memo: "x", currency: "USD", lines: [{ account: "20000", amount: "50.00" }, { account: "51100", amount: "-50.00" }], ruleId: "D3.16", rulebookVersion: t.deps.rulebookVersion };
    expect(await t.door.propose(AI, { entry, idempotencyKey: "k1" })).toMatchObject({ ok: false, code: "POLICY_DENIED" });
  });
  // Codex's last look, 26 December 2026: three ways a journal could still put a protected account right.
  it.each<[string, ReturnType<typeof took>, FreeEntry["lines"]]>([
    ["part of what is owed to a supplier", took("20000", "-310.00"), [dr("20000", "50.00"), cr("51100", "50.00")]],
    ["all of what is owed to a supplier, in two lines", took("20000", "-310.00"), [dr("20000", "160.00"), dr("20000", "150.00"), cr("51100", "310.00")]],
    ["part of what a customer owes", took("11000", "310.00"), [dr("40200", "50.00"), cr("11000", "50.00")]],
    ["all of undeposited funds", took("14000", "310.00"), [dr("40200", "310.00"), cr("14000", "310.00")]],
    ["part of undeposited funds", took("14000", "310.00"), [dr("40200", "50.00"), cr("14000", "50.00")]],
    ["undeposited funds back to what the customer owes", took("14000", "310.00"), [dr("11000", "310.00"), cr("14000", "310.00")]],
  ])("taking back %s, under a rule for something else, is a correction too", async (_n, line, lines) => {
    booked(line);
    expect(await said(ask([one({ lines })]))).toMatch(BYFORM);
    expect(await t.store.proposals()).toEqual([]);
  });
  it.each<[string, ReturnType<typeof took>, Partial<FreeEntry>]>([
    ["a supplier's credit for part of a bill, under its own rule", took("20000", "-310.00"), { ruleId: "C2.13", lines: [dr("20000", "50.00"), cr("51100", "50.00")] }],
    ["a price cut allowed to a customer, under its own rule", took("11000", "310.00"), { ruleId: "C1.13", lines: [dr("49100", "50.00"), cr("11000", "50.00")] }],
  ])("%s, is drafted for the reviewer, who is told what it may be", async (_n, line, over) => {
    booked(line);
    const { proposals: [p] } = await ok(ask([one(over)]));
    expect(p!.proposal).toMatchObject({ lane: "exception" });
    expect(p!.proposal.forReviewer?.notes.join(" ")).toMatch(/If it corrects a booked entry/);
  });
  describe("one saved before this rule was there, and approved", () => {
    const EXPIRES = NOW.getTime() + 3_600_000;
    /** Put straight in the store, as an entry saved by an older version is: the door never saw it with this rule in place. */
    async function saved(lines: FreeEntry["lines"], ruleId: string) {
      const { proposals: [p] } = await ok(ask([one()]));
      const entry = { ...p!.proposal.entry, ruleId, lines: lines.map((l) => ({ account: l.account, amount: l.side === "credit" ? `-${l.amount}` : l.amount })) };
      const hash = await payloadHash(entry);
      const old = { ...(await t.store.proposal(FIRM_A, p!.proposal.id))!, id: "prop_old", idempotencyKey: "old", entry, payloadHash: hash, state: "APPROVED" as const };
      t.store.proposal = async (_f, id) => (id === "prop_old" ? old : null);
      t.store.moveProposal = async (_f, _id, from, to) => (from.includes(old.state) ? (Object.assign(old, { state: to }), true) : false);
      t.store.approval = async () => ({ proposalId: "prop_old", approverId: REVIEWER.userId, payloadHash: hash, at: NOW.toISOString(), expiresAt: EXPIRES });
      return { old, post: () => t.door.execute(AI, { proposalId: "prop_old" }) };
    }
    it.each<[string, string, ReturnType<typeof took>, FreeEntry["lines"]]>([
      ["one that calls itself a correction", "D3.16", took("62100", "1.00"), [dr("20000", "50.00"), cr("51100", "50.00")]],
      ["one that takes back part of a bill", "C2.1", took("20000", "-310.00"), [dr("20000", "50.00"), cr("51100", "50.00")]],
      ["one that takes back undeposited funds", "C2.1", took("14000", "310.00"), [dr("40200", "310.00"), cr("14000", "310.00")]],
    ])("%s is not posted, and says so", async (_n, ruleId, line, lines) => {
      const s = await saved(lines, ruleId);
      booked(line);
      const r = await s.post();
      expect(r).toMatchObject({ ok: false, code: "STALE_STATE" });
      expect(r.ok ? "" : r.message).toMatch(BYFORM);
      expect(r.ok ? "" : r.message).toMatch(/Nothing was posted/);
      expect(s.old.state).toBe("INVALIDATED");
      expect(t.fake.posted()).toEqual([]);
    });
    it("an ordinary payment of a bill is posted", async () => {
      const s = await saved([dr("20000", "310.00"), cr("10100", "310.00")], "C2.9");
      booked(took("20000", "-310.00"));
      expect(await s.post()).toMatchObject({ ok: true, outcome: "COMMITTED" });
      expect(t.fake.posted()).toHaveLength(1);
    });
  });
  it.each<[string, ReturnType<typeof took>, FreeEntry["lines"]]>([
    ["paying part of a bill booked this month", took("20000", "-310.00"), [dr("20000", "50.00"), cr("10100", "50.00")]],
    ["paying a bill by card", took("20000", "-310.00"), [dr("20000", "310.00"), cr("21100", "310.00")]],
    ["banking a check that was waiting", took("14000", "310.00"), [dr("10100", "310.00"), cr("14000", "310.00")]],
    ["a customer's check that waits to be banked", took("11000", "310.00"), [dr("14000", "310.00"), cr("11000", "310.00")]],
    ["a customer paying by card through a processor", took("11000", "310.00"), [dr("14100", "310.00"), cr("11000", "310.00")]],
    ["paying a bill booked this month", took("20000", "-310.00"), [dr("20000", "310.00"), cr("10100", "310.00")]],
    ["a new bill of the size of an earlier payment", took("20000", "310.00"), [dr("51100", "310.00"), cr("20000", "310.00")]],
    ["a customer paying an invoice booked this month", took("11000", "310.00"), [dr("10100", "310.00"), cr("11000", "310.00")]],
  ])("%s is not a correction, and is drafted", async (_n, line, lines) => {
    booked(line);
    await ok(ask([one({ lines })]));
    expect(await t.store.proposals()).toHaveLength(1);
  });
});

describe("what code refuses", () => {
  it.each<[string, FreeEntry[], Partial<ProposeRequest>, RegExp]>([
    ["lines that don't balance", [one({ lines: [dr("51100", "310.00"), cr("20000", "310.01")] })], {}, /debits 310\.00, credits 310\.01/],
    ["an account the client doesn't have", [one({ lines: [dr("99999", "310.00"), cr("20000", "310.00")] })], {}, /99999/],
    ["a day outside the month", [one({ date: "2026-12-01" })], {}, /2026-12-01, outside 2026-11/],
    ["a rule nobody approved", [one({ ruleId: "Z9.9" })], {}, /no approved rule Z9\.9/],
    ["a line of zero", [one({ lines: [dr("51100", "310.00"), dr("62100", "0.00"), cr("20000", "310.00")] })], {}, /more than zero/],
    ["a document we never received", [one()], { sha256: "c".repeat(64) }, /No document/],
    ["the same entry given twice", [one(), one({ reason: "again" })], {}, /are the same/],
    ["no entries", [], {}, /no entry/],
  ])("%s, and nothing is drafted", async (_n, entries, over, say) => {
    expect(await said(ask(entries, over))).toMatch(say);
    expect(await t.store.proposals()).toEqual([]);
  });

  it("a mistake in the last entry leaves the first undrafted too", async () => {
    expect(await said(ask([LOAN, one({ lines: [dr("51100", "1.00"), cr("20000", "2.00")] })]))).toMatch(/Entry 2 of 2 does not balance/);
    expect(await t.store.proposals()).toEqual([]);
  });

  it("TENANT: another client's document, and a client the AI is not assigned to", async () => {
    await t.store.saveDocument(FIRM_A, CLIENT_2, { name: "x", mediaType: "image/png", sha256: "d".repeat(64) });
    expect(await said(ask([one()], { sha256: "d".repeat(64) }))).toMatch(/No document/);
    const refusal = await t.door.read(AI, { clientId: CLIENT_2, month: MONTH, what: "trial_balance" });
    if (refusal.ok) throw new Error("the AI should not reach this client");
    for (const sha256 of ["d".repeat(64), "e".repeat(64)]) expect(await said(ask([one()], { clientId: CLIENT_2, sha256 }))).toBe(refusal.message);
  });
});

describe("one document is recorded once", () => {
  it("the same entries again, in another order of words, give back the first ones", async () => {
    const a = await ok(ask([LOAN, MIXED]));
    const b = await ok(ask([{ ...LOAN, reason: "said another way" }, MIXED], { attemptId: "a2" }));
    expect(b.proposals.map((p) => [p.proposal.id, p.already])).toEqual(a.proposals.map((p) => [p.proposal.id, true]));
    expect(await t.store.proposals()).toHaveLength(2);
  });
  it.each<[string, () => FreeEntry[]]>([
    ["other figures", () => [one({ lines: [dr("62100", "310.00"), cr("20000", "310.00")] })]],
    ["one more entry", () => [one(), MIXED]],
  ])("%s for a document already drafted are refused until the reviewer rejects it", async (_n, entries) => {
    await ok(ask([one()]));
    expect(await said(ask(entries(), { attemptId: "a2" }))).toMatch(/already has an entry waiting/);
    expect(await t.store.proposals()).toHaveLength(1);
  });
  it("a call cut off after its first entry is finished by asking again", async () => {
    let calls = 0;
    const cut = { ...t.deps, door: { ...t.door, propose: (async (...a: Parameters<typeof t.door.propose>) => { if (++calls === 2) throw new Error("cut off"); return t.door.propose(...a); }) as typeof t.door.propose } };
    await expect(proposeEntries(cut, AI, { clientId: CLIENT_1, month: MONTH, sha256: SHA, entries: [LOAN, MIXED], attemptId: "a1" })).rejects.toThrow("cut off");
    expect(await t.store.proposals()).toHaveLength(1);
    const r = await ok(ask([LOAN, MIXED], { attemptId: "a2" }));
    expect(r.proposals.map((p) => p.already)).toEqual([true, false]);
    expect(await t.store.proposals()).toHaveLength(2);
  });
  it("two calls at the same moment make one set", async () => {
    await Promise.all([ask([LOAN, MIXED]), ask([LOAN, MIXED], { attemptId: "a2" })]);
    expect(await t.store.proposals()).toHaveLength(2);
  });
  it("draft_entry and propose_entries can't both record one document", async () => {
    const purchase = { clientId: CLIENT_1, month: MONTH, sha256: SHA, vendor: "Sample Supply Co", date: "2026-11-19", total: "40.00", currency: "USD", costs: [{ account: "51100", amount: "40.00" }], paidFrom: "20000", ruleId: "C2.1", reason: "x", confidence: 1, idempotencyKey: "k" };
    await ok(ask([LOAN, MIXED]));
    expect(await draftEntry(t.deps, AI, purchase)).toMatchObject({ ok: false });
    // The first entry is rejected and the second still waits: the document is still not free.
    const [first] = await t.store.proposals();
    await t.store.moveProposal(FIRM_A, first!.id, ["PENDING_APPROVAL"], "REJECTED", "r", "test");
    expect(await draftEntry(t.deps, AI, { ...purchase, idempotencyKey: "k2" })).toMatchObject({ ok: false });
    t = await setUp();
    expect(await draftEntry(t.deps, AI, purchase)).toMatchObject({ ok: true });
    expect(await said(ask([LOAN]))).toMatch(/already has an entry waiting/);
  });
  it("nor when both are called at the same moment", async () => {
    // Both look before either has saved: only the door's one claim for each document stands between them.
    let open = () => {};
    const gate = new Promise<void>((r) => { open = r; });
    let looked = 0;
    const both = { ...t.deps, door: { ...t.door, propose: (async (...a: Parameters<typeof t.door.propose>) => { if (++looked === 2) open(); await gate; return t.door.propose(...a); }) as typeof t.door.propose } };
    const purchase = { clientId: CLIENT_1, month: MONTH, sha256: SHA, vendor: "Sample Supply Co", date: "2026-11-19", total: "40.00", currency: "USD", costs: [{ account: "51100", amount: "40.00" }], paidFrom: "20000", ruleId: "C2.1", reason: "x", confidence: 1, idempotencyKey: "k" };
    const r = await Promise.all([draftEntry(both, AI, purchase), proposeEntries(both, AI, { clientId: CLIENT_1, month: MONTH, sha256: SHA, entries: [LOAN], attemptId: "a1" })]);
    expect(r.filter((x) => x.ok)).toHaveLength(1);
    expect(await t.store.proposals()).toHaveLength(1);
  });
  it("a rejected entry can be drafted again, put right", async () => {
    const { proposals: [p] } = await ok(ask([one()]));
    await t.store.moveProposal(FIRM_A, p!.proposal.id, ["PENDING_APPROVAL"], "REJECTED", "r", "test");
    expect((await ok(ask([LOAN], { attemptId: "a2" }))).alreadyUsedFor).toBe(p!.proposal.id);
  });
});

describe("what the AI can look at", () => {
  const look = async (over: Partial<EntriesAsked> = {}, clientId = CLIENT_1) => { const r = await monthEntries(t.door, AI, { clientId, month: MONTH, account: null, amount: null, words: null, ...over }); return r.ok ? r.text : r.say; };
  it("the booked entries, each whole and on one line", async () => {
    const text = await look();
    expect(text).toContain("2 of the 2 entries");
    expect(text).toContain("2026-11-05 | Sample Card Processor | Deposit from card settlement | 10100");
    expect(text.split("\n")).toHaveLength(3);
  });
  it.each<[string, Partial<EntriesAsked>]>([["an account", { account: "62100" }], ["an amount, whichever side", { amount: "75.00" }], ["words", { words: "FUEL stop" }]])("found by %s, with every line of the entry", async (_n, over) => {
    const text = await look(over);
    expect(text).toContain("1 of the 2 entries");
    expect(text).toMatch(/62100.*75\.00; 21100.*-75\.00/);
    expect(text).not.toContain("40000");
  });
  it("says when nothing matches", async () => expect(await look({ amount: "1.00" })).toContain("None of the 2"));
  it("TENANT: a client the AI is not assigned to shows nothing", async () => expect(await look({}, CLIENT_2)).toBe("Not found."));

  const tool = (name: string) => CHAT_TOOLS.find((x) => x.name === name)!;
  const ctx = (): ToolContext => ({ door: t.door, store: t.store, caller: AI, speaker: PREPARER, clean: testClean, rulebookVersion: admittedRules().version, linkSecret: LINK_SECRET, now: () => NOW, documents: async () => [], approvals: { open: async () => undefined, latest: async () => null, forProposal: async () => null }, attempt: { id: "t1", resumed: false } });
  it("any approved rule by its number, also by a part of it, and says when there is none", async () => {
    const { text } = await runTool(tool("read_rules"), ctx(), { ids: ["d3.16", "D3.16.2", "Z1"] });
    expect(text.match(/^Rule D3\.16,/gm)).toHaveLength(1);
    expect(text).toContain("no approved rule Z1");
  });
  it("the rules it reads are the build the door admits, all of them", () => {
    expect(ALL_RULES.buildId).toBe(admittedRules().version);
    for (const id of admittedRules().admitted) expect(ALL_RULES.rules.some((r) => r.id === id), id).toBe(true);
    for (const r of ALL_RULES.rules) expect(tool("read_rules").description).toContain(`${r.id} ${r.title}`);
  });
  it("the tool drafts, and tells the person what in plain words", async () => {
    const r = await runTool(tool("propose_entries"), ctx(), { clientId: CLIENT_1, month: MONTH, sha256: SHA, entries: [LOAN], question: null });
    expect(r.facts.map((f) => f.kind)).toEqual(["drafted"]);
    for (const words of ["Nothing is posted until the reviewer approves", "Debit 412.50 27100", "Credit 500.00 10100", "412.50 principal"]) expect(r.text).toContain(words);
    expect((await t.store.proposals())[0]).toMatchObject({ preparedBy: AI.userId, reportedBy: PREPARER.userId });
  });
  it("or asks, and the question is kept", async () => {
    const r = await runTool(tool("propose_entries"), ctx(), { clientId: CLIENT_1, month: MONTH, sha256: SHA, entries: null, question: { seen: "A letter", ask: "Who signed it?", suggestion: null } });
    expect(r.facts.map((f) => f.kind)).toEqual(["question"]);
    expect(await t.store.questionsFor(FIRM_A, CLIENT_1, MONTH)).toHaveLength(1);
  });
});

describe("only our own chat is free", () => {
  it("the connector's tools have none of the three, and our chat has no draft_entry", () => {
    const names = (l: typeof CHAT_TOOLS) => l.map((x) => x.name as string);
    for (const n of ["propose_entries", "month_entries", "read_rules"]) expect([names(PERSON_TOOLS).includes(n), names(CHAT_TOOLS).includes(n)]).toEqual([false, true]);
    expect(names(CHAT_TOOLS)).not.toContain("draft_entry");
  });
  it("the chat is told it does the accounting, and keeps every rule about approving", () => {
    expect(CHAT_INSTRUCTIONS).not.toContain("draft_entry");
    expect(CHAT_INSTRUCTIONS).not.toContain("Never add, convert");
    for (const line of CLOSE_INSTRUCTIONS.split("\n").filter((l) => /never (post|approve)|make a balance agree|another way|one client/i.test(l))) expect(CHAT_INSTRUCTIONS).toContain(line);
  });
});

// Assumed by Claude: the made-up entries are ordinary ones, chosen to have many lines and not to repeat a case of the suite.
