// The governed door. Each test is named after the DSoR requirement (specification v1.4.0, Part III)
// it checks. These tests do not claim full conformance: they cover the requirements this slice relies on.
import { describe, expect, it } from "vitest";
import { signLink } from "../../src/approval/link";
import { payloadHash } from "../../src/dsor/door";
import { AI, approved, CLIENT_1, DRAFT_RULE, FIRM_A, lastDecision, LINK_SECRET, MONTH, PREPARER, proposed, REVIEWER, REVIEWER_2, routineEntry, world } from "../kit";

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
    expect(intent?.adapter).toBe("fake");
    expect(intent?.outcome).toBe("COMMITTED");
    expect(w.fake.posted()).toHaveLength(1);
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
    const liar = { ...PREPARER, role: "reviewer" as const };
    const r = await w.door.decideException(liar, { proposalId: p.id, payloadHash: p.payloadHash, decision: "approve", channel: { kind: "screen" } });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("AUTHORIZATION_DENIED");
    expect((await lastDecision(w)).outcome).toBe("DENY");
  });

  it("a caller with no membership in the firm is refused", async () => {
    const w = await world();
    const stranger = { userId: "u-nobody", firmId: FIRM_A, role: "reviewer" as const, kind: "human" as const };
    const r = await w.door.read(stranger, { clientId: CLIENT_1, month: MONTH, what: "trial_balance" });
    expect(r.ok).toBe(false);
    expect(w.portCalls).toEqual([]);
  });

  it("the books a port call reaches come from the caller's firm and the checked client, never from elsewhere", async () => {
    const w = await world();
    const r = await w.door.read(REVIEWER, { clientId: CLIENT_1, month: MONTH, what: "trial_balance" });
    expect(r.ok).toBe(true);
    expect(w.portCalls).toEqual([`fake.trialBalance:${FIRM_A}/${CLIENT_1}`]);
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
    expect(d?.rulebookVersion).toBe("1.0.0");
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
    expect(await w.store.tamperWithDecision(r.decisionId)).toBe("refused");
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
      expect(r.value.meta.adapter).toBe("fake");
      expect(r.value.meta.observedAt).toBeTruthy();
      expect(r.value.meta.fingerprint).toMatch(/^sha256:/);
      expect(r.value.meta.origin).toBe("observed");
    }
  });
});
