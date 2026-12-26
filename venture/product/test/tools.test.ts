// Changed on 14 December 2026 (step 20, main decision C+): the chat's tools no longer post, approve or
// open an approval; approve_batch and decide_exception are gone, open_approval is the Workflow's own
// step, and proving is proveAndReport (the Workflow's). C+'s own tests are test/tenant/c-plus.test.ts.
//
// The tools (reclassify_line was added on 12 December 2026 and is tested in reclassify.test.ts), run the way a face runs them, over the made-up firm. These were written after
// the tools (stage 5), unlike the door and worker tests, to cover the six tools the hard tests
// do not reach. The core under each tool (proving, the expense tool, the door) has its own tests.
import { testClean } from "./privacy/kit";
import { draftArgs } from "./draft-kit";
import { describe, expect, it } from "vitest";
import type { Caller } from "../src/dsor/types";
import { verifyLink } from "../src/approval/link";
import { proveMonth } from "../src/prove/prove";
import { type ApprovalRequest, openApproval, proveAndReport, runTool, TOOLS, type ToolContext } from "../src/tools/index";
import { agreeingDocuments, AI, approved, CLIENT_1, CLIENT_2, LINK_SECRET, MONTH, PREPARER, proposed, REVIEWER, REVIEWER_B, routineEntry, RULES, world } from "./kit";

type W = Awaited<ReturnType<typeof world>>;
const tool = (name: string) => [...TOOLS, openApproval].find((t) => t.name === name) ?? (() => { throw new Error(`no tool ${name}`); })();
function ctxFor(w: W, caller: Caller, documents = agreeingDocuments()): ToolContext {
  const requests: ApprovalRequest[] = [];
  return {
    door: w.door, store: w.store, caller, clean: testClean, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: w.now,
    documents: async () => documents,
    approvals: { open: async (r) => void requests.push({ ...r, status: "open" }), latest: async () => requests.filter((r) => !r.proposalId).at(-1) ?? null, forProposal: async (id) => requests.filter((r) => r.proposalId === id).at(-1) ?? null },
    attempt: { id: `call-${Math.random()}`, resumed: false },
  };
}
const M = { clientId: CLIENT_1, month: MONTH };
const SHA = "a".repeat(64);

describe("the chat's tools are defined once", () => {
  // Step 26 (item 3 of the founder's brief, 19 December 2026): sixteen with send_feedback. Step 32: seventeen with search_documents. Step 45: twenty with propose_entries, month_entries and read_rules.
  it("there are twenty, each with a name, a description and a schema; who may use each is the role table's", () => {
    expect(TOOLS.map((t) => t.name).sort()).toEqual(["answer_question", "approval_links", "ask_books", "ask_month", "draft_entry", "explain_balance", "get_workpaper", "list_accounts", "list_breaks", "month_entries", "month_status", "open_document", "propose_entries", "read_rules", "reclassify_line", "search_documents", "send_feedback", "sign_workpaper", "start_month", "what_needs_me"]);
    for (const t of TOOLS) expect(t.description.length > 20 && typeof t.input.safeParse === "function").toBe(true);
  });

  it("no tool's input has a field for a firm, a company, a tenant or a role", () => {
    for (const t of TOOLS) expect(JSON.stringify((t.input as unknown as { shape: object }).shape ? Object.keys((t.input as unknown as { shape: object }).shape) : [])).not.toMatch(/firm|company|tenant|organi[sz]ation|role|caller|user/i);
  });

  // Found live on staging, 14 December 2026: the worker could not see the chart, so it asked a person for a code.
  it("list_accounts shows the client's chart, so the worker picks the code itself", async () => {
    const w = await world();
    const r = await runTool(tool("list_accounts"), ctxFor(w, AI), { clientId: CLIENT_1, month: MONTH });
    expect(r.text).toMatch(/^51100 Fuel: /m);
    expect(r.text).toMatch(/^20000 Accounts payable: /m);
  });

  it("input that does not match the schema is refused before the tool runs", async () => {
    const w = await world();
    const r = await runTool(tool("month_status"), ctxFor(w, AI), { clientId: CLIENT_1, month: "November" });
    expect(r.text).toContain("not valid");
    expect(await w.store.decisions()).toEqual([]);
  });
});

describe("the read tools", () => {
  it("list_breaks and get_workpaper show a balance that does not agree, with where each figure came from", async () => {
    const w = await world();
    const docs = agreeingDocuments().map((d) => (d.recon === "R01" ? { ...d, balance: "9999.99" } : d));
    await proveAndReport(ctxFor(w, AI, docs), M);
    const breaks = await runTool(tool("list_breaks"), ctxFor(w, PREPARER), M);
    expect(breaks.text).toContain("R01");
    expect(breaks.text.split("\n")).toHaveLength(1);
    const paper = await runTool(tool("get_workpaper"), ctxFor(w, REVIEWER), { ...M, recon: "R01" });
    expect(paper.text).toContain("document 9999.99");
    expect(paper.text).toContain("observed");
    expect(paper.text).toContain("break");
  });

  it("ask_month returns the month's own records, and says so when there are none", async () => {
    const w = await world();
    const empty = await runTool(tool("ask_month"), ctxFor(w, PREPARER), { ...M, question: "What is the bank balance?" });
    expect(empty.text).toContain("cannot be answered");
    await proveMonth({ door: w.door, store: w.store, rulebookVersion: RULES.version, now: w.now }, AI, { ...M, documents: agreeingDocuments() });
    const full = await runTool(tool("ask_month"), ctxFor(w, PREPARER), { ...M, question: "What is the bank balance?" });
    expect(full.text).toContain("R01 account 10100");
  });

  it("TENANT: every read tool tells a member of another firm, and an unassigned member, only Not found", async () => {
    const w = await world();
    await proposed(w);
    for (const name of ["month_status", "list_breaks", "list_accounts", "ask_month", "get_workpaper", "approval_links", "start_month"]) {
      const args = { ...M, question: "anything", recon: "R01" };
      const other = await runTool(tool(name), ctxFor(w, REVIEWER_B), args);
      expect(other.text, name).toContain("Not found.");
      const unassigned = await runTool(tool(name), ctxFor(w, PREPARER), { ...args, clientId: CLIENT_2 });
      expect(unassigned.text, name).toContain("Not found.");
    }
  });
});

describe("the tools that could move something", () => {
  // Changed on 13 December 2026 (step 20, his ask): this test used to expect the reviewer's chat to
  // sign. Once a reviewer signs in to a chat, the model could then sign in their name. Now the tool
  // only returns the reviewer's own signing link, and nothing is signed in the chat.
  it("sign_workpaper is refused for the AI and for a preparer, and for the reviewer it signs nothing and returns their signing link", async () => {
    const w = await world();
    const proved = await proveMonth({ door: w.door, store: w.store, rulebookVersion: RULES.version, now: w.now }, AI, { ...M, documents: agreeingDocuments() });
    const id = proved.workpapers.find((p) => p.status === "proved")?.id ?? "";
    expect((await runTool(tool("sign_workpaper"), ctxFor(w, AI), { ...M, workpaperId: id })).facts.map((f) => f.kind)).toEqual(["refused"]);
    expect((await runTool(tool("sign_workpaper"), ctxFor(w, PREPARER), { ...M, workpaperId: id })).facts.map((f) => f.kind)).toEqual(["refused"]);
    const r = await runTool(tool("sign_workpaper"), ctxFor(w, REVIEWER), { ...M, workpaperId: id });
    expect((await w.store.workpaper(REVIEWER.firmId, id))?.signedBy).toBeUndefined();
    expect(r.text).not.toContain("signed by");
    const link = r.facts.find((f) => f.link)?.link ?? "";
    const check = await verifyLink(link, LINK_SECRET, w.now().getTime());
    expect(check.ok && check.claims.reviewerId === REVIEWER.userId && check.claims.target.kind === "workpapers" && check.claims.clientId === CLIENT_1).toBe(true);
  });

  // Step 20 review fix: in a chat the door acts as the AI, and the signed-in reviewer is the speaker.
  // The link must be made out to the reviewer, or the page refuses it as made for someone else.
  it("in a chat, sign_workpaper's link is made out to the signed-in reviewer speaking, never to the AI", async () => {
    const w = await world();
    const proved = await proveMonth({ door: w.door, store: w.store, rulebookVersion: RULES.version, now: w.now }, AI, { ...M, documents: agreeingDocuments() });
    const id = proved.workpapers.find((p) => p.status === "proved")?.id ?? "";
    const r = await runTool(tool("sign_workpaper"), { ...ctxFor(w, AI), speaker: REVIEWER }, { ...M, workpaperId: id });
    const link = r.facts.find((f) => f.link)?.link ?? "";
    const check = await verifyLink(link, LINK_SECRET, w.now().getTime());
    expect(check.ok && check.claims.reviewerId).toBe(REVIEWER.userId);
  });

  it("draft_entry proposes one entry with the receipt as evidence, asks when a field is unreadable, and posts nothing", async () => {
    const w = await world();
    const doc = { name: "receipt.jpg", mediaType: "image/jpeg", sha256: SHA };
    const reading = { vendor: "Sample Supply Co", date: "2026-11-21", total: "64.20", currency: "USD", account: "51000" };
    // The receipt arrived by chat and was kept (step 20 review: a fingerprint alone backs nothing).
    await w.store.saveDocument(AI.firmId, CLIENT_1, doc);
    const ok = await runTool(tool("draft_entry"), ctxFor(w, PREPARER), draftArgs(M, SHA, reading));
    expect(ok.text).toContain("Proposed as");
    await w.store.saveDocument(AI.firmId, CLIENT_1, { ...doc, sha256: "b".repeat(64) });
    const unreadable = await runTool(tool("draft_entry"), ctxFor(w, PREPARER), draftArgs(M, "b".repeat(64), { ...reading, total: null }));
    expect(unreadable.text).toContain("Nothing was drafted.");
    expect(await w.store.proposals()).toHaveLength(1);
    expect(w.fake.posted()).toEqual([]);
  });

  it("open_approval (the Workflow's own step) gives one link for one batch however often it is asked, and names a reviewer who prepared nothing", async () => {
    const w = await world();
    await proposed(w);
    const ctx = ctxFor(w, AI);
    const one = await runTool(tool("open_approval"), ctx, M);
    w.setNow(new Date(w.now().getTime() + 60_000)); // a minute later a fresh link would carry a later deadline
    const two = await runTool(tool("open_approval"), ctx, M);
    expect(one.facts[0]?.link).toBeDefined();
    expect(two.facts[0]?.link).toBe(one.facts[0]?.link);
    const claims = JSON.parse(atob((one.facts[0]?.link ?? "").split(".")[0]!.replace(/-/g, "+").replace(/_/g, "/"))) as { reviewerId: string };
    expect(claims.reviewerId).toBe(REVIEWER.userId);
    expect((await w.store.proposals()).map((p) => p.state)).toEqual(["PENDING_APPROVAL"]);
  });
});
