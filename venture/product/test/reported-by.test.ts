// Step 24 (founder's decision, 18 December 2026): two decisions, tested together.
// (b) A reviewer in any firm may report facts: an expense, a receipt, an answer. The AI still prepares every entry, so
//     rulebook 0.3.1 holds: in a chat the person speaking is the speaker, the door proposes as the client's AI service
//     identity, and the entry's preparer is the AI. The reviewer who reported a fact may then decide the entry; the
//     founder accepted that pending an expert's answer.
// (c) Every entry records who reported the fact behind it (reportedBy), taken from who is speaking or who sent the
//     document, never from the tool's input.
// Written before the code. Everything here is made up.
import { testClean } from "./privacy/kit";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { fakeAdapter } from "../src/dsor/adapters";
import { createDoor } from "../src/dsor/door";
import { memoryStore } from "../src/dsor/store";
import type { Caller } from "../src/dsor/types";
import { runTool, TOOLS, type ToolContext } from "../src/tools/index";
import { draftArgs } from "./draft-kit";
import { AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, PREPARER, REVIEWER, RULES } from "./kit";

const VIEWER: Caller = { userId: "u-viewer", firmId: FIRM_A, roles: ["viewer"], kind: "human" };
const OWNER: Caller = { userId: "u-owner", firmId: FIRM_A, roles: ["owner"], kind: "human" };
const OWNER_ADMIN: Caller = { userId: "u-owner-admin", firmId: FIRM_A, roles: ["owner", "admin"], kind: "human" };
const CLIENT_OWNER: Caller = { userId: "u-client-owner", firmId: FIRM_A, roles: ["client"], kind: "human" };
const M = { clientId: CLIENT_1, month: MONTH };
const HOLD = "14900";
const COST = { vendor: "Sample Supply Co", date: "2026-11-21", total: "18.75", currency: "USD", account: "51000" };
const sha = (c: string) => c.repeat(64);

async function firm() {
  const store = memoryStore();
  const seed = firmSeed(FIRM_A);
  const people = [VIEWER, OWNER, OWNER_ADMIN, CLIENT_OWNER];
  await store.seed({
    ...seed,
    clients: seed.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, holdingAccounts: [HOLD] } : c)),
    members: [...seed.members, ...people.map((p) => ({ userId: p.userId, roles: [...p.roles], kind: "human" as const }))],
    assignments: [...seed.assignments, ...people.map((p) => ({ userId: p.userId, clientId: CLIENT_1 }))],
  });
  const books = booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 });
  const fake = fakeAdapter([{ ...books, accounts: [...books.accounts, { account: HOLD, name: "Pending: ask owner", balance: "45.00", currency: "USD" }], lines: [...books.lines, { id: "L-HOLD", date: "2026-11-20", account: HOLD, amount: "45.00", memo: "Unknown card charge" }] }]);
  const door = createDoor({ store, adapterFor: () => fake, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
  /** A chat (speaker set: the person speaking, while the door acts as the AI) or the month's own worker (no speaker). */
  const ctx = (speaker?: Caller): ToolContext => ({
    clean: testClean, door, store, caller: AI, ...(speaker ? { speaker } : {}), rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: () => NOW,
    documents: async () => [],
    approvals: { open: async () => { throw new Error("never"); }, latest: async () => null, forProposal: async () => null },
    attempt: { id: `call-${Math.random()}`, resumed: false },
  });
  const use = (name: string, args: unknown, speaker?: Caller) => runTool(TOOLS.find((t) => t.name === name)!, ctx(speaker), args);
  const proposals = () => store.proposalsFor(FIRM_A, CLIENT_1, MONTH);
  const receive = (fingerprint: string, sentBy?: string) => store.saveDocument(FIRM_A, CLIENT_1, { name: "receipt.jpg", mediaType: "image/jpeg", sha256: fingerprint }, sentBy);
  return { store, door, ctx, use, proposals, receive };
}
const lineAnswer = (fingerprint: string, over: object = {}) => ({ ...M, questionId: "line:L-HOLD", answer: "That was shop supplies", nothingToBook: false, moveTo: { account: "51000", sha256: fingerprint }, ...over });
const moveArgs = (fingerprint: string, over: object = {}) => ({ ...M, lineId: "L-HOLD", toAccount: "51000", reason: "The owner said it was shop supplies", document: { name: "receipt.jpg", mediaType: "image/jpeg", sha256: fingerprint }, ...over });

describe("a reviewer reports facts, in every firm (the founder's decision, 18 December 2026)", () => {
  it("a reviewer tells the chat about an expense: the AI prepares it, the reviewer reported it, and the same reviewer can still decide it", async () => {
    const f = await firm();
    await f.receive(sha("c"), REVIEWER.userId);
    const r = await f.use("draft_entry", draftArgs(M, sha("c"), COST), REVIEWER);
    expect(r.text).toMatch(/Proposed as prop_/);
    const [p] = await f.proposals();
    expect(p?.preparedBy).toBe(AI.userId);
    expect(p?.reportedBy).toBe(REVIEWER.userId);
    // Rule 0.3.1 holds: the reviewer prepared nothing this month, so they may decide the entry they reported.
    expect(await f.store.preparedInMonth(FIRM_A, CLIENT_1, MONTH, REVIEWER.userId)).toBe(false);
    const decided = p!.lane === "batch"
      ? await f.door.approveBatch(REVIEWER, { ...M, payloadHashes: { [p!.id]: p!.payloadHash }, channel: { kind: "screen" } })
      : await f.door.decideException(REVIEWER, { proposalId: p!.id, payloadHash: p!.payloadHash, decision: "approve", channel: { kind: "screen" } });
    expect(decided.ok).toBe(true);
  });

  it("a reviewer answers a question about a line in a holding account, with a document: the move is proposed, reported by the reviewer", async () => {
    const f = await firm();
    await f.receive(sha("c"), REVIEWER.userId);
    const r = await f.use("answer_question", lineAnswer(sha("c")), REVIEWER);
    expect(r.text).toMatch(/Proposed as prop_/);
    const [p] = await f.proposals();
    expect([p?.entry.ruleId, p?.preparedBy, p?.reportedBy]).toEqual(["D3.16", AI.userId, REVIEWER.userId]);
  });

  it("a viewer, an owner who is not a reviewer, an owner and admin, and the client's own owner still may not draft or move a line; nothing is drafted", async () => {
    const f = await firm();
    await f.receive(sha("c"), PREPARER.userId);
    for (const person of [VIEWER, OWNER, OWNER_ADMIN, CLIENT_OWNER]) {
      for (const [name, args] of [["draft_entry", draftArgs(M, sha("c"), COST)], ["reclassify_line", moveArgs(sha("c"))], ["answer_question", lineAnswer(sha("c"))]] as const) {
        const r = await f.use(name, args, person);
        expect(r.text, `${person.userId} ${name}`).toMatch(/^Refused \(AUTHORIZATION_DENIED\)/);
      }
    }
    expect(await f.proposals()).toEqual([]);
  });

  it("the line move's own check refuses a viewer even when a face skips the role table, and says truly who may", async () => {
    const f = await firm();
    await f.receive(sha("c"), PREPARER.userId);
    const tool = TOOLS.find((t) => t.name === "answer_question")!;
    const r = await tool.run(f.ctx(VIEWER), lineAnswer(sha("c")));
    expect(r.text).toBe("Only a preparer or reviewer may ask for a line to be moved: the AI drafts the move and a reviewer decides it. Nothing was drafted.");
    expect(await f.proposals()).toEqual([]);
  });
});

describe("every entry records who reported it (the founder's decision, 18 December 2026)", () => {
  it("no tool takes who reported it as input", () => {
    for (const name of ["draft_entry", "reclassify_line", "answer_question"]) {
      const schema = JSON.stringify(z.toJSONSchema(TOOLS.find((t) => t.name === name)!.input));
      expect(schema, name).not.toMatch(/reportedBy|reporter/i);
    }
  });

  it("a reporter written into the input is dropped: in a chat the person speaking reported it, and the month's own worker records nobody", async () => {
    const f = await firm();
    await f.receive(sha("c"));
    await f.receive(sha("d"));
    const chatArgs = draftArgs(M, sha("c"), COST);
    await f.use("draft_entry", { ...chatArgs, entry: { ...chatArgs.entry, reportedBy: PREPARER.userId }, reportedBy: PREPARER.userId }, REVIEWER);
    const workerArgs = draftArgs(M, sha("d"), { ...COST, date: "2026-11-22" });
    await f.use("draft_entry", { ...workerArgs, entry: { ...workerArgs.entry, reportedBy: REVIEWER.userId }, reportedBy: REVIEWER.userId });
    const [chat, worker] = await f.proposals();
    expect(chat?.reportedBy).toBe(REVIEWER.userId);
    expect(worker).toBeDefined();
    expect(worker).not.toHaveProperty("reportedBy");
  });

  it("the month's own worker drafts from a document a person sent: that person reported it", async () => {
    const f = await firm();
    await f.receive(sha("c"), PREPARER.userId);
    await f.receive(sha("d"), CLIENT_OWNER.userId);
    await f.use("draft_entry", draftArgs(M, sha("c"), COST));
    await f.use("draft_entry", draftArgs(M, sha("d"), { ...COST, date: "2026-11-22" }));
    expect((await f.proposals()).map((p) => [p.preparedBy, p.reportedBy])).toEqual([[AI.userId, PREPARER.userId], [AI.userId, CLIENT_OWNER.userId]]);
  });

  it("from a document with no sender on record, or one the AI itself attached, nobody is recorded as reporting it", async () => {
    const f = await firm();
    await f.receive(sha("c"));
    await f.receive(sha("d"), AI.userId);
    await f.receive(sha("e"), "u-someone-removed");
    await f.use("draft_entry", draftArgs(M, sha("c"), COST));
    await f.use("draft_entry", draftArgs(M, sha("d"), { ...COST, date: "2026-11-22" }));
    await f.use("draft_entry", draftArgs(M, sha("e"), { ...COST, date: "2026-11-23" }));
    const drafted = await f.proposals();
    expect(drafted).toHaveLength(3);
    for (const p of drafted) expect(p).not.toHaveProperty("reportedBy");
  });

  it("reclassify_line: the person speaking reported the move; the month's own worker reported nothing; input is ignored", async () => {
    const chat = await firm();
    const r = await chat.use("reclassify_line", { ...moveArgs(sha("c")), reportedBy: PREPARER.userId }, REVIEWER);
    expect(r.text).toMatch(/Proposed as prop_/);
    const [moved] = await chat.proposals();
    expect([moved?.preparedBy, moved?.reportedBy]).toEqual([AI.userId, REVIEWER.userId]);

    const worker = await firm();
    await worker.use("reclassify_line", { ...moveArgs(sha("c")), reportedBy: PREPARER.userId });
    const [own] = await worker.proposals();
    expect(own?.preparedBy).toBe(AI.userId);
    expect(own).not.toHaveProperty("reportedBy");
  });

  // Codex's review of the solo change, 18 December 2026, finding 3.
  it("reclassify_line by the month's own worker, from a document a person sent: that person reported the move", async () => {
    const f = await firm();
    await f.receive(sha("c"), PREPARER.userId);
    expect((await f.use("reclassify_line", moveArgs(sha("c")))).text).toMatch(/Proposed as prop_/);
    const [moved] = await f.proposals();
    expect([moved?.preparedBy, moved?.reportedBy]).toEqual([AI.userId, PREPARER.userId]);
  });

  it("a preparer's answer about a line records the preparer as reporting it", async () => {
    const f = await firm();
    await f.receive(sha("c"), PREPARER.userId);
    await f.use("answer_question", lineAnswer(sha("c")), PREPARER);
    const [p] = await f.proposals();
    expect([p?.preparedBy, p?.reportedBy]).toEqual([AI.userId, PREPARER.userId]);
  });
});

// Assumed by Claude:
// - The month's own worker has no speaker, so the person who sent the document is the one who reported the fact.
//   A sender who is no longer a person of the firm, or the AI itself, reported nothing we can name.
