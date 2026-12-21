// Step 29, the founder's second fear (21 December 2026): a month is stuck because a model is down, and nobody is told.
// The home page asks for the months that stopped and need a person. Written before the code.
import { describe, expect, it } from "vitest";
import type { CaseRecord, Matter, MatterState } from "../../src/month/contract";
import { stoppedMonths } from "../../src/month/stopped";

const matter = (month: string, state: MatterState, clientId = "copperleaf"): Matter =>
  ({ id: `close:firm-a:${clientId}:${month}`, workflowId: "w", firmId: "firm-a", clientId, month, state, startedAt: "2026-12-20T00:00:00Z" }) as Matter;
const record = (action: string, reason: string) => ({ body: { action, reason } }) as unknown as CaseRecord;
const world = (matters: Matter[], records: Record<string, CaseRecord[]> = {}) => {
  const asked: string[] = [];
  return {
    asked,
    deps: {
      now: () => new Date("2026-12-21T09:00:00Z"),
      caseFile: {
        monthsToCheck: async (firmId: string) => (asked.push(firmId), matters.map((m) => ({ matter: m, movedAt: "2026-12-20T22:00:00.000Z" }))),
        records: async (firmId: string, id: string) => (asked.push(`${firmId} ${id}`), records[id] ?? []),
      },
    },
  };
};

describe("the months that stopped and need a person", () => {
  it("names the client, the month, when it stopped and the last reason, and leaves out months that go on", async () => {
    const id = "close:firm-a:copperleaf:2026-11";
    const w = world([matter("2026-11", "stopped"), matter("2026-10", "waiting_approval"), matter("2026-09", "started")], {
      [id]: [record("stopped", "An older reason."), record("resumed", ""), record("stopped", "No model could do the work.")],
    });
    expect(await stoppedMonths(w.deps, "firm-a", ["copperleaf"], true)).toEqual([
      { clientId: "copperleaf", month: "2026-11", state: "stopped", since: "2026-12-20T22:00:00.000Z", reason: "No model could do the work." },
    ]);
    expect(w.asked).toEqual(["firm-a", `firm-a ${id}`]);
  });
  it("a month whose posting has an unknown outcome needs a person too, and is never called stopped", async () => {
    const w = world([matter("2026-11", "outcome_unknown")]);
    expect(await stoppedMonths(w.deps, "firm-a", ["copperleaf"], true)).toEqual([{ clientId: "copperleaf", month: "2026-11", state: "outcome_unknown", since: "2026-12-20T22:00:00.000Z" }]);
  });
  it("a client the person is not assigned to is never named", async () => {
    const w = world([matter("2026-11", "stopped", "client-2")]);
    expect(await stoppedMonths(w.deps, "firm-a", ["copperleaf"], true)).toEqual([]);
  });
  it("without the right to the reason, the case file is not read", async () => {
    const w = world([matter("2026-11", "stopped")]);
    expect((await stoppedMonths(w.deps, "firm-a", ["copperleaf"], false))[0]).not.toHaveProperty("reason");
    expect(w.asked).toEqual(["firm-a"]);
  });
});
