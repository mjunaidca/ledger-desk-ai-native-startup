// Step 20, stage 4: every start of a month's Workflow by a person (the chat, a button, /api/v1)
// goes through one check: the role table and the person's assignment, read from our own records.
// The firm in the key is the caller's own, never one from input. Written before the code.
import { describe, expect, it } from "vitest";
import type { MonthKey } from "../../src/month/contract";
import { startMonthAs } from "../../src/month/start";
import type { Caller } from "../../src/dsor/types";
import { CLIENT_1, CLIENT_2, FIRM_A, firmSeed, MONTH, PREPARER, REVIEWER, REVIEWER_B, world } from "../kit";

const VIEWER: Caller = { userId: "u-viewer", firmId: FIRM_A, roles: ["viewer"], kind: "human" };

async function setUp() {
  const w = await world();
  const base = firmSeed(FIRM_A);
  await w.store.seed({ ...base, members: [...base.members, { userId: VIEWER.userId, roles: ["viewer"], kind: "human" }], assignments: [...base.assignments, { userId: VIEWER.userId, clientId: CLIENT_1 }] });
  const started: MonthKey[] = [];
  const by: string[] = [];
  const deps = { store: w.store, start: async (key: MonthKey, who: string) => { started.push(key); by.push(who); return { started: true as const, workflowId: "close-test" }; } };
  return { deps, started, by };
}

describe("a person starts a month only with a role that may, for a client they are assigned to", () => {
  it("a reviewer and a preparer assigned to the client start it, in their own firm", async () => {
    const { deps, started, by } = await setUp();
    expect((await startMonthAs(deps, REVIEWER, CLIENT_1, MONTH)).started).toBe(true);
    expect((await startMonthAs(deps, PREPARER, CLIENT_1, MONTH)).started).toBe(true);
    // Who started it goes with it (step 24, F-14).
    expect(by).toEqual([REVIEWER.userId, PREPARER.userId]);
    expect(started).toEqual([{ firmId: FIRM_A, clientId: CLIENT_1, month: MONTH }, { firmId: FIRM_A, clientId: CLIENT_1, month: MONTH }]);
  });

  it("a viewer, a person not assigned to the client, and a member of another firm start nothing", async () => {
    const { deps, started } = await setUp();
    expect(await startMonthAs(deps, VIEWER, CLIENT_1, MONTH)).toEqual({ started: false, reason: "not_allowed" });
    expect(await startMonthAs(deps, PREPARER, CLIENT_2, MONTH)).toEqual({ started: false, reason: "not_allowed" });
    expect(await startMonthAs(deps, REVIEWER_B, CLIENT_1, MONTH)).toEqual({ started: false, reason: "not_allowed" });
    expect(started).toEqual([]);
  });

  it("a caller who claims a role our records do not give them starts nothing", async () => {
    const { deps, started } = await setUp();
    expect(await startMonthAs(deps, { ...VIEWER, roles: ["reviewer"] }, CLIENT_1, MONTH)).toEqual({ started: false, reason: "not_allowed" });
    expect(started).toEqual([]);
  });

  it("a month that is not a calendar month starts nothing", async () => {
    const { deps, started } = await setUp();
    expect(await startMonthAs(deps, REVIEWER, CLIENT_1, "November")).toEqual({ started: false, reason: "not_allowed" });
    expect(started).toEqual([]);
  });
});
