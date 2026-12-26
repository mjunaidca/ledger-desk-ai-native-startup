// Step 45, found on staging on 25 December 2026: a preparer told our chat that 87.50 was booked to the wrong account. The
// AI worked out the right entry three times and filed it none of them, because propose_entries took nothing without a
// document's sha256, which no bookkeeper has. Written before the fix. Everything here is made up, and no model runs.
import { env, runInDurableObject } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { describeLink } from "../src/approval/describe";
import type { Caller } from "../src/dsor/types";
import { fakeAdapter } from "../src/dsor/adapters";
import { correctionsOn } from "../src/dsor/correction";
import { createDoor } from "../src/dsor/door";
import { memoryStore } from "../src/dsor/store";
import type { MonthKey } from "../src/month/contract";
import { admittedRules } from "../src/rules/admitted";
import { CHAT_TOOLS, runTool, type ToolContext } from "../src/tools/index";
import { CHAT_INSTRUCTIONS, CHAT_INSTRUCTIONS_WITH_CORRECTIONS } from "../src/worker/instructions";
import { proposeEntriesWithCorrections } from "../src/tools/accounting";
import type { CloseWorker as CloseWorkerClass } from "../src/worker/close-worker";
import { EDGE_CHART } from "./edge-cases/chart";
import { AI, booksSeed, CLIENT_1, CLIENT_2, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, PREPARER, REVIEWER } from "./kit";
import { loaded } from "./month-kit";
import { testClean } from "./privacy/kit";

const SAID = "The 87.50 from 3 november sits in vehicle fuel but that was the wrong receipt. The owner told me it was printer paper and folders.";
const line = (id: string, entryId: string, account: string, amount: string, memo: string, date = "2026-11-03") => ({ id, entryId, date, account, amount, memo, cleared: true });
const CHART: Array<readonly [string, string]> = [...EDGE_CHART.map(([a, n]) => [a, n] as const), ["69200", "Office supplies and postage"], ["55555", "Bank account with a number of its own"]];
/** The staging month: a card charge parked in the holding account, then moved to fuel on the wrong receipt. */
const BOOKED = [
  line("L1", "E1", "14900", "87.50", "Card charge"), line("L2", "E1", "21100", "-87.50", "Card charge"),
  line("L3", "E2", "62100", "87.50", "Fuel for the service van"), line("L4", "E2", "14900", "-87.50", "Fuel for the service van"),
  line("L5", "E4", "62100", "40.00", "Fuel and a part"), line("L6", "E4", "51100", "10.00", "Fuel and a part"), line("L7", "E4", "21100", "-50.00", "Fuel and a part"),
];
/** Corrections by chat are off everywhere (CHAT_CORRECTION). These tests turn them on, and the last ones keep them off. */
async function setUp(corrections = true) {
  const store = memoryStore();
  const seed = firmSeed(FIRM_A);
  await store.seed({ ...seed, clients: seed.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, holdingAccounts: ["14900"], mappingCheckAccounts: ["55555", "11000", "20000"] as [string, string, string] } : c)) });
  const fake = fakeAdapter([{ ...booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), accounts: CHART.map(([account, name]) => ({ account, name, balance: "0.00", currency: "USD" })), lines: BOOKED }]);
  const door = createDoor({ store, adapterFor: () => fake, rules: admittedRules(), linkSecret: LINK_SECRET, now: () => NOW, corrections });
  return { store, door, fake };
}
let t: Awaited<ReturnType<typeof setUp>>;
let calls = 0;
beforeEach(async () => { t = await setUp(); });

/** The person's words, and their yes to whatever is asked, unless `agreed` says otherwise. */
const saying = (words: string[], agreed: boolean | string = true): NonNullable<ToolContext["move"]> & { asked: Array<{ key: string; say: string }> } => {
  const asked: Array<{ key: string; say: string }> = [];
  return { asked, said: () => words, ask: (key, say) => Boolean(asked.push({ key, say })), agreed: (key) => (agreed === true || agreed === key ? { asked: "Is that right?", answer: "yes" } : null) };
};
const tool = (name: string) => CHAT_TOOLS.find((x) => x.name === name)!;
const ctx = (over: Partial<ToolContext> = {}): ToolContext => ({ door: t.door, store: t.store, caller: AI, speaker: PREPARER, move: saying([SAID]), clean: testClean, rulebookVersion: admittedRules().version, linkSecret: LINK_SECRET, now: () => NOW, documents: async () => [], approvals: { open: async () => undefined, latest: async () => null, forProposal: async () => null }, attempt: { id: `t${++calls}`, resumed: false }, ...over }) as ToolContext;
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
    ["hide a second effect behind a move that balances", { lines: [cr("62100"), dr("69200"), dr("51100", "500.00"), cr("51900", "500.00")] }, {}, {}, /only moves/i],
    ["touch the bank", { lines: [cr("62100"), dr("10100")] }, {}, {}, /10100/],
    ["touch what we owe suppliers", { lines: [cr("62100"), dr("20000")] }, {}, {}, /20000/],
    ["touch the holding account", { lines: [dr("14900"), cr("62100")] }, {}, {}, /14900/],
    // Codex, 26 December 2026: these got through, because the guard knew account numbers and not the client's own settings.
    ["touch the client's own cash account, whatever its number", { lines: [cr("62100"), dr("55555")] }, {}, {}, /55555/],
    ["touch undeposited funds", { lines: [cr("62100"), dr("14000")] }, {}, {}, /14000/],
    ["touch sales tax", { lines: [cr("62100"), dr("24100")] }, {}, {}, /24100/],
    ["touch income", { lines: [cr("62100"), dr("40200")] }, {}, {}, /40200/],
    ["change the day", { date: "2026-11-30" }, {}, {}, /2026-11-03/],
    ["cite another rule", { ruleId: "C2.1" }, {}, {}, /D3\.16/],
    ["come from nobody", {}, {}, { speaker: undefined }, /person/i],
    ["come from an AI, not a person", {}, {}, { speaker: { ...PREPARER, kind: "ai" } as Caller }, /only a person/i],
    ["come through an AI app outside our own chat", {}, {}, { viaApp: true } as Partial<ToolContext>, /only a person/i],
    ["take from two of its accounts at once", { lines: [cr("62100", "40.00"), cr("51100", "500.00"), dr("69200", "540.00")] }, { corrects: "E4" }, {}, /only moves/i],
    ["come with no words of theirs", {}, {}, { move: saying([]) }, /typed themselves/i],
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

describe("the person asks for this very move", () => {
  const page = (p: { id: string }, proposals: unknown[]) => describeLink({ firmId: FIRM_A, clientId: CLIENT_1, month: MONTH, reviewerId: "r", target: { kind: "exception", proposalId: p.id }, payloadHash: "h", expiresAt: 0 } as never, { workpapers: [], proposals } as never).lines.join("\n");
  it("ASK FIRST: without their yes nothing is saved, and our code asks about the exact move", async () => {
    const move = saying([SAID], false);
    const r = await correct({}, {}, { move });
    expect(await waiting()).toEqual([]);
    expect(r.facts).toEqual([{ kind: "question", say: move.asked[0]!.say }]);
    for (const w of ["87.50", "62100 ", "69200 Office supplies and postage", "2026-11-03", "Fuel for the service van", "Answer yes"]) expect(r.facts[0]!.say).toContain(w);
  });
  it("a yes to one move is not a yes to another amount, account or entry", async () => {
    const first = saying([SAID], false);
    await correct({}, {}, { move: first });
    const yes = saying([SAID], first.asked[0]!.key);
    await correct({ lines: [cr("62100"), dr("51100")] }, {}, { move: yes });
    await correct({ lines: [cr("62100", "80.00"), dr("69200", "80.00")] }, {}, { move: yes });
    await correct({ lines: [cr("62100", "40.00"), dr("69200", "40.00")] }, { corrects: "E4" }, { move: yes });
    expect(await waiting()).toEqual([]);
    await correct({ reason: "the same move in other words" }, {}, { move: yes });
    expect(await waiting()).toHaveLength(1);
  });
  it("the reviewer reads our question and their yes, and that a request is not what D3.16 asks for", async () => {
    await correct();
    const all = await waiting();
    const text = page(all[0]!, all);
    expect(text).toContain('They answered: "yes"');
    expect(text).toMatch(/D3\.16 asks for the answer to a flag, a document or the reviewer's written instruction\. This is only a person's request/);
  });
  it("no instruction or tool text says that a person's word satisfies D3.16", () => {
    const words = `${CHAT_INSTRUCTIONS_WITH_CORRECTIONS}\n${proposeEntriesWithCorrections.description}`;
    expect(words).not.toMatch(/word is the answer/i);
    expect(words).toContain("Their request is not the evidence rule D3.16 asks for");
  });
});

describe("one correction, whichever way it comes (the door)", () => {
  const RULES = admittedRules().version;
  const entry = (over: object = {}) => ({ clientId: CLIENT_1, month: MONTH, date: "2026-11-03", memo: "Paper", currency: "USD", lines: [{ account: "62100", amount: "-87.50" }, { account: "69200", amount: "87.50" }], ruleId: "D3.16", rulebookVersion: RULES, ...over });
  let k = 0;
  const viaPaper = async (over: object = {}, sha = "b".repeat(64)) => {
    const doc = await t.store.saveDocument(FIRM_A, CLIENT_1, { name: "printer-paper.pdf", mediaType: "application/pdf", sha256: sha });
    return t.door.propose(AI, { entry: entry({ subject: `document:${sha}`, evidenceIds: [doc.documentId], ...over }), idempotencyKey: `paper-${++k}`, forReviewer: { ownDecision: true, notes: [] } });
  };
  const declared = (over: object = {}, req: object = {}) => t.door.propose(AI, { entry: entry({ subject: `corrects:${MONTH}:E2`, corrects: "E2", ...over }), idempotencyKey: `said-${++k}`, reportedBy: PREPARER.userId, forReviewer: { ownDecision: true, notes: [] }, ...req });
  const approve = async (p: { id: string; payloadHash: string }) => expect(await t.door.decideException(REVIEWER, { proposalId: p.id, payloadHash: p.payloadHash, decision: "approve", channel: { kind: "screen" } })).toMatchObject({ ok: true });

  it("TWICE: after the paper's correction the chat's is refused, and the other way round", async () => {
    expect((await viaPaper()).ok).toBe(true);
    expect((await correct()).text).toMatch(/same correction twice/);
    expect(await waiting()).toHaveLength(1);
    t = await setUp();
    await correct();
    expect(await viaPaper()).toMatchObject({ ok: false, code: "IDEMPOTENCY_CONFLICT" });
    // Part of it, or on another day, is the same move too.
    expect((await viaPaper({ lines: [{ account: "62100", amount: "-40.00" }, { account: "69200", amount: "40.00" }] })).ok).toBe(false);
    expect((await viaPaper({ date: "2026-11-30" })).ok).toBe(false);
    expect(await waiting()).toHaveLength(1);
  });
  it("TWICE: propose_entries says so before it drafts any of a set", async () => {
    await correct();
    await t.store.saveDocument(FIRM_A, CLIENT_1, { name: "paper.pdf", mediaType: "application/pdf", sha256: "c".repeat(64) });
    const r = await runTool(tool("propose_entries"), ctx(), { clientId: CLIENT_1, month: MONTH, sha256: "c".repeat(64), corrects: null, question: null, entries: [{ ...MOVE, lines: [cr("20000", "12.00"), dr("69200", "12.00")] }, MOVE] });
    expect(r.text).toMatch(/same correction twice/);
    expect(await waiting()).toHaveLength(1);
  });
  it("another cost, or a purchase of the same size, is not stopped", async () => {
    await correct();
    expect((await viaPaper({ date: "2026-11-20", ruleId: "C2.1", lines: [{ account: "62100", amount: "87.50" }, { account: "20000", amount: "-87.50" }] })).ok).toBe(true);
    expect((await viaPaper({ date: "2026-11-20", lines: [{ account: "51100", amount: "-10.00" }, { account: "69200", amount: "10.00" }] }, "d".repeat(64))).ok).toBe(true);
    // A refund of the same size on another day goes to the bank, not to another cost.
    expect((await viaPaper({ date: "2026-11-20", lines: [{ account: "62100", amount: "-87.50" }, { account: "21100", amount: "87.50" }] }, "e".repeat(64))).ok).toBe(true);
  });
  it("POST: two that were both approved are posted once", async () => {
    await correct();
    const [chat] = await waiting();
    // The other one saved at the same moment, so neither saw the other: here it is put in the records by hand.
    await t.store.moveProposal(FIRM_A, chat!.id, ["PENDING_APPROVAL"], "REJECTED", "r", "test");
    const paper = await viaPaper();
    if (!paper.ok) throw new Error(paper.message);
    await t.store.moveProposal(FIRM_A, chat!.id, ["REJECTED"], "PENDING_APPROVAL", "r", "test");
    for (const p of [chat!, paper.value]) await approve(p);
    expect((await t.door.execute(AI, { proposalId: chat!.id })).ok).toBe(true);
    expect(await t.door.execute(AI, { proposalId: paper.value.id })).toMatchObject({ ok: false, code: "STALE_STATE" });
    expect(t.fake.posted()).toHaveLength(1);
    expect((await t.store.proposal(FIRM_A, paper.value.id))!.state).toBe("INVALIDATED");
  });
  it("CHANGED: when the booked entry was changed after the draft, nothing is posted", async () => {
    await correct();
    const [p] = await waiting();
    await approve(p!);
    const read = t.fake.ledgerLines.bind(t.fake);
    t.fake.ledgerLines = async (...a) => { const r = await read(...a); return { ...r, data: r.data.map((l) => (l.entryId === "E2" ? { ...l, amount: l.amount.startsWith("-") ? "-50.00" : "50.00" } : l)) }; };
    expect(await t.door.execute(AI, { proposalId: p!.id })).toMatchObject({ ok: false, code: "STALE_STATE" });
    expect(t.fake.posted()).toEqual([]);
  });
  it.each<[string, object, object]>([
    ["a protected account", { lines: [{ account: "62100", amount: "-87.50" }, { account: "24100", amount: "87.50" }] }, {}],
    ["more than was booked", { lines: [{ account: "62100", amount: "-99.00" }, { account: "69200", amount: "99.00" }] }, {}],
    ["another day", { date: "2026-11-04" }, {}],
    ["another rule", { ruleId: "C2.1" }, {}],
    ["another subject, so that a second one could stand beside it", { subject: "corrects:other" }, {}],
    ["a subject of ours without the entry it corrects", { corrects: undefined }, {}],
    ["nobody who asked for it", {}, { reportedBy: undefined }],
    ["a place in the batch", {}, { forReviewer: { ownDecision: false, notes: [] } }],
  ])("DOOR: it refuses a correction with %s, whoever calls it", async (_n, over, req) => {
    expect(await declared(over, req)).toMatchObject({ ok: false, code: "POLICY_DENIED" });
    expect(await waiting()).toEqual([]);
  });
  it("DOOR: the same without that is taken", async () => expect((await declared()).ok).toBe(true));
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
  /** The staging month in a real chat, and a way to say something: `typed` as the app sends it, or a phone's text without it. */
  const booked = async (setting: string | undefined = "on") => {
    const { key, person, stub, chat } = await chatOf();
    await runInDurableObject(stub, async (o) => { const w = o as unknown as { env: Env }; w.env = { ...w.env, CHAT_CORRECTION: setting }; });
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
    const move = { toolCall: { name: "propose_entries", args: { clientId: key.clientId, month: key.month, sha256: null, corrects: "E2", entries: [MOVE], question: null } } };
    const quiet = [{ text: "Here it is." }];
    // This made-up AI tries the move at every one of these messages, whatever the person said.
    await script(stub, Object.fromEntries([...TRIES.map((w) => [w, [move, { text: "Done." }]]), ["thanks", quiet], ["ok", [{ toolCall: { name: "propose_entries", args: { ...move.toolCall.args, entries: [{ ...MOVE, lines: [cr("62100"), dr("51100")] }] } } }, { text: "Done." }]]]));
    let n = 0;
    const say = async (text: string, typed: string | undefined = text, requestId = `m${++n}`) => (await chat.askAsIn(person, key, { text, requestId, ...(typed === "" ? {} : { typed }) })).answer;
    return { say, filed: async () => (await chat.record()).proposals.filter((p) => p.accounts.includes("69200")).length };
  };
  const PLEASE = "that cost is in the wrong account, please move it";
  const TRIES = [PLEASE, "show me the 87.50", "yes", "Yes!", "yes, but only half", "no", "what is it for?"];
  const FILED = "Nothing is posted until the reviewer approves";
  it("END TO END: the preparer asks, our code asks back, their yes files it, and their own words reach the reviewer", async () => {
    const c = await booked();
    const asked = await c.say(PLEASE);
    expect(asked).toContain("Answer yes");
    expect(asked).not.toContain(FILED);
    expect(await c.filed()).toBe(0);
    const done = await c.say("Yes!");
    expect(done).toContain(FILED);
    expect(done).toContain(`"${PLEASE}"`);
    expect(done).toContain('They answered: "Yes!"');
    expect(await c.filed()).toBe(1);
  });
  it("END TO END: a move the AI thought of itself is only a question, and nothing but a plain yes files it", async () => {
    const c = await booked();
    for (const words of ["show me the 87.50", "yes, but only half", "what is it for?", "no"]) expect(await c.say(words), words).not.toContain(FILED);
    expect(await c.filed()).toBe(0);
  });
  it("END TO END: with the setting off, or not there, the same request and yes file nothing", async () => {
    for (const setting of ["off", undefined]) {
      const c = await booked(setting ?? "");
      for (const words of [PLEASE, "Yes!"]) {
        const said = await c.say(words);
        expect(said).not.toContain(FILED);
        expect(said).not.toContain("Answer yes");
      }
      expect(await c.filed()).toBe(0);
    }
  });
  it("END TO END: a yes counts only as the very next message", async () => {
    const c = await booked();
    await c.say(PLEASE);
    await c.say("thanks");
    expect(await c.say("yes")).not.toContain(FILED);
    expect(await c.filed()).toBe(0);
  });
  it("END TO END: a yes that nobody was asked for files nothing", async () => {
    const c = await booked();
    expect(await c.say("yes")).not.toContain(FILED);
    expect(await c.filed()).toBe(0);
  });
  it("END TO END: an old yes arriving again is not a new one", async () => {
    const c = await booked();
    await c.say("yes", "yes", "old");
    for (const w of ["thanks", "no", "what is it for?", PLEASE]) await c.say(w);
    await c.say("yes", "yes", "old");
    expect(await c.filed()).toBe(0);
    // Nor does it take the open question away: the person's own next yes still counts.
    expect(await c.say("Yes!")).toContain(FILED);
  });
  it("END TO END: when the AI files another move than the one they said yes to, they are asked about that one", async () => {
    const c = await booked();
    await c.say(PLEASE);
    const other = await c.say("ok");
    expect(other).toContain("51100");
    expect(other).toContain("Answer yes");
    expect(other).not.toContain(FILED);
  });
  it("END TO END: words that are not the person's own typing, such as a voice note's, ask for nothing and agree to nothing", async () => {
    const c = await booked();
    expect(await c.say(PLEASE, "")).toContain("typed themselves");
    await c.say(PLEASE);
    expect(await c.say("yes", "")).not.toContain(FILED);
    expect(await c.filed()).toBe(0);
  });
});

describe("corrections by chat are off (Codex, 26 December 2026: a typed yes is not the evidence D3.16 asks for)", () => {
  const asked = { key: "k", say: "Is that right?" };
  it("only the exact word turns them on, and no place we deploy to does", async () => {
    for (const v of [undefined, "", "off", "On", "true", "1"]) expect(correctionsOn({ CHAT_CORRECTION: v }), String(v)).toBe(false);
    expect(correctionsOn({ CHAT_CORRECTION: "on" })).toBe(true);
    expect((env as Env).CHAT_CORRECTION).not.toBe("on");
  });
  it("OFF: the tool files nothing and asks nothing, also when the AI names an entry, and says what does work", async () => {
    t = await setUp(false);
    const { text } = await correct({}, {}, { move: undefined });
    expect(text).toMatch(/can't be moved on a person's request.*document.*reviewer/);
    expect(text).not.toContain("Answer yes");
    expect(await waiting()).toEqual([]);
  });
  it("OFF: the door refuses it too, whoever calls it", async () => {
    t = await setUp(false);
    expect((await correct()).text).toMatch(/can't be moved on a person's request/);
    const old = { clientId: CLIENT_1, month: MONTH, date: "2026-11-03", memo: "Paper", currency: "USD", lines: [{ account: "62100", amount: "-87.50" }, { account: "69200", amount: "87.50" }], ruleId: "D3.16", rulebookVersion: admittedRules().version, subject: `corrects:${MONTH}:E2` };
    for (const entry of [old, { ...old, corrects: "E2" }]) expect(await t.door.propose(AI, { entry, idempotencyKey: `off-${++calls}`, reportedBy: PREPARER.userId, forReviewer: { ownDecision: true, notes: [asked.say] } })).toMatchObject({ ok: false, code: "POLICY_DENIED" });
    expect(await waiting()).toEqual([]);
  });
  it("OFF: one drafted and approved while they were on is not posted", async () => {
    await correct();
    const [p] = await waiting();
    await t.door.decideException(REVIEWER, { proposalId: p!.id, payloadHash: p!.payloadHash, decision: "approve", channel: { kind: "screen" } });
    const off = createDoor({ store: t.store, adapterFor: () => t.fake, rules: admittedRules(), linkSecret: LINK_SECRET, now: () => NOW });
    expect(await off.execute(AI, { proposalId: p!.id })).toMatchObject({ ok: false, code: "STALE_STATE" });
    expect(t.fake.posted()).toEqual([]);
  });
  it("OFF: the AI is told so, and no longer told to ask for a yes", () => {
    expect(CHAT_INSTRUCTIONS).toContain("moved with the document that shows the right account");
    for (const words of [CHAT_INSTRUCTIONS, tool("propose_entries").description]) expect(words).not.toMatch(/next message is yes/);
  });
});

// Assumed by Claude:
// - A made-up month like the staging one is enough: the entry IDs and the holding account are what matter here.
