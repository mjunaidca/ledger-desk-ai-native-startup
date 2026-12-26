// Step 19, tests first: the schedule (job 1). Each client has its own day of the month. The schedule
// puts one message per client on the queue, and the consumer starts each month.
// Everything is made up. No key and no model call.
import { createExecutionContext, createMessageBatch, createScheduledController, env, getQueueResult } from "cloudflare:test";
import { describe, expect, it, vi } from "vitest";
import type { FirmSeed } from "../../src/dsor/store";
import { memoryStore } from "../../src/dsor/store";
import worker from "../../src/index";
import { monthBefore, queueDueMonths, type ScheduleDeps } from "../../src/month/schedule";
import { startMonthIn } from "../../src/month/start";
import { CLIENT_1, CLIENT_2, FIRM_A, firmSeed, MONTH, NOW } from "../kit";
import { loaded, monthWorld } from "../month-kit";

type Handlers = {
  queue(batch: MessageBatch<unknown>, env: Env, ctx: ExecutionContext): Promise<void>;
  scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void>;
};
const app = worker as unknown as Handlers;
const on = (day: number, month = "2026-12") => new Date(`${month}-${String(day).padStart(2, "0")}T12:00:00.000Z`);

/** A made-up firm whose clients have these days. A client left out has none. */
async function withDays(days: Record<string, number>) {
  const world = monthWorld();
  const firm: FirmSeed = { ...world.firm, clients: world.firm.clients.map((c) => (days[c.clientId] ? { ...c, closeDay: days[c.clientId] } : c)) };
  return loaded({ ...world, firm });
}
async function deliver(bodies: unknown[]) {
  const batch = createMessageBatch("month-events", bodies.map((body) => ({ id: `msg-${crypto.randomUUID()}`, timestamp: new Date(), attempts: 1, body })));
  const ctx = createExecutionContext();
  await app.queue(batch, env as Env, ctx);
  return getQueueResult(batch, ctx);
}
const due = (key: { firmId: string; clientId: string; month: string }) => ({ kind: "month-due", firmId: key.firmId, clientId: key.clientId, month: key.month });

describe("which month is due, and for which client", () => {
  it("the month that is due is the one before, also across a new year", () => {
    expect(monthBefore(on(5))).toBe("2026-11");
    expect(monthBefore(on(1, "2027-01"))).toBe("2026-12");
    expect(monthBefore(new Date("2026-03-31T23:59:59.999Z"))).toBe("2026-02");
  });

  it("a client is due from its own day on, and not the day before", async () => {
    const { co } = await withDays({ [CLIENT_1]: 5, [CLIENT_2]: 12 });
    expect(await co.dueClients(on(4).getTime())).toEqual([]);
    expect(await co.dueClients(on(5).getTime())).toEqual([CLIENT_1]);
    expect(await co.dueClients(on(12).getTime())).toEqual([CLIENT_1, CLIENT_2]);
  });

  it("a client with no day is never due", async () => {
    const { co } = await withDays({});
    expect(await co.dueClients(on(28).getTime())).toEqual([]);
  });

  it("a run that was missed is made up for later in the month", async () => {
    const { co } = await withDays({ [CLIENT_1]: 5 });
    expect(await co.dueClients(on(9).getTime())).toEqual([CLIENT_1]);
  });

  it("a month that has started is not due again; one whose start never finished is", async () => {
    const { co, key } = await withDays({ [CLIENT_1]: 5, [CLIENT_2]: 5 });
    await co.standIn("openMatter", [key, NOW.toISOString()]);
    expect(await co.dueClients(on(6).getTime())).toEqual([CLIENT_1, CLIENT_2]);
    for (const state of ["started", "waiting_approval", "finished"] as const) {
      await co.standIn("setState", [key, state, NOW.toISOString()]);
      expect(await co.dueClients(on(6).getTime()), state).toEqual([CLIENT_2]);
    }
    // The month after is another month.
    expect(await co.dueClients(on(6, "2027-01").getTime())).toEqual([CLIENT_1, CLIENT_2]);
  });

  it("only the days every month has can be set: 1 to 28, whole", async () => {
    for (const closeDay of [0, 29, 31, 5.5, -1]) {
      const firm = firmSeed(FIRM_A);
      await expect(memoryStore().seed({ ...firm, clients: firm.clients.map((c) => ({ ...c, closeDay })) }), String(closeDay)).rejects.toThrow(/1 to 28/);
    }
  });
});

describe("one run of the schedule", () => {
  const deps = (over: Partial<ScheduleDeps> = {}) => {
    const sent: unknown[][] = [];
    return { sent, deps: { at: on(5), firmIds: async () => ["firm-a", "firm-b"], due: async (f: string) => [`client-of-${f}`], send: async (m: unknown[]) => void sent.push(m), ...over } };
  };

  it("queues one message for each client that is due, naming its firm, client and month", async () => {
    const d = deps();
    expect(await queueDueMonths(d.deps)).toEqual({ queued: 2 });
    expect(d.sent.flat()).toEqual([due({ firmId: "firm-a", clientId: "client-of-firm-a", month: MONTH }), due({ firmId: "firm-b", clientId: "client-of-firm-b", month: MONTH })]);
  });

  it("one firm that cannot be read does not hold up the others, and the run is reported as failed", async () => {
    // The kind of error is told, by name and code, and never its message, which can quote a customer's row.
    const d = deps({ due: async (f) => { if (f === "firm-a") throw Object.assign(new Error("a customer's row"), { name: "NeonDbError", code: "23505" }); return ["client-x"]; } });
    await expect(queueDueMonths(d.deps)).rejects.toThrow(/1 of 2 firms.*Kinds of error: NeonDbError 23505\.$/);
    expect(d.sent.flat()).toEqual([due({ firmId: "firm-b", clientId: "client-x", month: MONTH })]);
  });

  it("a queue that refuses one firm's messages does not hold up the next firm either", async () => {
    const sent: unknown[] = [];
    const d = deps({ send: async (m) => { if (m.some((x) => x.firmId === "firm-a")) throw new Error("queue down"); sent.push(...m); } });
    await expect(queueDueMonths(d.deps)).rejects.toThrow(/1 of 2 firms/);
    expect(sent).toEqual([due({ firmId: "firm-b", clientId: "client-of-firm-b", month: MONTH })]);
  });

  it("sends at most 100 messages at a time, the most the queue takes", async () => {
    const d = deps({ firmIds: async () => ["firm-a"], due: async () => Array.from({ length: 230 }, (_, i) => `client-${i}`) });
    expect(await queueDueMonths(d.deps)).toEqual({ queued: 230 });
    expect(d.sent.map((m) => m.length)).toEqual([100, 100, 30]);
  });

  it("with no database bound there is no list of firms: nothing is queued, and the run says so", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const sent: unknown[] = [];
    const bindings = new Proxy(env, { get: (t, p) => (p === "MONTH_EVENTS" ? { sendBatch: async (m: unknown) => sent.push(m) } : Reflect.get(t, p)) }) as Env;
    await app.scheduled(createScheduledController({ scheduledTime: on(5), cron: "0 12 * * *" }), bindings, createExecutionContext());
    expect(sent).toEqual([]);
    expect(warn.mock.calls.flat().join(" ")).toContain("No database");
    warn.mockRestore();
  });
});

describe("the consumer starts each month that is due", () => {
  it("starts the client's month once, though the message comes twice", async () => {
    const { co, key } = await withDays({ [CLIENT_1]: 5 });
    const r = await deliver([due(key), due(key)]);
    expect(r.retryMessages).toHaveLength(0);
    const v = await co.inspect(CLIENT_1, MONTH);
    expect(["started", "waiting_approval"]).toContain(v.matter?.state);
    expect(v.outbox.filter((o) => o.topic === "month.started")).toHaveLength(1);
    expect((await startMonthIn(env as Env, key)).started).toBe(false);
    expect((await co.inspect(CLIENT_2, MONTH)).matter).toBeNull();
    expect(await co.dueClients(on(6).getTime())).toEqual([]);
  });

  it("a client the firm does not have is dropped, not tried again", async () => {
    const { co, key } = await loaded();
    const r = await deliver([due({ ...key, clientId: "client-of-nobody" })]);
    expect(r.retryMessages).toHaveLength(0);
    expect(r.explicitAcks).toHaveLength(1);
    expect((await co.inspect("client-of-nobody", MONTH)).matter).toBeNull();
  });

  it("while the firm is stopped nothing starts and nothing is lost: the client stays due until a run after the resume", async () => {
    const { world, co, key } = await withDays({ [CLIENT_1]: 5 });
    await co.stop(world.reviewer.userId);
    expect((await deliver([due(key)])).retryMessages).toHaveLength(0);
    expect((await co.inspect(CLIENT_1, MONTH)).matter).toBeNull();
    expect(await co.dueClients(on(6).getTime())).toEqual([CLIENT_1]);
    await co.resume(world.reviewer.userId);
    await deliver([due(key)]);
    expect((await co.inspect(CLIENT_1, MONTH)).matter?.state).not.toBe("starting");
  });

  it("a month someone else is starting right now is come back to", async () => {
    const { co, key } = await loaded();
    await co.acquire(key.clientId, key.month, "another-start");
    expect((await deliver([due(key)])).retryMessages).toHaveLength(1);
  });

  it("a message with an impossible month or an extra field is dropped", async () => {
    const { co, key } = await loaded();
    const r = await deliver([due({ ...key, month: "2026-13" }), { ...due(key), approved: true }]);
    expect(r.explicitAcks).toHaveLength(2);
    expect((await co.inspect(CLIENT_1, MONTH)).matter).toBeNull();
  });

  it("the whole path: the client's day comes, the real local queue delivers, and the month waits for the reviewer", async () => {
    const { co, key } = await withDays({ [CLIENT_1]: 5, [CLIENT_2]: 20 });
    const queue = (env as Env).MONTH_EVENTS;
    if (!queue) throw new Error("MONTH_EVENTS is not bound.");
    await queueDueMonths({ at: on(5), firmIds: async () => [key.firmId], due: (_f, at) => co.dueClients(at.getTime()), send: async (m) => void (await queue.sendBatch(m.map((body) => ({ body })))) });
    let v = await co.inspect(CLIENT_1, MONTH);
    for (let i = 0; i < 80 && v.matter?.state !== "waiting_approval"; i++) {
      await new Promise((done) => setTimeout(done, 50));
      v = await co.inspect(CLIENT_1, MONTH);
    }
    expect(v.matter?.state).toBe("waiting_approval");
    expect(v.posted).toEqual([]);
    expect((await co.inspect(CLIENT_2, MONTH)).matter).toBeNull();
  });
});
