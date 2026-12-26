// Step 20, stage 4: the main decision C+ (his pick on a card, 14 December 2026). The chat and its
// buttons drive the month; only the month's Workflow writes to the books. One role table
// (src/auth/roles.ts) decides who may use each tool, with the role read from our own records.
// Written before the code: each test here failed first (evidence/stage-04-c-plus/).
import { describe, expect, it } from "vitest";
import { CAN, may } from "../../src/auth/roles";
import type { Caller } from "../../src/dsor/types";
import { proveMonth } from "../../src/prove/prove";
import { type ApprovalRequest, runTool, TOOLS, type ToolContext } from "../../src/tools/index";
import { signLink } from "../../src/approval/link";
import { agreeingDocuments, AI, CLIENT_1, CLIENT_2, FIRM_A, firmSeed, LINK_SECRET, MONTH, PREPARER, proposed, REVIEWER, REVIEWER_B, RULES, world } from "../kit";

const OWNER: Caller = { userId: "u-owner", firmId: FIRM_A, roles: ["owner"], kind: "human" };
const VIEWER: Caller = { userId: "u-viewer", firmId: FIRM_A, roles: ["viewer"], kind: "human" };
const CLIENT_OWNER: Caller = { userId: "u-client-owner", firmId: FIRM_A, roles: ["client"], kind: "human" };
const M = { clientId: CLIENT_1, month: MONTH };
const SHA = "a".repeat(64);

type W = Awaited<ReturnType<typeof world>>;
/** The made-up firm with three more people: its owner, a viewer and the client's own owner, each assigned to client 1. */
async function firm(): Promise<W> {
  const w = await world();
  const base = firmSeed(FIRM_A);
  await w.store.seed({
    ...base,
    members: [...base.members, { userId: OWNER.userId, roles: ["owner"], kind: "human" }, { userId: VIEWER.userId, roles: ["viewer"], kind: "human" }, { userId: CLIENT_OWNER.userId, roles: ["client"], kind: "human" }],
    assignments: [...base.assignments, ...[OWNER, VIEWER, CLIENT_OWNER].map((c) => ({ userId: c.userId, clientId: CLIENT_1 }))],
  });
  return w;
}

const tool = (name: string) => TOOLS.find((t) => t.name === name);
function ctxFor(w: W, caller: Caller, extra: Partial<ToolContext> = {}): ToolContext & { opened: ApprovalRequest[]; starts: Array<{ clientId: string; month: string }> } {
  const opened: ApprovalRequest[] = [];
  const starts: Array<{ clientId: string; month: string }> = [];
  return {
    door: w.door, store: w.store, caller, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: w.now,
    documents: async () => agreeingDocuments(),
    approvals: { open: async (r) => void opened.push({ ...r, status: "open" }), latest: async () => null, forProposal: async () => null },
    attempt: { id: `call-${Math.random()}`, resumed: false },
    startMonth: async (clientId, month) => { starts.push({ clientId, month }); return { started: true, workflowId: "close-test" }; },
    ...extra,
    opened,
    starts,
  };
}
// Step 24, item 5: the refusal now says who does it ("As a viewer you cannot do this: a preparer or reviewer does.").
const refusedByRole = (text: string) => /you cannot do this: (a|an) [a-z ]+ does\./.test(text);

describe("C+: the chat has no tool that writes to the books", () => {
  it("the chat's tools are the ones that read, draft, start a month or hand out a link: no approve_batch, decide_exception or open_approval", () => {
    // Step 26: send_feedback keeps an item for the founder and writes nothing to the books (test/feedback.test.ts).
    expect(TOOLS.map((t) => t.name).sort()).toEqual(["answer_question", "approval_links", "ask_books", "ask_month", "draft_entry", "explain_balance", "get_workpaper", "list_accounts", "list_breaks", "month_entries", "month_status", "open_document", "propose_entries", "read_rules", "reclassify_line", "search_documents", "send_feedback", "sign_workpaper", "start_month", "what_needs_me"]);
  });

  it("start_month in a chat proves nothing itself: it asks the month's Workflow to start, once, and says so", async () => {
    const w = await firm();
    const ctx = ctxFor(w, PREPARER);
    const r = await runTool(tool("start_month")!, ctx, M);
    expect(ctx.starts).toEqual([M]);
    expect(r.text).toContain("started");
    expect(r.text).toContain("Nothing is posted");
    const view = await w.door.month(PREPARER, M);
    expect(view.ok && view.value.workpapers.length).toBe(0);
  });

  it("start_month with no Workflow to start refuses, and proves nothing in the chat instead", async () => {
    const w = await firm();
    const ctx = ctxFor(w, PREPARER, { startMonth: undefined });
    const r = await runTool(tool("start_month")!, ctx, M);
    expect(r.facts.map((f) => f.kind)).toEqual(["stopped"]);
    const view = await w.door.month(PREPARER, M);
    expect(view.ok && view.value.workpapers.length).toBe(0);
  });

  it("start_month for a client the person is not assigned to, or another firm's, starts nothing", async () => {
    const w = await firm();
    const unassigned = ctxFor(w, PREPARER);
    expect((await runTool(tool("start_month")!, unassigned, { clientId: CLIENT_2, month: MONTH })).text).toContain("Not found.");
    const other = ctxFor(w, REVIEWER_B);
    expect((await runTool(tool("start_month")!, other, M)).text).toContain("Not found.");
    expect([...unassigned.starts, ...other.starts]).toEqual([]);
  });

  it("start_month says plainly when the month is already running, or the firm's stop switch is on", async () => {
    const w = await firm();
    const running = await runTool(tool("start_month")!, ctxFor(w, PREPARER, { startMonth: async () => ({ started: false, reason: "already_started" }) }), M);
    expect(running.text).toContain("already");
    const stopped = await runTool(tool("start_month")!, ctxFor(w, PREPARER, { startMonth: async () => ({ started: false, reason: "stopped" }) }), M);
    expect(stopped.facts.map((f) => f.kind)).toEqual(["stopped"]);
  });

  it("approval_links shows the month's own open link and never signs one", async () => {
    const w = await firm();
    await proposed(w);
    const none = ctxFor(w, PREPARER);
    const empty = await runTool(tool("approval_links")!, none, M);
    expect(empty.facts.filter((f) => f.link)).toEqual([]);
    expect(empty.text).toContain("has not asked for approval yet");
    expect(empty.facts.map((f) => f.kind)).toEqual(["note"]);
    expect(none.opened).toEqual([]);
    // 19 December 2026: a link is shown only to the reviewer it is made out to, so this is a real signed link now (it
    // was the made-up token "the-months-own-link"). The preparer sees the batch waits, without the reviewer's link.
    const token = await signLink({ reviewerId: REVIEWER.userId, firmId: FIRM_A, clientId: CLIENT_1, month: MONTH, target: { kind: "batch" }, payloadHash: "made-up-hash", expiresAt: w.now().getTime() + 3_600_000 }, LINK_SECRET);
    const open: ApprovalRequest = { clientId: CLIENT_1, month: MONTH, payloadHashes: {}, token, expiresAt: w.now().getTime() + 60_000, status: "open" };
    const approvals = { open: async () => { throw new Error("approval_links must never open a link"); }, latest: async () => open, forProposal: async () => null };
    const shown = await runTool(tool("approval_links")!, ctxFor(w, REVIEWER, { approvals }), M);
    expect(shown.facts.map((f) => [f.kind, f.link])).toEqual([["waiting_approval", token]]);
    const toPreparer = await runTool(tool("approval_links")!, ctxFor(w, PREPARER, { approvals }), M);
    expect(toPreparer.facts.map((f) => [f.kind, f.link])).toEqual([["waiting_approval", undefined]]);
    expect(JSON.stringify(toPreparer)).not.toContain(token);
  });
});

describe("one role table decides who may use each tool", () => {
  it("every tool is in the table, and the table is what the tool checks", () => {
    for (const t of TOOLS) expect(Object.keys(CAN), t.name).toContain(t.name);
    for (const t of TOOLS) expect(t, t.name).not.toHaveProperty("roles");
  });

  it("a viewer reads its assigned client, and every tool that starts, drafts or hands out a link is refused", async () => {
    const w = await firm();
    await proveMonth({ door: w.door, store: w.store, rulebookVersion: RULES.version, now: w.now }, AI, { ...M, documents: agreeingDocuments() });
    for (const name of ["month_status", "list_breaks", "ask_month", "get_workpaper", "what_needs_me", "explain_balance"]) {
      const r = await runTool(tool(name)!, ctxFor(w, VIEWER), { ...M, question: "What is the bank balance?", recon: "R01" });
      expect(refusedByRole(r.text), name).toBe(false);
    }
    const ctx = ctxFor(w, VIEWER);
    for (const name of ["answer_question", "start_month", "approval_links", "open_document", "draft_entry", "propose_entries", "month_entries", "reclassify_line", "sign_workpaper"]) {
      const r = await runTool(tool(name)!, ctx, { ...M, workpaperId: "wp", lineId: "L1", toAccount: "51000", reason: "x", document: { name: "r.jpg", mediaType: "image/jpeg", sha256: SHA }, reading: { vendor: null, date: null, total: null, currency: null, account: null, rawText: "" } });
      expect(refusedByRole(r.text), name).toBe(true);
    }
    expect(ctx.starts).toEqual([]);
  });

  it("the firm's owner runs the firm but cannot start a month or sign: those are a reviewer's or preparer's", async () => {
    const w = await firm();
    expect(refusedByRole((await runTool(tool("start_month")!, ctxFor(w, OWNER), M)).text)).toBe(true);
    expect(refusedByRole((await runTool(tool("sign_workpaper")!, ctxFor(w, OWNER), { ...M, workpaperId: "wp" })).text)).toBe(true);
    expect(refusedByRole((await runTool(tool("month_status")!, ctxFor(w, OWNER), M)).text)).toBe(false);
  });

  it("the client's own owner may ask how the month stands, and nothing else of the chat's", async () => {
    const w = await firm();
    expect(refusedByRole((await runTool(tool("month_status")!, ctxFor(w, CLIENT_OWNER), M)).text)).toBe(false);
    expect((await runTool(tool("what_needs_me")!, ctxFor(w, CLIENT_OWNER), M)).text).toBe("2026-11: not started.");
    for (const name of ["explain_balance", "answer_question", "ask_books", "list_breaks", "list_accounts", "ask_month", "get_workpaper", "start_month", "approval_links", "open_document", "draft_entry", "propose_entries", "month_entries", "reclassify_line", "sign_workpaper"]) {
      const r = await runTool(tool(name)!, ctxFor(w, CLIENT_OWNER), { ...M, question: "q", recon: "R01", workpaperId: "wp" });
      expect(refusedByRole(r.text), name).toBe(true);
    }
  });

  it("the role is read from our records on every call, never from the caller's own claim", async () => {
    const w = await firm();
    const claimsReviewer: Caller = { ...VIEWER, roles: ["reviewer"] };
    expect(refusedByRole((await runTool(tool("sign_workpaper")!, ctxFor(w, claimsReviewer), { ...M, workpaperId: "wp" })).text)).toBe(true);
    expect(may(["viewer"], "sign_workpaper")).toBe(false);
  });
});

// Assumed by Claude:
// - start_month's answer to "already started" is a plain sentence and not a stop: the month is running, which is what the person asked for.
// - The client's owner reads only month_status in the chat; sending a document is stage 7 (WhatsApp and Telegram).
