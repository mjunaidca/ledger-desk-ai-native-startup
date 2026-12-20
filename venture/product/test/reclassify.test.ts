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
import type { AdmittedRules, Caller, DocumentInput, LedgerLine } from "../src/dsor/types";
import { alsoNamed, findMisfiled, proposeReclassification } from "../src/prepare/reclassify";
import { type ApprovalRequest, proveAndReport, runTool, TOOLS, type ToolContext } from "../src/tools/index";
import { may } from "../src/auth/roles";
import { agreeingDocuments, AI, booksSeed, CLIENT_1, CLIENT_2, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, PREPARER, REVIEWER, RULES } from "./kit";

const HOLD_EXPENSE = "69999";
const HOLD_INCOME = "49999";
const WITH_D316: AdmittedRules = { version: RULES.version, admitted: new Set([...RULES.admitted, "D3.16"]), batchEligible: RULES.batchEligible };
const RECEIPT: DocumentInput = { name: "fuel-receipt.pdf", mediaType: "application/pdf", sha256: "a".repeat(64) };
const VIEWER: Caller = { userId: "u-viewer", firmId: FIRM_A, roles: ["viewer"], kind: "human" };

async function reclassWorld(opts: { rules?: AdmittedRules; holding?: string[] | null } = {}) {
  const store = memoryStore();
  const seed = firmSeed(FIRM_A);
  // Both clients have holding accounts marked, so the unassigned-caller test reaches the door.
  for (const client of seed.clients.filter((c) => c.clientId === CLIENT_1 || c.clientId === CLIENT_2)) {
    if (opts.holding !== null) Object.assign(client, { holdingAccounts: opts.holding ?? [HOLD_EXPENSE, HOLD_INCOME], formOnlyAccounts: ["14000", "24100"] });
  }
  // Step 24 (founder's decision, 18 December 2026): a viewer, to show who is still refused now that a reviewer may move a line.
  seed.members.push({ userId: VIEWER.userId, roles: ["viewer"], kind: "human" });
  seed.assignments.push({ userId: VIEWER.userId, clientId: CLIENT_1 });
  await store.seed(seed);
  const books = (clientId: string) => {
    const b = booksSeed({ firmId: FIRM_A, clientId });
    b.accounts.push(
      { account: HOLD_EXPENSE, name: "Uncategorized Expense", balance: "87.50", currency: "USD" },
      { account: HOLD_INCOME, name: "Uncategorized Income", balance: "-200.00", currency: "USD" },
      { account: "41000", name: "Service income", balance: "0.00", currency: "USD" },
      // The approved chart's fuel account (rulebook B2.6), where the fuel line moves (19 December 2026: not 51100,
      // which the rulebook names "Job materials and equipment installed").
      { account: "62100", name: "Vehicle fuel", balance: "0.00", currency: "USD" },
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
  const ctx = (caller = AI, speaker?: Caller): ToolContext => ({
    door, store, caller, ...(speaker ? { speaker } : {}), rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: () => NOW,
    documents: async () => agreeingDocuments(),
    approvals: { open: async (r) => void requests.push({ ...r, status: "open" }), latest: async () => null, forProposal: async () => null },
    attempt: { id: `call-${Math.random()}`, resumed: false },
  });
  const tool = (name: string) => TOOLS.find((t) => t.name === name) ?? (() => { throw new Error(`no tool ${name}`); })();
  const proposals = async () => (await store.proposals()).filter((p) => p.entry.ruleId === "D3.16");
  return { store, door, deps, calls, ctx, tool, proposals };
}
const ask = (over: Partial<Parameters<typeof proposeReclassification>[2]> = {}) => ({ clientId: CLIENT_1, month: MONTH, lineId: "L4", toAccount: "62100", reason: "The preparer says it was fuel for the service van", document: RECEIPT, ...over });

// Step 26, change heard in rehearsal cycle 3 (Rehearsal with an AI-played client, not a pilot; 20 December 2026): the
// practitioner matched each held payment to its invoice by hand. The question now says where else this month's books
// name that invoice. Facts only: it never says which account, and never that an invoice is open or paid.
describe("a held line's question says where else the month's books name its invoice", () => {
  const line = (id: string, account: string, amount: string, memo: string, over: Partial<LedgerLine> = {}): LedgerLine => ({ id, date: "2026-10-30", account, amount, memo, ...over });
  const held = line("C4-2", "14900", "-792.45", "Payment PAY-9039 (INV-4215)");
  const own = line("C4-1", "10100", "792.45", "Payment PAY-9039 (INV-4215)");
  it("the same invoice on another payment: its line, date, amount and account, and that the amount is the same", () => {
    const before = [line("C1-1", "10100", "792.45", "Payment PAY-9001 (INV-4215)", { date: "2026-10-27" }), line("C1-2", "11000", "-792.45", "Payment PAY-9001 (INV-4215)", { date: "2026-10-27" })];
    expect(alsoNamed(held, [...before, own, held])).toBe(" INV-4215 is also on line C1-2 of 2026-10-27: -792.45 in 11000, the same amount.");
  });
  it("the rest of the same payment is shown; its bank line is not", () => {
    const part = line("C2-3", "14900", "-120.00", "Payment PAY-9036 (INV-4242)");
    expect(alsoNamed(part, [line("C2-1", "10100", "401.05", part.memo), line("C2-2", "11000", "-281.05", part.memo), part])).toBe(" INV-4242 is also on line C2-2 of 2026-10-30: -281.05 in 11000.");
  });
  it("an invoice no other line names is said to be so; INV-421 is not INV-4215", () => {
    expect(alsoNamed(held, [own, held, line("C9", "11000", "-792.45", "Payment (INV-421)"), line("C8", "11000", "-792.45", "Payment (INV-42150)")])).toBe(" Apart from this payment's own lines, nothing in this month's books names INV-4215.");
  });
  it("Codex finding 7: a line on the other side that is not this payment's own is shown, never said not to exist", () => {
    const reversal = line("C7-1", "11000", "792.45", "Reversal (INV-4215)", { date: "2026-10-31" });
    expect(alsoNamed(held, [own, held, reversal])).toBe(" INV-4215 is also on line C7-1 of 2026-10-31: 792.45 in 11000.");
    // Where the books say which entry a line belongs to, that decides, not the memo.
    expect(alsoNamed({ ...held, entryId: "E1" }, [{ ...own, entryId: "E2" }, held])).toContain("is also on line C4-1");
  });
  it("a line that names no invoice gets nothing added", () => {
    expect(alsoNamed({ ...held, memo: "OCT STATEMENT" }, [own, held])).toBe("");
  });
  it("many lines are cut to three, and the count says so", () => {
    const many = [1, 2, 3, 4, 5].map((n) => line(`M${n}`, "11000", `-${n}.00`, "INV-4215"));
    expect(alsoNamed(held, [...many, held])).toMatch(/M3 of 2026-10-30: -3\.00 in 11000; and 2 more lines\.$/);
  });
  it("the question a person is asked carries it, after the question itself", async () => {
    const w = await reclassWorld();
    const before = (await findMisfiled(w.deps, AI, { clientId: CLIENT_1, month: MONTH })).questions;
    expect(before.every((q) => !q.includes("INV-"))).toBe(true);
    const books = booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 });
    books.lines = [line("L4", HOLD_EXPENSE, "87.50", "Refund (INV-77)", { date: "2026-11-14" }), line("L6", "62100", "87.50", "INV-77 fuel", { date: "2026-11-02" })];
    const door = createDoor({ store: w.store, adapterFor: () => fakeAdapter([books]), rules: WITH_D316, linkSecret: LINK_SECRET, now: () => NOW });
    const [q] = (await findMisfiled({ door, store: w.store }, AI, { clientId: CLIENT_1, month: MONTH })).questions;
    expect(q).toMatch(/Which account does it belong to, and which document shows it\? INV-77 is also on line L6 of 2026-11-02: 87\.50 in 62100, the same amount\.$/);
  });
});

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
    expect(entry?.lines).toEqual([{ account: HOLD_EXPENSE, amount: "-87.50" }, { account: "62100", amount: "87.50" }]);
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
  const args = { clientId: CLIENT_1, month: MONTH, lineId: "L4", toAccount: "62100", reason: "The preparer says it was fuel for the service van", document: RECEIPT };

  it("is defined once, for a reviewer or a preparer, and says it posts nothing", () => {
    const t = TOOLS.filter((x) => x.name === "reclassify_line");
    expect(t.length).toBe(1);
    // Since step 20 the role table says who may use it (src/auth/roles.ts). Step 24 (founder's decision, 18 December
    // 2026): it was the preparer only; a reviewer may now report facts in every firm, so a reviewer may ask for a move.
    expect((["owner", "admin", "reviewer", "preparer", "viewer", "client"] as const).filter((r) => may([r], "reclassify_line"))).toEqual(["reviewer", "preparer"]);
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

  // Step 24 (founder's decision, 18 December 2026): this test said a reviewer cannot use it. The founder changed that.
  // In a chat the reviewer is the speaker and the door proposes as the AI, so the AI prepared the move and the
  // reviewer who reported it may still decide it (rulebook 0.3.1 is about preparing, not reporting).
  it("a reviewer speaking in a chat may use it: the AI prepares the move, the reviewer reported it and may still decide it", async () => {
    const w = await reclassWorld();
    const reply = await runTool(w.tool("reclassify_line"), w.ctx(AI, REVIEWER), args);
    const [p] = await w.proposals();
    expect(reply.text).toContain(`Proposed as ${p?.id}`);
    expect([p?.preparedBy, p?.reportedBy]).toEqual([AI.userId, REVIEWER.userId]);
    const decided = await w.door.decideException(REVIEWER, { proposalId: p!.id, payloadHash: p!.payloadHash, decision: "approve", channel: { kind: "screen" } });
    expect(decided.ok).toBe(true);
  });

  it("a reviewer who reaches the door as themselves is its preparer, and rule 0.3.1 then stops them deciding it", async () => {
    const w = await reclassWorld();
    await runTool(w.tool("reclassify_line"), w.ctx(REVIEWER), args);
    const [p] = await w.proposals();
    expect(p?.preparedBy).toBe(REVIEWER.userId);
    const decided = await w.door.decideException(REVIEWER, { proposalId: p!.id, payloadHash: p!.payloadHash, decision: "approve", channel: { kind: "screen" } });
    expect(!decided.ok && decided.code).toBe("SOD_VIOLATION");
  });

  it("a viewer who claims to be a preparer is still refused, because the role comes from our records", async () => {
    const w = await reclassWorld();
    const reply = await runTool(w.tool("reclassify_line"), w.ctx({ ...VIEWER, roles: ["preparer"] }), args);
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

// Found on staging, 18 December 2026 (step 24's end-to-end run): after a move was posted, the line it left in the
// holding account (the opposite amount) was asked about as a new line. Answering it moved the money back, and so on,
// nine times. A line already moved, and the posted move's own line, are not asked about again.
describe("a line that was moved is not asked about again", () => {
  const line = (id: string, amount: string, memo: string, entryId = "e-books") => ({ id, date: "2026-11-14", account: HOLD_EXPENSE, amount, memo, entryId });
  const moved = (state: string, lineId = "L4") => ({ id: "prop_1", state, entry: { ruleId: "D3.16", memo: `Reclassify line ${lineId}: fuel`, subject: `reclassify:${MONTH}:${lineId}`, lines: [{ account: HOLD_EXPENSE, amount: "-87.50" }, { account: "62100", amount: "87.50" }] } });
  const deps = (lines: unknown[], proposals: unknown[]) => ({
    // The stored proposal keeps the ledger entry it was posted as (Codex finding 3, 18 December 2026).
    store: { client: async () => ({ holdingAccounts: [HOLD_EXPENSE] }), proposal: async (_f: string, id: string) => (id === "prop_1" ? { entryId: "e-move" } : null) },
    door: {
      read: async () => ({ ok: true, value: { data: lines } }),
      month: async () => ({ ok: true, value: { proposals } }),
    },
  }) as never;
  const scope = { clientId: CLIENT_1, month: MONTH };

  it("once the move is posted, neither the first line nor the move's own line is a question", async () => {
    const found = await findMisfiled(deps([line("L4", "87.50", "Card charge, no category"), line("e-move-1", "-87.50", "Reclassify line L4: fuel", "e-move")], [moved("COMMITTED")]), AI, scope);
    expect(found).toEqual({ lines: [], questions: [] });
    // A real refund of the same amount, also in the holding account, is still asked about.
    const refund = await findMisfiled(deps([line("L4", "87.50", "Card charge, no category"), line("e-move-1", "-87.50", "Reclassify line L4: fuel", "e-move"), line("L7", "-87.50", "Card refund, no category")], [moved("COMMITTED")]), AI, scope);
    expect(refund.lines.map((l) => l.lineId)).toEqual(["L7"]);
  });
  it("while the move waits for the reviewer, the line is not asked about twice", async () => {
    expect((await findMisfiled(deps([line("L4", "87.50", "Card charge, no category")], [moved("PENDING_APPROVAL")]), AI, scope)).lines).toEqual([]);
  });
  it("Codex findings 2 and 3: a line ID with colons is matched whole; a line with the move's memo and amount from another entry is still asked about", async () => {
    const id = `gl:${MONTH}:${HOLD_EXPENSE}:1`;
    expect((await findMisfiled(deps([line(id, "87.50", "Card charge, no category")], [moved("PENDING_APPROVAL", id)]), AI, scope)).lines).toEqual([]);
    const copy = await findMisfiled(deps([line("e-move-1", "-87.50", "Reclassify line L4: fuel", "e-move"), line("L8", "-87.50", "Reclassify line L4: fuel", "e-other")], [moved("COMMITTED")]), AI, scope);
    expect(copy.lines.map((l) => l.lineId)).toEqual(["L8"]);
  });
  it("a rejected move asks again; a line whose memo only looks like a move is still asked about", async () => {
    expect((await findMisfiled(deps([line("L4", "87.50", "Card charge, no category")], [moved("REJECTED")]), AI, scope)).lines.map((l) => l.lineId)).toEqual(["L4"]);
    // No move for L9 exists, so a memo written to look like one hides nothing.
    expect((await findMisfiled(deps([line("L9", "-87.50", "Reclassify line L9: hidden")], []), AI, scope)).lines.map((l) => l.lineId)).toEqual(["L9"]);
  });
});
