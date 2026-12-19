// Step 19, my decision of 13 December 2026: when code settles an unknown post by reading the books, the
// record names the system, not a person who did nothing. The name can do that one thing and no other.
import { describe, expect, it } from "vitest";
import { createDoorAndSettler, SETTLING } from "../../src/dsor/door";
import { memoryStore } from "../../src/dsor/store";
import type { Caller, Door } from "../../src/dsor/types";
import { AI, approved, CLIENT_1, CLIENT_2, CLIENT_B, FIRM_A, FIRM_B, firmSeed, lastDecision, LINK_SECRET, MONTH, proposed, REVIEWER, routineEntry, RULES, world } from "../kit";

async function cutOff(lands = true) {
  const w = await world();
  const { door, settler } = createDoorAndSettler({ store: w.store, adapterFor: () => w.fake, rules: RULES, linkSecret: LINK_SECRET, now: w.now });
  const p = await approved(w);
  if (lands) w.fake.failAfterNextPost();
  else w.fake.failBeforeNextPost();
  await door.execute(AI, { proposalId: p.id });
  const state = async () => (await w.store.proposals()).find((x) => x.id === p.id)?.state;
  return { w, door, settler, p, state, on: { firmId: FIRM_A, clientId: CLIENT_1, proposalId: p.id } };
}

describe("code settles an unknown post under the system's own name", () => {
  it.each([[true, "COMMITTED"], [false, "FAILED"]] as const)("landed %s: settled by a read as %s, and the record names the system, not the reviewer", async (lands, to) => {
    const c = await cutOff(lands);
    const r = await c.settler.settleUnknown(c.on);
    expect(r.ok && r.value.state).toBe(to);
    const d = await lastDecision(c.w);
    expect(d).toMatchObject({ operation: "reconcile_unknown", callerId: SETTLING, clientId: CLIENT_1, outcome: "ALLOW" });
    expect((await c.w.store.decisions()).some((x) => x.operation === "reconcile_unknown" && x.callerId === REVIEWER.userId)).toBe(false);
  });

  it("it concludes nothing while the post may still land, as for a person", async () => {
    const c = await cutOff(false);
    Object.assign(c.w.fake, { landsWithinMs: 600_000 });
    const r = await c.settler.settleUnknown(c.on);
    expect(!r.ok && r.code).toBe("OUTCOME_UNKNOWN");
    expect(await c.state()).toBe("OUTCOME_UNKNOWN");
  });

  it("it settles only an outcome that is unknown: it cannot touch an entry that waits for a person", async () => {
    const c = await cutOff();
    const waiting = await proposed(c.w, routineEntry({ memo: "Another" }));
    const r = await c.settler.settleUnknown({ ...c.on, proposalId: waiting.id });
    expect(!r.ok && r.code).toBe("CONFLICT");
    expect((await c.w.store.proposals()).find((x) => x.id === waiting.id)?.state).toBe("PENDING_APPROVAL");
  });

  it("another client's or another firm's entry reads as not found, and the refusal is on record", async () => {
    const c = await cutOff();
    for (const on of [{ ...c.on, clientId: CLIENT_2 }, { ...c.on, firmId: FIRM_B, clientId: CLIENT_B }, { ...c.on, clientId: "client-nobody" }]) {
      const r = await c.settler.settleUnknown(on);
      expect(!r.ok && r.code, JSON.stringify(on)).toBe("RESOURCE_NOT_FOUND");
    }
    expect(await c.state()).toBe("OUTCOME_UNKNOWN");
    expect((await c.w.store.decisions()).filter((d) => d.callerId === SETTLING && d.outcome === "DENY")).toHaveLength(3);
  });

  it("nobody can use the name at the door itself, whatever they claim to be", async () => {
    const c = await cutOff();
    const pretender: Caller = { userId: SETTLING, firmId: FIRM_A, roles: ["reviewer"], kind: "human" };
    const tries: Array<(d: Door) => Promise<{ ok: boolean }>> = [
      (d) => d.reconcileUnknown(pretender, { proposalId: c.p.id }),
      (d) => d.execute(pretender, { proposalId: c.p.id }),
      (d) => d.propose(pretender, { entry: routineEntry(), idempotencyKey: "x" }),
      (d) => d.month(pretender, { clientId: CLIENT_1, month: MONTH }),
      (d) => d.approveBatch(pretender, { clientId: CLIENT_1, month: MONTH, payloadHashes: {}, channel: { kind: "screen" } as never }),
    ];
    for (const t of tries) expect(await t(c.door)).toMatchObject({ ok: false, code: "AUTHORIZATION_DENIED" });
    expect(await c.state()).toBe("OUTCOME_UNKNOWN");
  });

  it("no firm can list a member under such a name", async () => {
    const firm = firmSeed(FIRM_A);
    await expect(memoryStore().seed({ ...firm, members: [...firm.members, { userId: SETTLING, roles: ["reviewer"], kind: "human" }] })).rejects.toThrow(/system/);
  });

  it("the door that the AI's tools are given has no way to settle as the system", async () => {
    const c = await cutOff();
    expect(Object.keys(c.door)).not.toContain("settleUnknown");
    expect((await c.door.reconcileUnknown(AI, { proposalId: c.p.id })).ok).toBe(false);
  });
});
