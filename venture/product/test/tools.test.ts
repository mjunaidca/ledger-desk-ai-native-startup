// The eleven tools (reclassify_line was added on 12 December 2026 and is tested in reclassify.test.ts), run the way a face runs them, over the made-up firm. These were written after
// the tools (stage 5), unlike the door and worker tests, to cover the six tools the hard tests
// do not reach. The core under each tool (proving, the expense tool, the door) has its own tests.
import { describe, expect, it } from "vitest";
import type { Caller } from "../src/dsor/types";
import { proveMonth } from "../src/prove/prove";
import { type ApprovalRequest, runTool, TOOLS, type ToolContext } from "../src/tools/index";
import { agreeingDocuments, AI, approved, CLIENT_1, CLIENT_2, LINK_SECRET, MONTH, PREPARER, proposed, REVIEWER, REVIEWER_B, routineEntry, RULES, world } from "./kit";

type W = Awaited<ReturnType<typeof world>>;
const tool = (name: string) => TOOLS.find((t) => t.name === name) ?? (() => { throw new Error(`no tool ${name}`); })();
function ctxFor(w: W, caller: Caller, documents = agreeingDocuments()): ToolContext {
  const requests: ApprovalRequest[] = [];
  return {
    door: w.door, store: w.store, caller, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: w.now,
    documents: async () => documents,
    approvals: { open: async (r) => void requests.push({ ...r, status: "open" }), latest: async () => requests.filter((r) => !r.proposalId).at(-1) ?? null, forProposal: async (id) => requests.filter((r) => r.proposalId === id).at(-1) ?? null },
    attempt: { id: `call-${Math.random()}`, resumed: false },
  };
}
const M = { clientId: CLIENT_1, month: MONTH };
const SHA = "a".repeat(64);

describe("the eleven tools are defined once", () => {
  it("there are eleven, each with a name, a description, a schema and a role list", () => {
    expect(TOOLS.map((t) => t.name).sort()).toEqual(["approve_batch", "ask_month", "decide_exception", "get_workpaper", "list_breaks", "month_status", "open_approval", "reclassify_line", "record_expense", "sign_workpaper", "start_month"]);
    for (const t of TOOLS) expect(t.description.length > 20 && t.roles.length > 0 && typeof t.input.safeParse === "function").toBe(true);
  });

  it("no tool's input has a field for a firm, a company, a tenant or a role", () => {
    for (const t of TOOLS) expect(JSON.stringify((t.input as unknown as { shape: object }).shape ? Object.keys((t.input as unknown as { shape: object }).shape) : [])).not.toMatch(/firm|company|tenant|organi[sz]ation|role|caller|user/i);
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
    await runTool(tool("start_month"), ctxFor(w, AI, docs), M);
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
    for (const name of ["month_status", "list_breaks", "ask_month", "get_workpaper", "open_approval", "approve_batch"]) {
      const args = { ...M, question: "anything", recon: "R01" };
      const other = await runTool(tool(name), ctxFor(w, REVIEWER_B), args);
      expect(other.text, name).toContain("Not found.");
      const unassigned = await runTool(tool(name), ctxFor(w, PREPARER), { ...args, clientId: CLIENT_2 });
      expect(unassigned.text, name).toContain("Not found.");
    }
  });
});

describe("the tools that could move something", () => {
  it("approve_batch and decide_exception, called by the reviewer in a chat, approve nothing and post nothing", async () => {
    const w = await world();
    const batch = await proposed(w);
    const single = await proposed(w, routineEntry({ vendor: "A Vendor Never Seen", memo: "New vendor" }));
    expect(single.lane).toBe("exception");
    const a = await runTool(tool("approve_batch"), ctxFor(w, REVIEWER), M);
    const b = await runTool(tool("decide_exception"), ctxFor(w, REVIEWER), { proposalId: single.id });
    expect(a.facts.map((f) => f.kind)).toEqual(["waiting_approval"]);
    expect(b.facts.map((f) => f.kind)).toEqual(["waiting_approval"]);
    expect((await w.store.proposals()).map((p) => p.state)).toEqual(["PENDING_APPROVAL", "PENDING_APPROVAL"]);
    expect(w.fake.posted()).toEqual([]);
    expect(batch.lane).toBe("batch");
  });

  it("decide_exception posts an exception the reviewer approved on the screen, once", async () => {
    const w = await world();
    const p = await approved(w, routineEntry({ vendor: "A Vendor Never Seen", memo: "New vendor" }));
    const first = await runTool(tool("decide_exception"), ctxFor(w, AI), { proposalId: p.id });
    const again = await runTool(tool("decide_exception"), ctxFor(w, AI), { proposalId: p.id });
    // Changed on 12 December 2026: a post is now reported as a fact in code (it was no fact at all), after the live runs.
    expect(first.facts).toEqual([{ kind: "posted", say: `Entry ${p.id} was posted to the books.` }]);
    expect(again.facts).toEqual(first.facts);
    expect(w.fake.posted()).toHaveLength(1);
  });

  it("sign_workpaper is refused for the AI and for a preparer, and signs for the reviewer", async () => {
    const w = await world();
    const proved = await proveMonth({ door: w.door, store: w.store, rulebookVersion: RULES.version, now: w.now }, AI, { ...M, documents: agreeingDocuments() });
    const id = proved.workpapers[0]?.id ?? "";
    expect((await runTool(tool("sign_workpaper"), ctxFor(w, AI), { workpaperId: id })).facts.map((f) => f.kind)).toEqual(["refused"]);
    expect((await runTool(tool("sign_workpaper"), ctxFor(w, PREPARER), { workpaperId: id })).facts.map((f) => f.kind)).toEqual(["refused"]);
    const ok = await runTool(tool("sign_workpaper"), ctxFor(w, REVIEWER), { workpaperId: id });
    expect(ok.text).toContain(`signed by ${REVIEWER.userId}`);
  });

  it("record_expense proposes one entry with the receipt as evidence, asks when a field is unreadable, and posts nothing", async () => {
    const w = await world();
    const doc = { name: "receipt.jpg", mediaType: "image/jpeg", sha256: SHA };
    const reading = { vendor: "Sample Supply Co", date: "2026-11-21", total: "64.20", currency: "USD", account: "51000", rawText: "Sample Supply Co 64.20" };
    const ok = await runTool(tool("record_expense"), ctxFor(w, PREPARER), { ...M, document: doc, reading });
    expect(ok.text).toContain("Proposed as");
    const unreadable = await runTool(tool("record_expense"), ctxFor(w, PREPARER), { ...M, document: { ...doc, sha256: "b".repeat(64) }, reading: { ...reading, total: null } });
    expect(unreadable.text).toContain("Not recorded yet.");
    expect(await w.store.proposals()).toHaveLength(1);
    expect(w.fake.posted()).toEqual([]);
  });

  it("open_approval gives one link for one batch however often it is asked, and names a reviewer who prepared nothing", async () => {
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
