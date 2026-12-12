// The two walls, tested at the door: one firm never reaches another firm's clients, and inside
// a firm a person never reaches a client they are not assigned to. The adapters' own
// cross-client tests are the TENANT tests in test/contract/contract.shared.ts.
import { describe, expect, it } from "vitest";
import { signLink } from "../src/approval/link";
import { proveMonth } from "../src/prove/prove";
import { agreeingDocuments, AI, CLIENT_1, CLIENT_2, CLIENT_B, FIRM_A, LINK_SECRET, MONTH, PREPARER, proposed, REVIEWER, REVIEWER_2, REVIEWER_B, routineEntry, RULES, world } from "./kit";

describe("the first wall: another firm", () => {
  it("firm B's reviewer cannot read firm A's client, and the adapter is never asked", async () => {
    const w = await world();
    const r = await w.door.read(REVIEWER_B, { clientId: CLIENT_1, month: MONTH, what: "trial_balance" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("RESOURCE_NOT_FOUND");
    expect(w.portCalls).toEqual([]);
  });

  it("claiming firm A's ID without a membership in it gets nothing", async () => {
    const w = await world();
    const r = await w.door.read({ ...REVIEWER_B, firmId: FIRM_A }, { clientId: CLIENT_1, month: MONTH, what: "trial_balance" });
    expect(r.ok).toBe(false);
    expect(w.portCalls).toEqual([]);
  });

  it("firm B's reviewer cannot approve, reject, execute or reconcile firm A's proposal", async () => {
    const w = await world();
    const p = (await w.door.propose(AI, { entry: routineEntry({ vendor: "Brand New Vendor Ltd" }), idempotencyKey: "k1" }));
    if (!p.ok) throw new Error("propose refused");
    const id = p.value.id;
    const tries = [
      await w.door.decideException(REVIEWER_B, { proposalId: id, payloadHash: p.value.payloadHash, decision: "approve", channel: { kind: "screen" } }),
      await w.door.decideException(REVIEWER_B, { proposalId: id, payloadHash: p.value.payloadHash, decision: "reject", channel: { kind: "screen" } }),
      await w.door.execute(REVIEWER_B, { proposalId: id }),
      await w.door.reconcileUnknown(REVIEWER_B, { proposalId: id }),
    ];
    for (const t of tries) {
      expect(t.ok).toBe(false);
      if (!t.ok) expect(t.code).toBe("RESOURCE_NOT_FOUND");
    }
    expect((await w.store.proposals()).find((x) => x.id === id)?.state).toBe("PENDING_APPROVAL");
  });

  it("each firm's work stays in its own books: a post for firm B's client touches nothing of firm A", async () => {
    const w = await world();
    const before = await w.door.read(REVIEWER, { clientId: CLIENT_1, month: MONTH, what: "trial_balance" });
    const p = await w.door.propose(REVIEWER_B, { entry: routineEntry({ clientId: CLIENT_B, vendor: undefined }), idempotencyKey: "kb" });
    expect(p.ok).toBe(true);
    const after = await w.door.read(REVIEWER, { clientId: CLIENT_1, month: MONTH, what: "trial_balance" });
    expect(before.ok && after.ok && after.value.meta.fingerprint === before.value.meta.fingerprint).toBe(true);
  });
});

describe("the second wall: another client of the same firm", () => {
  it("an unassigned preparer is refused on every door operation for that client", async () => {
    const w = await world();
    const results = [
      await w.door.read(PREPARER, { clientId: CLIENT_2, month: MONTH, what: "trial_balance" }),
      await w.door.read(PREPARER, { clientId: CLIENT_2, month: MONTH, what: "ledger_lines" }),
      await w.door.read(PREPARER, { clientId: CLIENT_2, month: MONTH, what: "aging_receivable" }),
      await w.door.propose(PREPARER, { entry: routineEntry({ clientId: CLIENT_2 }), idempotencyKey: "k2" }),
      await w.door.attachDocument(PREPARER, { clientId: CLIENT_2, doc: { name: "r.pdf", mediaType: "application/pdf", sha256: "c".repeat(64) } }),
    ];
    for (const r of results) {
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.code).toBe("RESOURCE_NOT_FOUND");
    }
    expect(w.portCalls).toEqual([]);
    expect(await w.store.proposals()).toEqual([]);
  });

  it("the AI, assigned to client one only, cannot prove client two's month", async () => {
    const w = await world();
    const r = await proveMonth({ door: w.door, store: w.store, rulebookVersion: RULES.version, now: w.now }, AI, { clientId: CLIENT_2, month: MONTH, documents: agreeingDocuments() });
    expect(r.workpapers).toEqual([]);
    expect(r.stopped?.code).toBe("RESOURCE_NOT_FOUND");
    expect(w.portCalls).toEqual([]);
  });

  it("a proposal for another client reads as not found, the same as an ID that does not exist", async () => {
    const w = await world();
    const p = await w.door.propose(REVIEWER, { entry: routineEntry({ clientId: CLIENT_2, vendor: undefined }), idempotencyKey: "k2" });
    if (!p.ok) throw new Error("propose refused");
    const real = await w.door.execute(PREPARER, { proposalId: p.value.id });
    const none = await w.door.execute(PREPARER, { proposalId: "prop-that-does-not-exist" });
    expect(real.ok).toBe(false);
    expect(none.ok).toBe(false);
    if (!real.ok && !none.ok) {
      expect(real.code).toBe(none.code);
      expect(real.message).toBe(none.message);
    }
  });

  it("the same idempotency key used for two clients does not collide or leak", async () => {
    const w = await world();
    const one = await w.door.propose(REVIEWER, { entry: routineEntry(), idempotencyKey: "shared-key" });
    const two = await w.door.propose(REVIEWER, { entry: routineEntry({ clientId: CLIENT_2, vendor: undefined }), idempotencyKey: "shared-key" });
    expect(one.ok && two.ok).toBe(true);
    if (one.ok && two.ok) {
      expect(two.value.id).not.toBe(one.value.id);
      expect(two.value.clientId).toBe(CLIENT_2);
    }
  });

  it("a signed link for client one cannot approve a proposal of client two", async () => {
    const w = await world();
    const p = await w.door.propose(REVIEWER, { entry: routineEntry({ clientId: CLIENT_2, vendor: "Brand New Vendor Ltd" }), idempotencyKey: "k2" });
    if (!p.ok) throw new Error("propose refused");
    // A second reviewer is not needed here: the link itself is for the wrong client.
    const token = await signLink(
      { reviewerId: REVIEWER.userId, firmId: FIRM_A, clientId: CLIENT_1, month: MONTH, target: { kind: "exception", proposalId: p.value.id }, payloadHash: p.value.payloadHash, expiresAt: w.now().getTime() + 3_600_000 },
      LINK_SECRET,
    );
    const r = await w.door.decideException(REVIEWER, { proposalId: p.value.id, payloadHash: p.value.payloadHash, decision: "approve", channel: { kind: "signed_link", token } });
    expect(r.ok).toBe(false);
    expect((await w.store.proposals()).find((x) => x.id === p.value.id)?.state).toBe("PENDING_APPROVAL");
  });

  it("the decision log a preparer's refusals land in never names the client they could not see", async () => {
    const w = await world();
    const r = await w.door.read(PREPARER, { clientId: CLIENT_2, month: MONTH, what: "trial_balance" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).not.toContain(CLIENT_2);
  });
});

// Added at stage 5: the view of a month that the worker's read tools use.
describe("TENANT: the month's proposals and workpapers are read through the door, behind both walls", () => {
  it("an assigned member sees the client's own proposals for the month, and the read is recorded", async () => {
    const w = await world();
    const p = await proposed(w);
    const r = await w.door.month(PREPARER, { clientId: CLIENT_1, month: MONTH });
    expect(r.ok && r.value.proposals.map((x) => x.id)).toEqual([p.id]);
    expect((await w.store.decisions()).at(-1)?.operation).toBe("month");
  });

  it("a member not assigned to the client, and a member of another firm, are both told only Not found", async () => {
    const w = await world();
    await proposed(w);
    const unassigned = await w.door.month(REVIEWER_2, { clientId: CLIENT_2, month: MONTH });
    const otherFirm = await w.door.month(REVIEWER_B, { clientId: CLIENT_1, month: MONTH });
    for (const r of [unassigned, otherFirm]) {
      expect(!r.ok && r.code).toBe("RESOURCE_NOT_FOUND");
      expect(!r.ok && r.message).toBe("Not found.");
    }
  });

  it("the view of client two holds nothing of client one's", async () => {
    const w = await world();
    await proposed(w);
    const r = await w.door.month(REVIEWER, { clientId: CLIENT_2, month: MONTH });
    expect(r.ok && r.value.proposals).toEqual([]);
    expect(r.ok && r.value.workpapers).toEqual([]);
  });
});
