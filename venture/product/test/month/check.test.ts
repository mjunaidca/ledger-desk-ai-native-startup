// Step 19, job 16: the scheduled check that the case file and the Workflows agree. It records each
// mismatch for a person and repairs nothing. Everything is made up.
import { createExecutionContext, createScheduledController, env, introspectWorkflowInstance, runInDurableObject } from "cloudflare:test";
import { afterEach, describe, expect, it, vi } from "vitest";
import worker from "../../src/index";
import { CHECK_CRON, checkFirm, type CheckDeps, mismatchesOf, type MonthLook, queueChecks } from "../../src/month/check";
import type { Matter, MatterState } from "../../src/month/contract";
import { consumeMonthEvents } from "../../src/month/events";
import { matterIdFor, workflowIdFor } from "../../src/month/ids";
import { startMonthIn } from "../../src/month/start";
import { memoryCaseFile } from "../../src/ssor/case-file";
import { CLIENT_1, CLIENT_2, MONTH, NOW } from "../kit";
import { exportArrived, loaded, monthlyClose } from "../month-kit";

type Introspector = Awaited<ReturnType<typeof introspectWorkflowInstance>>;
const open: Introspector[] = [];
afterEach(async () => {
  vi.restoreAllMocks();
  await Promise.all(open.splice(0).map((i) => i.dispose()));
});

const HOUR = 3_600_000;
const key = { firmId: "firm-x", clientId: "client-1", month: MONTH };
const matter = (state: MatterState): Matter => ({ ...key, id: matterIdFor(key), workflowId: workflowIdFor(key), state, startedAt: NOW.toISOString() });
const look = (state: MatterState, workflow: string, over: Partial<MonthLook> = {}): MonthLook => ({ matter: matter(state), movedAt: new Date(NOW.getTime() - 2 * HOUR).toISOString(), workflow, waitingEntries: [], ...over });
const kinds = (l: MonthLook) => mismatchesOf(l, NOW.getTime()).map((m) => [m.what, m.detail]);

describe("what counts as a mismatch", () => {
  it("a month under way and a Workflow that is alive agree, also when the Workflow is paused", () => {
    for (const s of ["started", "waiting_answer", "waiting_approval", "waiting_signature"] as const) for (const w of ["queued", "running", "waiting", "paused", "waitingForPause"]) expect(kinds(look(s, w)), `${s} ${w}`).toEqual([]);
  });
  it("a month that is over or stopped and a Workflow that has ended agree", () => {
    for (const s of ["finished", "expired", "rejected", "stopped", "outcome_unknown"] as const) for (const w of ["complete", "errored", "terminated", "missing"]) expect(kinds(look(s, w)), `${s} ${w}`).toEqual([]);
  });
  it("a month under way whose Workflow is gone, or has ended", () => {
    expect(kinds(look("waiting_approval", "missing"))).toEqual([["workflow_missing", "waiting_approval"]]);
    for (const w of ["complete", "errored", "terminated"]) expect(kinds(look("started", w))).toEqual([["workflow_ended", `started, ${w}`]]);
  });
  it("a month that is over or stopped whose Workflow still runs", () => {
    for (const s of ["finished", "expired", "rejected", "stopped", "outcome_unknown"] as const) expect(kinds(look(s, "running"))).toEqual([["workflow_still_running", `${s}, running`]]);
  });
  it("a start that was never confirmed", () => {
    expect(kinds(look("starting", "missing"))).toEqual([["never_started", "missing"]]);
    expect(kinds(look("starting", "running"))).toEqual([["never_started", "running"]]);
  });
  it("nothing is called a mismatch within the hour, because the month may be between two steps", () => {
    const justNow = { movedAt: new Date(NOW.getTime() - HOUR + 1000).toISOString() };
    for (const [s, w] of [["started", "complete"], ["finished", "running"], ["starting", "missing"], ["waiting_approval", "missing"]] as const) expect(kinds(look(s, w, justNow)), s).toEqual([]);
  });
  it("an entry nobody was asked about for an hour, and one left behind in a finished month", () => {
    const entry = (over: object) => ({ waitingEntries: [{ id: "prop_1", asked: false, seenSince: NOW.getTime() - 2 * HOUR, ...over }] });
    expect(kinds(look("waiting_approval", "waiting", entry({})))).toEqual([["entry_not_asked", "prop_1"]]);
    expect(kinds(look("waiting_approval", "waiting", entry({ asked: true })))).toEqual([]);
    expect(kinds(look("waiting_approval", "waiting", entry({ seenSince: NOW.getTime() - 1000 })))).toEqual([]);
    expect(kinds(look("started", "running", entry({})))).toEqual([]);
    expect(kinds(look("finished", "complete", entry({})))).toEqual([["entry_left_behind", "prop_1"]]);
    expect(kinds(look("rejected", "complete", entry({})))).toEqual([]);
  });
  it("an engine that does not say is not a mismatch: it is a check that could not be made", () => {
    expect(() => mismatchesOf(look("started", "unknown"), NOW.getTime())).toThrow(/did not say/);
  });
});

describe("one firm's check", () => {
  const deps = (over: Partial<CheckDeps> = {}) => {
    const recorded: unknown[] = [];
    const d: CheckDeps = {
      now: () => NOW,
      months: async () => [{ matter: matter("started"), movedAt: look("started", "").movedAt }],
      current: async () => matter("started"),
      workflow: async () => "complete",
      waitingEntries: async () => [],
      lostEvents: async () => [],
      record: async (m) => { recorded.push(m); return true; },
      ...over,
    };
    return { d, recorded };
  };
  it("a month that moved while it was being looked at is left for the next check", async () => {
    const { d, recorded } = deps({ current: async () => matter("finished") });
    expect(await checkFirm(d)).toEqual({ recorded: 0 });
    expect(recorded).toEqual([]);
  });
  it("one month that cannot be read does not hide the others, and the check is reported as incomplete", async () => {
    const other = { ...matter("started"), id: "close:firm-x:client-2:2026-11", clientId: "client-2", workflowId: "w2" };
    const { d, recorded } = deps({
      months: async () => [{ matter: matter("started"), movedAt: look("started", "").movedAt }, { matter: other, movedAt: look("started", "").movedAt }],
      current: async (m) => m,
      workflow: async (id) => { if (id !== "w2") throw Object.assign(new Error("a customer's row"), { name: "NeonDbError", code: "23505" }); return "errored"; },
    });
    // The kind of error is told, by name and code, and never its message. The queue's own line keeps only this error's name, so the kinds are logged here.
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    await expect(checkFirm(d)).rejects.toThrow(/1 of 2.*Kinds of error: NeonDbError 23505\.$/);
    const said = warn.mock.calls.flat().join(" ");
    warn.mockRestore();
    expect(JSON.parse(said)).toEqual({ event: "months_not_checked", failed: 1, months: 2, error: "NeonDbError 23505" });
    expect(recorded).toEqual([expect.objectContaining({ what: "workflow_ended", clientId: "client-2" })]);
  });
  it("a web event that was accepted and never reached the case file", async () => {
    const { d, recorded } = deps({ months: async () => [], lostEvents: async () => [{ eventId: "evt-1", clientId: "client-1", month: MONTH }] });
    expect(await checkFirm(d)).toEqual({ recorded: 1 });
    expect(recorded).toEqual([expect.objectContaining({ what: "event_not_recorded", detail: "evt-1", clientId: "client-1", month: MONTH })]);
  });
});

describe("the record of a mismatch", () => {
  const found = { ...key, what: "workflow_missing" as const, detail: "started", key: "k1" };
  it("is written once with its announcement, and never for a second look at the same thing", async () => {
    const c = memoryCaseFile(() => NOW);
    expect(await c.recordMismatch(key.firmId, found)).toBe(true);
    expect(await c.recordMismatch(key.firmId, found)).toBe(false);
    expect(await c.mismatches(key.firmId)).toEqual([{ id: expect.any(String), clientId: key.clientId, month: MONTH, what: "workflow_missing", detail: "started", foundAt: NOW.toISOString() }]);
    expect(await c.mismatches("firm-other")).toEqual([]);
    expect(await c.waitingToSend(key.firmId)).toEqual([{ id: expect.any(String), topic: "month.mismatch", matterId: matterIdFor(key), clientId: key.clientId, month: MONTH, about: { what: "workflow_missing", detail: "started" } }]);
  });
});

describe("with the real coordinator and Workflow", () => {
  const later = NOW.getTime() + 2 * HOUR;
  async function underWay() {
    const l = await loaded();
    const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
    open.push(instance);
    await startMonthIn(env, l.key);
    await instance.waitForStepResult({ name: "open-approval" });
    return { ...l, instance };
  }
  it("a month that waits as it should is no mismatch", async () => {
    const r = await underWay();
    await r.co.setClock(later);
    expect(await r.co.checkMonths()).toEqual({ recorded: 0 });
  });

  it("its Workflow was ended from outside: recorded once, announced, and nothing is repaired", async () => {
    const r = await underWay();
    await (await monthlyClose().get(workflowIdFor(r.key))).terminate();
    await r.co.setClock(Date.now() + 2 * HOUR);
    const before = await r.co.inspect(CLIENT_1, MONTH);
    expect(await r.co.checkMonths()).toEqual({ recorded: 1 });
    expect(await r.co.checkMonths()).toEqual({ recorded: 0 });
    const after = await r.co.inspect(CLIENT_1, MONTH);
    expect(after.matter).toEqual(before.matter);
    expect(after.posted).toEqual([]);
    expect(after.records).toEqual(before.records);
    expect((await (await monthlyClose().get(workflowIdFor(r.key))).status()).status).toBe("terminated");
    expect(await r.co.standIn("mismatches", [r.key.firmId])).toEqual([expect.objectContaining({ what: "workflow_ended", detail: "waiting_approval, terminated" })]);
  });

  it("a person finds it in the firm's notices", async () => {
    const r = await underWay();
    await (await monthlyClose().get(workflowIdFor(r.key))).terminate();
    await r.co.setClock(Date.now() + 2 * HOUR);
    const acked: string[] = [];
    const message = (body: unknown) => ({ id: "m", body, ack: () => acked.push("ack"), retry: () => acked.push("retry") });
    const sent: unknown[] = [];
    const own = { ...(env as Env), MONTH_EVENTS: { send: async (m: unknown) => void sent.push(m) } } as unknown as Env;
    await consumeMonthEvents({ messages: [message({ kind: "check-months", firmId: r.key.firmId })] } as unknown as MessageBatch<unknown>, own);
    expect(sent).toEqual([{ kind: "outbox-waiting", firmId: r.key.firmId }]);
    await consumeMonthEvents({ messages: sent.map(message) } as unknown as MessageBatch<unknown>, own);
    expect(acked).toEqual(["ack", "ack"]);
    expect((await r.co.notices()).filter((n) => n.topic === "month.mismatch")).toEqual([expect.objectContaining({ clientId: CLIENT_1, month: MONTH, about: { what: "workflow_ended", detail: "waiting_approval, terminated" } })]);
  });

  it("a web event that was claimed and whose message was lost: recorded, though the month has no case file", async () => {
    const l = await loaded();
    const event = exportArrived({ ...l.key, clientId: CLIENT_2 });
    await l.co.standIn("claimEvent", [event, "hash"]);
    expect(await l.co.checkMonths()).toEqual({ recorded: 0 });
    await l.co.setClock(later);
    expect(await l.co.checkMonths()).toEqual({ recorded: 1 });
    expect((await l.co.standIn("mismatches", [l.key.firmId]))[0]).toMatchObject({ what: "event_not_recorded", detail: event.eventId, clientId: CLIENT_2 });
    expect(await l.co.standIn("matter", [{ ...l.key, clientId: CLIENT_2 }])).toBeNull();
  });

  it("an entry the month was never told of is reported only when it is still there an hour after it was first seen", async () => {
    const r = await underWay();
    const real = (await r.co.inspect(CLIENT_1, MONTH)).proposals;
    // The batch's link is gone, as if it had never been made: its entries wait and nobody was asked.
    await runInDurableObject(r.co, (_o, state) => void state.storage.sql.exec("DELETE FROM month_links"));
    await r.co.setClock(Date.now() + 2 * HOUR);
    expect(await r.co.checkMonths()).toEqual({ recorded: 0 });
    await r.co.setClock(Date.now() + 4 * HOUR);
    expect(await r.co.checkMonths()).toEqual({ recorded: real.length });
    expect((await r.co.standIn("mismatches", [r.key.firmId])).map((m) => [m.what, m.detail]).sort()).toEqual(real.map((p) => ["entry_not_asked", p.id]).sort());
  });

  it("the engine cannot be reached: nothing is recorded, and the check says it failed", async () => {
    const r = await underWay();
    await r.co.setClock(Date.now() + 2 * HOUR);
    await runInDurableObject(r.co, (o) => {
      Object.assign((o as unknown as { env: Record<string, unknown> }).env, { MONTHLY_CLOSE: { get: async () => { throw new Error("network lost"); } } });
    });
    expect(await r.co.checkMonths().then(() => "fine", (e) => String((e as Error).message))).toContain("1 of 1");
    expect(await r.co.standIn("mismatches", [r.key.firmId])).toEqual([]);
  });
});

describe("the schedule of the check", () => {
  it("queues one message for each firm, a hundred at a time, and one lost batch does not stop the rest", async () => {
    const firms = Array.from({ length: 230 }, (_, i) => `firm-${i}`);
    const sizes: number[] = [];
    await expect(queueChecks({ firmIds: async () => firms, send: async (m) => { sizes.push(m.length); if (sizes.length === 2) throw Object.assign(new Error("lost"), { name: "TimeoutError" }); } })).rejects.toThrow(/100 of 230.*Kinds of error: TimeoutError\.$/);
    expect(sizes).toEqual([100, 100, 30]);
  });
  it("its own time runs the check and not the month's start; every other time runs the start", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const app = worker as unknown as { scheduled(c: ScheduledController, e: Env, x: ExecutionContext): Promise<void> };
    const bindings = { ...(env as Env), RECORDS_DB: undefined } as unknown as Env;
    await app.scheduled(createScheduledController({ scheduledTime: NOW, cron: CHECK_CRON }), bindings, createExecutionContext());
    expect(warn.mock.calls.flat().join(" ")).toContain("checked nothing");
    warn.mockClear();
    await app.scheduled(createScheduledController({ scheduledTime: NOW, cron: "0 12,18 * * *" }), bindings, createExecutionContext());
    expect(warn.mock.calls.flat().join(" ")).toContain("started nothing");
  });
  it("its own time also runs the bills and the founder's weekly brief; one failing hides neither, and no other time runs them (step 42)", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const app = worker as unknown as { scheduled(c: ScheduledController, e: Env, x: ExecutionContext): Promise<void> };
    // Both are on with no database, so each says so in its own words.
    const bindings = { ...(env as Env), RECORDS_DB: undefined, BILLING: "on", STRIPE_SECRET_KEY: undefined, TELEGRAM_BOT_TOKEN: "test-token", BRIEF_TELEGRAM_CHAT: "42" } as unknown as Env;
    const run = app.scheduled(createScheduledController({ scheduledTime: NOW, cron: CHECK_CRON }), bindings, createExecutionContext());
    await expect(run).rejects.toThrow(/2 scheduled jobs failed: .*no bill.*weekly brief/);
    await app.scheduled(createScheduledController({ scheduledTime: NOW, cron: "0 12,18 * * *" }), bindings, createExecutionContext());
  });
  it("a job that fails first stops none after it (step 42)", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const app = worker as unknown as { scheduled(c: ScheduledController, e: Env, x: ExecutionContext): Promise<void> };
    const bindings = { ...(env as Env), get RECORDS_DB(): never { throw new Error("the binding is broken"); }, TELEGRAM_BOT_TOKEN: "test-token", BRIEF_TELEGRAM_CHAT: "42" } as unknown as Env;
    const run = app.scheduled(createScheduledController({ scheduledTime: NOW, cron: CHECK_CRON }), bindings, createExecutionContext());
    // The check, the deletion, the access lists, the brief and step 43's learning each reached the broken binding; the bills are off.
    await expect(run).rejects.toThrow(/5 scheduled jobs failed/);
    // Step 43: the learning runs once a day only. At every other time the month's start, the deletion and step 47's sandbox do.
    const other = app.scheduled(createScheduledController({ scheduledTime: NOW, cron: "0 12,18 * * *" }), bindings, createExecutionContext());
    await expect(other).rejects.toThrow(/3 scheduled jobs failed/);
  });
});
