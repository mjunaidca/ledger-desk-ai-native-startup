// Step 23: authority at run time. A reviewer's approval is only as good as the reviewer's place in the firm
// when the entry is posted, not when they approved it. Made-up firm and people only.
import { describe, expect, it } from "vitest";
import { type DoorStore, memoryStore } from "../../src/dsor/store";
import { AI, approved, REVIEWER, world } from "../kit";

/** A store whose answer about one person can be changed after the approval, as Better Auth's would be. */
function changingStore() {
  const inner = memoryStore();
  let now: "member" | "removed" | "demoted" = "member";
  const changed = <M extends Awaited<ReturnType<DoorStore["member"]>>>(userId: string, m: M) => {
    if (userId !== REVIEWER.userId || now === "member" || !m) return m;
    return now === "removed" ? null : { ...m, roles: ["preparer" as const] };
  };
  const store: DoorStore = {
    ...inner,
    member: async (firmId, userId) => changed(userId, await inner.member(firmId, userId)),
    memberFor: async (firmId, userId, clientId) => changed(userId, await inner.memberFor(firmId, userId, clientId)),
  };
  return { store, inner, set: (s: typeof now) => (now = s) };
}

describe("authority at run time (step 23)", () => {
  for (const change of ["removed", "demoted"] as const) {
    it(`an approval by a reviewer ${change} after approving is not posted, and says why`, async () => {
      const s = changingStore();
      const w = await world({ store: s.store });
      const p = await approved(w);
      s.set(change);
      const r = await w.door.execute(AI, { proposalId: p.id });
      expect(r.ok).toBe(false);
      if (!r.ok) {
        expect(r.code).toBe("APPROVAL_INVALIDATED");
        expect(r.message).toMatch(/no longer a reviewer/);
      }
      expect(w.fake.posted()).toHaveLength(0);
      expect((await s.inner.proposals()).find((x) => x.id === p.id)?.state).toBe("INVALIDATED");
    });
  }

  it("an approval by a reviewer who is still one is posted", async () => {
    const s = changingStore();
    const w = await world({ store: s.store });
    const p = await approved(w);
    const r = await w.door.execute(AI, { proposalId: p.id });
    expect(r.ok).toBe(true);
    expect(w.fake.posted()).toHaveLength(1);
  });
});

// Assumed by Claude:
// - "Removed or demoted mid-run" is tested at the posting door, the next consequential step; a started month runs as the client's service identity.
