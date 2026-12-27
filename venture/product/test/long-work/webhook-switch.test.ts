// Step 45: one switch for every webhook the product sends (WEBHOOKS, src/mcp/webhooks.ts). Off: nothing is posted, no address
// is taken, and the AI app is told so in words. What was kept can still be ended. Made-up firm, people and addresses.
import { describe, expect, it } from "vitest";
import { deliverHooksIn, deliverReadyIn } from "../../src/mcp/deliver-in";
import { webhooksOn } from "../../src/mcp/webhooks";
import { FIRM_A, REVIEWER } from "../kit";
import { longWorkFirm, rpc } from "./kit";
import config from "../../cloudflare.config.ts?raw";

const SECRET = `whsec_${btoa(String.fromCharCode(...new Uint8Array(32).fill(9)))}`;
const ARGS = { name: "close.ready_to_approve", arguments: {}, delivery: { mode: "webhook", url: "https://hooks.sample-app.dev/in", secret: SECRET } };

/** An environment whose coordinator says when a delivery round asks it for its addresses. */
function world(WEBHOOKS?: string) {
  const asked: string[] = [];
  const co = { hookList: async () => (asked.push("ai app"), []), readyList: async () => (asked.push("firm's own"), []) };
  return { asked, env: { WEBHOOKS, RECORDS_DB: { connectionString: "postgres://nobody@127.0.0.1:1/none" }, COORDINATOR: { idFromName: (n: string) => n, get: () => co } } as unknown as Env };
}

describe("sending webhooks", () => {
  it.each([undefined, "", "off", "ON", "true", " on"])("set to %j, no delivery round begins", async (set) => {
    const w = world(set);
    expect(webhooksOn({ WEBHOOKS: set })).toBe(false);
    await deliverHooksIn(w.env, FIRM_A);
    await deliverReadyIn(w.env, FIRM_A);
    expect(w.asked).toEqual([]);
  });
  it("set to on, both rounds look for their addresses", async () => {
    const w = world("on");
    await deliverHooksIn(w.env, FIRM_A);
    await deliverReadyIn(w.env, FIRM_A);
    expect(w.asked).toEqual(["ai app", "firm's own"]);
  });
});

describe("the settings a deploy carries", () => {
  // Turning one on is a decision with its own sign-off, listed in docs/deploy.md. This test is changed with that sign-off, never before.
  // Webhooks changed on 27 December 2026, with the founder's yes to line 3 there: staging may show them for one deploy, by name.
  // test/learning/tools-in-use.node.ts runs the deploy file and shows that production always carries off.
  it("webhooks are on only where a staging deploy names them, and moving a booked entry by chat is off everywhere", () => {
    expect(config.match(/\bWEBHOOKS: .*/g)).toEqual(['WEBHOOKS: onFor("webhooks"),']);
    expect(config).toContain('CHAT_CORRECTION: bindings.text("off"),');
  });
});

describe("an AI app that asks for a webhook while they are off", () => {
  it.each([["off", { webhooks: false }], ["not set", { webhooks: undefined }]])("%s: is told so, is not posted to, and nothing is kept", async (_n, over) => {
    const f = await longWorkFirm();
    const c = { ...f.connection(REVIEWER), ...over };
    const r = await rpc(c, "events/subscribe", { ...ARGS, cursor: null });
    expect(r.error?.message).toMatch(/webhooks are not switched on yet.*was not added.*events\/poll/);
    expect(f.hook.got).toEqual([]);
    expect(f.hooks.all.size).toBe(0);
  });
  it("the events say poll only, and polling still works", async () => {
    const f = await longWorkFirm();
    const c = { ...f.connection(REVIEWER), webhooks: false };
    const list = await rpc(c, "events/list", {});
    expect(list.result.events.map((e: { delivery: string[] }) => e.delivery)).toEqual(list.result.events.map(() => ["poll"]));
    expect(list.result.events.length).toBeGreaterThan(0);
    expect((await rpc(c, "events/poll", { name: ARGS.name, arguments: {}, cursor: null })).error).toBeUndefined();
    expect((await rpc(f.connection(REVIEWER), "events/list", {})).result.events[0].delivery).toEqual(["poll", "webhook"]);
  });
  it("a subscription kept from before can still be ended", async () => {
    const f = await longWorkFirm();
    await rpc(f.connection(REVIEWER), "events/subscribe", { ...ARGS, cursor: null });
    expect(f.hooks.all.size).toBe(1);
    expect((await rpc({ ...f.connection(REVIEWER), webhooks: false }, "events/unsubscribe", ARGS)).error).toBeUndefined();
    expect(f.hooks.all.size).toBe(0);
  });
});

// Assumed by Claude: a delivery round that never asks for its addresses posts nothing, because it has nowhere to post.
