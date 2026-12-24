// Step 40: the firm's coordinator asks the paid check before any chat or AI app may draft an entry.
import { env, runInDurableObject } from "cloudflare:test";
import { expect, it } from "vitest";
import { NOT_RECORDED, paidEntries } from "../../src/billing/gate";
import type { FirmCoordinator } from "../../src/month/coordinator";
import { loaded } from "../month-kit";

it("a firm that may not start a month is refused in words with no address", () => {
  expect(paidEntries({ ok: true })).toEqual({ ok: true });
  for (const reason of ["unpaid", "needs_plan"] as const) expect(paidEntries({ ok: false, reason })).toEqual({ ok: false, say: NOT_RECORDED });
  expect(NOT_RECORDED).not.toMatch(/https?:|\$\d/);
});

it("with billing on, no entry is taken when the check can't be made; with it off, entries are taken as before", async () => {
  const { key } = await loaded();
  const ns = (env as Env).COORDINATOR;
  await runInDurableObject(ns.get(ns.idFromName(`firm:${key.firmId}`)), async (o) => {
    const co = o as unknown as FirmCoordinator & { env: Record<string, unknown> };
    expect(await co.takesEntries(key)).toEqual({ ok: true });
    co.env = { ...co.env, BILLING: "on", STRIPE_SECRET_KEY: "made-up", RECORDS_DB: undefined };
    await expect(co.takesEntries(key)).rejects.toThrow(/paid check cannot be made/);
    // What the check answers is what the month answers, for this client's month and no other.
    const asked: unknown[] = [];
    for (const [bill, said] of [[{ ok: true }, { ok: true }], [{ ok: false, reason: "unpaid" }, { ok: false, say: NOT_RECORDED }]] as const) {
      Object.assign(co, { draftBill: async (_sql: unknown, k: unknown) => (asked.push(k), bill) });
      expect(await co.takesEntries(key)).toEqual(said);
    }
    expect(asked).toEqual([key, key]);
  });
});

// Assumed by Claude: None.
