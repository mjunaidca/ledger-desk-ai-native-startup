// Step 29: a firm's own software (docs/platform-policy.md, sections 5 and 6). Written before the code.
import { describe, expect, it } from "vitest";
import { sign } from "../../src/mcp/webhooks";
import { memoryApiKeys } from "../../src/platform/api-keys";
import { deliverCloseReady } from "../../src/platform/webhook";
import { FIRM_A, FIRM_B, person } from "./kit";

const OWNER_A = person(FIRM_A, "owner");
const OWNER_B = person(FIRM_B, "owner");
async function keys(perMinute = 60) {
  let now = Date.parse("2026-12-21T12:00:00Z");
  const k = memoryApiKeys(() => now, perMinute);
  const make = async (role: "viewer" | "preparer" = "viewer") => {
    const r = await k.create(OWNER_A, { name: "month-end script", scope: role, clientIds: ["client-1"] });
    if (!r.ok) throw new Error(r.reason);
    return r;
  };
  return { k, make, later: (ms: number) => void (now += ms) };
}
const READ = { clientId: "client-1", tool: "month_status" };

describe("a company key", () => {
  it("reads its own firm's client", async () => {
    const { k, make } = await keys();
    expect(await k.check((await make()).key, READ)).toMatchObject({ ok: true, firmId: FIRM_A });
  });
  it("of firm A gets nothing from firm B, or from a client it does not name", async () => {
    const { k, make } = await keys();
    const { key } = await make();
    expect(await k.check(key, { ...READ, firmId: FIRM_B })).toMatchObject({ ok: false, status: 403 });
    expect(await k.check(key, { ...READ, clientId: "client-2" })).toMatchObject({ ok: false, status: 403 });
  });
  it("nobody made is refused", async () => {
    const { k, make } = await keys();
    await make();
    expect(await k.check("ldk_made-up", READ)).toMatchObject({ ok: false, status: 401 });
  });
  it("cancelled is refused at once, and only its own firm can cancel it", async () => {
    const { k, make } = await keys();
    const { id, key } = await make();
    expect(await k.revoke(OWNER_B, id)).toBe(false);
    expect((await k.check(key, READ)).ok).toBe(true);
    expect(await k.revoke(OWNER_A, id)).toBe(true);
    expect(await k.check(key, READ)).toMatchObject({ ok: false, status: 401 });
  });
  it("of a viewer cannot draft; of a preparer can", async () => {
    const { k, make } = await keys();
    const draft = { clientId: "client-1", tool: "draft_entry" };
    expect(await k.check((await make("viewer")).key, draft)).toMatchObject({ ok: false, status: 403 });
    expect((await k.check((await make("preparer")).key, draft)).ok).toBe(true);
  });
  it.each(["reviewer", "owner", "admin", "client"] as const)("cannot be made with the role %s", async (role) => {
    const { k } = await keys();
    expect((await k.create(OWNER_A, { name: "x", scope: role, clientIds: ["client-1"] })).ok).toBe(false);
  });
  it("is made only by the firm's owner", async () => {
    const { k } = await keys();
    expect((await k.create(person(FIRM_A, "reviewer"), { name: "x", scope: "viewer", clientIds: ["client-1"] })).ok).toBe(false);
  });
  it("is never kept as written", async () => {
    const { k, make } = await keys();
    const { key } = await make();
    expect(JSON.stringify(k.rows())).not.toContain(key);
  });
  it("past its calls for the minute is told to wait, then works again", async () => {
    const { k, make, later } = await keys(2);
    const { key } = await make();
    await k.check(key, READ);
    await k.check(key, READ);
    expect(await k.check(key, READ)).toMatchObject({ ok: false, status: 429 });
    later(60_000);
    expect((await k.check(key, READ)).ok).toBe(true);
  });
});

describe("close.ready", () => {
  // Made at run time, so no secret-shaped text is in the file.
  const secret = `whsec_${btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))}`;
  const event = { firmId: FIRM_A, clientId: "client-1", month: "2026-11", url: "https://hooks.example.com/ledger", secret };
  const NOW = Date.parse("2026-12-21T12:00:00Z");
  /** A customer's own receiver: checks the signature, and acts once per ID. Its first answer can be lost. */
  function receiver(loseFirstAnswer = false) {
    const seen = new Set<string>();
    const got = { posts: 0, actions: 0, signed: [] as boolean[], bodies: [] as string[] };
    const fetch = async (_url: string, init: RequestInit) => {
      const h = new Headers(init.headers);
      const id = h.get("webhook-id") ?? "";
      const body = String(init.body);
      got.posts += 1;
      got.bodies.push(body);
      got.signed.push(h.get("webhook-signature") === (await sign(secret, id, Number(h.get("webhook-timestamp")), body)));
      if (!seen.has(id)) { seen.add(id); got.actions += 1; }
      return new Response(null, { status: loseFirstAnswer && got.posts === 1 ? 500 : 200 });
    };
    return { got, fetch };
  }
  it("is signed with the firm's own secret", async () => {
    const r = receiver();
    await deliverCloseReady(r.fetch, event, NOW);
    expect(r.got.signed).toEqual([true]);
  });
  it("sent again after a lost answer, is acted on once", async () => {
    const r = receiver(true);
    expect(await deliverCloseReady(r.fetch, event, NOW)).toBe(false);
    expect(await deliverCloseReady(r.fetch, event, NOW + 60_000)).toBe(true);
    expect([r.got.posts, r.got.actions]).toEqual([2, 1]);
  });
  it("names the client and month, and carries no amount", async () => {
    const r = receiver();
    await deliverCloseReady(r.fetch, event, NOW);
    expect(JSON.parse(r.got.bodies[0]!)).toMatchObject({ type: "close.ready", data: { clientId: "client-1", month: "2026-11" } });
    expect(r.got.bodies[0]).not.toMatch(/amount|\d+\.\d{2}/);
  });
});

// Assumed by Claude:
// - The receiver here is a stand-in for a customer's software that drops an ID it has seen, as Standard Webhooks asks.
// - A key that names another firm or client is told 403, and an unknown or cancelled key 401.
