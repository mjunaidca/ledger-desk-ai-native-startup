// Step 24 (founder's decision, 18 December 2026): an entry the month proposes again, once its approval no longer
// holds, keeps who reported the fact behind it, while that person is still in the firm.
import { describe, expect, it } from "vitest";
import { againRequest } from "../../src/month/work";

const AGAIN = { ownDecision: false, notes: [expect.stringContaining("approved before")] };

const entry = { clientId: "client-1", month: "2026-11" } as never;
describe("proposing an entry again", () => {
  it("keeps the person who reported it, while they are still a member", async () => {
    expect(await againRequest({ id: "prop_1", entry, reportedBy: "user-ana" }, async () => true)).toEqual({ entry, idempotencyKey: "again:prop_1", reportedBy: "user-ana", forReviewer: AGAIN });
  });
  it("names nobody who has left the firm, and nobody when nobody reported it", async () => {
    expect(await againRequest({ id: "prop_1", entry, reportedBy: "user-gone" }, async () => false)).toEqual({ entry, idempotencyKey: "again:prop_1", forReviewer: AGAIN });
    expect(await againRequest({ id: "prop_2", entry }, async () => true)).toEqual({ entry, idempotencyKey: "again:prop_2", forReviewer: AGAIN });
  });
  // A second reading, 25 December 2026: asked again, a guess had lost its warning and rode in the batch.
  it("keeps what the reviewer was told and that it needs a decision of its own, however often it is asked", async () => {
    const forReviewer = { ownDecision: true, notes: ["I guessed the other half is private"], part: { n: 1, of: 2 } };
    const once = await againRequest({ id: "prop_1", entry, forReviewer }, async () => true);
    expect(once.forReviewer).toEqual({ ...forReviewer, notes: [expect.stringContaining("approved before"), "I guessed the other half is private"] });
    expect((await againRequest({ id: "prop_2", entry, forReviewer: once.forReviewer }, async () => true)).forReviewer).toEqual(once.forReviewer);
  });
});
