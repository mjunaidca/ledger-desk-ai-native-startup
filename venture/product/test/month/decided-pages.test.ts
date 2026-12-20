// 19 December 2026, the founder on staging: after the sign link was used, Claude said the question was "no longer
// open… may have expired". The task now says what was decided on the page (src/mcp/long-work.ts), and it learns that
// from the firm's coordinator: each link it gave out and decided, with the decision. Written just after the method,
// not before; its filter was broken on purpose and this test caught it. Runs a made-up month through the real
// coordinator and Workflow.
import { env, introspectWorkflowInstance } from "cloudflare:test";
import { afterEach, describe, expect, it } from "vitest";
import type { FirmCoordinator } from "../../src/month/coordinator";
import { startMonthIn, workflowIdFor } from "../../src/month/start";
import { CLIENT_1, MONTH } from "../kit";
import { ANSWERED, loaded, monthlyClose } from "../month-kit";

type Introspector = Awaited<ReturnType<typeof introspectWorkflowInstance>>;
const open: Introspector[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((i) => i.dispose()));
});

describe("the coordinator lists the month's decided pages", () => {
  it("nothing before a press; the approval once approved; the signature once signed, never as open", async () => {
    const l = await loaded({});
    const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
    open.push(instance);
    const view = () => l.co.inspect(CLIENT_1, MONTH);
    const co = l.co as unknown as FirmCoordinator;
    expect(await startMonthIn(env, l.key)).toMatchObject({ started: true });
    await instance.waitForStepResult({ name: "open-approval" });
    expect(await co.decidedPages(l.key)).toEqual([]);

    const batch = (await view()).links.batch!;
    expect(await l.co.followLink(batch, "approve")).toEqual({ ok: true });
    await instance.waitForStepResult({ name: "post-entries" });
    expect(await co.decidedPages(l.key)).toEqual([{ decision: "approve", token: batch, status: "approved" }]);
    expect((await co.openPages(l.key)).map((p) => p.token)).not.toContain(batch);

    const signature = (await view()).links.signature!;
    expect(await l.co.followLink(signature, "sign", ANSWERED)).toEqual({ ok: true });
    await instance.waitForStatus("complete");
    expect(await co.decidedPages(l.key)).toEqual([
      { decision: "approve", token: batch, status: "approved" },
      { decision: "sign", token: signature, status: "signed" },
    ]);
    expect(await co.openPages(l.key)).toEqual([]);
  }, 30_000);
});

// Assumed by Claude:
// - Links come back in the order the table keeps them (oldest first); the task reads the newest of the kind it waits for.
