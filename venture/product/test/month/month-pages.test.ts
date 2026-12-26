// 26 December 2026: one call to the firm's coordinator gives what the status board asked it for one by one. A made-up month
// runs through the real coordinator and Workflow, and at each moment the one call must equal the separate ones.
import { env, introspectWorkflowInstance } from "cloudflare:test";
import { afterEach, describe, expect, it } from "vitest";
import type { FirmCoordinator } from "../../src/month/coordinator";
import { startMonthIn, workflowIdFor } from "../../src/month/start";
import { CLIENT_1, CLIENT_2, MONTH, REVIEWER, routineEntry } from "../kit";
import { ANSWERED, loaded, monthlyClose } from "../month-kit";

type Introspector = Awaited<ReturnType<typeof introspectWorkflowInstance>>;
const open: Introspector[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((i) => i.dispose()));
});
const BIG = routineEntry({ memo: "A large made-up purchase", lines: [{ account: "51100", amount: "5000.00" }, { account: "20000", amount: "-5000.00" }] });

describe("the coordinator's one answer about a month", () => {
  it("equals the separate answers before the start, while it waits, after the approval and after the signature", async () => {
    const l = await loaded({ prepared: { [CLIENT_1]: [routineEntry(), BIG] } });
    const co = l.co as unknown as FirmCoordinator;
    const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
    open.push(instance);
    const same = async () => {
      const all = await co.monthPages(l.key, REVIEWER.userId);
      const [batch, pages, decided, marks] = [await co.openLink(l.key), await co.openPages(l.key), await co.decidedPages(l.key), await co.draftGet(l.key.firmId, REVIEWER.userId, CLIENT_1, MONTH)];
      expect({ batch: all.batch, open: all.open, decided: all.decided, marks: all.marks }).toEqual({ batch, open: pages, decided, marks });
      for (const [id, link] of Object.entries(all.byEntry)) expect(link).toEqual(await co.openLink(l.key, id));
      return all;
    };
    expect(await same()).toEqual({ batch: null, byEntry: {}, open: [], decided: [], marks: {} });

    expect(await startMonthIn(env, l.key)).toMatchObject({ started: true });
    await instance.waitForStepResult({ name: "open-approval" });
    const waiting = await same();
    expect(waiting.batch).toMatchObject({ status: "open", clientId: CLIENT_1, month: MONTH });
    const [entry] = Object.keys(waiting.byEntry);
    expect(waiting.byEntry[entry!]).toMatchObject({ status: "open", proposalId: entry });
    expect(waiting.open).toHaveLength(2);

    // This person's own marks, and nobody else's.
    await co.draftChange(l.key.firmId, REVIEWER.userId, CLIENT_1, MONTH, { [entry!]: "q" }, [entry!]);
    expect((await same()).marks).toEqual({ [entry!]: "q" });
    expect((await co.monthPages(l.key, "u-somebody-else")).marks).toEqual({});
    // Another client's month of the same firm shows none of this one's.
    expect(await co.monthPages({ ...l.key, clientId: CLIENT_2 }, REVIEWER.userId)).toEqual({ batch: null, byEntry: {}, open: [], decided: [], marks: {} });

    expect(await l.co.followLink(waiting.batch!.token, "approve")).toEqual({ ok: true });
    expect(await l.co.followLink(waiting.byEntry[entry!]!.token, "reject")).toEqual({ ok: true });
    await instance.waitForStepResult({ name: "open-signature" });
    const signing = await same();
    expect(signing.decided.map((d) => d.status).sort()).toEqual(["approved", "rejected"]);
    const sign = signing.open.find((p) => p.decision === "sign")!;
    expect(await l.co.followLink(sign.token, "sign", ANSWERED)).toEqual({ ok: true });
    await instance.waitForStatus("complete");
    expect((await same()).decided).toHaveLength(3);
  }, 30_000);
});

// Assumed by Claude:
// - None.
