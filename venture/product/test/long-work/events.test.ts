// Step 23: Events, by poll and by webhook. Made-up firm, clients, people and endpoints.
import { describe, expect, it } from "vitest";
import { deliverHooks, sign } from "../../src/mcp/webhooks";
import { CLIENT_1, CLIENT_2, FIRM_A, FIRM_B, MONTH, PREPARER, REVIEWER } from "../kit";
import { change, longWorkFirm, type Months } from "./kit";

const SECRET = `whsec_${btoa(String.fromCharCode(...new Uint8Array(32).fill(7)))}`;
const URL_OK = "https://hooks.sample-app.dev/ledger";
const T0 = "2026-12-05T08:00:00.000Z";
const T1 = "2026-12-05T08:10:00.000Z";
const T2 = "2026-12-05T08:20:00.000Z";

async function polled(f: Awaited<ReturnType<typeof longWorkFirm>>, who = REVIEWER, name = "close.ready_to_approve", args: object = {}) {
  const start = (await f.ask(who, "events/poll", { name, arguments: args, cursor: null })).result;
  return async () => (await f.ask(who, "events/poll", { name, arguments: args, cursor: start.cursor })).result;
}

describe("events by poll", () => {
  it("each role is offered only the events it can act on", async () => {
    const f = await longWorkFirm();
    const names = async (p: typeof REVIEWER) => (await f.ask(p, "events/list")).result.events.map((e: any) => e.name).sort();
    expect(await names(REVIEWER)).toEqual(["close.ready_to_approve", "close.waiting_for_you"]);
    expect(await names(PREPARER)).toEqual(["close.waiting_for_you"]);
    const r = await f.ask(PREPARER, "events/poll", { name: "close.ready_to_approve", cursor: null });
    expect(r.error?.message).toMatch(/role/);
  });

  it("from now: nothing, then a month that comes to wait for the reviewer, with IDs and one sentence only", async () => {
    const f = await longWorkFirm();
    change(f.months, FIRM_A, CLIENT_1, MONTH, "started", T0);
    const next = await polled(f);
    change(f.months, FIRM_A, CLIENT_1, MONTH, "waiting_approval", T1);
    const r = await next();
    expect(r.events).toHaveLength(1);
    const e = r.events[0];
    expect(e.name).toBe("close.ready_to_approve");
    expect(Object.keys(e.data).sort()).toEqual(["clientId", "month", "state", "summary", "taskId"]);
    expect(e.data).toMatchObject({ clientId: CLIENT_1, month: MONTH, state: "waiting_approval" });
    expect(e.data.summary).not.toMatch(/\d/);
  });

  it("the same change is the same event ID, polled twice from the same cursor", async () => {
    const f = await longWorkFirm();
    const next = await polled(f);
    change(f.months, FIRM_A, CLIENT_1, MONTH, "waiting_approval", T1);
    expect((await next()).events[0].eventId).toBe((await next()).events[0].eventId);
  });

  it("tenant isolation: another firm's change and an unassigned client's change are never heard, even if the reader leaks", async () => {
    const f = await longWorkFirm();
    const next = await polled(f, PREPARER, "close.waiting_for_you");
    f.months.leak = true;
    change(f.months, FIRM_B, CLIENT_1, MONTH, "stopped", T1);
    change(f.months, FIRM_A, CLIENT_2, MONTH, "stopped", T1);
    expect((await next()).events).toEqual([]);
    change(f.months, FIRM_A, CLIENT_1, MONTH, "stopped", T2);
    expect((await next()).events.map((e: any) => e.data.clientId)).toEqual([CLIENT_1]);
  });

  it("a client argument outside the person's clients is refused, and a made-up cursor too", async () => {
    const f = await longWorkFirm();
    expect((await f.ask(PREPARER, "events/poll", { name: "close.waiting_for_you", arguments: { clientId: CLIENT_2 }, cursor: null })).error).toBeDefined();
    expect((await f.ask(PREPARER, "events/poll", { name: "close.waiting_for_you", cursor: "not-ours" })).error?.message).toMatch(/cursor/);
  });
});

describe("events by webhook", () => {
  const sub = (f: Awaited<ReturnType<typeof longWorkFirm>>, over: object = {}) =>
    f.ask(REVIEWER, "events/subscribe", { name: "close.ready_to_approve", arguments: {}, delivery: { mode: "webhook", url: URL_OK, secret: SECRET }, cursor: null, ttlMs: 3_600_000, ...over });
  const deps = (f: Awaited<ReturnType<typeof longWorkFirm>>, person: (u: string) => Promise<{ role: string; clients: string[] } | null>) => ({
    hooks: f.hooks, fetch: f.hook.fetch, now: () => Date.parse("2026-12-05T09:00:00.000Z"),
    transitions: async (p: any) => (await f.connection(REVIEWER).transitions!(p, 500)),
    person,
  });
  const asReviewer = async () => ({ role: "reviewer", clients: [CLIENT_1, CLIENT_2] });

  it("refuses an http callback, a callback that is a number, and a secret that is not whsec_", async () => {
    const f = await longWorkFirm();
    expect((await sub(f, { delivery: { url: "http://hooks.sample-app.dev/x", secret: SECRET } })).error).toBeDefined();
    expect((await sub(f, { delivery: { url: "https://10.0.0.1/x", secret: SECRET } })).error).toBeDefined();
    expect((await sub(f, { delivery: { url: URL_OK, secret: "plain" } })).error).toBeDefined();
    expect(f.hooks.all.size).toBe(0);
  });

  it("checks the endpoint first, and keeps nothing when it does not echo", async () => {
    const f = await longWorkFirm();
    f.hook.state.echo = false;
    expect((await sub(f)).error?.message).toMatch(/check/);
    expect(f.hooks.all.size).toBe(0);
    f.hook.state.echo = true;
    const r = (await sub(f)).result;
    expect(r.id).toMatch(/^sub_/);
    expect((await sub(f)).result.id).toBe(r.id);
    expect(f.hooks.all.size).toBe(1);
  });

  it("posts each new event once, signed with the app's secret, and only for the reviewer's clients", async () => {
    const f = await longWorkFirm();
    await sub(f);
    change(f.months, FIRM_A, CLIENT_1, MONTH, "waiting_approval", T1);
    expect(await deliverHooks(FIRM_A, deps(f, asReviewer))).toMatchObject({ posted: 1 });
    expect(await deliverHooks(FIRM_A, deps(f, asReviewer))).toMatchObject({ posted: 0 });
    const sent = f.hook.got.filter((g) => !g.body.type);
    expect(sent).toHaveLength(1);
    const h = sent[0]!.headers;
    expect(h["webhook-signature"]).toBe(await sign(SECRET, h["webhook-id"]!, Number(h["webhook-timestamp"]), JSON.stringify(sent[0]!.body)));
  });

  it("an endpoint that fails gets the same event again, under the same ID, and nothing after it is skipped", async () => {
    const f = await longWorkFirm();
    await sub(f);
    change(f.months, FIRM_A, CLIENT_1, MONTH, "waiting_approval", T1);
    f.hook.state.refuse = true;
    expect(await deliverHooks(FIRM_A, deps(f, asReviewer))).toMatchObject({ posted: 0, failed: 1 });
    f.hook.state.refuse = false;
    expect(await deliverHooks(FIRM_A, deps(f, asReviewer))).toMatchObject({ posted: 1 });
    const ids = f.hook.got.filter((g) => !g.body.type).map((g) => g.headers["webhook-id"]);
    expect(new Set(ids).size).toBe(1);
  });

  it("a reviewer removed or demoted is told the subscription ended, and it is removed", async () => {
    const f = await longWorkFirm();
    await sub(f);
    change(f.months, FIRM_A, CLIENT_1, MONTH, "waiting_approval", T1);
    expect(await deliverHooks(FIRM_A, deps(f, async () => ({ role: "preparer", clients: [CLIENT_1] })))).toMatchObject({ posted: 0, ended: 1 });
    expect(f.hook.got.at(-1)!.body.type).toBe("terminated");
    expect(f.hooks.all.size).toBe(0);
  });
});

// Assumed by Claude:
// - The made-up receiver stands in for ChatGPT's webhook endpoint, which no app has registered with us live yet.
