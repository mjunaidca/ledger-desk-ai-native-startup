// Design round 2 (25 December 2026): the approval page now leads to "reject" for a wrong entry. A rejection happens once
// however often it is pressed, nothing rejected is posted, and what the page says it does is what the month does.
// Everything is made up; model answers are recorded.
import { env, introspectWorkflowInstance } from "cloudflare:test";
import { afterEach, describe, expect, it } from "vitest";
import { startMonthIn, workflowIdFor } from "../../src/month/start";
import type { MonthView } from "../../src/month/contract";
import { CLIENT_1, MONTH } from "../kit";
import { loaded, monthlyClose } from "../month-kit";

type Introspector = Awaited<ReturnType<typeof introspectWorkflowInstance>>;
const open: Introspector[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((i) => i.dispose()));
});

async function waiting() {
  const l = await loaded();
  const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
  open.push(instance);
  expect((await startMonthIn(env, l.key)).started).toBe(true);
  await instance.waitForStepResult({ name: "open-approval" });
  const view = () => l.co.inspect(CLIENT_1, MONTH);
  return { ...l, instance, view, link: (await view()).links.batch as string };
}
const decided = (v: MonthView, action: string) => v.records.filter((r) => r.body.action === action);

describe("rejecting a batch through its link", () => {
  it("pressed twice at the same moment, it is rejected once, on record once, and nothing is posted", async () => {
    const r = await waiting();
    const both = await Promise.all([r.co.followLink(r.link, "reject"), r.co.followLink(r.link, "reject")]);
    expect(both.filter((x) => x.ok)).toHaveLength(1);
    expect(both.find((x) => !x.ok)).toEqual({ ok: false, reason: "already_rejected" });
    await r.instance.waitForStatus("complete");
    const v = await r.view();
    expect(decided(v, "rejected")).toHaveLength(1);
    expect(v.proposals.map((p) => p.state)).toEqual(["REJECTED", "REJECTED"]);
    expect(v.posted).toEqual([]);
  });

  it("approve and reject at the same moment: only one of them counts", async () => {
    const r = await waiting();
    const both = await Promise.all([r.co.followLink(r.link, "reject"), r.co.followLink(r.link, "approve")]);
    expect(both.filter((x) => x.ok)).toHaveLength(1);
    const v = await r.view();
    expect(decided(v, "rejected").length + decided(v, "approved").length).toBe(1);
  });

  it("as the page says before the press: the month ends there, and cannot be started again", async () => {
    const r = await waiting();
    expect(await r.co.followLink(r.link, "reject")).toEqual({ ok: true });
    await r.instance.waitForStatus("complete");
    expect((await r.view()).matter?.state).toBe("rejected");
    expect(await startMonthIn(env, r.key)).toMatchObject({ started: false, reason: "already_started" });
  });
});

// Assumed by Claude: none.
