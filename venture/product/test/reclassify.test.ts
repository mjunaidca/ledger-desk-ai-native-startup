// Preparing the month, first piece: lines filed in the wrong account (rulebook D3.16).
// My choice of 12 December 2026: reclassify first. The rulebook's own limits shape every test:
// a holding account must be empty at the close (B3), the AI never reclassifies on its own
// reasoning without an answer or a document (A4.4.4), and a move into or out of receivables,
// payables and the other form accounts is made through the form, not a journal (A1.2.4).
// Everything here is made up.
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/dsor/adapters";
import { createDoor } from "../src/dsor/door";
import { memoryStore } from "../src/dsor/store";
import type { AdmittedRules, DocumentInput, LedgerLine } from "../src/dsor/types";
import { findMisfiled, proposeReclassification } from "../src/prepare/reclassify";
import { type ApprovalRequest, proveAndReport, runTool, TOOLS, type ToolContext } from "../src/tools/index";
import { may } from "../src/auth/roles";
import { agreeingDocuments, AI, booksSeed, CLIENT_1, CLIENT_2, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, PREPARER, REVIEWER, RULES } from "./kit";

const HOLD_EXPENSE = "69999";
const HOLD_INCOME = "49999";
const WITH_D316: AdmittedRules = { version: RULES.version, admitted: new Set([...RULES.admitted, "D3.16"]), batchEligible: RULES.batchEligible };
const RECEIPT: DocumentInput = { name: "fuel-receipt.pdf", mediaType: "application/pdf", sha256: "a".repeat(64) };

async function reclassWorld(opts: { rules?: AdmittedRules; holding?: string[] | null } = {}) {
  const store = memoryStore();
  const seed = firmSeed(FIRM_A);
  // Both clients have holding accounts marked, so the unassigned-caller test reaches the door.
  for (const client of seed.clients.filter((c) => c.clientId === CLIENT_1 || c.clientId === CLIENT_2)) {
    if (opts.holding !== null) Object.assign(client, { holdingAccounts: opts.holding ?? [HOLD_EXPENSE, HOLD_INCOME], formOnlyAccounts: ["14000", "24100"] });
  }
  await store.seed(seed);
  const books = (clientId: string) => {
    const b = booksSeed({ firmId: FIRM_A, clientId });
    b.accounts.push(
      { account: HOLD_EXPENSE, name: "Uncategorized Expense", balance: "87.50", currency: "USD" },
      { account: HOLD_INCOME, name: "Uncategorized Income", balance: "-200.00", currency: "USD" },
      { account: "41000", name: "Service income", balance: "0.00", currency: "USD" },
    );
    b.lines.push(
      { id: "L4", date: "2026-11-14", account: HOLD_EXPENSE, amount: "87.50", memo: "Card charge, no category" },
      { id: "L5", date: "2026-11-21", account: HOLD_INCOME, amount: "-200.00", memo: "Deposit, no category" },
    );
    return b;
  };
  const fake = fakeAdapter([books(CLIENT_1), books(CLIENT_2)]);
  const calls: string[] = [];
  const spied = new Proxy(fake, { get: (t, p, r) => { const v = Reflect.get(t, p, r); return typeof v === "function" ? (...a: unknown[]) => (calls.push(String(p)), (v as (...x: unknown[]) => unknown).apply(t, a)) : v; } });
  const door = createDoor({ store, adapterFor: () => spied, rules: opts.rules ?? WITH_D316, linkSecret: LINK_SECRET, now: () => NOW });
  const deps = { door, store, rulebookVersion: RULES.version };
  const requests: ApprovalRequest[] = [];
  const ctx = (caller = AI): ToolContext => ({
    door, store, caller, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: () => NOW,
    documents: async () => agreeingDocuments(),
    approvals: { open: async (r) => void requests.push({ ...r, status: "open" }), latest: async () => null, forProposal: async () => null },
    attempt: { id: `call-${Math.random()}`, resumed: false },
  });
  const tool = (name: string) => TOOLS.find((t) => t.name === name) ?? (() => { throw new Error(`no tool ${name}`); })();
  const proposals = async () => (await store.proposals()).filter((p) => p.entry.ruleId === "D3.16");
  return { store, door, deps, calls, ctx, tool, proposals };
}
const ask = (over: Partial<Parameters<typeof proposeReclassification>[2]> = {}) => ({ clientId: CLIENT_1, month: MONTH, lineId: "L4", toAccount: "51100", reason: "The preparer says it was fuel for the service van", document: RECEIPT, ...over });

describe("finding lines that sit in a holding account", () => {
  it("each line in an account the firm marked as a holding account is listed, with its ID, date and amount", async () => {
    const w = await reclassWorld();
    const found = await findMisfiled(w.deps, AI, { clientId: CLIENT_1, month: MONTH });
    expect(found.lines.map((l) => [l.lineId, l.date, l.account, l.amount])).toEqual([["L4", "2026-11-14", HOLD_EXPENSE, "87.50"], ["L5", "2026-11-21", HOLD_INCOME, "-200.00"]]);
  });

  it("the worker asks a person about each one and proposes nothing by itself", async () => {
    const w = await reclassWorld();
    // Since step 20 (C+) proving is the Workflow's, through proveAndReport; the chat's start_month only starts it.
    const reply = await proveAndReport(w.ctx(), { clientId: CLIENT_1, month: MONTH });
    expect(reply.text).toContain(`Line L4 of 2026-11-14 for 87.50 ("Card charge, no category") sits in holding account ${HOLD_EXPENSE}, which must be empty before the month can close. Which account does it belong to, and which document shows it?`);
    expect(reply.text).toContain("Line L5 of 2026-11-21");
    expect(await w.proposals()).toEqual([]);
  });

  it("a client with no holding accounts marked is not searched, and its ledger is not read for it", async () => {
    const w = await reclassWorld({ holding: null });
    const found = await findMisfiled(w.deps, AI, { clientId: CLIENT_1, month: MONTH });
    expect(found).toEqual({ lines: [], questions: [] });
    expect(w.calls).not.toContain("ledgerLines");
  });

  it("a preparer not assigned to the client learns nothing about its lines", async () => {
    const w = await reclassWorld();
    const found = await findMisfiled(w.deps, PREPARER, { clientId: CLIENT_2, month: MONTH });
    // Not even a "could not be read" question, which would confirm the client exists.
    expect(found).toEqual({ lines: [], questions: [] });
  });
});

describe("reclassifying one line on a person's answer and a document", () => {
  it("the entry takes the amount out of the wrong account and puts it in the right one, on the line's own date, citing D3.16, with the document as evidence", async () => {
    const w = await reclassWorld();
    const r = await proposeReclassification(w.deps, AI, ask());
    expect(r.status).toBe("proposed");
    const entry = r.proposal?.entry;
    expect(entry?.lines).toEqual([{ account: HOLD_EXPENSE, amount: "-87.50" }, { account: "51100", amount: "87.50" }]);
    expect(entry?.date).toBe("2026-11-14");
    expect(entry?.ruleId).toBe("D3.16");
    expect(entry?.evidenceIds?.length).toBe(1);
    expect(entry?.memo).toContain("L4");
    expect(entry?.memo).toContain("fuel for the service van");
  });

  it("it waits for the reviewer's own approval and nothing is posted", async () => {
    const w = await reclassWorld();
    const r = await proposeReclassification(w.deps, AI, ask());
    expect(r.proposal?.state).toBe("PENDING_APPROVAL");
    expect(r.proposal?.lane).toBe("exception");
    expect(r.proposal?.preparedBy).toBe(AI.userId);
    expect(w.calls).not.toContain("postEntry");
  });

  it("a credit sitting in a holding account is moved the other way round", async () => {
    const w = await reclassWorld();
    const r = await proposeReclassification(w.deps, AI, ask({ lineId: "L5", toAccount: "41000", reason: "The owner confirmed it was a service call paid by card" }));
    expect(r.proposal?.entry.lines).toEqual([{ account: HOLD_INCOME, amount: "200.00" }, { account: "41000", amount: "-200.00" }]);
  });

  it("without a document, or without a reason, nothing is proposed: the AI never reclassifies on its own reasoning", async () => {
    const w = await reclassWorld();
    const noDoc = await proposeReclassification(w.deps, AI, ask({ document: undefined }));
    expect(noDoc.status).toBe("question");
    expect(noDoc.questions.join(" ")).toContain("Which document or written answer shows");
    const noReason = await proposeReclassification(w.deps, AI, ask({ reason: "  " }));
    expect(noReason.status).toBe("question");
    expect(await w.proposals()).toEqual([]);
    expect(w.calls).not.toContain("attachDocument");
  });

  it("a move into or out of receivables, payables or another form account is refused, because that is made through the form, not a journal", async () => {
    const w = await reclassWorld();
    for (const toAccount of ["11000", "20000", "14000", "24100"]) {
      const r = await proposeReclassification(w.deps, AI, ask({ toAccount }));
      expect(r.status).toBe("question");
      expect(r.questions.join(" ")).toContain("through its form, not by a journal entry");
    }
    expect(await w.proposals()).toEqual([]);
  });

  it("an account that is not on the client's trial balance, the same account, or a line that does not exist is asked about, never guessed", async () => {
    const w = await reclassWorld();
    expect((await proposeReclassification(w.deps, AI, ask({ toAccount: "59999" }))).questions.join(" ")).toContain("Account 59999 is not on this client's trial balance");
    expect((await proposeReclassification(w.deps, AI, ask({ toAccount: HOLD_EXPENSE }))).questions.join(" ")).toContain("already in account");
    expect((await proposeReclassification(w.deps, AI, ask({ toAccount: HOLD_INCOME }))).questions.join(" ")).toContain("is itself a holding account");
    expect((await proposeReclassification(w.deps, AI, ask({ lineId: "L99" }))).questions.join(" ")).toContain("There is no line L99");
    expect(await w.proposals()).toEqual([]);
  });

  it("the same line asked for twice gives one entry, and a second, different home for it is refused", async () => {
    const w = await reclassWorld();
    const first = await proposeReclassification(w.deps, AI, ask());
    const again = await proposeReclassification(w.deps, AI, ask());
    expect(again.proposal?.id).toBe(first.proposal?.id);
    const other = await proposeReclassification(w.deps, AI, ask({ toAccount: "51000" }));
    expect(other.status).toBe("question");
    expect(other.questions.join(" ")).toContain("already has a reclassification waiting");
    const byAnother = await proposeReclassification(w.deps, PREPARER, ask({ toAccount: "51000" }));
    expect(byAnother.status).toBe("question");
    expect((await w.proposals()).length).toBe(1);
  });

  // Found by the Codex review of 12 December 2026: the check for an earlier proposal was a read, and two people asking at once both passed it.
  it("two people asking for different homes for the same line at the same moment make one entry, not two", async () => {
    const w = await reclassWorld();
    const [a, b] = await Promise.all([proposeReclassification(w.deps, AI, ask()), proposeReclassification(w.deps, PREPARER, ask({ toAccount: "51000" }))]);
    expect((await w.proposals()).length).toBe(1);
    expect([a.status, b.status].sort()).toEqual(["proposed", "question"]);
    expect([...a.questions, ...b.questions].join(" ")).toContain("already has a reclassification waiting");
  });

  it("two people asking for the same home at the same moment also make one entry", async () => {
    const w = await reclassWorld();
    const [a, b] = await Promise.all([proposeReclassification(w.deps, AI, ask()), proposeReclassification(w.deps, PREPARER, ask())]);
    expect((await w.proposals()).length).toBe(1);
    expect(a.proposal?.id).toBe(b.proposal?.id);
  });

  it("after the reviewer rejects a reclassification, the line can be proposed again", async () => {
    const w = await reclassWorld();
    const first = await proposeReclassification(w.deps, AI, ask());
    const r = await w.door.decideException(REVIEWER, { proposalId: first.proposal?.id as string, decision: "reject", payloadHash: first.proposal?.payloadHash as string, channel: { kind: "screen" } });
    if (!r.ok) throw new Error(r.message);
    const again = await proposeReclassification(w.deps, PREPARER, ask({ toAccount: "51000", document: { ...RECEIPT, sha256: "b".repeat(64) } }));
    expect(again.status).toBe("proposed");
    expect(again.proposal?.id).not.toBe(first.proposal?.id);
  });

  it("when D3.16 is not in the admitted rulebook the door refuses, and nothing is proposed", async () => {
    // A build of the rulebook in which D3.16 was taken down.
    const w = await reclassWorld({ rules: { version: RULES.version, admitted: new Set([...RULES.admitted].filter((id) => id !== "D3.16")), batchEligible: RULES.batchEligible } });
    const r = await proposeReclassification(w.deps, AI, ask());
    expect(r.status).toBe("question");
    expect(r.questions.join(" ")).toContain("not in the admitted rulebook");
    expect(await w.proposals()).toEqual([]);
  });

  it("a line reads the same through the door after the proposal: the books are untouched until approval", async () => {
    const w = await reclassWorld();
    await proposeReclassification(w.deps, AI, ask());
    const r = await w.door.read(AI, { clientId: CLIENT_1, month: MONTH, what: "ledger_lines", account: HOLD_EXPENSE });
    if (!r.ok) throw new Error(r.message);
    expect((r.value.data as LedgerLine[]).map((l) => l.amount)).toEqual(["87.50"]);
  });
});

describe("reclassify_line, the eleventh tool (added by my decision of 12 December 2026)", () => {
  const args = { clientId: CLIENT_1, month: MONTH, lineId: "L4", toAccount: "51100", reason: "The preparer says it was fuel for the service van", document: RECEIPT };

  it("is defined once, for the preparer only, and says it posts nothing", () => {
    const t = TOOLS.filter((x) => x.name === "reclassify_line");
    expect(t.length).toBe(1);
    // Since step 20 the role table says who may use it (src/auth/roles.ts).
    expect(["owner", "admin", "reviewer", "preparer", "viewer", "client"].filter((r) => may(r, "reclassify_line"))).toEqual(["preparer"]);
    expect(t[0]?.description).toContain("Posts nothing");
  });

  it("on a preparer's answer and document it proposes the entry and says it waits for its own approval", async () => {
    const w = await reclassWorld();
    const reply = await runTool(w.tool("reclassify_line"), w.ctx(PREPARER), args);
    const [p] = await w.proposals();
    expect(reply.text).toContain(`Proposed as ${p?.id}, waiting for the reviewer's own approval.`);
    expect(p?.preparedBy).toBe(PREPARER.userId);
    expect(w.calls).not.toContain("postEntry");
  });

  it("a reviewer cannot use it, so the person who approves a reclassification never prepared it", async () => {
    const w = await reclassWorld();
    const reply = await runTool(w.tool("reclassify_line"), w.ctx(REVIEWER), args);
    expect(reply.text).toContain("Refused");
    expect(await w.proposals()).toEqual([]);
  });

  it("a reviewer who claims to be a preparer is still refused, because the role comes from our records", async () => {
    const w = await reclassWorld();
    const reply = await runTool(w.tool("reclassify_line"), w.ctx({ ...REVIEWER, role: "preparer" }), args);
    expect(reply.text).toContain("Refused");
    expect(await w.proposals()).toEqual([]);
  });

  it("a call with no document or an empty reason is turned away before anything is read", async () => {
    const w = await reclassWorld();
    const { document: _d, ...noDocument } = args;
    await runTool(w.tool("reclassify_line"), w.ctx(PREPARER), noDocument);
    await runTool(w.tool("reclassify_line"), w.ctx(PREPARER), { ...args, reason: "" });
    expect(await w.proposals()).toEqual([]);
    expect(w.calls).toEqual([]);
  });

  it("a refusal comes back as a question, not as a proposal", async () => {
    const w = await reclassWorld();
    const reply = await runTool(w.tool("reclassify_line"), w.ctx(PREPARER), { ...args, toAccount: "20000" });
    expect(reply.text).toContain("Not proposed.");
    expect(reply.text).toContain("through its form, not by a journal entry");
  });
});
