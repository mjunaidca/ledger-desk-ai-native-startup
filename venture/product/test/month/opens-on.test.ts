// Step 26, the change after rehearsal cycle 1 (the founder's pick A, 20 December 2026). Heard from the founder as firm 1's
// reviewer, on the home page: "this is all i see". It opened on last month, and October's signature waited unseen. The page
// now asks which month to open on: one that waits for a person, then one that is running, then a package not started yet,
// then last month. Written before the code.
import { describe, expect, it } from "vitest";
import type { Matter, MatterState } from "../../src/month/contract";
import { opensOn } from "../../src/month/opens-on";

const NOW = new Date("2026-12-20T09:00:00Z");
const matter = (month: string, state: MatterState, clientId = "copperleaf"): Matter =>
  ({ id: `close:firm-a:${clientId}:${month}`, workflowId: "w", firmId: "firm-a", clientId, month, state, startedAt: "2026-12-20T00:00:00Z" }) as Matter;
const asked: string[] = [];
const world = (matters: Matter[], brought?: string) => ({
  now: () => NOW,
  caseFile: {
    monthsToCheck: async (firmId: string) => (asked.push(firmId), matters.filter((m) => !["finished", "expired", "rejected"].includes(m.state)).map((m) => ({ matter: m, movedAt: m.startedAt }))),
    matter: async (key: { clientId: string; month: string }) => matters.find((m) => m.clientId === key.clientId && m.month === key.month) ?? null,
  },
  broughtIn: async () => brought,
});

describe("the month the home page opens a client on", () => {
  it("the founder's own case: October waits for a signature in December, so it opens on October, not November", async () => {
    expect(await opensOn(world([matter("2026-10", "waiting_signature")], "2026-10"), "firm-a", "copperleaf")).toEqual({ month: "2026-10", why: "waiting" });
    expect(asked).toEqual(["firm-a"]);
  });
  it.each(["waiting_answer", "waiting_approval", "waiting_signature"] as const)("%s counts as waiting for a person", async (state) => {
    expect(await opensOn(world([matter("2026-09", state)]), "firm-a", "copperleaf")).toEqual({ month: "2026-09", why: "waiting" });
  });
  it("a month that waits comes before one that only runs, and the oldest waiting month comes first", async () => {
    const w = world([matter("2026-08", "started"), matter("2026-10", "waiting_approval"), matter("2026-09", "waiting_signature")]);
    expect(await opensOn(w, "firm-a", "copperleaf")).toEqual({ month: "2026-09", why: "waiting" });
  });
  it("a running month comes before last month", async () => {
    expect(await opensOn(world([matter("2026-10", "started")]), "firm-a", "copperleaf")).toEqual({ month: "2026-10", why: "running" });
  });
  it("a package brought in and not started opens on its own month", async () => {
    expect(await opensOn(world([], "2026-10"), "firm-a", "copperleaf")).toEqual({ month: "2026-10", why: "brought_in" });
  });
  it("once the package's month has ended, it opens on last month again", async () => {
    expect(await opensOn(world([matter("2026-10", "finished")], "2026-10"), "firm-a", "copperleaf")).toEqual({ month: "2026-11", why: "last" });
  });
  it("another client's waiting month never decides it", async () => {
    expect(await opensOn(world([matter("2026-10", "waiting_signature", "client-2")]), "firm-a", "copperleaf")).toEqual({ month: "2026-11", why: "last" });
  });
});
