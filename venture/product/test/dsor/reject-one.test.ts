// 25 December 2026: the door rejects one entry of a batch. The same tests run again on a real Postgres
// (test/native/door-records.node.ts), because "once" is a promise the database keeps.
import { describe, expect, it } from "vitest";
import { signLink } from "../../src/approval/link";
import { payloadHash } from "../../src/dsor/door";
import type { Caller, Proposal } from "../../src/dsor/types";
import { AI, CLIENT_1, CLIENT_2, CLIENT_B, FIRM_A, FIRM_B, LINK_SECRET, MONTH, NOW, PREPARER, proposed, REVIEWER, REVIEWER_2, REVIEWER_B, routineEntry, world } from "../kit";

const WHY = "This is the owner's own fuel.";
const cost = (n: number) => routineEntry({ memo: `Part ${n}`, lines: [{ account: "51000", amount: `${100 + n}.10` }, { account: "20000", amount: `-${100 + n}.10` }] });

const setUp = async () => {
  const w = await world();
  const ps: Proposal[] = [];
  for (let i = 0; i < 3; i++) ps.push(await proposed(w, cost(i)));
  const payloadHashes = Object.fromEntries(ps.map((p) => [p.id, p.payloadHash]));
  const token = await signLink({ reviewerId: REVIEWER.userId, firmId: FIRM_A, clientId: CLIENT_1, month: MONTH, target: { kind: "batch" }, payloadHash: await payloadHash(payloadHashes), expiresAt: NOW.getTime() + 86_400_000 }, LINK_SECRET);
  const req = { clientId: CLIENT_1, month: MONTH, payloadHashes, proposalId: ps[1]!.id, why: WHY, channel: { kind: "signed_link" as const, token } };
  const states = async () => { const all = await w.store.proposalsFor(FIRM_A, CLIENT_1, MONTH); return ps.map((p) => all.find((x) => x.id === p.id)?.state); };
  return { w, ps, req, states };
};
const UNTOUCHED = ["PENDING_APPROVAL", "PENDING_APPROVAL", "PENDING_APPROVAL"];

describe("the door rejects one entry of a batch", () => {
  it("that one only, with who and why on the decision", async () => {
    const { w, req, states } = await setUp();
    expect(await w.door.rejectOne(REVIEWER, req)).toMatchObject({ ok: true, outcome: "REJECTED", value: { rejected: req.proposalId } });
    expect(await states()).toEqual(["PENDING_APPROVAL", "REJECTED", "PENDING_APPROVAL"]);
    const d = (await w.store.decisions()).findLast((x) => x.operation === "reject_one");
    expect(d).toMatchObject({ callerId: REVIEWER.userId, firmId: FIRM_A, clientId: CLIENT_1, outcome: "ALLOW", reason: WHY });
  });
  it("sent several times at once, or again later, it stays one rejection", async () => {
    const { w, req, states } = await setUp();
    const all = await Promise.all(Array.from({ length: 5 }, () => w.door.rejectOne(REVIEWER, req)));
    expect(all.every((r) => r.ok)).toBe(true);
    expect(await w.door.rejectOne(REVIEWER, req)).toMatchObject({ ok: true });
    expect(await states()).toEqual(["PENDING_APPROVAL", "REJECTED", "PENDING_APPROVAL"]);
    expect(await w.store.moveProposal(FIRM_A, req.proposalId, ["PENDING_APPROVAL"], "APPROVED", REVIEWER.userId, "test")).toBe(false);
  });
  it("it can never be approved or posted afterwards", async () => {
    const { w, ps, req, states } = await setUp();
    await w.door.rejectOne(REVIEWER, req);
    const screen = { kind: "screen" as const };
    expect(await w.door.decideException(REVIEWER, { proposalId: req.proposalId, payloadHash: ps[1]!.payloadHash, decision: "approve", channel: screen })).toMatchObject({ ok: false, code: "CONFLICT" });
    await w.door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: req.payloadHashes, channel: screen });
    expect(await states()).toEqual(["APPROVED", "REJECTED", "APPROVED"]);
    expect(await w.door.execute(AI, { proposalId: req.proposalId })).toMatchObject({ ok: false, code: "CONFLICT" });
  });
  it("an entry already approved cannot be rejected by itself", async () => {
    const { w, req, states } = await setUp();
    await w.door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: req.payloadHashes, channel: { kind: "screen" } });
    expect(await w.door.rejectOne(REVIEWER, req)).toMatchObject({ ok: false, code: "CONFLICT" });
    expect(await states()).toEqual(["APPROVED", "APPROVED", "APPROVED"]);
  });
  it("rejected and approved at the same moment, only one of them stands", async () => {
    const { w, req, states } = await setUp();
    await Promise.all([w.door.rejectOne(REVIEWER, req), w.door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: req.payloadHashes, channel: req.channel })]);
    const now = await states();
    expect(["APPROVED", "REJECTED"]).toContain(now[1]);
    expect([now[0], now[2]]).toEqual(["APPROVED", "APPROVED"]);
    expect(await w.door.rejectOne(REVIEWER, req)).toMatchObject(now[1] === "REJECTED" ? { ok: true } : { ok: false, code: "CONFLICT" });
  });
  it("only the reviewer the link names, never the AI, a preparer, another reviewer, another firm or a typed word", async () => {
    const { w, req, states } = await setUp();
    for (const who of [AI, PREPARER, REVIEWER_2, REVIEWER_B, { ...REVIEWER_B, firmId: FIRM_A }, { ...REVIEWER, firmId: FIRM_B }] as Caller[]) expect((await w.door.rejectOne(who, req)).ok, who.userId).toBe(false);
    expect(await w.door.rejectOne(REVIEWER, { ...req, channel: { kind: "relayed" } as never })).toMatchObject({ ok: false, code: "AUTHORIZATION_DENIED" });
    expect(await states()).toEqual(UNTOUCHED);
  });
  it("nothing of another client or another firm, and no other list than the link's", async () => {
    const { w, req, states } = await setUp();
    const other = await proposed(w, routineEntry({ clientId: CLIENT_2 })).catch(() => null);
    for (const bad of [{ clientId: CLIENT_2 }, { clientId: CLIENT_B }, { month: "2026-10" }, { proposalId: "prop_of_nobody" }, { payloadHashes: { [req.proposalId]: req.payloadHashes[req.proposalId]! } }, ...(other ? [{ proposalId: other.id }] : [])]) {
      expect((await w.door.rejectOne(REVIEWER, { ...req, ...bad })).ok, JSON.stringify(bad)).toBe(false);
    }
    expect(await states()).toEqual(UNTOUCHED);
  });
  it("without a reason it is refused", async () => {
    const { w, req, states } = await setUp();
    expect(await w.door.rejectOne(REVIEWER, { ...req, why: " - " })).toMatchObject({ ok: false, code: "VALIDATION_FAILED" });
    expect(await states()).toEqual(UNTOUCHED);
  });
});

// Assumed by Claude: none.
