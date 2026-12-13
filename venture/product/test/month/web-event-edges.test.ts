// Step 19, the web event's edges: what the first set of tests (web-event.test.ts) did not ask.
// Everything is made up. No key and no model call.
import { createExecutionContext, createMessageBatch, env, getQueueResult } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import worker from "../../src/index";
import type { ExportArrived } from "../../src/month/contract";
import { startMonthIn } from "../../src/month/start";
import { memoryCaseFile } from "../../src/ssor/case-file";
import { CLIENT_1, MONTH, NOW } from "../kit";
import { eventRequest, exportArrived, loaded, sign, SIGNATURE_HEADER } from "../month-kit";

type Handlers = {
  fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response>;
  queue(batch: MessageBatch<unknown>, env: Env, ctx: ExecutionContext): Promise<void>;
};
const app = worker as unknown as Handlers;

/** The Worker's own bindings with a queue that keeps what it is given, or refuses it. */
function withQueue(sent: unknown[], fails = false): Env {
  const queue = {
    send: async (m: unknown) => {
      if (fails) throw new Error("the queue does not answer");
      sent.push(m);
    },
  };
  return new Proxy(env, { get: (t, p) => (p === "MONTH_EVENTS" ? queue : Reflect.get(t, p)) }) as Env;
}
const post = async (event: ExportArrived, secret: string, bindings: Env) => app.fetch(await eventRequest(event, secret), bindings, createExecutionContext());
async function deliver(bodies: unknown[], bindings: Env = env) {
  const batch = createMessageBatch("month-events", bodies.map((body) => ({ id: `msg-${crypto.randomUUID()}`, timestamp: new Date(), attempts: 1, body })));
  const ctx = createExecutionContext();
  await app.queue(batch, bindings, ctx);
  return getQueueResult(batch, ctx);
}
const message = (event: ExportArrived) => ({ kind: "export-arrived", event });

describe("an event is never lost between the route and the queue", () => {
  it("the queue refuses it: the sender is told to send again, and the next try puts it on the queue", async () => {
    const { world, key } = await loaded();
    const event = exportArrived(key);
    const sent: unknown[] = [];
    expect((await post(event, world.webhookSecret, withQueue(sent, true))).status).toBe(503);
    const again = await post(event, world.webhookSecret, withQueue(sent));
    expect(again.status).toBe(200);
    expect(sent).toEqual([message(event)]);
  });

  it("once the case file has it, a repeat is not queued again", async () => {
    const { world, key } = await loaded();
    const event = exportArrived(key);
    const sent: unknown[] = [];
    expect((await post(event, world.webhookSecret, withQueue(sent))).status).toBe(202);
    await deliver(sent);
    expect((await post(event, world.webhookSecret, withQueue(sent))).status).toBe(200);
    expect(sent).toHaveLength(1);
  });

  it("the same event sent five times at once: one is accepted, four are told it is a repeat", async () => {
    const { world, key } = await loaded();
    const event = exportArrived(key);
    const answers = await Promise.all(Array.from({ length: 5 }, () => post(event, world.webhookSecret, withQueue([]))));
    expect(answers.map((a) => a.status).sort()).toEqual([200, 200, 200, 200, 202]);
  });

  it("two firms may use the same event ID: neither hides the other's", async () => {
    const a = await loaded();
    const b = await loaded();
    expect((await post(exportArrived(a.key, "evt-1"), a.world.webhookSecret, withQueue([]))).status).toBe(202);
    expect((await post(exportArrived(b.key, "evt-1"), b.world.webhookSecret, withQueue([]))).status).toBe(202);
  });
});

describe("one firm's events are nothing to another", () => {
  it("a coordinator refuses an event that names another firm, even when the signature is good", async () => {
    // Both made-up firms have the same test secret, so only the name in the body is wrong here.
    const a = await loaded();
    const b = await loaded();
    const raw = JSON.stringify(exportArrived(b.key));
    expect(await a.co.receiveEvent(raw, await sign(raw, a.world.webhookSecret))).toEqual({ answer: "refused" });
    expect((await a.co.inspect(CLIENT_1, MONTH)).webEvents).toEqual([]);
  });

  it("the stand-in keeps each firm's event IDs apart, as the database does", async () => {
    const { key } = await loaded();
    const caseFile = memoryCaseFile();
    expect(await caseFile.claimEvent(exportArrived(key, "evt-1"), "sha256:a")).toBe("new");
    expect(await caseFile.claimEvent(exportArrived({ ...key, firmId: "firm-other" }, "evt-1"), "sha256:b")).toBe("new");
    expect(await caseFile.events("firm-other", CLIENT_1, MONTH)).toEqual(["evt-1"]);
  });
});

describe("what is not an event gets no further than the route", () => {
  it("an impossible month, an ID with a colon, an extra field and a very long body are refused", async () => {
    const { world, key } = await loaded();
    const good = exportArrived(key);
    const sent: unknown[] = [];
    const bad = [{ ...good, month: "2026-13" }, { ...good, clientId: "a:b" }, { ...good, approved: true }] as unknown as ExportArrived[];
    for (const event of bad) expect((await post(event, world.webhookSecret, withQueue(sent))).status).toBe(400);
    expect((await post({ ...good, exportRef: "x".repeat(5000) }, world.webhookSecret, withQueue(sent))).status).toBe(413);
    const text = "not json at all";
    const request = new Request("https://ledger-desk.test/events/export-arrived", { method: "POST", headers: { [SIGNATURE_HEADER]: await sign(text, world.webhookSecret) }, body: text });
    expect((await app.fetch(request, withQueue(sent), createExecutionContext())).status).toBe(400);
    expect(sent).toEqual([]);
  });
});

describe("what an arrival does to the month", () => {
  it("starts the client's month once, however many exports arrive", async () => {
    const { co, key } = await loaded();
    await deliver([message(exportArrived(key)), message(exportArrived(key))]);
    const v = await co.inspect(CLIENT_1, MONTH);
    expect(v.matter?.state).not.toBe("starting");
    expect(v.records.filter((r) => r.body.eventId)).toHaveLength(2);
    expect(v.outbox.filter((o) => o.topic === "month.started")).toHaveLength(1);
    expect(await startMonthIn(env, key)).toMatchObject({ started: false, reason: "already_started" });
  });

  it("while the firm is stopped the arrival is kept and nothing starts; after the resume the month can start", async () => {
    const { world, co, key } = await loaded();
    await co.stop(world.reviewer.userId);
    const result = await deliver([message(exportArrived(key))]);
    expect(result.retryMessages).toHaveLength(0);
    const v = await co.inspect(CLIENT_1, MONTH);
    expect(v.matter?.state).toBe("starting");
    expect(v.records).toHaveLength(1);
    await co.resume(world.reviewer.userId);
    expect((await startMonthIn(env, key)).started).toBe(true);
  });

  it("an export that arrives after the month is over is recorded with where the month stood, and starts nothing", async () => {
    const { co, key } = await loaded();
    await co.standIn("openMatter", [key, NOW.toISOString()]);
    await co.standIn("setState", [key, "finished", NOW.toISOString()]);
    const event = exportArrived(key);
    await deliver([message(event)]);
    const v = await co.inspect(CLIENT_1, MONTH);
    expect(v.matter?.state).toBe("finished");
    expect(v.records.map((r) => r.body)).toEqual([{ action: "export-arrived", eventId: event.eventId, exportRef: event.exportRef, monthWas: "finished" }]);
  });
});

describe("the whole path, with nothing handed over by the test", () => {
  it("a signed request goes through the real local queue and starts the client's month", async () => {
    const { world, co, key } = await loaded();
    const event = exportArrived(key);
    expect((await post(event, world.webhookSecret, env as Env)).status).toBe(202);
    let v = await co.inspect(CLIENT_1, MONTH);
    for (let i = 0; i < 80 && v.matter?.state !== "waiting_approval"; i++) {
      await new Promise((done) => setTimeout(done, 50));
      v = await co.inspect(CLIENT_1, MONTH);
    }
    expect(v.matter?.state).toBe("waiting_approval");
    expect(v.records.filter((r) => r.body.eventId === event.eventId).map((r) => r.origin)).toEqual(["reported"]);
    expect(v.posted).toEqual([]);
  });
});

describe("the consumer's answers to the queue", () => {
  it("a message that is not ours is dropped, and the good one beside it is handled", async () => {
    const { co, key } = await loaded();
    const event = exportArrived(key);
    const result = await deliver([{ kind: "something-else" }, "text", message(event)]);
    expect(result.retryMessages).toHaveLength(0);
    expect(result.explicitAcks).toHaveLength(3);
    expect((await co.inspect(CLIENT_1, MONTH)).records.filter((r) => r.body.eventId === event.eventId)).toHaveLength(1);
  });

  it("a start that fails is sent back for another try, and only that message", async () => {
    const { co, key } = await loaded();
    const broken = new Proxy(env, { get: (t, p) => (p === "MONTHLY_CLOSE" ? undefined : Reflect.get(t, p)) }) as Env;
    const event = exportArrived(key);
    const result = await deliver([{ kind: "something-else" }, message(event)], broken);
    expect(result.retryMessages).toHaveLength(1);
    expect(result.explicitAcks).toHaveLength(1);
    // The next try finds the record there and starts the month.
    await deliver([message(event)]);
    const v = await co.inspect(CLIENT_1, MONTH);
    expect(v.records.filter((r) => r.body.eventId === event.eventId)).toHaveLength(1);
    expect(v.matter?.state).not.toBe("starting");
  });

  it("a month that someone else is starting right now is come back to", async () => {
    const { co, key } = await loaded();
    await co.acquire(key.clientId, key.month, "another-start");
    expect((await deliver([message(exportArrived(key))])).retryMessages).toHaveLength(1);
  });
});
