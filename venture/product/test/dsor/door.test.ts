// The governed door. Each test is named after the DSoR requirement (specification v1.4.0, Part III)
// it checks. These tests do not claim full conformance: they cover the requirements this slice relies on.
import { describe, expect, it } from "vitest";
import { signLink } from "../../src/approval/link";
import { createDoor, payloadHash } from "../../src/dsor/door";
import { type DoorStore, memoryStore, StoreUnavailable } from "../../src/dsor/store";
import { AI, approved, CLIENT_1, DRAFT_RULE, FIRM_A, lastDecision, LINK_SECRET, MONTH, PREPARER, proposed, REVIEWER, REVIEWER_2, REVIEWER_B, routineEntry, RULES, world } from "../kit";

describe("the command pipeline (section 21)", () => {
  it("DSOR-EXE-02: an allowed command has its decision recorded before the answer returns", async () => {
    const w = await world();
    const r = await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "k1" });
    expect(r.ok).toBe(true);
    const d = (await w.store.decisions()).find((x) => x.id === r.decisionId);
    expect(d).toBeDefined();
    expect(d?.operation).toBe("propose");
    expect(d?.callerId).toBe(AI.userId);
  });

  it("DSOR-EXE-02: a refusal is recorded too, with its reason", async () => {
    const w = await world();
    const r = await w.door.propose(AI, { entry: routineEntry({ ruleId: DRAFT_RULE }), idempotencyKey: "k1" });
    expect(r.ok).toBe(false);
    const d = await lastDecision(w);
    expect(d.id).toBe(r.decisionId);
    expect(d.outcome).toBe("DENY");
    expect(d.reason).toBeTruthy();
  });

  it("DSOR-EXE-03a: the intent is written before the adapter is asked to post", async () => {
    const w = await world();
    const p = await approved(w);
    const before = (await w.store.intents()).length;
    const r = await w.door.execute(AI, { proposalId: p.id });
    expect(r.ok).toBe(true);
    const intents = await w.store.intents();
    expect(intents).toHaveLength(before + 1);
    const intent = intents[intents.length - 1];
    expect(intent?.proposalId).toBe(p.id);
    expect(intent?.payloadHash).toBe(p.payloadHash);
    expect(intent?.adapter).toBe(w.fake.name);
    expect(intent?.outcome).toBe("COMMITTED");
    expect(w.fake.posted()).toHaveLength(1);
  });

  // Found by the Codex review of 12 December 2026: the entry and the document were saved before the decision was recorded.
  it("DSOR-EXE-02b: when the decision cannot be recorded, no entry and no document is saved", async () => {
    const inner = memoryStore();
    let decisionsDown = false;
    const store: DoorStore = { ...inner, recordDecision: async (d) => { if (decisionsDown) throw new StoreUnavailable(); return inner.recordDecision(d); } };
    const w = await world({ store });
    decisionsDown = true;
    const p = await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "k-order-1" });
    expect(p.ok).toBe(false);
    if (!p.ok) expect(p.code).toBe("EVIDENCE_STORE_UNAVAILABLE");
    expect(await inner.proposals()).toHaveLength(0);
    const sha = "c".repeat(64);
    const d = await w.door.attachDocument(AI, { clientId: CLIENT_1, doc: { name: "receipt.pdf", mediaType: "application/pdf", sha256: sha } });
    expect(d.ok).toBe(false);
    expect((inner.dump() as { documents: unknown[] }).documents).toHaveLength(0);
    // With the record working again the same request goes through, under the same key.
    decisionsDown = false;
    const again = await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "k-order-1" });
    expect(again.ok).toBe(true);
    expect(await inner.proposals()).toHaveLength(1);
  });

  it("DSOR-EXE-03b: when the evidence store is down, nothing is posted and the caller is told so", async () => {
    const w = await world();
    const p = await approved(w);
    w.store.failWrites(true);
    const r = await w.door.execute(AI, { proposalId: p.id });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("EVIDENCE_STORE_UNAVAILABLE");
    expect(w.fake.posted()).toHaveLength(0);
    expect(w.portCalls.filter((c) => c.includes("postEntry"))).toEqual([]);
  });

  it("DSOR-EXE-04b: an intent with no outcome reads OUTCOME_UNKNOWN", async () => {
    const w = await world();
    const p = await approved(w);
    w.fake.failAfterNextPost();
    const r = await w.door.execute(AI, { proposalId: p.id });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("OUTCOME_UNKNOWN");
    const intent = (await w.store.intents()).find((i) => i.proposalId === p.id);
    expect(intent?.outcome).toBeUndefined();
    const stored = (await w.store.proposals()).find((x) => x.id === p.id);
    expect(stored?.state).toBe("OUTCOME_UNKNOWN");
  });
});

describe("authority (pipeline steps 1 to 5)", () => {
  it("the role is read from the door's own records, not from what the caller claims", async () => {
    const w = await world();
    const p = await proposed(w, routineEntry({ vendor: "Brand New Vendor Ltd" }));
    const liar = { ...PREPARER, roles: ["reviewer" as const] };
    const r = await w.door.decideException(liar, { proposalId: p.id, payloadHash: p.payloadHash, decision: "approve", channel: { kind: "screen" } });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("AUTHORIZATION_DENIED");
    expect((await lastDecision(w)).outcome).toBe("DENY");
  });

  it("a caller with no membership in the firm is refused", async () => {
    const w = await world();
    const stranger = { userId: "u-nobody", firmId: FIRM_A, roles: ["reviewer" as const], kind: "human" as const };
    const r = await w.door.read(stranger, { clientId: CLIENT_1, month: MONTH, what: "trial_balance" });
    expect(r.ok).toBe(false);
    expect(w.portCalls).toEqual([]);
  });

  it("the books a port call reaches come from the caller's firm and the checked client, never from elsewhere", async () => {
    const w = await world();
    const r = await w.door.read(REVIEWER, { clientId: CLIENT_1, month: MONTH, what: "trial_balance" });
    expect(r.ok).toBe(true);
    expect(w.portCalls).toEqual([`${w.fake.name}.trialBalance:${FIRM_A}/${CLIENT_1}`]);
  });
});

describe("rules (KSoR)", () => {
  it("an entry that cites a rule the build did not admit is refused", async () => {
    const w = await world();
    const r = await w.door.propose(AI, { entry: routineEntry({ ruleId: DRAFT_RULE }), idempotencyKey: "k1" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("POLICY_DENIED");
  });

  it("every decision on an entry names the rule and the rulebook version it relied on", async () => {
    const w = await world();
    const p = await proposed(w);
    const d = (await w.store.decisions()).find((x) => x.payloadHash === p.payloadHash);
    expect(d?.ruleIds).toContain("C2.1");
    expect(d?.rulebookVersion).toBe(RULES.version);
    expect(d?.rulebookVersion).toMatch(/^sha256:/);
  });

  it("an entry whose lines do not sum to zero is refused before it becomes a proposal", async () => {
    const w = await world();
    const r = await w.door.propose(AI, {
      entry: routineEntry({ lines: [{ account: "51000", amount: "125.50" }, { account: "20000", amount: "-125.00" }] }),
      idempotencyKey: "k1",
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("VALIDATION_FAILED");
    expect(await w.store.proposals()).toHaveLength(0);
  });

  it("money keeps its exact decimals from the proposal to the posted entry", async () => {
    const w = await world();
    const entry = routineEntry({ lines: [{ account: "51000", amount: "0.10" }, { account: "51100", amount: "0.20" }, { account: "20000", amount: "-0.30" }] });
    const p = await approved(w, entry);
    await w.door.execute(AI, { proposalId: p.id });
    expect(w.fake.posted()[0]?.lines.map((l) => l.amount)).toEqual(["0.10", "0.20", "-0.30"]);
  });
});

describe("idempotency (section 22)", () => {
  it("DSOR-IDM-01c: the same key with the same entry returns the first proposal and creates nothing new", async () => {
    const w = await world();
    const a = await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "same" });
    const b = await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "same" });
    expect(a.ok && b.ok).toBe(true);
    if (a.ok && b.ok) expect(b.value.id).toBe(a.value.id);
    expect(await w.store.proposals()).toHaveLength(1);
  });

  it("DSOR-IDM-01d: the same key with a different entry is refused with IDEMPOTENCY_CONFLICT", async () => {
    const w = await world();
    await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "same" });
    const r = await w.door.propose(AI, { entry: routineEntry({ memo: "Something else" }), idempotencyKey: "same" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("IDEMPOTENCY_CONFLICT");
  });

  it("DSOR-IDM-04: a proposal executes at most once; a second execute returns the first result", async () => {
    const w = await world();
    const p = await approved(w);
    const a = await w.door.execute(AI, { proposalId: p.id });
    const b = await w.door.execute(AI, { proposalId: p.id });
    expect(a.ok && b.ok).toBe(true);
    if (a.ok && b.ok) expect(b.value.entryId).toBe(a.value.entryId);
    expect(w.fake.posted()).toHaveLength(1);
  });
});

describe("unknown outcomes (section 25)", () => {
  it("DSOR-UNK-01b: an unknown outcome is not reported as success, as failure, or as safe to retry", async () => {
    const w = await world();
    const p = await approved(w);
    w.fake.failAfterNextPost();
    const r = await w.door.execute(AI, { proposalId: p.id });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.code).toBe("OUTCOME_UNKNOWN");
      expect(r.retry).toBe("after_reconciliation");
    }
  });

  it("DSOR-UNK-02: while the outcome is unknown, a replay returns the status and does not post again", async () => {
    const w = await world();
    const p = await approved(w);
    w.fake.failAfterNextPost();
    await w.door.execute(AI, { proposalId: p.id });
    const again = await w.door.execute(AI, { proposalId: p.id });
    expect(again.ok).toBe(false);
    if (!again.ok) expect(again.code).toBe("OUTCOME_UNKNOWN");
    expect(w.fake.posted()).toHaveLength(1);
    expect(w.portCalls.filter((c) => c.includes("postEntry"))).toHaveLength(1);
  });

  it("DSOR-UNK-04a: reconciliation settles it to COMMITTED by reading the books when the entry did land", async () => {
    const w = await world();
    const p = await approved(w);
    w.fake.failAfterNextPost();
    await w.door.execute(AI, { proposalId: p.id });
    const r = await w.door.reconcileUnknown(REVIEWER, { proposalId: p.id });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.state).toBe("COMMITTED");
    expect(w.fake.posted()).toHaveLength(1);
    expect(w.portCalls.some((c) => c.includes("findByKey"))).toBe(true);
  });

  it("DSOR-UNK-04a: reconciliation settles it to FAILED when the entry never landed", async () => {
    const w = await world();
    const p = await approved(w);
    w.fake.failBeforeNextPost();
    await w.door.execute(AI, { proposalId: p.id });
    const r = await w.door.reconcileUnknown(REVIEWER, { proposalId: p.id });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.state).toBe("FAILED");
    expect(w.fake.posted()).toHaveLength(0);
  });

  it("DSOR-UNK-04d: the AI may not settle an unknown outcome", async () => {
    const w = await world();
    const p = await approved(w);
    w.fake.failAfterNextPost();
    await w.door.execute(AI, { proposalId: p.id });
    const r = await w.door.reconcileUnknown(AI, { proposalId: p.id });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("AUTHORIZATION_DENIED");
    expect((await w.store.proposals()).find((x) => x.id === p.id)?.state).toBe("OUTCOME_UNKNOWN");
  });
});

describe("proposals and approvals (section 26)", () => {
  it("execute before any approval is refused with APPROVAL_REQUIRED", async () => {
    const w = await world();
    const p = await proposed(w);
    const r = await w.door.execute(AI, { proposalId: p.id });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("APPROVAL_REQUIRED");
    expect(w.fake.posted()).toHaveLength(0);
  });

  it("DSOR-APR-09: an approval whose hash differs from the stored proposal's is refused with APPROVAL_MISMATCH", async () => {
    const w = await world();
    const p = await proposed(w, routineEntry({ vendor: "Brand New Vendor Ltd" }));
    const other = await payloadHash(routineEntry({ memo: "A different entry" }));
    const r = await w.door.decideException(REVIEWER, { proposalId: p.id, payloadHash: other, decision: "approve", channel: { kind: "screen" } });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("APPROVAL_MISMATCH");
  });

  it("DSOR-APR-10 and APR-13: execute posts the stored entry and takes no entry from its caller", async () => {
    const w = await world();
    const p = await approved(w);
    // A caller that smuggles a different entry alongside the proposal ID changes nothing.
    const smuggled = { proposalId: p.id, entry: routineEntry({ lines: [{ account: "51000", amount: "9999.00" }, { account: "20000", amount: "-9999.00" }] }) };
    const r = await w.door.execute(AI, smuggled);
    expect(r.ok).toBe(true);
    expect(w.fake.posted()[0]?.lines).toEqual(p.entry.lines);
  });

  it("DSOR-APR-12: a proposal cannot be changed; a change is a new proposal that supersedes the old one", async () => {
    const w = await world();
    const first = await proposed(w, routineEntry(), "k-first");
    const changed = await w.door.propose(AI, { entry: routineEntry({ memo: "Corrected memo" }), idempotencyKey: "k-second" });
    expect(changed.ok).toBe(true);
    const all = await w.store.proposals();
    expect(all.find((x) => x.id === first.id)?.entry.memo).toBe("Parts and materials");
    expect(all).toHaveLength(2);
  });

  it("DSOR-APR-01c: a rejected proposal stays rejected and never posts", async () => {
    const w = await world();
    const p = await proposed(w, routineEntry({ vendor: "Brand New Vendor Ltd" }));
    await w.door.decideException(REVIEWER, { proposalId: p.id, payloadHash: p.payloadHash, decision: "reject", channel: { kind: "screen" } });
    const late = await w.door.decideException(REVIEWER, { proposalId: p.id, payloadHash: p.payloadHash, decision: "approve", channel: { kind: "screen" } });
    expect(late.ok).toBe(false);
    const run = await w.door.execute(AI, { proposalId: p.id });
    expect(run.ok).toBe(false);
    expect(w.fake.posted()).toHaveLength(0);
    expect((await w.store.proposals()).find((x) => x.id === p.id)?.state).toBe("REJECTED");
  });

  it("DSOR-APR-05b: an approval relayed through the agent's chat does not count", async () => {
    const w = await world();
    const p = await proposed(w);
    const r = await w.door.approveBatch(REVIEWER, { clientId: p.clientId, month: p.month, payloadHashes: { [p.id]: p.payloadHash }, channel: { kind: "relayed" } });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("AUTHORIZATION_DENIED");
    expect((await w.store.proposals()).find((x) => x.id === p.id)?.state).toBe("PENDING_APPROVAL");
  });

  it("DSOR-APR-05a: the AI cannot approve, on any channel", async () => {
    const w = await world();
    const p = await proposed(w);
    const r = await w.door.approveBatch(AI, { clientId: p.clientId, month: p.month, payloadHashes: { [p.id]: p.payloadHash }, channel: { kind: "screen" } });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("AUTHORIZATION_DENIED");
  });

  it("DSOR-APR-03c: an approved proposal is invalidated, not posted, if a control no longer holds at execution", async () => {
    const w = await world();
    const p = await approved(w);
    // After the approval, the approving reviewer prepares an entry in the same month,
    // so the month's reviewer is no longer someone who prepared nothing (rulebook 0.3.1).
    await w.door.propose(REVIEWER, { entry: routineEntry({ memo: "Entered by the reviewer" }), idempotencyKey: "k-reviewer" });
    const r = await w.door.execute(AI, { proposalId: p.id });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("APPROVAL_INVALIDATED");
    expect(w.fake.posted()).toHaveLength(0);
  });

  it("a signed link approves only for the reviewer it names", async () => {
    const w = await world();
    const p = await proposed(w, routineEntry({ vendor: "Brand New Vendor Ltd" }));
    const token = await signLink(
      { reviewerId: REVIEWER.userId, firmId: FIRM_A, clientId: p.clientId, month: p.month, target: { kind: "exception", proposalId: p.id }, payloadHash: p.payloadHash, expiresAt: w.now().getTime() + 3_600_000 },
      LINK_SECRET,
    );
    const wrong = await w.door.decideException(REVIEWER_2, { proposalId: p.id, payloadHash: p.payloadHash, decision: "approve", channel: { kind: "signed_link", token } });
    expect(wrong.ok).toBe(false);
    const right = await w.door.decideException(REVIEWER, { proposalId: p.id, payloadHash: p.payloadHash, decision: "approve", channel: { kind: "signed_link", token } });
    expect(right.ok).toBe(true);
  });
});

describe("audit (sections 28 to 30)", () => {
  it("DSOR-AUD-04a: the app's own identity cannot change a recorded decision", async () => {
    const w = await world();
    const r = await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "k1" });
    expect(await w.store.tamperWithDecision(FIRM_A, r.decisionId)).toBe("refused");
  });

  it("DSOR-COR-01b: every answer carries a request ID, and refusals carry a retry class", async () => {
    const w = await world();
    const ok = await w.door.read(REVIEWER, { clientId: CLIENT_1, month: MONTH, what: "trial_balance" });
    const bad = await w.door.read(REVIEWER, { clientId: "no-such-client", month: MONTH, what: "trial_balance" });
    expect(ok.requestId).toBeTruthy();
    expect(bad.requestId).toBeTruthy();
    expect(bad.requestId).not.toBe(ok.requestId);
    if (!bad.ok) expect(bad.retry).toBe("never");
  });

  it("DSOR-FRS-01a: every read says when it was observed, by which adapter, and carries a fingerprint", async () => {
    const w = await world();
    const r = await w.door.read(REVIEWER, { clientId: CLIENT_1, month: MONTH, what: "trial_balance" });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.meta.adapter).toBe(w.fake.name);
      expect(r.value.meta.observedAt).toBeTruthy();
      expect(r.value.meta.fingerprint).toMatch(/^sha256:/);
      expect(r.value.meta.origin).toBe("observed");
    }
  });
});

// Added at stage 5 (the worker): what the worker needs from the door that it did not have.
describe("a batch is rejected, or its approval link runs out", () => {
  const DAY = 24 * 60 * 60 * 1000;
  async function batchWithLink(w: Awaited<ReturnType<typeof world>>) {
    const a = await proposed(w, routineEntry());
    const b = await proposed(w, routineEntry({ memo: "Fuel", vendor: "Sample Fuel Stop", lines: [{ account: "51100", amount: "40.00" }, { account: "20000", amount: "-40.00" }] }));
    const payloadHashes = { [a.id]: a.payloadHash, [b.id]: b.payloadHash };
    const expiresAt = w.now().getTime() + 7 * DAY;
    const token = await signLink({ reviewerId: REVIEWER.userId, firmId: FIRM_A, clientId: CLIENT_1, month: MONTH, target: { kind: "batch" }, payloadHash: await payloadHash(payloadHashes), expiresAt }, LINK_SECRET);
    return { payloadHashes, token, expiresAt };
  }
  const states = async (w: Awaited<ReturnType<typeof world>>) => (await w.store.proposals()).map((p) => p.state);

  it("DSOR-APR-01c: the reviewer rejects the batch by signed link; every entry reads rejected and none can be approved or posted after", async () => {
    const w = await world();
    const b = await batchWithLink(w);
    const r = await w.door.rejectBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: b.payloadHashes, channel: { kind: "signed_link", token: b.token } });
    expect(r.ok).toBe(true);
    expect(await states(w)).toEqual(["REJECTED", "REJECTED"]);
    const late = await w.door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: b.payloadHashes, channel: { kind: "signed_link", token: b.token } });
    expect(late.ok && late.value.approved).toEqual([]);
    for (const id of Object.keys(b.payloadHashes)) expect((await w.door.execute(AI, { proposalId: id })).ok).toBe(false);
    expect(w.fake.posted()).toEqual([]);
  });

  it("DSOR-APR-05a and 05b: the AI cannot reject a batch, and a rejection typed into a chat does not count", async () => {
    const w = await world();
    const b = await batchWithLink(w);
    const ai = await w.door.rejectBatch(AI, { clientId: CLIENT_1, month: MONTH, payloadHashes: b.payloadHashes, channel: { kind: "screen" } });
    expect(!ai.ok && ai.code).toBe("AUTHORIZATION_DENIED");
    const relayed = await w.door.rejectBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: b.payloadHashes, channel: { kind: "relayed" } });
    expect(!relayed.ok && relayed.code).toBe("AUTHORIZATION_DENIED");
    expect(await states(w)).toEqual(["PENDING_APPROVAL", "PENDING_APPROVAL"]);
  });

  it("a batch cannot be expired before its link's own deadline, by anyone", async () => {
    const w = await world();
    const b = await batchWithLink(w);
    const early = await w.door.expireBatch(AI, { clientId: CLIENT_1, month: MONTH, payloadHashes: b.payloadHashes, token: b.token });
    expect(!early.ok && early.code).toBe("CONFLICT");
    expect(await states(w)).toEqual(["PENDING_APPROVAL", "PENDING_APPROVAL"]);
  });

  it("after the deadline the batch reads expired, the link no longer approves, and the decision is recorded", async () => {
    const w = await world();
    const b = await batchWithLink(w);
    w.setNow(new Date(b.expiresAt + 1));
    const r = await w.door.expireBatch(AI, { clientId: CLIENT_1, month: MONTH, payloadHashes: b.payloadHashes, token: b.token });
    expect(r.ok).toBe(true);
    expect((await lastDecision(w)).operation).toBe("expire_batch");
    expect(await states(w)).toEqual(["EXPIRED", "EXPIRED"]);
    const late = await w.door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: b.payloadHashes, channel: { kind: "signed_link", token: b.token } });
    expect(!late.ok && late.code).toBe("APPROVAL_EXPIRED");
  });

  it("a link with a changed signature, or one for other entries, expires nothing", async () => {
    const w = await world();
    const b = await batchWithLink(w);
    w.setNow(new Date(b.expiresAt + 1));
    const forged = b.token.slice(0, -2) + (b.token.endsWith("aa") ? "bb" : "aa");
    const one = await w.door.expireBatch(AI, { clientId: CLIENT_1, month: MONTH, payloadHashes: b.payloadHashes, token: forged });
    expect(one.ok).toBe(false);
    const [first] = Object.entries(b.payloadHashes) as [[string, string]];
    const two = await w.door.expireBatch(AI, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [first[0]]: first[1] }, token: b.token });
    expect(two.ok).toBe(false);
    expect(await states(w)).toEqual(["PENDING_APPROVAL", "PENDING_APPROVAL"]);
  });
});

describe("DSOR-UNK-01b: a post that was cut off is unknown, not retried", () => {
  /** Books whose post lands and then never answers, as when the process dies right after the post. */
  async function cutOff() {
    const w = await world();
    let landed = () => {};
    const postLanded = new Promise<void>((r) => (landed = r));
    const hung = createDoor({
      store: w.store,
      adapterFor: () => ({ ...w.fake, name: w.fake.name, canPost: true, postEntry: async (books, entry, key) => { await w.fake.postEntry(books, entry, key); landed(); return new Promise<never>(() => {}); } }),
      rules: RULES,
      linkSecret: LINK_SECRET,
      now: w.now,
    });
    const p = await approved(w);
    void hung.execute(AI, { proposalId: p.id, attemptId: "attempt-1" }).catch(() => undefined);
    // Wait for the post itself, not for a fixed time: 5 ms was too short on a far-away database (Neon, 12 December 2026).
    await postLanded;
    return { w, p };
  }
  const stateOf = async (w: Awaited<ReturnType<typeof world>>) => (await w.store.proposals())[0]?.state;

  it("the same attempt coming back after a restart is told OUTCOME_UNKNOWN, the proposal reads so, and nothing posts again", async () => {
    const { w, p } = await cutOff();
    expect(await stateOf(w)).toBe("EXECUTING");
    const again = await w.door.execute(AI, { proposalId: p.id, attemptId: "attempt-1" });
    expect(!again.ok && again.code).toBe("OUTCOME_UNKNOWN");
    expect(await stateOf(w)).toBe("OUTCOME_UNKNOWN");
    expect(w.fake.posted()).toHaveLength(1);
    const settled = await w.door.reconcileUnknown(REVIEWER, { proposalId: p.id });
    expect(settled.ok && settled.value.state).toBe("COMMITTED");
    expect(w.fake.posted()).toHaveLength(1);
  });

  it("a different request arriving while the post is in flight is told OUTCOME_UNKNOWN and changes nothing", async () => {
    const { w, p } = await cutOff();
    const other = await w.door.execute(AI, { proposalId: p.id, attemptId: "attempt-2" });
    expect(!other.ok && other.code).toBe("OUTCOME_UNKNOWN");
    const none = await w.door.execute(AI, { proposalId: p.id });
    expect(!none.ok && none.code).toBe("OUTCOME_UNKNOWN");
    expect(await stateOf(w)).toBe("EXECUTING");
    expect(w.fake.posted()).toHaveLength(1);
  });
});

// Added at stage 6: an exception's own link runs out.
describe("an exception nobody decided expires at its own link's deadline", () => {
  const DAY = 24 * 60 * 60 * 1000;
  async function exceptionWithLink(w: Awaited<ReturnType<typeof world>>) {
    const p = await proposed(w, routineEntry({ vendor: "A Vendor Never Seen", memo: "New vendor" }));
    const expiresAt = w.now().getTime() + 7 * DAY;
    const token = await signLink({ reviewerId: REVIEWER.userId, firmId: FIRM_A, clientId: CLIENT_1, month: MONTH, target: { kind: "exception", proposalId: p.id }, payloadHash: p.payloadHash, expiresAt }, LINK_SECRET);
    return { p, token, expiresAt };
  }
  const stateOf = async (w: Awaited<ReturnType<typeof world>>, id: string) => (await w.store.proposals()).find((p) => p.id === id)?.state;

  it("before the deadline it cannot be expired; after it, it reads expired and the link no longer approves", async () => {
    const w = await world();
    const x = await exceptionWithLink(w);
    const early = await w.door.expireException(AI, { proposalId: x.p.id, token: x.token });
    expect(!early.ok && early.code).toBe("CONFLICT");
    expect(await stateOf(w, x.p.id)).toBe("PENDING_APPROVAL");
    w.setNow(new Date(x.expiresAt + 1));
    const r = await w.door.expireException(AI, { proposalId: x.p.id, token: x.token });
    expect(r.ok).toBe(true);
    expect(await stateOf(w, x.p.id)).toBe("EXPIRED");
    const late = await w.door.decideException(REVIEWER, { proposalId: x.p.id, payloadHash: x.p.payloadHash, decision: "approve", channel: { kind: "signed_link", token: x.token } });
    expect(late.ok).toBe(false);
  });

  it("another exception's link, a batch link, or a forged link expires nothing", async () => {
    const w = await world();
    const x = await exceptionWithLink(w);
    const other = await proposed(w, routineEntry({ vendor: "Another New Vendor", memo: "Second new vendor" }));
    const batchToken = await signLink({ reviewerId: REVIEWER.userId, firmId: FIRM_A, clientId: CLIENT_1, month: MONTH, target: { kind: "batch" }, payloadHash: x.p.payloadHash, expiresAt: x.expiresAt }, LINK_SECRET);
    w.setNow(new Date(x.expiresAt + 1));
    expect((await w.door.expireException(AI, { proposalId: other.id, token: x.token })).ok).toBe(false);
    expect((await w.door.expireException(AI, { proposalId: x.p.id, token: batchToken })).ok).toBe(false);
    expect((await w.door.expireException(AI, { proposalId: x.p.id, token: x.token.slice(0, -2) + (x.token.endsWith("aa") ? "bb" : "aa") })).ok).toBe(false);
    expect(await stateOf(w, x.p.id)).toBe("PENDING_APPROVAL");
    expect(await stateOf(w, other.id)).toBe("PENDING_APPROVAL");
  });
});

// Step 24 (founder's decision, 18 December 2026): every entry records who reported the fact behind it. The door keeps
// it on the proposal, checks it is a person of the caller's own firm, and leaves it out of what an approval binds to.
// These run over the memory store here and over the Postgres record store in test/native/door-records.node.ts.
describe("who reported the fact behind an entry", () => {
  it("a person of the firm is kept with the proposal and read back whole, and is not part of the entry's fingerprint", async () => {
    const w = await world();
    const r = await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "k-reported", reportedBy: REVIEWER.userId });
    if (!r.ok) throw new Error(`${r.code} ${r.message}`);
    expect([r.value.preparedBy, r.value.reportedBy]).toEqual([AI.userId, REVIEWER.userId]);
    expect(r.value.payloadHash).toBe(await payloadHash(routineEntry()));
    expect((await w.store.proposal(FIRM_A, r.value.id))?.reportedBy).toBe(REVIEWER.userId);
    expect((await w.store.proposalsFor(FIRM_A, CLIENT_1, MONTH)).map((p) => p.reportedBy)).toEqual([REVIEWER.userId]);
    const month = await w.door.month(AI, { clientId: CLIENT_1, month: MONTH });
    expect(month.ok && month.value.proposals.map((p) => p.reportedBy)).toEqual([REVIEWER.userId]);
  });

  it("an entry nobody reported has no reporter on record", async () => {
    const w = await world();
    const p = await proposed(w);
    expect(p).not.toHaveProperty("reportedBy");
    expect(await w.store.proposal(FIRM_A, p.id)).not.toHaveProperty("reportedBy");
  });

  it("a reporter who is not a person of the caller's firm is refused: the AI, another firm's reviewer, an unknown or empty ID; nothing is kept and the refusal is recorded", async () => {
    const w = await world();
    for (const [i, reportedBy] of [AI.userId, REVIEWER_B.userId, "u-nobody", ""].entries()) {
      const r = await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: `k-bad-${i}`, reportedBy });
      expect(r.ok, reportedBy).toBe(false);
      if (r.ok) continue;
      expect(r.code).toBe("VALIDATION_FAILED");
      expect(r.message).toBe("The person named as reporting this is not a person in this firm, so nothing was proposed.");
      const d = await lastDecision(w);
      expect([d.id, d.outcome, d.operation]).toEqual([r.decisionId, "DENY", "propose"]);
    }
    expect(await w.store.proposalsFor(FIRM_A, CLIENT_1, MONTH)).toEqual([]);
  });
});

// Assumed by Claude (step 45): three tests name the adapter under test in place of "fake", so the same suite runs over QuickBooks.
