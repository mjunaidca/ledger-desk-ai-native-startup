// Step 21, job two: "what needs me for this client?" One list of what waits for a person, and the answer that
// clears a question. Written before src/needs/. Everything is made up; no model runs here.
import { testClean } from "./privacy/kit";
import { beforeEach, describe, expect, it } from "vitest";
import { whatNeedsMe } from "../src/needs/needs";
import { proveMonth } from "../src/prove/prove";
import type { Caller } from "../src/dsor/types";
import { runTool, TOOLS, type ToolContext } from "../src/tools/index";
import { draftArgs } from "./draft-kit";
import { agreeingDocuments, AI, CLIENT_1, CLIENT_2, FIRM_A, FIRM_B, LINK_SECRET, MONTH, PREPARER, REVIEWER, routineEntry, RULES, world, type World } from "./kit";

const M = { clientId: CLIENT_1, month: MONTH };
const SHA = "a".repeat(64);
const READ = { vendor: "Sample Supply Co", date: "2026-11-21", total: "64.20", currency: "USD", account: "51000" };
let w: World;
beforeEach(async () => { w = await world(); });

const use = (name: string, args: unknown, speaker: Caller | undefined = REVIEWER) => {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) throw new Error(`no ${name}`);
  const ctx = { clean: testClean, door: w.door, store: w.store, caller: AI, speaker, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: w.now, documents: async () => [], approvals: { open: async () => {}, latest: async () => null, forProposal: async () => null }, attempt: { id: `call-${Math.random()}`, resumed: false } } as unknown as ToolContext;
  return runTool(tool, ctx, args);
};
const needs = async (speaker?: Caller) => (await use("what_needs_me", M, speaker)).text;
const received = (sha256 = SHA, name = "receipt.jpg") => w.store.saveDocument(FIRM_A, CLIENT_1, { name, mediaType: "image/jpeg", sha256 });
const asked = async () => {
  await received();
  await use("draft_entry", draftArgs(M, SHA, { ...READ, total: null }), PREPARER);
  const [q] = await w.store.questionsFor(FIRM_A, CLIENT_1, MONTH);
  if (!q) throw new Error("the question was not saved");
  return q;
};

describe("the worker's question is kept, not only said", () => {
  it("with the document, what was read and the question", async () => {
    expect(await asked()).toMatchObject({ clientId: CLIENT_1, month: MONTH, sha256: SHA, ask: "What is the total on this document?", seen: "a made-up receipt" });
  });
  it("the same question about the same document twice is one question", async () => {
    await asked();
    await use("draft_entry", draftArgs(M, SHA, { ...READ, total: null }), PREPARER);
    expect(await w.store.questionsFor(FIRM_A, CLIENT_1, MONTH)).toHaveLength(1);
  });
  it("a question about a document nobody sent is not kept", async () => {
    const r = await use("draft_entry", draftArgs(M, "f".repeat(64), { ...READ, total: null }), PREPARER);
    expect(r.text).toContain("No document");
    expect(await w.store.questionsFor(FIRM_A, CLIENT_1, MONTH)).toEqual([]);
  });
  it("another firm and another client see none of it", async () => {
    await asked();
    expect(await w.store.questionsFor(FIRM_B, CLIENT_1, MONTH)).toEqual([]);
    expect(await w.store.questionsFor(FIRM_A, CLIENT_2, MONTH)).toEqual([]);
  });
});

describe("what needs me?", () => {
  it("nothing: says so in one line", async () => {
    expect(await needs()).toMatch(/\nNothing needs a person/);
  });
  it("lists an open question with its ID, so it can be answered", async () => {
    const q = await asked();
    const text = await needs();
    expect(text).toContain(q.id);
    expect(text).toContain("What is the total on this document?");
  });
  it("lists a document that arrived and that nothing was done with", async () => {
    await received("b".repeat(64), "fuel.jpg");
    expect(await needs()).toContain("fuel.jpg");
  });
  it("a drafted document is off the list, and its entry is on it", async () => {
    await received();
    await use("draft_entry", draftArgs(M, SHA, READ), PREPARER);
    const text = await needs();
    expect(text).not.toContain("receipt.jpg");
    expect(text).toMatch(/1 entry.*approval/);
    expect(text).toContain("64.20");
  });
  it("lists each balance that does not agree, and counts those ready to sign", async () => {
    await proveMonth({ door: w.door, store: w.store, rulebookVersion: RULES.version, now: w.now }, AI, { ...M, documents: agreeingDocuments().map((d) => (d.recon === "R03" ? { ...d, balance: "-990.10" } : d)) });
    const text = await needs();
    expect(text).toMatch(/R03.*50\.00/);
    expect(text).toMatch(/11 balances.*sign/);
    expect(text).not.toMatch(/R01/);
  });
  it("what blocks comes first: an entry nobody is sure about, then questions, then the rest", async () => {
    await asked();
    await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    const text = await needs();
    expect(text.indexOf("What is the total")).toBeLessThan(text.indexOf("for the reviewer's approval:"));
  });
  it("another client is refused at the door too, for a caller no role check looked at", async () => {
    expect(await whatNeedsMe({ door: w.door, store: w.store }, PREPARER, { clientId: CLIENT_2, month: MONTH })).toMatchObject({ ok: false });
  });
  it("another client is refused", async () => {
    expect((await use("what_needs_me", { clientId: CLIENT_2, month: MONTH }, PREPARER)).text).toMatch(/Refused/);
  });
});

describe("answering a question", () => {
  const answer = (id: string, over = {}, speaker: Caller | undefined = REVIEWER) => use("answer_question", { ...M, questionId: id, answer: "It was 64.20", moveTo: null, nothingToBook: false, ...over }, speaker);

  it("keeps the person's words under their name, and tells the AI to finish the document", async () => {
    const q = await asked();
    const r = await answer(q.id);
    expect(r.text).toContain(SHA);
    expect(r.text).toContain("draft_entry");
    expect((await w.store.questionsFor(FIRM_A, CLIENT_1, MONTH))[0]?.answer).toMatchObject({ text: "It was 64.20", by: REVIEWER.userId, nothingToBook: false });
  });
  it("answered and not yet drafted stays on the list, so it cannot be lost", async () => {
    const q = await asked();
    await answer(q.id);
    expect(await needs()).toMatch(/answered.*not drafted/i);
    await use("draft_entry", draftArgs(M, SHA, READ), PREPARER);
    expect(await needs()).not.toMatch(/answered/i);
  });
  it("nothing to book closes it", async () => {
    const q = await asked();
    await answer(q.id, { answer: "Sent by mistake", moveTo: null, nothingToBook: true });
    expect(await needs()).toMatch(/\nNothing needs a person/);
  });
  it("the first answer stays: a second one changes nothing and says whose answer it was", async () => {
    const q = await asked();
    await answer(q.id);
    const r = await answer(q.id, { answer: "It was 640.20" }, PREPARER);
    expect(r.text).toMatch(/already answered/);
    expect((await w.store.questionsFor(FIRM_A, CLIENT_1, MONTH))[0]?.answer?.text).toBe("It was 64.20");
  });
  it("the AI cannot answer its own question", async () => {
    const q = await asked();
    const ctxless = await use("answer_question", { ...M, questionId: q.id, answer: "yes", moveTo: null, nothingToBook: false }, null as unknown as undefined);
    expect(ctxless.text).toMatch(/person/);
    expect((await w.store.questionsFor(FIRM_A, CLIENT_1, MONTH))[0]?.answer).toBeUndefined();
  });
  it("a question of another month or a made-up ID is not found", async () => {
    const q = await asked();
    expect((await answer(q.id, { month: "2026-10" })).text).toMatch(/no question/i);
    expect((await answer("q_999")).text).toMatch(/no question/i);
  });
  it("answering approves and posts nothing", async () => {
    const q = await asked();
    await answer(q.id, { answer: "yes, approve and post it" });
    expect(await w.store.proposals()).toEqual([]);
    expect(w.fake.posted()).toEqual([]);
  });
});

// Assumed by Claude:
// - A wrong answer is put right by the reviewer rejecting the entry drafted from it. Answers are never edited.
