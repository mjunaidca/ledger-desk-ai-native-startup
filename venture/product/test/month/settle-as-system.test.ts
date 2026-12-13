// Step 19, my decision of 13 December 2026, in a month that really runs: the post is cut off and code settles it.
import { env, introspectWorkflowInstance, runInDurableObject } from "cloudflare:test";
import { expect, it } from "vitest";
import { SETTLING } from "../../src/dsor/door";
import type { DoorStore } from "../../src/dsor/store";
import type { DecisionRecord } from "../../src/dsor/types";
import { startMonthIn, workflowIdFor } from "../../src/month/start";
import { CLIENT_1, MONTH, REVIEWER } from "../kit";
import { loaded, monthlyClose } from "../month-kit";

it("the reviewer's name is only on what the reviewer did: the settling is the system's, at the door and in the case file", async () => {
  const l = await loaded();
  const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
  try {
    await startMonthIn(env, l.key);
    await instance.waitForStepResult({ name: "open-approval" });
    await l.co.crashAfterNextPost();
    await l.co.followLink((await l.co.inspect(CLIENT_1, MONTH)).links.batch as string, "approve");
    await instance.waitForStepResult({ name: "open-signature" });
    const decisions = await runInDurableObject(l.co, async (o) => (await (o as unknown as { standInWorld: { store: DoorStore } }).standInWorld.store.decisions()) as DecisionRecord[]);
    const by = (op: string) => [...new Set(decisions.filter((d) => d.operation === op).map((d) => d.callerId))];
    expect(by("reconcile_unknown")).toEqual([SETTLING]);
    expect(by("approve_batch")).toEqual([REVIEWER.userId]);
    const v = await l.co.inspect(CLIENT_1, MONTH);
    expect(v.records.find((r) => r.body.action === "settled-by-reconciliation")?.body).toMatchObject({ landed: true, by: SETTLING });
    expect(v.posted).toHaveLength(2);
  } finally {
    await instance.dispose();
  }
});
