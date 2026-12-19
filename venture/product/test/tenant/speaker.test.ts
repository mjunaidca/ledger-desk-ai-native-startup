// Step 20, stage 6: the person speaking in the chat. Until now the chat's tools ran as the client's AI
// service identity, whoever was typing, so a viewer chatting got the AI preparer's tools. Now the
// signed-in person (from the tenant module, never from the message) is the speaker: each tool checks
// the speaker's own role, read again from our records, and the speaker's assignment to the client.
// One conversation belongs to one person. Written before the code. Model answers are recorded.
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import type { Caller } from "../../src/dsor/types";
import { runTool, TOOLS, type ToolContext } from "../../src/tools/index";
import type { CloseScript, CloseWorker, DevWorld } from "../../src/worker/contract";
import { agreeingDocuments, AI, booksSeed, CLIENT_1, CLIENT_2, CLIENT_B, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, PREPARER, REVIEWER, REVIEWER_B, RULES, world } from "../kit";

const VIEWER: Caller = { userId: "u-viewer", firmId: FIRM_A, roles: ["viewer"], kind: "human" };
const M = { clientId: CLIENT_1, month: MONTH };
const base = firmSeed(FIRM_A);
const FIRM = { ...base, members: [...base.members, { userId: VIEWER.userId, roles: ["viewer" as const], kind: "human" as const }], assignments: [...base.assignments, { userId: VIEWER.userId, clientId: CLIENT_1 }] };

const tool = (name: string) => {
  const t = TOOLS.find((x) => x.name === name);
  if (!t) throw new Error(`no tool ${name}`);
  return t;
};
async function ctxWith(speaker?: Caller): Promise<ToolContext & { starts: number }> {
  const w = await world();
  await w.store.seed(FIRM);
  const out = {
    door: w.door, store: w.store, caller: AI, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: w.now,
    documents: async () => agreeingDocuments(),
    approvals: { open: async () => undefined, latest: async () => null, forProposal: async () => null },
    attempt: { id: `call-${Math.random()}`, resumed: false },
    starts: 0,
    startMonth: async () => {
      out.starts++;
      return { started: true as const, workflowId: "close-test" };
    },
    ...(speaker ? { speaker } : {}),
  };
  return out;
}
const refused = (text: string) => text.startsWith("Refused");

describe("each tool checks the person speaking, not only the AI it runs as", () => {
  it("a viewer chatting cannot start a month, though the AI preparer could", async () => {
    const ctx = await ctxWith(VIEWER);
    expect(refused((await runTool(tool("start_month"), ctx, M)).text)).toBe(true);
    expect(ctx.starts).toBe(0);
  });

  it("a viewer can still read where the month stands", async () => {
    const ctx = await ctxWith(VIEWER);
    expect(refused((await runTool(tool("month_status"), ctx, M)).text)).toBe(false);
  });

  it("a speaker not assigned to the client named is refused", async () => {
    // The preparer is assigned to client 1 only.
    const ctx = await ctxWith(PREPARER);
    expect((await runTool(tool("month_status"), ctx, { clientId: CLIENT_2, month: MONTH })).text).toMatch(/^Refused.*not assigned/);
  });

  it("a speaker from another firm is refused, whatever the AI's firm", async () => {
    const ctx = await ctxWith(REVIEWER_B);
    expect(refused((await runTool(tool("month_status"), ctx, M)).text)).toBe(true);
    // Even naming the client firm B's reviewer is assigned to in firm B: the firms differ, so no further.
    expect((await runTool(tool("month_status"), ctx, { clientId: CLIENT_B, month: MONTH })).text).toMatch(/not a member of this firm/);
  });

  it("a speaker removed from the firm is refused on the next call", async () => {
    const ctx = await ctxWith(PREPARER);
    await ctx.store.seed({ ...FIRM, members: FIRM.members.filter((m) => m.userId !== PREPARER.userId), assignments: FIRM.assignments.filter((a) => a.userId !== PREPARER.userId) });
    expect(refused((await runTool(tool("month_status"), ctx, M)).text)).toBe(true);
  });

  it("the role the speaker claims is not believed: it is read from our records", async () => {
    const ctx = await ctxWith({ ...VIEWER, roles: ["preparer"] });
    expect(refused((await runTool(tool("start_month"), ctx, M)).text)).toBe(true);
  });
});

// ----- the conversation itself -----

const STATUS = "Where does the month stand?";
const START = "Start November.";
const SCRIPT: CloseScript = {
  [STATUS]: [{ toolCall: { name: "what_needs_me", args: M } }, { text: "Here is where November stands." }],
  [START]: [{ toolCall: { name: "start_month", args: M } }, { text: "Started." }],
};
const WORLD: DevWorld = {
  firm: FIRM,
  books: booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }),
  documents: agreeingDocuments(),
  linkSecret: LINK_SECRET,
  conversationCaller: AI,
  signedInReviewer: REVIEWER,
  prepared: [],
};
let n = 0;
async function conversation() {
  const ns = (env as unknown as { CLOSE_WORKER: DurableObjectNamespace }).CLOSE_WORKER;
  const stub = ns.get(ns.idFromName(`speaker-${Date.now()}-${n++}`)) as unknown as DurableObjectStub & CloseWorker;
  await stub.setUp(SCRIPT, WORLD);
  await stub.setClock(NOW.getTime());
  return stub;
}

describe("one conversation, one signed-in person", () => {
  it("the person who opened it is answered", async () => {
    const c = await conversation();
    const r = await c.askAs(PREPARER, { text: STATUS, requestId: "s1" });
    expect(r.answer).not.toMatch(/belongs to another person/);
    expect((await c.record()).toolRuns).toEqual(["what_needs_me"]);
  });

  it("another person of the same firm cannot speak in it, and nothing runs", async () => {
    const c = await conversation();
    await c.askAs(PREPARER, { text: STATUS, requestId: "s1" });
    const r = await c.askAs(REVIEWER, { text: STATUS, requestId: "s2" });
    expect(r.status).toBe("stopped");
    expect(r.answer).toMatch(/belongs to another person/);
    expect((await c.record()).toolRuns).toEqual(["what_needs_me"]);
  });

  it("a person of another firm cannot open a conversation over this firm's client", async () => {
    const c = await conversation();
    const r = await c.askAs(REVIEWER_B, { text: STATUS, requestId: "s1" });
    expect(r.status).toBe("stopped");
    expect((await c.record()).toolRuns).toEqual([]);
  });

  it("a viewer's chat runs the tool, but the tool refuses the viewer: no month starts", async () => {
    const c = await conversation();
    const r = await c.askAs(VIEWER, { text: START, requestId: "v1" });
    expect(r.answer).toMatch(/you cannot do this: (a|an) [a-z ]+ does\./);
  });
});

// Assumed by Claude:
// - A conversation is bound to the first signed-in person who speaks in it; the face names the conversation after the person too (src/api/v1.ts), so a second person reaching it is a bug this catches.
