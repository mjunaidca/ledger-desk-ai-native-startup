// Step 20, stage 8j: found by the first live month on staging (14 December 2026, 08:35 UTC). The month's
// worker was asked "Prepare this month's entries." with no client and no month, asked back which ones,
// and the month went on to the signature as if the work were done. Written before the fix.
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { workflowIdFor } from "../../src/month/ids";
import { prepareFor } from "../../src/month/prepare";
import { startMonthIn } from "../../src/month/start";
import { CLIENT_1, MONTH } from "../kit";
import { loaded, monthlyClose } from "../month-kit";

const ended = async (id: string) => {
  const handle = await monthlyClose().get(id);
  for (let i = 0; i < 80 && ["running", "queued"].includes((await handle.status()).status); i++) await new Promise((r) => setTimeout(r, 50));
  return (await handle.status()).status;
};

describe("what the month's worker is asked", () => {
  it("names the client and the month", () => {
    const ask = prepareFor({ clientId: CLIENT_1, month: MONTH });
    expect(ask).toContain(CLIENT_1);
    expect(ask).toContain(MONTH);
  });
});

describe("a worker that asks instead of preparing", () => {
  it("stops the month with its question, before anything is sent for approval or signing", async () => {
    const question = "I need two details before I can start. Which client ID is this for, and which month (YYYY-MM)?";
    const l = await loaded({ prepared: {}, script: { [prepareFor({ clientId: CLIENT_1, month: MONTH })]: [{ text: question }] } });
    expect((await startMonthIn(env, l.key)).started).toBe(true);
    expect(await ended(workflowIdFor(l.key))).toBe("complete");
    const v = await l.co.inspect(CLIENT_1, MONTH);
    expect(v.matter?.state).toBe("stopped");
    expect(JSON.stringify(v.records)).toContain("Which client ID is this for");
    expect(v.links.batch).toBeFalsy();
    expect(v.links.signature).toBeFalsy();
  });

  it("a worker that answers with what it did carries the month on to the approval", async () => {
    const l = await loaded({ script: { [prepareFor({ clientId: CLIENT_1, month: MONTH })]: [{ text: "Two routine entries are prepared for the reviewer." }] } });
    expect((await startMonthIn(env, l.key)).started).toBe(true);
    let v = await l.co.inspect(CLIENT_1, MONTH);
    for (let i = 0; i < 50 && !v.links.batch; i++) {
      await new Promise((r) => setTimeout(r, 100));
      v = await l.co.inspect(CLIENT_1, MONTH);
    }
    expect(v.links.batch).toBeTruthy();
    expect(v.matter?.state).not.toBe("stopped");
  });
});
