// Step 23: webhook delivery through the firm's own coordinator (the real Durable Object, its storage), end to end:
// subscribe on the connector, a month change, the queue's nudge runs delivery, the receiver checks the signature.
// A second firm's coordinator holds none of the first firm's subscriptions. Made-up firms, people and endpoints.
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { hooksOf } from "../../src/mcp/deliver-in";
import { deliverHooks, sign } from "../../src/mcp/webhooks";
import { CLIENT_1, FIRM_A, FIRM_B, MONTH, REVIEWER } from "../kit";
import { change, longWorkFirm, rpc } from "./kit";

const SECRET = `whsec_${btoa(String.fromCharCode(...new Uint8Array(32).fill(9)))}`;
const coordinator = (firmId: string) => env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:${firmId}`));

describe("webhooks kept in the firm's coordinator", () => {
  it("subscribe, change, deliver: one signed post the receiver can verify; nothing in another firm's coordinator", async () => {
    const f = await longWorkFirm();
    const hooks = hooksOf(coordinator(FIRM_A));
    const c = { ...f.connection(REVIEWER), hooks };
    const sub = await rpc(c, "events/subscribe", { name: "close.ready_to_approve", arguments: {}, delivery: { mode: "webhook", url: "https://hooks.sample-app.dev/in", secret: SECRET }, cursor: null, ttlMs: 3_600_000 });
    expect(sub.error).toBeUndefined();
    expect(await hooks.list(FIRM_A)).toHaveLength(1);
    expect(await hooksOf(coordinator(FIRM_B)).list(FIRM_B)).toEqual([]);

    change(f.months, FIRM_A, CLIENT_1, MONTH, "waiting_approval", "2026-12-05T08:10:00.000Z");
    const deps = { hooks, fetch: f.hook.fetch, now: () => Date.parse("2026-12-05T09:00:00.000Z"), transitions: (p: any) => c.transitions!(p, 200), person: async () => ({ roles: ["reviewer" as const], clients: [CLIENT_1] }) };
    expect(await deliverHooks(FIRM_A, deps)).toMatchObject({ posted: 1, failed: 0 });
    // Run again, as a retried queue message would: nothing is posted twice.
    expect(await deliverHooks(FIRM_A, deps)).toMatchObject({ posted: 0 });

    const post = f.hook.got.filter((g) => !g.body.type);
    expect(post).toHaveLength(1);
    const h = post[0]!.headers;
    expect(h["x-mcp-subscription-id"]).toBe(sub.result.id);
    expect(h["webhook-signature"]).toBe(await sign(SECRET, h["webhook-id"]!, Number(h["webhook-timestamp"]), JSON.stringify(post[0]!.body)));
    expect(post[0]!.body.data).toMatchObject({ clientId: CLIENT_1, month: MONTH, state: "waiting_approval" });
  });

  it("step 24, F-15: the real coordinator lets one round hold a subscription, until it lets go or its time is up", async () => {
    const hooks = hooksOf(coordinator("firm-held"));
    const got = await Promise.all(Array.from({ length: 8 }, (_, i) => hooks.claim("firm-held", "sub_1", `round-${i}`, 1_000, 31_000)));
    expect(got.filter(Boolean)).toHaveLength(1);
    const holder = `round-${got.indexOf(true)}`;
    expect(await hooks.claim("firm-held", "sub_1", holder, 5_000, 35_000)).toBe(true);
    await hooks.release("firm-held", "sub_1", "someone-else");
    expect(await hooks.claim("firm-held", "sub_1", "next", 34_999, 60_000)).toBe(false);
    expect(await hooks.claim("firm-held", "sub_1", "next", 35_000, 60_000)).toBe(true);
    await hooks.release("firm-held", "sub_1", "next");
    expect(await hooks.claim("firm-held", "sub_1", "last", 35_001, 60_000)).toBe(true);
    expect(await hooks.list("firm-held")).toEqual([]);
  });

  it("unsubscribe removes it from the coordinator", async () => {
    const f = await longWorkFirm();
    const hooks = hooksOf(coordinator("firm-unsub"));
    const c = { ...f.connection(REVIEWER), person: { ...f.connection(REVIEWER).person, firmId: "firm-unsub" }, hooks };
    const args = { name: "close.ready_to_approve", arguments: {}, delivery: { mode: "webhook", url: "https://hooks.sample-app.dev/in", secret: SECRET } };
    await rpc(c, "events/subscribe", { ...args, cursor: null });
    expect(await hooks.list("firm-unsub")).toHaveLength(1);
    await rpc(c, "events/unsubscribe", args);
    expect(await hooks.list("firm-unsub")).toEqual([]);
  });
});

// Assumed by Claude:
// - The coordinator's storage in the test runtime behaves as it does on Cloudflare for one object at a time.
