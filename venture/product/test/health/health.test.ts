// Step 35, tests first: the health check says what a customer would feel, and never who the customer is.
import { describe, expect, it } from "vitest";
import type { CaseRecord, Matter, MatterState } from "../../src/month/contract";
import { ASKED_SAY } from "../../src/month/prepare";
import { healthNow, LATE_MS, NOT_PREPARED_FOR_MS, type HealthDeps } from "../../src/health/health";

const NOW = new Date("2027-01-04T14:00:00Z");
const ago = (ms: number) => new Date(NOW.getTime() - ms).toISOString();
const matter = (firmId: string, month: string, state: MatterState): Matter => ({ id: `${firmId}:${month}`, workflowId: "w", firmId, clientId: "rosa-hvac", month, state, startedAt: ago(0) }) as Matter;
const stoppedFor = (reason: string) => [{ body: { action: "stopped", reason } }] as unknown as CaseRecord[];
function world(months: Array<{ m: Matter; movedAt: string; reason?: string }>, over: Partial<HealthDeps> = {}): HealthDeps {
  return {
    now: () => NOW,
    signIn: async () => undefined,
    firmIds: async () => ["firm-a", "firm-b"],
    caseFile: {
      monthsToCheck: async (firmId) => months.filter((x) => x.m.firmId === firmId).map((x) => ({ matter: x.m, movedAt: x.movedAt })),
      records: async (_f, id) => stoppedFor(months.find((x) => x.m.id === id)?.reason ?? ""),
    },
    ...over,
  };
}

describe("the health check", () => {
  it("is well when every month waits for a person or moved a moment ago", async () => {
    const h = await healthNow(world([{ m: matter("firm-a", "2026-12", "waiting_approval"), movedAt: ago(9 * LATE_MS) }, { m: matter("firm-b", "2026-12", "started"), movedAt: ago(LATE_MS - 1) }]));
    expect(h).toEqual({ ok: true, records: "ok", signIn: "ok", late: 0, unknown: 0, notPrepared: 0 });
  });
  it("counts a month that started and has not reached the reviewer in time, in every firm", async () => {
    const h = await healthNow(world([{ m: matter("firm-a", "2026-12", "started"), movedAt: ago(LATE_MS) }, { m: matter("firm-b", "2026-12", "starting"), movedAt: ago(LATE_MS) }]));
    expect(h).toMatchObject({ ok: false, late: 2 });
  });
  it("counts an entry that nobody knows arrived", async () => {
    expect(await healthNow(world([{ m: matter("firm-a", "2026-12", "outcome_unknown"), movedAt: ago(LATE_MS) }]))).toMatchObject({ ok: false, unknown: 1 });
  });
  it("counts a month the worker failed to prepare in the last day, and not one the firm itself stopped", async () => {
    const said = "The month was not prepared. No model could do the work.";
    const h = await healthNow(world([
      { m: matter("firm-a", "2026-12", "stopped"), movedAt: ago(1000), reason: said },
      { m: matter("firm-a", "2026-11", "stopped"), movedAt: ago(NOT_PREPARED_FOR_MS + 1), reason: said },
      { m: matter("firm-b", "2026-12", "stopped"), movedAt: ago(1000), reason: "The firm's stop switch is on." },
    ]));
    expect(h).toMatchObject({ ok: false, notPrepared: 1 });
  });
  it("counts a month whose worker asked a question instead of doing the work", async () => {
    const h = await healthNow(world([{ m: matter("firm-a", "2026-12", "stopped"), movedAt: ago(1000), reason: `${ASKED_SAY}: "Which client?"` }]));
    expect(h).toMatchObject({ ok: false, notPrepared: 1 });
  });
  it("says which part is down, and is never well when it could not look", async () => {
    const down = async () => { throw new Error("connect ECONNREFUSED rosa-hvac"); };
    expect(await healthNow(world([], { signIn: down }))).toMatchObject({ ok: false, signIn: "down", records: "ok" });
    expect(await healthNow(world([], { firmIds: down }))).toMatchObject({ ok: false, records: "down" });
    const one = world([]);
    one.caseFile.monthsToCheck = async (firmId) => (firmId === "firm-b" ? down() : []);
    expect(await healthNow(one)).toMatchObject({ ok: false, records: "down" });
  });
  it("holds only counts and states: no firm, client, month or reason", async () => {
    const h = JSON.stringify(await healthNow(world([{ m: matter("firm-a", "2026-12", "stopped"), movedAt: ago(1), reason: "The month was not prepared. Rosa Delgado" }])));
    for (const word of ["firm-a", "rosa", "Rosa", "2026-12"]) expect(h).not.toContain(word);
  });
});
