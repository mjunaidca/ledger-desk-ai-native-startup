// Step 19, tests first: the signed web event "a new export arrived for a client".
// Failure tests 4, 5 and 6 of the step's start review. The route, the queue consumer and the
// coordinator do not exist yet, so every test here fails until they are built.
import { createExecutionContext, createMessageBatch, env, getQueueResult, waitOnExecutionContext } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import type { ExportArrived } from "../../src/month/contract";
import worker from "../../src/index";
import { CLIENT_1, CLIENT_2, MONTH } from "../kit";
import { coordinator, eventRequest, exportArrived, loaded, sign, SIGNATURE_HEADER, WEBHOOK_SECRET } from "../month-kit";

type Handlers = {
  fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response>;
  queue(batch: MessageBatch<unknown>, env: Env, ctx: ExecutionContext): Promise<void>;
};
const app = worker as unknown as Handlers;

async function send(request: Request) {
  const ctx = createExecutionContext();
  const response = await app.fetch(request, env, ctx);
  await waitOnExecutionContext(ctx);
  return response;
}

/** Hands the consumer a batch, as the queue would, and returns what it acknowledged. */
async function deliver(events: ExportArrived[]) {
  const batch = createMessageBatch(
    "month-events",
    events.map((body, i) => ({ id: `msg-${i}-${crypto.randomUUID()}`, timestamp: new Date(), attempts: 1, body: { kind: "export-arrived", event: body } })),
  );
  const ctx = createExecutionContext();
  await app.queue(batch, env, ctx);
  return getQueueResult(batch, ctx);
}

describe("failure test 4: the same web event delivered twice, or three times, is accepted once", () => {
  it("the route accepts the first and answers the repeats as already seen, without an error", async () => {
    const { world, co, key } = await loaded();
    const event = exportArrived(key);
    const first = await send(await eventRequest(event, world.webhookSecret));
    const second = await send(await eventRequest(event, world.webhookSecret));
    const third = await send(await eventRequest(event, world.webhookSecret));

    expect(first.status).toBe(202);
    expect(await first.json()).toMatchObject({ accepted: true });
    // A sender that retries must not be told to retry again.
    expect(second.status).toBe(200);
    expect(await second.json()).toMatchObject({ accepted: false, reason: "duplicate" });
    expect(third.status).toBe(200);
    expect((await co.inspect(CLIENT_1, MONTH)).webEvents).toEqual([event.eventId]);
  });

  it("the queue delivers the same message twice: the consumer records the export once and acknowledges both", async () => {
    const { co, key } = await loaded();
    const event = exportArrived(key);
    const result = await deliver([event, event]);
    // Acknowledged one by one or all together: either way nothing is sent back for another try.
    expect(result.retryMessages).toHaveLength(0);
    expect(result.retryBatch.retry).toBe(false);

    const again = await deliver([event]);
    expect(again.retryMessages).toHaveLength(0);
    expect(again.retryBatch.retry).toBe(false);

    const view = await co.inspect(CLIENT_1, MONTH);
    const arrivals = view.records.filter((r) => r.body.eventId === event.eventId);
    expect(arrivals).toHaveLength(1);
    expect(arrivals[0]?.origin).toBe("reported");
  });

  it("two different events for the same month are two records", async () => {
    const { co, key } = await loaded();
    const a = exportArrived(key);
    const b = exportArrived(key);
    await deliver([a]);
    await deliver([b]);
    const ids = (await co.inspect(CLIENT_1, MONTH)).records.map((r) => r.body.eventId).filter(Boolean);
    expect(ids.sort()).toEqual([a.eventId, b.eventId].sort());
  });

  it("the same event ID with a different body is refused, not quietly counted as a repeat", async () => {
    const { world, key } = await loaded();
    const event = exportArrived(key);
    expect((await send(await eventRequest(event, world.webhookSecret))).status).toBe(202);
    const changed = await send(await eventRequest({ ...event, exportRef: "exports/somewhere-else.csv" }, world.webhookSecret));
    expect(changed.status).toBe(409);
  });
});

describe("failure test 5: a web event with a bad or missing signature is refused", () => {
  it("no signature: 401, and nothing is recorded", async () => {
    const { world, co, key } = await loaded();
    const response = await send(await eventRequest(exportArrived(key), world.webhookSecret, null));
    expect(response.status).toBe(401);
    expect((await co.inspect(CLIENT_1, MONTH)).webEvents).toEqual([]);
  });

  it("a signature made with another secret: 401", async () => {
    const { co, key } = await loaded();
    const response = await send(await eventRequest(exportArrived(key), "some-other-secret"));
    expect(response.status).toBe(401);
    expect((await co.inspect(CLIENT_1, MONTH)).webEvents).toEqual([]);
  });

  it("a good signature over a body that was changed afterwards: 401", async () => {
    const { world, co, key } = await loaded();
    const event = exportArrived(key);
    const signature = await sign(JSON.stringify(event), world.webhookSecret);
    const tampered = await eventRequest({ ...event, clientId: CLIENT_2 }, world.webhookSecret, signature);
    expect((await send(tampered)).status).toBe(401);
    expect((await co.inspect(CLIENT_2, MONTH)).webEvents).toEqual([]);
  });

  it("a signature that is not hex, or is the wrong length, is refused without an exception", async () => {
    const { world, key } = await loaded();
    for (const bad of ["", "zz", "not-a-signature", "00"]) {
      const response = await send(await eventRequest(exportArrived(key), world.webhookSecret, bad));
      expect(response.status).toBe(401);
    }
  });

  it("the refusal does not say whether the firm exists or what was wrong with the signature", async () => {
    const { world, key } = await loaded();
    const known = await send(await eventRequest(exportArrived(key), "wrong-secret"));
    const unknown = await send(await eventRequest(exportArrived({ ...key, firmId: "firm-that-does-not-exist" }), world.webhookSecret));
    expect(unknown.status).toBe(401);
    expect(await unknown.text()).toBe(await known.text());
  });

  it("a body that is not the event's shape is refused with 400 before anything else happens", async () => {
    const { world } = await loaded();
    const body = JSON.stringify({ hello: "world" });
    const request = new Request("https://ledger-desk.test/events/export-arrived", { method: "POST", headers: { [SIGNATURE_HEADER]: await sign(body, world.webhookSecret) }, body });
    expect((await send(request)).status).toBe(400);
  });

  it("only POST is answered on the event's path", async () => {
    expect((await send(new Request("https://ledger-desk.test/events/export-arrived"))).status).toBe(405);
  });
});

describe("failure test 6: a web event for one firm or client cannot start or change another's month", () => {
  it("firm A's secret cannot sign an event that names firm B", async () => {
    const a = await loaded();
    const b = await loaded({ webhookSecret: "firm-b-own-webhook-secret" });
    const forged = exportArrived(b.key);
    const response = await send(await eventRequest(forged, a.world.webhookSecret));
    expect(response.status).toBe(401);
    const view = await b.co.inspect(CLIENT_1, MONTH);
    expect(view.webEvents).toEqual([]);
    expect(view.matter).toBeNull();
  });

  it("an event for a client the firm does not have is refused, and no month is opened for it", async () => {
    const { world, co, key } = await loaded();
    const response = await send(await eventRequest(exportArrived({ ...key, clientId: "client-of-nobody" }), world.webhookSecret));
    expect(response.status).toBe(404);
    expect((await co.inspect("client-of-nobody", MONTH)).matter).toBeNull();
  });

  it("an event accepted for client one records nothing against client two of the same firm", async () => {
    const { world, co, key } = await loaded();
    expect((await send(await eventRequest(exportArrived(key), world.webhookSecret))).status).toBe(202);
    const other = await co.inspect(CLIENT_2, MONTH);
    expect(other.webEvents).toEqual([]);
    expect(other.records).toEqual([]);
  });

  it("a queue message that names another firm's client is dropped by the consumer, not acted on", async () => {
    const a = await loaded();
    const b = await loaded();
    // A message whose firm and client do not belong together: firm A's ID with a client only firm B was given.
    const mixed: ExportArrived = { ...exportArrived(a.key), clientId: "client-only-in-b" };
    const result = await deliver([mixed]);
    expect(result.retryMessages).toHaveLength(0);
    expect(result.retryBatch.retry).toBe(false);
    expect((await coordinator(a.world.firm.firmId).inspect("client-only-in-b", MONTH)).records).toEqual([]);
    expect((await b.co.inspect("client-only-in-b", MONTH)).records).toEqual([]);
  });

  it("the test secret is never the one a deployed Worker would accept", () => {
    expect(WEBHOOK_SECRET).toMatch(/test-only/);
  });
});
