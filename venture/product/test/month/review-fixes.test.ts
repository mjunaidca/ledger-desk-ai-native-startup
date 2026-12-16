// Step 19, what the independent review of 13 December 2026 found. Everything is made up; no key, no model call.
import { createExecutionContext, createMessageBatch, env, getQueueResult, introspectWorkflowInstance, runInDurableObject } from "cloudflare:test";
import type { WorkflowEvent, WorkflowStep } from "cloudflare:workers";
import { afterEach, describe, expect, it } from "vitest";
import type { LedgerPort } from "../../src/dsor/types";
import worker from "../../src/index";
import { mismatchesOf } from "../../src/month/check";
import type { Coordinator, ExportArrived, MonthKey, Told, WorkInput, WorkStep } from "../../src/month/contract";
import { eventFrom } from "../../src/month/events";
import { MonthlyClose } from "../../src/month/monthly-close";
import { startMonthIn, workflowIdFor } from "../../src/month/start";
import { memoryCaseFile } from "../../src/ssor/case-file";
import { CLIENT_1, CLIENT_2, MONTH, NOW } from "../kit";
import { deadlinePassesBefore, eventRequest, exportArrived, loaded, monthlyClose, monthWorld } from "../month-kit";

type Introspector = Awaited<ReturnType<typeof introspectWorkflowInstance>>;
const open: Introspector[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((i) => i.dispose()));
});
type Inside = Coordinator & { standInWorld: { books: LedgerPort; adapterFor: () => LedgerPort } };
const inside = <T>(co: unknown, run: (o: Inside) => Promise<T>) => runInDurableObject(co as DurableObjectStub, (o) => run(o as unknown as Inside));
const soon = (ms = 40) => new Promise((done) => setTimeout(done, ms));

async function approvedByHand() {
  const l = await loaded();
  await l.co.standIn("openMatter", [l.key, NOW.toISOString()]);
  const work = (step: WorkStep, input?: WorkInput) => l.co.work(l.key, step, input);
  for (const s of ["record-started", "read-books", "prove-balances", "prepare-entries", "open-approval"] as const) expect((await work(s)).halt, s).toBeUndefined();
  const view = () => l.co.inspect(CLIENT_1, MONTH);
  await l.co.followLink((await view()).links.batch as string, "approve");
  return { ...l, work, view };
}

describe("finding 1: a post that is still under way when the settling begins", () => {
  it("the settling waits for it: the entry is posted, and nothing is recorded as lost or unknown", async () => {
    const m = await approvedByHand();
    const r = await inside(m.co, async (o) => {
      const books = o.standInWorld.books;
      let land = () => {};
      const slow = new Promise<void>((done) => (land = done));
      const slowBooks = new Proxy(books, { get: (t, p) => (p === "postEntry" ? async (...a: Parameters<LedgerPort["postEntry"]>) => (await slow, t.postEntry(...a)) : Reflect.get(t, p)) });
      o.standInWorld.adapterFor = () => slowBooks;
      const post = o.work(m.key, "post-entries");
      await soon();
      let settled = false;
      const settle = o.work(m.key, "settle-unknown").then((t) => ((settled = true), t));
      await soon();
      const early = settled;
      land();
      return { early, post: await post, settle: await settle };
    });
    expect(r).toEqual({ early: false, post: {}, settle: { left: 0 } });
    const v = await m.view();
    expect(v.posted).toHaveLength(2);
    expect(v.proposals.every((p) => p.state === "COMMITTED")).toBe(true);
    expect(v.records.some((x) => x.body.action === "outcome-unknown")).toBe(false);
  });

  it("the books say a post may still land: nothing is settled before that time, and it is after it", async () => {
    const m = await approvedByHand();
    await inside(m.co, async (o) => void Object.assign(o.standInWorld.books, { landsWithinMs: 600_000 }));
    await m.co.crashAfterNextPost("before-landing");
    await m.work("post-entries").catch(() => undefined);
    expect(await m.work("settle-unknown")).toEqual({ unknown: true });
    expect((await m.view()).proposals.map((p) => p.state).sort()).toEqual(["APPROVED", "OUTCOME_UNKNOWN"]);
    await m.co.setClock(NOW.getTime() + 600_000);
    expect((await m.work("settle-unknown")).halt?.state).toBe("stopped");
    expect((await m.view()).proposals.map((p) => p.state).sort()).toEqual(["APPROVED", "FAILED"]);
  });

  it("if it is never settled, the month ends as unknown for a person, never as not posted", async () => {
    const l = await loaded();
    const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
    open.push(instance);
    await instance.modify(async (m) => void (await m.disableSleeps()));
    await startMonthIn(env, l.key);
    await instance.waitForStepResult({ name: "open-approval" });
    await inside(l.co, async (o) => void Object.assign(o.standInWorld.books, { landsWithinMs: 600_000 }));
    await l.co.crashAfterNextPost("before-landing");
    await l.co.followLink((await l.co.inspect(CLIENT_1, MONTH)).links.batch as string, "approve");
    await instance.waitForStatus("complete");
    const v = await l.co.inspect(CLIENT_1, MONTH);
    expect(v.matter?.state).toBe("outcome_unknown");
    expect(v.proposals.map((p) => p.state).sort()).toEqual(["APPROVED", "OUTCOME_UNKNOWN"]);
    expect(v.outbox.map((o) => o.topic)).toEqual(["month.started", "month.outcome_unknown"]);
  });
});

describe("finding 3: an event that is on record while the start it asked for was lost", () => {
  type Handlers = { fetch(r: Request, e: Env, c: ExecutionContext): Promise<Response>; queue(b: MessageBatch<unknown>, e: Env, c: ExecutionContext): Promise<void> };
  const app = worker as unknown as Handlers;
  const withQueue = (sent: unknown[]) => new Proxy(env, { get: (t, p) => (p === "MONTH_EVENTS" ? { send: async (m: unknown) => void sent.push(m) } : Reflect.get(t, p)) }) as Env;
  const post = async (event: ExportArrived, secret: string, sent: unknown[]) => app.fetch(await eventRequest(event, secret), withQueue(sent), createExecutionContext());

  it("a repeat is queued again until the month has really started, and not after that", async () => {
    const { world, key, co } = await loaded();
    const event = exportArrived(key);
    const sent: unknown[] = [];
    expect((await post(event, world.webhookSecret, sent)).status).toBe(202);
    // The arrival reached the case file, and then every try to start the month failed.
    await co.noteArrival(event);
    expect((await post(event, world.webhookSecret, sent)).status).toBe(200);
    expect(sent).toHaveLength(2);
    const batch = createMessageBatch("month-events", [{ id: "m1", timestamp: new Date(), attempts: 1, body: sent[1] }]);
    const ctx = createExecutionContext();
    await app.queue(batch, env as Env, ctx);
    expect((await getQueueResult(batch, ctx)).retryMessages).toHaveLength(0);
    expect((await post(event, world.webhookSecret, sent)).status).toBe(200);
    expect(sent).toHaveLength(2);
  });

  it("a month whose day has passed and that was never opened is recorded by the daily check, once, before the calendar moves on", async () => {
    const world = monthWorld();
    const firm = { ...world.firm, clients: world.firm.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, closeDay: 5 } : c)) };
    const { co, key } = await loaded({ ...world, firm });
    const at = async (iso: string) => (await co.setClock(Date.parse(iso)), co.checkMonths());
    // On its own day the schedule still has its runs to come.
    expect(await at("2026-12-05T03:00:00.000Z")).toEqual({ recorded: 0 });
    expect(await at("2026-12-06T03:00:00.000Z")).toEqual({ recorded: 1 });
    expect(await at("2026-12-31T03:00:00.000Z")).toEqual({ recorded: 0 });
    expect(await co.standIn("mismatches", [key.firmId])).toEqual([expect.objectContaining({ what: "never_opened", clientId: CLIENT_1, month: MONTH })]);
    expect(await co.standIn("matter", [key])).toBeNull();
  });

  it("a day on the 28th of February is not lost when March begins", async () => {
    const world = monthWorld();
    const firm = { ...world.firm, clients: world.firm.clients.map((c) => (c.clientId === CLIENT_2 ? { ...c, closeDay: 28 } : c)) };
    const { co, key } = await loaded({ ...world, firm });
    await co.setClock(Date.parse("2027-03-01T03:00:00.000Z"));
    expect(await co.checkMonths()).toEqual({ recorded: 1 });
    expect((await co.standIn("mismatches", [key.firmId]))[0]).toMatchObject({ what: "never_opened", clientId: CLIENT_2, month: "2027-01" });
  });
});

describe("finding 4: an ending nobody is told about, and a wait that fails without running out", () => {
  it.each(["expired", "rejected", "stopped", "outcome_unknown"] as const)("a month that ends '%s' is announced, once for each time it ends so", async (state) => {
    const c = memoryCaseFile(() => NOW);
    const { key } = await loaded();
    await c.openMatter(key, NOW.toISOString());
    await c.setState(key, "started", NOW.toISOString());
    await c.setState(key, state, NOW.toISOString());
    await c.setState(key, state, NOW.toISOString());
    expect((await c.waitingToSend(key.firmId)).map((o) => o.topic)).toEqual(["month.started", `month.${state}`]);
  });

  it("an expired month reaches the firm's notices by itself", async () => {
    const l = await loaded();
    const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
    open.push(instance);
    await instance.modify(async (m) => void (await m.forceEventTimeout({ name: "wait-for-approval" })));
    await deadlinePassesBefore(l.key.firmId, "read-approval");
    await startMonthIn(env, l.key);
    await instance.waitForStatus("complete");
    for (let i = 0; i < 80 && !(await l.co.notices()).some((n) => n.topic === "month.expired"); i++) await soon(50);
    expect((await l.co.notices()).map((n) => n.topic)).toContain("month.expired");
  });

  /** Runs the Workflow's own code over a step and a coordinator made by hand, so a wait can fail in any way. */
  async function runWith(waitError: () => Error, over: Partial<Record<WorkStep, (input: WorkInput) => Told>> = {}) {
    const key: MonthKey = { firmId: "firm-w", clientId: CLIENT_1, month: MONTH };
    const asked: Array<[WorkStep, WorkInput]> = [];
    const sent: unknown[] = [];
    const told: Partial<Record<WorkStep, (input: WorkInput) => Told>> = {
      "prepare-entries": () => ({ done: true }),
      "open-approval": () => ({ waits: [{ suffix: "", event: "e", batch: true }], waitMs: 5000 }),
      "read-approval": (input) => (input.timedOut ? { decision: "expired" } : { waitMs: 5000 }),
      ...over,
    };
    const stub = { work: async (_k: MonthKey, step: WorkStep, input: WorkInput) => (asked.push([step, input]), told[step]?.(input) ?? {}) };
    const fakeEnv = { COORDINATOR: { idFromName: () => "id", get: () => stub }, MONTH_EVENTS: { send: async (m: unknown) => void sent.push(m) } } as unknown as Env;
    const step = {
      do: async (_n: string, a: unknown, b?: () => Promise<unknown>) => (b ?? (a as () => Promise<unknown>))(),
      sleep: async () => undefined,
      waitForEvent: async () => { throw waitError(); },
    } as unknown as WorkflowStep;
    // The engine alone may construct a Workflow, so its methods are run on an object of the same shape.
    const month = Object.create(MonthlyClose.prototype, { env: { value: fakeEnv } }) as MonthlyClose;
    await month.run({ payload: key, instanceId: workflowIdFor(key), timestamp: NOW } as unknown as WorkflowEvent<MonthKey>, step);
    return { asked, sent, end: asked.find(([s]) => s === "end-month")?.[1].halt?.state };
  }

  it("a wait that fails for another reason is not a deadline: nothing expires, and the month stops for a person", async () => {
    const r = await runWith(() => new Error("internal error; reference = made-up"));
    expect(r.asked.some(([, input]) => input.timedOut)).toBe(false);
    expect(r.end).toBe("stopped");
  });

  it("a wait that did run out still expires the month", async () => {
    const r = await runWith(() => Object.assign(new Error("Execution timed out after 5000ms"), { name: "WorkflowTimeoutError" }));
    expect(r.end).toBe("expired");
    // The Workflow itself says that something waits to be told; nobody has to come by and find it.
    // Step 23: twice now. Once when the month comes to wait for the reviewer (the events), once when it ends.
    expect(r.sent).toEqual([{ kind: "outbox-waiting", firmId: "firm-w" }, { kind: "outbox-waiting", firmId: "firm-w" }]);
  });

  it("if the engine words it another way, our own deadline still ends the wait", async () => {
    const l = await loaded();
    await l.co.standIn("openMatter", [l.key, NOW.toISOString()]);
    for (const s of ["record-started", "read-books", "prove-balances", "prepare-entries", "open-approval"] as const) await l.co.work(l.key, s);
    expect((await l.co.work(l.key, "read-approval", { suffix: "" })).decision).toBeUndefined();
    await l.co.setClock(NOW.getTime() + 8 * 24 * 3600_000);
    expect((await l.co.work(l.key, "read-approval", { suffix: "" })).decision).toBe("expired");
  });
});

describe("finding 7: an ID the month could not carry is refused at the door of the web event", () => {
  const raw = (over: Partial<ExportArrived>) => JSON.stringify({ eventId: "evt-1", firmId: "firm-a", clientId: "client-1", month: MONTH, exportRef: "x", ...over });
  it("reads an event only when its month can be named", () => {
    expect(eventFrom(raw({}))).not.toBeNull();
    expect(eventFrom(raw({ eventId: "e".repeat(80) }))).not.toBeNull();
    expect(eventFrom(raw({ clientId: "c".repeat(65) }))).toBeNull();
    // Each is short enough alone, and together they are too long for a Workflow's ID.
    expect(eventFrom(raw({ firmId: "f".repeat(50), clientId: "c".repeat(50) }))).toBeNull();
  });
});

// Kept beside the others so that the check's own rules stay as they were.
it("a month that ended early is still no mismatch", () => {
  const matter = { id: "close:f:c:2026-11", workflowId: "w", firmId: "f", clientId: "c", month: MONTH, state: "expired" as const, startedAt: NOW.toISOString() };
  expect(mismatchesOf({ matter, movedAt: NOW.toISOString(), workflow: "complete", waitingEntries: [] }, NOW.getTime() + 7200_000)).toEqual([]);
});
