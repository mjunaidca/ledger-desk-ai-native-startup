// Codex's review of the new design, 25 December 2026, finding 1: a batch approved one entry at a time could stop half-way,
// and a rejection from a page opened earlier then rejected the rest and was recorded for the whole batch.
// The same tests run again on a real Postgres (test/native/door-records.node.ts).
import { describe, expect, it } from "vitest";
import { CLIENT_1, FIRM_A, MONTH, proposed, REVIEWER, routineEntry, world } from "../kit";

const cost = (n: number) => routineEntry({ memo: `Part ${n}`, lines: [{ account: "51000", amount: `${100 + n}.10` }, { account: "20000", amount: `-${100 + n}.10` }] });

async function setUp() {
  const w = await world();
  const ps = [await proposed(w, cost(0)), await proposed(w, cost(1)), await proposed(w, cost(2))];
  const req = { clientId: CLIENT_1, month: MONTH, payloadHashes: Object.fromEntries(ps.map((p) => [p.id, p.payloadHash])), channel: { kind: "screen" as const } };
  const states = async () => { const all = await w.store.proposalsFor(FIRM_A, CLIENT_1, MONTH); return ps.map((p) => all.find((x) => x.id === p.id)?.state); };
  return { w, ps, req, states };
}

describe("a batch is decided together", () => {
  it("a batch with an entry already approved is not rejected: nothing changes, and the answer says so", async () => {
    const { w, ps, req, states } = await setUp();
    await w.store.moveProposal(FIRM_A, ps[0]!.id, ["PENDING_APPROVAL"], "APPROVED", REVIEWER.userId, "an approval that was cut off");
    expect(await w.door.rejectBatch(REVIEWER, req)).toMatchObject({ ok: false, code: "CONFLICT" });
    expect(await states()).toEqual(["APPROVED", "PENDING_APPROVAL", "PENDING_APPROVAL"]);
    // Approving the same batch again finishes what was cut off.
    expect(await w.door.approveBatch(REVIEWER, req)).toMatchObject({ ok: true });
    expect(await states()).toEqual(["APPROVED", "APPROVED", "APPROVED"]);
  });
  it("approved and rejected at the same moment, all of it goes one way, and only one of the two is told yes", async () => {
    for (let i = 0; i < 5; i++) {
      const { w, req, states } = await setUp();
      const [yes, no] = await Promise.all([w.door.approveBatch(REVIEWER, req), w.door.rejectBatch(REVIEWER, req)]);
      const now = await states();
      expect(new Set(now).size).toBe(1);
      expect([yes.ok && yes.value.approved.length === 3, no.ok]).toEqual(now[0] === "APPROVED" ? [true, false] : [false, true]);
    }
  });
  it("an approval that loses to a rejection made just before its write is told so, and approves nothing", async () => {
    const { w, ps, req, states } = await setUp();
    const decide = w.store.decideTogether.bind(w.store);
    let first = true;
    w.store.decideTogether = async (firmId, ids, to, actor, cause, given) => {
      if (first) { first = false; await decide(firmId, ids, "REJECTED", REVIEWER.userId, "the other press"); }
      return decide(firmId, ids, to, actor, cause, given);
    };
    expect(await w.door.approveBatch(REVIEWER, req)).toMatchObject({ ok: false, code: "CONFLICT" });
    expect(await states()).toEqual(["REJECTED", "REJECTED", "REJECTED"]);
    expect((await Promise.all(ps.map((p) => w.store.approval(FIRM_A, p.id)))).filter(Boolean)).toEqual([]);
  });
  it("the store moves all the entries it is given, or none", async () => {
    const { w, ps, states } = await setUp();
    const ids = ps.map((p) => p.id);
    await w.store.moveProposal(FIRM_A, ids[2]!, ["PENDING_APPROVAL"], "REJECTED", REVIEWER.userId, "test");
    expect(await w.store.decideTogether(FIRM_A, ids, "EXPIRED", "door", "test")).toBe(false);
    expect(await states()).toEqual(["PENDING_APPROVAL", "PENDING_APPROVAL", "REJECTED"]);
    expect(await w.store.decideTogether("firm-of-nobody", ids.slice(0, 2), "EXPIRED", "door", "test")).toBe(false);
    expect(await w.store.decideTogether(FIRM_A, ids.slice(0, 2), "EXPIRED", "door", "test")).toBe(true);
    expect(await states()).toEqual(["EXPIRED", "EXPIRED", "REJECTED"]);
  });
});

// Assumed by Claude: none.
