// Step 21: one set of seven tools for every person, in a chat and through the connector. The month's own
// worker, which nobody talks to, keeps its own small set. Written before src/tools/index.ts PERSON_TOOLS.
// Found on 15 December 2026: the four newest tools passed their own tests, and a chat about a running month
// could not reach them. These tests ask through the chat itself.
import { PLANTED, testClean } from "./privacy/kit";
import { env, runInDurableObject } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { MONTH_TOOLS, PERSON_TOOLS, runTool, type ToolContext } from "../src/tools/index";
import { signLink } from "../src/approval/link";
import type { Caller } from "../src/dsor/types";
import type { MonthKey } from "../src/month/contract";
import type { CloseWorker as CloseWorkerClass } from "../src/worker/close-worker";
import { memoryStore } from "../src/dsor/store";
import { createDoor } from "../src/dsor/door";
import { fakeAdapter } from "../src/dsor/adapters";
import { AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, PREPARER, REVIEWER, RULES } from "./kit";
import { loaded } from "./month-kit";

const chatFor = (key: MonthKey, person: Caller) => {
  const ns = (env as Env).CLOSE_WORKER;
  return ns.get(ns.idFromName(`seven:${person.firmId}:${person.userId}:${key.clientId}:${key.month}`));
};
const staff = (firmId: string): Caller => ({ ...REVIEWER, firmId });
const M = { clientId: CLIENT_1, month: MONTH };
// Step 26 (item 3 of the founder's brief, 19 December 2026): send_feedback joins the seven. It names no client and
// touches no books (test/feedback.test.ts). Step 32: search_documents joins them; it reads documents and rules, never the books.
const SEVEN = ["answer_question", "ask_books", "draft_entry", "explain_balance", "open_document", "search_documents", "send_feedback", "start_month", "what_needs_me"];

describe("the seven", () => {
  it("are exactly what a person's chat and the connector offer, and none approves, posts or signs", () => {
    expect(PERSON_TOOLS.map((t) => t.name).sort()).toEqual(SEVEN);
  });
  it("the month's own worker keeps reading, drafting and moving a line, and starts and answers nothing", () => {
    const names = MONTH_TOOLS.map((t) => t.name);
    for (const no of ["start_month", "answer_question", "sign_workpaper", "approval_links"]) expect(names).not.toContain(no);
    for (const yes of ["list_breaks", "list_accounts", "open_document", "draft_entry"]) expect(names).toContain(yes);
  });
});

describe("in a chat about one client's month", () => {
  it("each reading tool runs, and an old one does not exist", async () => {
    const { key, world } = await loaded();
    const person = staff(world.firm.firmId);
    const stub = chatFor(key, person);
    const chat = stub as unknown as CloseWorkerClass;
    await chat.askAsIn(person, key, { text: "hello", requestId: "q0" });
    const on = { clientId: key.clientId, month: key.month };
    const calls = [
      ["needs", "what_needs_me", on],
      ["why", "explain_balance", { ...on, recon: null }],
      ["spend", "ask_books", { clientId: key.clientId, ask: "cash", from: key.month, to: key.month, account: null, supplier: null, compareWith: null }],
      ["old", "month_status", on],
    ] as const;
    await runInDurableObject(stub, async (_o, state) => {
      const script = (state.storage.kv.get("recorded-script") ?? {}) as Record<string, unknown>;
      state.storage.kv.put("recorded-script", { ...script, ...Object.fromEntries(calls.map(([ask, name, args]) => [ask, [{ toolCall: { name, args } }, { text: "Done." }]])) });
    });
    for (const [ask] of calls) await chat.askAsIn(person, key, { text: ask, requestId: ask });
    expect((await chat.record()).toolRuns).toEqual(["what_needs_me", "explain_balance", "ask_books"]);
  });
});

const CLIENT_OWNER: Caller = { userId: "u-client-owner", firmId: FIRM_A, roles: ["client"], kind: "human" };
async function firm(holding: string[] = []) {
  const store = memoryStore();
  const seed = firmSeed(FIRM_A);
  await store.seed({ ...seed, clients: seed.clients.map((c) => ({ ...c, holdingAccounts: holding })), members: [...seed.members, { userId: CLIENT_OWNER.userId, roles: ["client"], kind: "human" }], assignments: [...seed.assignments, { userId: CLIENT_OWNER.userId, clientId: CLIENT_1 }] });
  const books = booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 });
  const fake = fakeAdapter([{ ...books, accounts: [...books.accounts, { account: "14900", name: "Pending: ask owner", balance: "45.00", currency: "USD" }], lines: [...books.lines, { id: "L-HOLD", date: "2026-11-20", account: "14900", amount: "45.00", memo: "Unknown card charge" }] }]);
  const door = createDoor({ store, adapterFor: () => fake, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
  const use = (name: string, args: unknown, speaker: Caller, over: Partial<ToolContext> = {}) => {
    const tool = PERSON_TOOLS.find((t) => t.name === name);
    if (!tool) throw new Error(`no ${name}`);
    return runTool(tool, { clean: testClean, door, store, caller: AI, speaker, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: () => NOW, documents: async () => [], approvals: { open: async () => { throw new Error("never"); }, latest: async () => null, forProposal: async () => null }, attempt: { id: "a", resumed: false }, ...over } as ToolContext, args);
  };
  return { store, door, use };
}

describe("what the retired tools could do is still there", async () => {
  // 19 December 2026: a link is shown only to the reviewer it is made out to, so this is a real signed link now (it was
  // the made-up token "the-months-own-link", which no reviewer could have used).
  const token = await signLink({ reviewerId: REVIEWER.userId, firmId: FIRM_A, clientId: CLIENT_1, month: MONTH, target: { kind: "batch" }, payloadHash: "made-up-hash", expiresAt: NOW.getTime() + 3_600_000 }, LINK_SECRET);
  const link = { clientId: CLIENT_1, month: MONTH, payloadHashes: {}, token, expiresAt: NOW.getTime() + 60_000, status: "open" as const };
  const approvals = { open: async () => { throw new Error("never"); }, latest: async () => link, forProposal: async () => null };
  it("the reviewer gets the month's own approval link with the list; a viewer does not", async () => {
    const f = await firm();
    const r = await f.use("what_needs_me", M, REVIEWER, { approvals });
    expect(r.facts.filter((x) => x.link).map((x) => [x.kind, x.link])).toEqual([["waiting_approval", token]]);
    expect(r.text).not.toContain(token);
    // A preparer is told the batch waits, without the link, which is not theirs to use.
    const p = await f.use("what_needs_me", M, PREPARER, { approvals });
    expect(JSON.stringify(p)).not.toContain(token);
    expect(p.facts.find((x) => x.kind === "waiting_approval")?.say).toMatch(/made out to one reviewer/);
    await f.store.seed({ ...firmSeed(FIRM_A), members: [...firmSeed(FIRM_A).members, { userId: "u-v", roles: ["viewer"], kind: "human" }], assignments: [...firmSeed(FIRM_A).assignments, { userId: "u-v", clientId: CLIENT_1 }] });
    const v = await f.use("what_needs_me", M, { userId: "u-v", firmId: FIRM_A, roles: ["viewer"], kind: "human" }, { approvals });
    expect(v.facts.filter((x) => x.link)).toEqual([]);
  });
  it("a client contact hears only how the month stands", async () => {
    const f = await firm(["14900"]);
    const r = await f.use("what_needs_me", M, CLIENT_OWNER);
    expect(r.text).toMatch(/not started/);
    expect(r.text).not.toMatch(/45\.00|14900|L-HOLD/);
    expect((await f.use("ask_books", { clientId: CLIENT_1, ask: "cash", from: MONTH, to: MONTH, account: null, supplier: null, compareWith: null }, CLIENT_OWNER)).text).toMatch(/^Refused/);
  });
  it("what the case file says about a running month reaches the worker", async () => {
    const f = await firm();
    const r = await f.use("what_needs_me", M, PREPARER, { brief: async () => ({ instructions: [], waitingFor: null, facts: [{ kind: "episode", origin: "observed", body: { step: "prove-balances" } }] }) as never });
    expect(r.text).toContain("prove-balances");
  });

  it("a month that has begun and has nothing to show yet is under way, not \"not started\"", async () => {
    const f = await firm();
    const brief = { brief: async () => ({ instructions: [], waitingFor: null, facts: [] }) as never };
    const r = await f.use("what_needs_me", M, PREPARER, brief);
    expect(r.text).toMatch(/under way/);
    expect(r.text).not.toMatch(/not started/);
    expect((await f.use("what_needs_me", M, CLIENT_OWNER, brief)).text).toMatch(/under way/);
    expect((await f.use("what_needs_me", M, PREPARER)).text).toMatch(/not started/);
  });
  it("an AI app gets what waits for a person, without the case file's own records", async () => {
    const f = await firm();
    const r = await f.use("what_needs_me", M, PREPARER, { viaApp: true, brief: async () => ({ instructions: [], waitingFor: null, facts: [{ kind: "claim", origin: "reported", body: { fingerprint: "sha256:doc-R01" } }] }) as never });
    expect(r.text).not.toContain("fingerprint");
    expect(r.text).not.toContain("From the case file");
  });

  const SHA = "c".repeat(64);
  const answer = (over: object = {}) => ({ ...M, questionId: "line:L-HOLD", answer: "That was shop supplies", nothingToBook: false, moveTo: { account: "51000", sha256: SHA }, ...over });
  it("a line in a holding account is listed with an ID, and a preparer's answer with a document drafts the move", async () => {
    const f = await firm(["14900"]);
    await f.store.saveDocument(FIRM_A, CLIENT_1, { name: "r.jpg", mediaType: "image/jpeg", sha256: SHA });
    expect((await f.use("what_needs_me", M, PREPARER)).text).toContain("line:L-HOLD");
    const r = await f.use("answer_question", answer(), PREPARER);
    expect(r.text).toMatch(/Proposed as prop_/);
    const m = await f.door.month(PREPARER, M);
    expect(m.ok && m.value.proposals.map((p) => [p.state, p.entry.ruleId, p.entry.lines.map((l) => `${l.account} ${l.amount}`)])).toEqual([["PENDING_APPROVAL", "D3.16", ["14900 -45.00", "51000 45.00"]]]);
    expect((await f.use("what_needs_me", M, PREPARER)).text).not.toContain("line:L-HOLD");
  });
  it("step 31, flow 7: the answer kept as the move's reason holds no phone number, address or account number", async () => {
    const f = await firm(["14900"]);
    await f.store.saveDocument(FIRM_A, CLIENT_1, { name: "r.jpg", mediaType: "image/jpeg", sha256: SHA });
    const r = await f.use("answer_question", answer({ answer: `Shop supplies, ask at ${PLANTED.address} or ${PLANTED.phone}, account ${PLANTED.account}` }), PREPARER);
    expect(r.text).toMatch(/Proposed as prop_/);
    const m = await f.door.month(PREPARER, M);
    const kept = JSON.stringify(m.ok && m.value.proposals);
    expect(kept).toContain("Shop supplies");
    for (const p of [PLANTED.address, PLANTED.phone, PLANTED.account]) expect(kept).not.toContain(p);
  });
  it("without the account and a received document nothing is drafted", async () => {
    const f = await firm(["14900"]);
    expect((await f.use("answer_question", answer({ moveTo: null }), PREPARER)).text).toMatch(/Which account/);
    expect((await f.use("answer_question", answer(), PREPARER)).text).toMatch(/No document/);
    const m = await f.door.month(PREPARER, M);
    expect(m.ok && m.value.proposals).toEqual([]);
  });
  // Step 24 (founder's decision, 18 December 2026): this test said a reviewer may not draft the move. The founder
  // changed that: a reviewer may report facts in every firm. The AI still prepares the move, so rule 0.3.1 holds.
  it("a reviewer's answer with a document drafts the move too, prepared by the AI and reported by the reviewer", async () => {
    const f = await firm(["14900"]);
    await f.store.saveDocument(FIRM_A, CLIENT_1, { name: "r.jpg", mediaType: "image/jpeg", sha256: SHA });
    expect((await f.use("answer_question", answer(), REVIEWER)).text).toMatch(/Proposed as prop_/);
    const m = await f.door.month(PREPARER, M);
    expect(m.ok && m.value.proposals.map((p) => [p.entry.ruleId, p.preparedBy, p.reportedBy])).toEqual([["D3.16", AI.userId, REVIEWER.userId]]);
  });
  it("a voice note opens as words: the accounts and rules, with no picture", async () => {
    const f = await firm();
    await f.store.saveDocument(FIRM_A, CLIENT_1, { name: "note.ogg", mediaType: "audio/ogg", sha256: SHA });
    const r = await f.use("open_document", { ...M, sha256: SHA }, PREPARER, { file: async () => new Uint8Array([0x4f, 0x67, 0x67, 0x53, 0, 2]) });
    expect(r.file).toBeUndefined();
    expect(r.text).toContain("51000");
    expect(r.text).toContain("Rule C5.1");
  });
});

// Assumed by Claude:
// - A client contact is told the stage in one line. Amounts and questions stay with the firm.
