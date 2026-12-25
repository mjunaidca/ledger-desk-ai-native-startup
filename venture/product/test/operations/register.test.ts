// Step 46: the register as it ships: the two workers the founder chose.
import { env } from "cloudflare:test";
import { expect, it } from "vitest";
import { definitionOf, faultsOf } from "../../src/operations/contract";
import { companyDefinitions, companyDesk } from "../../src/operations/in-worker";
import { registered } from "../../src/operations/register";

it("holds the two chosen workers, and both may run with the founder as the only person", () => {
  expect(registered(env).map((r) => r.operation.worker)).toEqual(["support_sort", "late_months"]);
  for (const r of registered(env)) expect(faultsOf(r, ["founder"])).toEqual([]);
});
it("neither has an action that writes to a firm, and every hard case goes to the founder with the AI behind", () => {
  expect(registered(env).flatMap((r) => [...r.operation.alone, ...Object.keys(r.operation.asks)])).toEqual(["file_message", "note_firms_own_stop"]);
  for (const { operation: o } of registered(env)) for (const p of [...Object.values(o.cases), o.otherwise]) expect(p).toMatchObject({ to: "founder", then: "assistant" });
});
it("our workers are known in our own firm only, and nowhere when no firm is named", () => {
  const ours = registered(env).map((r) => definitionOf(r.operation));
  expect(companyDefinitions({ ...env, COMPANY_FIRM: "us" }, "us")).toEqual(ours);
  expect(companyDefinitions({ ...env, COMPANY_FIRM: "us" }, "firm-a")).toEqual([]);
  expect(() => companyDesk({ ...env, COMPANY_FIRM: "us" }, "firm-a", {} as never)).toThrow("no company workers");
  expect(companyDefinitions({ ...env, COMPANY_FIRM: undefined } as unknown as Env, undefined as unknown as string)).toEqual([]);
});
// Assumed by Claude: none.
