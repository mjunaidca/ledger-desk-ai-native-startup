// Step 24 (founder's decision, 18 December 2026): an entry the month proposes again, once its approval no longer
// holds, keeps who reported the fact behind it, while that person is still in the firm.
import { describe, expect, it } from "vitest";
import { againRequest } from "../../src/month/work";

const entry = { clientId: "client-1", month: "2026-11" } as never;
describe("proposing an entry again", () => {
  it("keeps the person who reported it, while they are still a member", async () => {
    expect(await againRequest({ id: "prop_1", entry, reportedBy: "user-ana" }, async () => true)).toEqual({ entry, idempotencyKey: "again:prop_1", reportedBy: "user-ana" });
  });
  it("names nobody who has left the firm, and nobody when nobody reported it", async () => {
    expect(await againRequest({ id: "prop_1", entry, reportedBy: "user-gone" }, async () => false)).toEqual({ entry, idempotencyKey: "again:prop_1" });
    expect(await againRequest({ id: "prop_2", entry }, async () => true)).toEqual({ entry, idempotencyKey: "again:prop_2" });
  });
});
