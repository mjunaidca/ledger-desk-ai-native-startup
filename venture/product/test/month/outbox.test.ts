// Step 19, tests first: the outbox's delivery (job 15). A change writes its announcement in the same
// transaction; a queue message then says "this firm has something waiting", and the consumer delivers
// each waiting row to the firm's notice list and marks it as sent. Everything is made up.
import { createExecutionContext, createMessageBatch, env, getQueueResult } from "cloudflare:test";
import { describe, expect, it, vi } from "vitest";
import worker from "../../src/index";
import type { Announcement } from "../../src/month/contract";
import { deliverWaiting, nudgeOutbox, nudgeWaitingFirms } from "../../src/month/outbox";
import { startMonthIn } from "../../src/month/start";
import { memoryCaseFile } from "../../src/ssor/case-file";
import { CLIENT_1, CLIENT_2, MONTH, NOW } from "../kit";
import { ANSWERED, coordinator, loaded, monthWorld } from "../month-kit";

type Handlers = { queue(batch: MessageBatch<unknown>, env: Env, ctx: ExecutionContext): Promise<void> };
const app = worker as unknown as Handlers;
const AT = NOW.toISOString();
const waiting = (firmId: string) => ({ kind: "outbox-waiting", firmId });

async function deliver(bodies: unknown[], bindings: Env = env as Env) {
  const batch = createMessageBatch("month-events", bodies.map((body) => ({ id: `msg-${crypto.randomUUID()}`, timestamp: new Date(), attempts: 1, body })));
  const ctx = createExecutionContext();
  await app.queue(batch, bindings, ctx);
  return getQueueResult(batch, ctx);
}
async function until<T>(read: () => Promise<T>, done: (v: T) => boolean): Promise<T> {
  let v = await read();
  for (let i = 0; i < 100 && !done(v); i++) {
    await new Promise((r) => setTimeout(r, 50));
    v = await read();
  }
  return v;
}

describe("what is waiting to be sent", () => {
  const key = { firmId: "firm-a", clientId: CLIENT_1, month: MONTH };

  it("a month that was opened but has not really started is not announced yet", async () => {
    const c = memoryCaseFile();
    const { matter } = await c.openMatter(key, AT);
    expect(await c.outbox(key.firmId)).toHaveLength(1);
    expect(await c.waitingToSend(key.firmId)).toEqual([]);
    await c.setState(key, "started", AT);
    const [row] = await c.outbox(key.firmId);
    expect(await c.waitingToSend(key.firmId)).toEqual([{ id: row?.id, topic: "month.started", matterId: matter.id, clientId: CLIENT_1, month: MONTH }]);
  });

  it("a row is marked as sent once, with the time, and then no longer waits", async () => {
    const c = memoryCaseFile(() => NOW);
    await c.openMatter(key, AT);
    await c.setState(key, "started", AT);
    const id = (await c.waitingToSend(key.firmId))[0]?.id ?? "";
    expect(await c.markSent(key.firmId, id)).toBe(true);
    expect(await c.markSent(key.firmId, id)).toBe(false);
    expect((await c.outbox(key.firmId))[0]?.sentAt).toBe(AT);
    expect(await c.waitingToSend(key.firmId)).toEqual([]);
  });

  it("a firm sees and marks only its own rows", async () => {
    const c = memoryCaseFile();
    await c.openMatter(key, AT);
    await c.setState(key, "started", AT);
    const id = (await c.waitingToSend(key.firmId))[0]?.id ?? "";
    expect(await c.waitingToSend("firm-b")).toEqual([]);
    expect(await c.markSent("firm-b", id)).toBe(false);
    expect(await c.waitingToSend(key.firmId)).toHaveLength(1);
  });
});

describe("delivering what waits", () => {
  const row = (id: string): Announcement => ({ id, topic: "month.started", matterId: `close:firm-a:${id}:${MONTH}`, clientId: id, month: MONTH });

  it("delivers each row and only then marks it", async () => {
    const did: string[] = [];
    await deliverWaiting({ waiting: async () => [row("a"), row("b")], deliver: async (r) => void did.push(`deliver ${r.id}`), markSent: async (id) => { did.push(`mark ${id}`); return true; } });
    expect(did).toEqual(["deliver a", "mark a", "deliver b", "mark b"]);
  });

  it("a row that cannot be delivered is not marked, the next one still goes, and the failure is reported", async () => {
    const marked: string[] = [];
    const run = deliverWaiting({ waiting: async () => [row("a"), row("b")], deliver: async (r) => { if (r.id === "a") throw new Error("down"); }, markSent: async (id) => { marked.push(id); return true; } });
    await expect(run).rejects.toThrow(/1 of 2/);
    expect(marked).toEqual(["b"]);
  });

  it("a crash after the delivery and before the mark delivers again, and the firm's list still shows it once", async () => {
    const { co, key } = await loaded();
    await co.standIn("openMatter", [key, AT]);
    await co.standIn("setState", [key, "started", AT]);
    const [first] = await co.standIn("waitingToSend", [key.firmId]);
    if (!first) throw new Error("nothing waits");
    await co.notify(key.firmId, first);
    // The mark never happened, so the row still waits and the consumer comes round again.
    expect((await deliver([waiting(key.firmId)])).retryMessages).toHaveLength(0);
    expect(await co.notices()).toEqual([{ id: first.id, topic: "month.started", clientId: CLIENT_1, month: MONTH, at: expect.any(String) }]);
    expect(await co.standIn("waitingToSend", [key.firmId])).toEqual([]);
  });

  it("the same queue message twice delivers once", async () => {
    const { co, key } = await loaded();
    await co.standIn("openMatter", [key, AT]);
    await co.standIn("setState", [key, "started", AT]);
    const r = await deliver([waiting(key.firmId), waiting(key.firmId)]);
    expect(r.explicitAcks).toHaveLength(2);
    expect(await co.notices()).toHaveLength(1);
  });

  it("a coordinator takes no notice that names another firm", async () => {
    const a = await loaded();
    const b = await loaded();
    const refused = await a.co.notify(b.key.firmId, row("x")).then(() => false, () => true);
    expect(refused).toBe(true);
    expect(await a.co.notices()).toEqual([]);
  });

  it("a firm nobody knows has nothing waiting: the message is done with, and a message with an extra field is dropped", async () => {
    const stranger = monthWorld().firm.firmId;
    const r = await deliver([waiting(stranger), { ...waiting(stranger), topic: "month.finished" }]);
    expect(r.explicitAcks).toHaveLength(2);
    expect(await coordinator(stranger).notices()).toEqual([]);
  });

  it("a delivery that fails is tried again, and nothing is marked as sent", async () => {
    const { co, key } = await loaded();
    await co.standIn("openMatter", [key, AT]);
    await co.standIn("setState", [key, "started", AT]);
    const broken = new Proxy(env, {
      get: (t, p) => {
        if (p !== "COORDINATOR") return Reflect.get(t, p);
        const ns = Reflect.get(t, p) as Env["COORDINATOR"];
        return { idFromName: (n: string) => ns.idFromName(n), get: () => new Proxy({}, { get: (_o, m) => (m === "notify" ? async () => { throw new Error("down"); } : (...a: unknown[]) => (co as unknown as Record<string, (...x: unknown[]) => unknown>)[String(m)]?.(...a)) }) };
      },
    }) as Env;
    expect((await deliver([waiting(key.firmId)], broken)).retryMessages).toHaveLength(1);
    expect(await co.standIn("waitingToSend", [key.firmId])).toHaveLength(1);
  });
});

describe("what the log says when a notice stays unsent (the fault of 25 December 2026)", () => {
  // Made up: a database error whose message quotes a customer's row.
  const refused = Object.assign(new Error("no function for Made Up Plumbing LLC"), { name: "error", code: "42883" });

  it.each([["notify", "NotDelivered 42883"], ["markSent", "NotMarkedSent 42883"]])("when %s fails, the line names the step and the code, never the error's message", async (step, said) => {
    const { co, key } = await loaded();
    await co.standIn("openMatter", [key, AT]);
    await co.standIn("setState", [key, "started", AT]);
    const stub = {
      notify: async () => { if (step === "notify") throw refused; },
      standIn: async (name: "waitingToSend" | "markSent", args: [string]) => { if (name === step) throw refused; return co.standIn(name, args as never); },
    };
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const r = await deliver([waiting(key.firmId)], { ...(env as Env), COORDINATOR: { idFromName: (n: string) => n, get: () => stub } } as unknown as Env);
    const lines = warn.mock.calls.flat().join("\n");
    warn.mockRestore();
    expect(r.retryMessages).toHaveLength(1);
    expect(lines).toContain(`could not be handled yet (${said})`);
    expect(lines).not.toContain("Made Up Plumbing");
  });
});

describe("who says that something waits", () => {
  it("a queue that is down does not fail the work that was done: the row waits for the next scheduled run", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    await nudgeOutbox({ MONTH_EVENTS: { send: async () => { throw new Error("queue down"); } } } as unknown as Env, "firm-a");
    await nudgeOutbox({} as Env, "firm-a");
    expect(warn).toHaveBeenCalledTimes(2);
    warn.mockRestore();
  });

  it("the scheduled run asks every firm and nudges only those with something waiting; one that cannot be read holds up nobody", async () => {
    const sent: string[] = [];
    const run = nudgeWaitingFirms({
      firmIds: async () => ["firm-a", "firm-b", "firm-c"],
      waiting: async (f) => { if (f === "firm-a") throw Object.assign(new Error("a customer's row"), { name: "NeonDbError", code: "23505" }); return f === "firm-c" ? 2 : 0; },
      send: async (f) => void sent.push(f),
    });
    await expect(run).rejects.toThrow(/1 of 3.*Kinds of error: NeonDbError 23505\.$/);
    expect(sent).toEqual(["firm-c"]);
  });
});

describe("a real month, through the real local queue", () => {
  it("is announced once when it starts and once when it finishes, and every row ends up marked as sent", async () => {
    const { world, co, key } = await loaded();
    expect((await startMonthIn(env as Env, key)).started).toBe(true);
    const started = await until(() => co.notices(), (n) => n.length > 0);
    expect(started.map((n) => n.topic)).toEqual(["month.started"]);

    const batch = (await until(() => co.inspect(CLIENT_1, MONTH), (v) => Boolean(v.links.batch))).links.batch ?? "";
    expect((await co.followLink(batch, "approve")).ok).toBe(true);
    const signature = (await until(() => co.inspect(CLIENT_1, MONTH), (v) => Boolean(v.links.signature))).links.signature ?? "";
    expect((await co.followLink(signature, "sign", ANSWERED)).ok).toBe(true);

    const all = await until(() => co.notices(), (n) => n.length > 1);
    expect(all.map((n) => [n.topic, n.clientId, n.month])).toEqual([["month.started", CLIENT_1, MONTH], ["month.finished", CLIENT_1, MONTH]]);
    const rows = await until(() => co.standIn("outbox", [world.firm.firmId]), (o) => o.every((r) => r.sentAt));
    expect(rows.map((r) => [r.topic, Boolean(r.sentAt)])).toEqual([["month.started", true], ["month.finished", true]]);
  });

  it("a month that only received an export while the firm was stopped is not announced as started", async () => {
    const { world, co, key } = await loaded();
    await co.stop(world.reviewer.userId);
    await co.noteArrival({ eventId: "evt-1", ...key, exportRef: "exports/x.csv" });
    expect((await startMonthIn(env as Env, key)).started).toBe(false);
    await deliver([waiting(key.firmId)]);
    expect(await co.notices()).toEqual([]);
    expect((await co.inspect(CLIENT_2, MONTH)).outbox).toEqual([]);
  });
});
