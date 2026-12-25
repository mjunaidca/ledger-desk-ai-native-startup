// Step 45, found on staging on 25 December 2026: a preparer told our chat that 87.50 was booked to the wrong account. The
// AI worked out the right entry three times and filed it none of them, because propose_entries took nothing without a
// document's sha256, which no bookkeeper has. Written before the fix. Everything here is made up, and no model runs.
import { env, runInDurableObject } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { describeLink } from "../src/approval/describe";
import type { Caller } from "../src/dsor/types";
import { fakeAdapter } from "../src/dsor/adapters";
import { createDoor } from "../src/dsor/door";
import { memoryStore } from "../src/dsor/store";
import type { MonthKey } from "../src/month/contract";
import { admittedRules } from "../src/rules/admitted";
import { CHAT_TOOLS, runTool, type ToolContext } from "../src/tools/index";
import type { CloseWorker as CloseWorkerClass } from "../src/worker/close-worker";
import { EDGE_CHART } from "./edge-cases/chart";
import { AI, booksSeed, CLIENT_1, CLIENT_2, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, PREPARER, REVIEWER } from "./kit";
import { loaded } from "./month-kit";
import { testClean } from "./privacy/kit";

const SAID = "The 87.50 from 3 november sits in vehicle fuel but that was the wrong receipt. The owner told me it was printer paper and folders.";
const line = (id: string, entryId: string, account: string, amount: string, memo: string, date = "2026-11-03") => ({ id, entryId, date, account, amount, memo, cleared: true });
const CHART: Array<readonly [string, string]> = [...EDGE_CHART.map(([a, n]) => [a, n] as const), ["69200", "Office supplies and postage"]];
/** The staging month: a card charge parked in the holding account, then moved to fuel on the wrong receipt. */
const BOOKED = [
  line("L1", "E1", "14900", "87.50", "Card charge"), line("L2", "E1", "21100", "-87.50", "Card charge"),
  line("L3", "E2", "62100", "87.50", "Fuel for the service van"), line("L4", "E2", "14900", "-87.50", "Fuel for the service van"),
  line("L5", "E4", "62100", "40.00", "Fuel and a part"), line("L6", "E4", "51100", "10.00", "Fuel and a part"), line("L7", "E4", "21100", "-50.00", "Fuel and a part"),
];
async function setUp() {
  const store = memoryStore();
  const seed = firmSeed(FIRM_A);
  await store.seed({ ...seed, clients: seed.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, holdingAccounts: ["14900"] } : c)) });
  const fake = fakeAdapter([{ ...booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), accounts: CHART.map(([account, name]) => ({ account, name, balance: "0.00", currency: "USD" })), lines: BOOKED }]);
  const door = createDoor({ store, adapterFor: () => fake, rules: admittedRules(), linkSecret: LINK_SECRET, now: () => NOW });
  return { store, door, fake };
}
let t: Awaited<ReturnType<typeof setUp>>;
let calls = 0;
beforeEach(async () => { t = await setUp(); });

const tool = (name: string) => CHAT_TOOLS.find((x) => x.name === name)!;
const ctx = (over: Partial<ToolContext> = {}): ToolContext => ({ door: t.door, store: t.store, caller: AI, speaker: PREPARER, said: () => [SAID], clean: testClean, rulebookVersion: admittedRules().version, linkSecret: LINK_SECRET, now: () => NOW, documents: async () => [], approvals: { open: async () => undefined, latest: async () => null, forProposal: async () => null }, attempt: { id: `t${++calls}`, resumed: false }, ...over }) as ToolContext;
const dr = (account: string, amount = "87.50") => ({ account, side: "debit", amount });
const cr = (account: string, amount = "87.50") => ({ account, side: "credit", amount });
const MOVE = { date: "2026-11-03", vendor: null, lines: [cr("62100"), dr("69200")], ruleId: "D3.16", reason: "Printer paper and folders, not fuel", working: null, openQuestion: null, confidence: 0.97 };
const correct = (entry: object = {}, args: object = {}, over: Partial<ToolContext> = {}) => runTool(tool("propose_entries"), ctx(over), { clientId: CLIENT_1, month: MONTH, sha256: null, corrects: "E2", entries: [{ ...MOVE, ...entry }], question: null, ...args });
const waiting = () => t.store.proposals();

describe("a booked entry is put right on a person's word", () => {
  it("the accounts these tests use are on the chart", () => expect(["62100", "69200", "14900", "21100", "20000", "10100"].filter((a) => !CHART.some(([x]) => x === a))).toEqual([]));
  it("the AI sees each booked entry's ID", async () => {
    const { text } = await runTool(tool("month_entries"), ctx(), { clientId: CLIENT_1, month: MONTH, account: "62100", amount: null, words: null });
    expect(text).toContain("E2 | 2026-11-03");
  });
  it("it is filed with no document, waits for the reviewer's own decision, and posts nothing", async () => {
    const r = await correct();
    expect(r.facts.map((f) => f.kind)).toEqual(["drafted"]);
    const [p, ...more] = await waiting();
    expect(more).toEqual([]);
    expect(p).toMatchObject({ state: "PENDING_APPROVAL", lane: "exception", preparedBy: AI.userId, reportedBy: PREPARER.userId, entry: { date: "2026-11-03", ruleId: "D3.16", lines: [{ account: "62100", amount: "-87.50" }, { account: "69200", amount: "87.50" }] } });
    expect(p!.exceptionReasons).toContain("accounting_judgement");
    expect(t.fake.posted()).toEqual([]);
  });
  it("EVIDENCE: it claims no document, and the approval page says so, shows the booked entry and the person's own words", async () => {
    await correct();
    const [p] = await waiting();
    expect(p!.entry.evidenceIds).toBeUndefined();
    const page = describeLink({ firmId: FIRM_A, clientId: CLIENT_1, month: MONTH, reviewerId: "r", target: { kind: "exception", proposalId: p!.id }, payloadHash: "h", expiresAt: 0 } as never, { workpapers: [], proposals: [p!] }).lines.join("\n");
    for (const words of ["No document: nobody has sent a paper that shows this", SAID, "Fuel for the service van", "62100 87.50"]) expect(page).toContain(words);
  });
  it("EVIDENCE: the words are the ones we kept, whatever the AI says the person said, and personal details are taken out", async () => {
    await correct({ reason: "The owner sent the right receipt" });
    const [p] = await waiting();
    expect(p!.forReviewer!.notes.join("\n")).toContain(SAID);
    t = await setUp();
    const r = await correct({}, {}, { clean: async () => ({ ok: false, say: "The words could not be checked." }) as never });
    expect(r.text).toContain("could not be checked");
    expect(await waiting()).toEqual([]);
    await correct({}, {}, { clean: async (_kind, words) => ({ ok: true, text: words.replace("The owner", "[PERSON]") }) as never });
    const notes = (await waiting())[0]!.forReviewer!.notes.join("\n");
    expect(notes).toContain("[PERSON] told me it was printer paper");
    expect(notes).not.toContain("The owner told me");
  });
  it("the document behind the booked entry is found by our code and named, not asked for", async () => {
    const doc = await t.store.saveDocument(FIRM_A, CLIENT_1, { name: "fuel-stop.pdf", mediaType: "application/pdf", sha256: "a".repeat(64) });
    const made = await t.door.propose(AI, { entry: { clientId: CLIENT_1, month: MONTH, date: "2026-11-03", memo: "Fuel for the service van", currency: "USD", lines: [{ account: "62100", amount: "87.50" }, { account: "14900", amount: "-87.50" }], ruleId: "D3.16", rulebookVersion: admittedRules().version, evidenceIds: [doc.documentId] }, idempotencyKey: "k" });
    if (!made.ok) throw new Error(made.message);
    await t.store.moveProposal(FIRM_A, made.value.id, ["PENDING_APPROVAL"], "COMMITTED", "r", "test", { entryId: "E2" });
    await correct();
    expect((await waiting()).find((p) => p.id !== made.value.id)!.forReviewer!.notes.join("\n")).toContain("fuel-stop.pdf");
  });
  it("part of an amount may move, to more than one account", async () => {
    const r = await correct({ lines: [cr("62100", "60.00"), dr("69200", "40.00"), dr("51100", "20.00")] });
    expect(r.facts[0]!.kind).toBe("drafted");
  });
});

describe("what a person's word alone can't do", () => {
  it.each<[string, object, object, Partial<ToolContext>, RegExp]>([
    ["file with neither a document nor a booked entry", {}, { corrects: null }, {}, /document.*booked entry/i],
    ["give both", {}, { sha256: "a".repeat(64) }, {}, /not both|one of the two/i],
    ["correct an entry the books don't have", {}, { corrects: "E9" }, {}, /no booked entry E9/i],
    ["add a cost that was never booked", { lines: [dr("69200"), cr("51100")] }, {}, {}, /only moves/i],
    ["move more than was booked", { lines: [cr("62100", "87.51"), dr("69200", "87.51")] }, {}, {}, /only moves/i],
    ["add to the wrong account instead of taking from it", { lines: [dr("62100"), cr("69200")] }, {}, {}, /only moves/i],
    ["hide a second effect behind a move that balances", { lines: [cr("62100"), dr("69200"), dr("51100", "500.00"), cr("40200", "500.00")] }, {}, {}, /only moves/i],
    ["touch the bank", { lines: [cr("62100"), dr("10100")] }, {}, {}, /10100/],
    ["touch what we owe suppliers", { lines: [cr("62100"), dr("20000")] }, {}, {}, /20000/],
    ["touch the holding account", { lines: [dr("14900"), cr("62100")] }, {}, {}, /14900/],
    ["change the day", { date: "2026-11-30" }, {}, {}, /2026-11-03/],
    ["cite another rule", { ruleId: "C2.1" }, {}, {}, /D3\.16/],
    ["come from nobody", {}, {}, { speaker: undefined }, /person/i],
    ["come from an AI, not a person", {}, {}, { speaker: { ...PREPARER, kind: "ai" } as Caller }, /only a person/i],
    ["come through an AI app outside our own chat", {}, {}, { viaApp: true } as Partial<ToolContext>, /only a person/i],
    ["take from two of its accounts at once", { lines: [cr("62100", "40.00"), cr("51100", "500.00"), dr("69200", "540.00")] }, { corrects: "E4" }, {}, /only moves/i],
    ["come with no words of theirs", {}, {}, { said: () => [] }, /person/i],
  ])("%s", async (_n, entry, args, over, say) => {
    const r = await correct(entry, args, over);
    expect(r.text).toMatch(say);
    expect(await waiting()).toEqual([]);
  });
  it("name an account the client doesn't have: the AI is told the ones it has, because only a document's tool shows them", async () => {
    const r = await correct({ lines: [cr("62100"), dr("69999")] });
    expect(r.text).toMatch(/69999 is not on this client's chart.*69200 Office supplies and postage/);
    expect(await waiting()).toEqual([]);
  });
  it("two entries at once", async () => {
    const r = await correct({}, { entries: [MOVE, { ...MOVE, lines: [cr("62100", "1.00"), dr("51100", "1.00")] }] });
    expect(r.text).toMatch(/one entry/i);
    expect(await waiting()).toEqual([]);
  });
  it("TENANT: another client of the firm", async () => {
    expect((await correct({}, { clientId: CLIENT_2 })).facts.some((f) => f.kind === "drafted")).toBe(false);
    expect(await waiting()).toEqual([]);
  });
  it("a question about no document is asked in the chat, not kept against a document that isn't there", async () => {
    const r = await correct({}, { entries: null, question: { seen: "nothing", ask: "Which receipt?", suggestion: null } });
    expect(r.text).toMatch(/ask .*in your reply/i);
    expect(await t.store.questionsFor(FIRM_A, CLIENT_1, MONTH)).toEqual([]);
  });
});

describe("one booked entry is corrected once", () => {
  it("the same again gives back the first; a different one is refused while it waits, and after it is posted", async () => {
    await correct();
    const [p] = await waiting();
    expect((await correct({ reason: "in other words" })).text).toContain(`already drafted as ${p!.id}`);
    const other = { lines: [cr("62100"), dr("51100")] };
    expect((await correct(other)).text).toContain(p!.id);
    await t.store.moveProposal(FIRM_A, p!.id, ["PENDING_APPROVAL"], "COMMITTED", "r", "test", { entryId: "E3" });
    expect((await correct(other)).text).toMatch(/already.*corrected|already has/i);
    expect(await waiting()).toHaveLength(1);
  });
  it("two calls at the same moment make one", async () => {
    await Promise.all([correct(), correct({ reason: "in other words" }), correct({ lines: [cr("62100"), dr("51100")] })]);
    expect(await waiting()).toHaveLength(1);
  });
  it("after the reviewer rejects it, it can be put right", async () => {
    await correct();
    await t.store.moveProposal(FIRM_A, (await waiting())[0]!.id, ["PENDING_APPROVAL"], "REJECTED", "r", "test");
    expect((await correct({ lines: [cr("62100"), dr("51100")] })).facts[0]!.kind).toBe("drafted");
  });
});

describe("the chat knows whose month it is", () => {
  const ASK = "which client is this";
  const chatOf = async () => {
    const { key, world } = await loaded();
    const person: Caller = { ...REVIEWER, firmId: world.firm.firmId };
    const ns = (env as Env).CLOSE_WORKER;
    const stub = ns.get(ns.idFromName(`desk:${key.firmId}:${key.clientId}`));
    return { key: key as MonthKey, person, stub, chat: stub as unknown as CloseWorkerClass };
  };
  type Spied = { seen?: string[]; recordedTurn: (c: unknown) => Promise<unknown> };
  const script = (stub: DurableObjectStub, turns: object) => runInDurableObject(stub, async (_o, s) => s.storage.kv.put("recorded-script", turns));
  it("the AI is told the client's ID and the month, from what we stored and not from the message", async () => {
    const { key, person, stub, chat } = await chatOf();
    await chat.askAsIn(person, key, { text: "hello", requestId: "q0" });
    const text = `${ASK} client-of-somebody-else 2020-01`;
    await script(stub, { [text]: [{ text: "This one." }] });
    // Everything the model is sent, its instructions included.
    await runInDurableObject(stub, async (o) => {
      const w = o as unknown as Spied;
      const was = w.recordedTurn.bind(o);
      w.recordedTurn = async (c) => { (w.seen ??= []).push(JSON.stringify(c)); return was(c); };
    });
    await chat.askAsIn(person, key, { text, requestId: "q1" });
    const [first] = await runInDurableObject(stub, async (o) => (o as unknown as Spied).seen ?? []);
    expect(first).toContain(`This conversation is about the client whose ID is ${key.clientId}, and the month ${key.month}`);
    expect(first).not.toContain("whose ID is client-of-somebody-else");
  });
  it("END TO END: the preparer's message is filed, and their own words reach the reviewer", async () => {
    const { key, person, stub, chat } = await chatOf();
    await chat.askAsIn(person, key, { text: "hello", requestId: "q0" });
    // The made-up month's books, with the staging entry in them.
    await runInDurableObject(stub, async (o, s) => {
      const w = s.storage.kv.get("dev-world") as { books: { lines: unknown[]; accounts: unknown[] } };
      w.books.lines.push(...BOOKED);
      w.books.accounts = [...w.books.accounts.filter((a) => !CHART.some(([c]) => c === (a as { account: string }).account)), ...CHART.map(([account, name]) => ({ account, name, balance: "0.00", currency: "USD" }))];
      s.storage.kv.put("dev-world", w);
      for (const k of [...s.storage.kv.list()].map(([k]) => k).filter((k) => k.startsWith("dev:books"))) s.storage.kv.delete(k);
      (o as unknown as { dev: unknown }).dev = undefined;
    });
    const text = "that cost is in the wrong account, please move it";
    await script(stub, { [text]: [{ toolCall: { name: "propose_entries", args: { clientId: key.clientId, month: key.month, sha256: null, corrects: "E2", entries: [MOVE], question: null } } }, { text: "Done." }] });
    const r = await chat.askAsIn(person, key, { text, requestId: "q1" });
    expect(r.answer).toContain("Nothing is posted until the reviewer approves");
    expect(r.answer).toContain(`"${text}"`);
  });
});

// Assumed by Claude:
// - A made-up month like the staging one is enough: the entry IDs and the holding account are what matter here.
