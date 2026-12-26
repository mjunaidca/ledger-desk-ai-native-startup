// Step 45: "month.ready_to_sign", the signed message that tells one client's accountant that a month waits for a
// signature. Written before the code. The accountant's address may hear about the clients it was added for and no
// other: not another client of the same firm, and nothing of another firm.
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import type { Position, Transition } from "../../src/mcp/events";
import { sign } from "../../src/mcp/webhooks";
import { readyHooksOf } from "../../src/mcp/deliver-in";
import { deliverReady, READY_TO_SIGN, READY_TO_SIGN_VERSION, type ReadyHook } from "../../src/platform/webhook";

const FIRM_A = "firm-a-ready";
const FIRM_B = "firm-b-ready";
const [ONE, TWO, THEIRS] = ["client-1", "client-2", "client-of-b"];
const NOW = Date.parse("2026-12-05T12:00:00.000Z");
/** Made at run time, so no secret-shaped text is in this file. */
const newSecret = () => `whsec_${btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))}`;
const change = (minute: number, toState: Transition["toState"], clientId = ONE, step = minute): Transition => ({ workflowId: `close-${clientId}`, clientId, month: "2026-11", step, toState, at: new Date(Date.parse("2026-12-05T08:00:00.000Z") + minute * 60_000).toISOString(), matterId: `m-${clientId}` });
const hook = (id: string, tells?: ReadyHook["tells"]): ReadyHook => ({ id, url: `https://${id}.example.com/hook`, secret: newSecret(), by: "u-owner", madeAt: "2026-12-01T00:00:00.000Z", after: null, ...(tells ? { tells } : {}) });
const forClients = (...clientIds: string[]): ReadyHook["tells"] => ({ event: READY_TO_SIGN, clientIds });

/** A firm's own coordinator, the real Durable Object, and its months. Each test takes firms of its own. */
let n = 0;
function firm(name: string, rows: Transition[]) {
  const firmId = `${name}-${(n += 1)}`;
  const store = readyHooksOf(env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:${firmId}`)));
  const got: Array<{ url: string; id: string; body: { type: string; version?: number; data: Record<string, unknown> }; headers: Headers; raw: string }> = [];
  let status = 200;
  const round = () =>
    deliverReady(firmId, {
      hooks: store,
      now: () => NOW,
      transitions: async (p: Position | null) => rows.filter((r) => !p || r.at > p.at),
      fetch: async (url, init) => {
        const headers = new Headers(init.headers);
        got.push({ url, id: headers.get("webhook-id")!, body: JSON.parse(String(init.body)), headers, raw: String(init.body) });
        return new Response(null, { status });
      },
    });
  return { firmId, store, got, rows, round, answer: (s: number) => void (status = s) };
}

describe("month.ready_to_sign", () => {
  it("tells an accountant's address about its own client's month, when it waits for a signature and at no other change", async () => {
    const a = firm(FIRM_A, [change(1, "started"), change(2, "waiting_approval"), change(3, "waiting_signature"), change(4, "finished")]);
    await a.store.put(a.firmId, hook("accountant", forClients(ONE)));
    expect(await a.round()).toMatchObject({ posted: 1, failed: 0 });
    expect(a.got).toHaveLength(1);
    expect(a.got[0]!.body).toEqual({ type: READY_TO_SIGN, version: READY_TO_SIGN_VERSION, data: { clientId: ONE, month: "2026-11", at: change(3, "started").at, link: `/api/v1/months/${ONE}/2026-11` } });
  });

  it("the same address registered twice at the same moment is kept once, and gets one message", async () => {
    const a = firm(FIRM_A, [change(1, "waiting_signature")]);
    const twice = await Promise.all([a.store.put(a.firmId, hook("accountant", forClients(ONE))), a.store.put(a.firmId, { ...hook("accountant", forClients(ONE)), id: "again" })]);
    expect(twice.sort()).toEqual([false, true]);
    expect(await a.round()).toMatchObject({ posted: 1, failed: 0 });
    expect(a.got).toHaveLength(1);
  });

  it("an address removed while a round is under way gets no further message", async () => {
    const a = firm(FIRM_A, [change(1, "waiting_signature"), change(5, "waiting_signature")]);
    await a.store.put(a.firmId, hook("accountant", forClients(ONE)));
    // The owner removes it while the round is reading the firm's changes, after it read the address.
    const read = a.rows.filter.bind(a.rows);
    let removed: Promise<void> | undefined;
    a.rows.filter = ((f: never) => { removed ??= a.store.drop(a.firmId, "accountant"); return read(f); }) as never;
    expect(await a.round()).toMatchObject({ posted: 0, failed: 0, busy: 0 });
    await removed;
    expect(a.got).toEqual([]);
  });

  it("never tells it about another client of the same firm", async () => {
    const a = firm(FIRM_A, [change(1, "waiting_signature", TWO), change(2, "finished", TWO), change(3, "waiting_signature", ONE)]);
    await a.store.put(a.firmId, hook("accountant", forClients(ONE)));
    await a.round();
    expect(a.got.map((g) => g.body.data.clientId)).toEqual([ONE]);
    expect(a.got.map((g) => g.raw).join("")).not.toContain(TWO);
  });

  it("never tells one firm's address about another firm's month, even when it names that client", async () => {
    const a = firm(FIRM_A, [change(1, "waiting_signature", ONE)]);
    const b = firm(FIRM_B, [change(1, "waiting_signature", THEIRS)]);
    await a.store.put(a.firmId, hook("accountant-a", forClients(ONE, THEIRS)));
    await b.store.put(b.firmId, hook("accountant-b", forClients(THEIRS)));
    await a.round();
    await b.round();
    expect(a.got.map((g) => [g.url, g.body.data.clientId])).toEqual([["https://accountant-a.example.com/hook", ONE]]);
    expect(b.got.map((g) => [g.url, g.body.data.clientId])).toEqual([["https://accountant-b.example.com/hook", THEIRS]]);
    // That one firm's coordinator refuses every call in another firm's name is proven in coordinator.test.ts.
  });

  it("is signed with that address's own secret, so no other address's secret fits", async () => {
    const a = firm(FIRM_A, [change(1, "waiting_signature")]);
    const [mine, other] = [hook("accountant", forClients(ONE)), hook("another", forClients(TWO))];
    await a.store.put(a.firmId, mine);
    await a.store.put(a.firmId, other);
    await a.round();
    const [g] = a.got;
    const signedWith = (secret: string) => sign(secret, g!.id, Number(g!.headers.get("webhook-timestamp")), g!.raw);
    expect(g!.headers.get("webhook-signature")).toBe(await signedWith(mine.secret));
    expect(g!.headers.get("webhook-signature")).not.toBe(await signedWith(other.secret));
  });

  it("comes again with the same ID after a failure, and once only when it was taken", async () => {
    const a = firm(FIRM_A, [change(1, "waiting_signature")]);
    await a.store.put(a.firmId, hook("accountant", forClients(ONE)));
    a.answer(500);
    expect(await a.round()).toMatchObject({ posted: 0, failed: 1 });
    a.answer(200);
    expect(await a.round()).toMatchObject({ posted: 1, failed: 0 });
    expect(await a.round()).toMatchObject({ posted: 0, failed: 0 });
    expect(a.got).toHaveLength(2);
    expect(new Set(a.got.map((g) => g.id)).size).toBe(1);
  });

  it("tells a month that waits for a signature a second time as a new message, because it needs a person again", async () => {
    const a = firm(FIRM_A, [change(1, "waiting_signature"), change(2, "stopped"), change(3, "waiting_signature")]);
    await a.store.put(a.firmId, hook("accountant", forClients(ONE)));
    await a.round();
    expect(a.got).toHaveLength(2);
    expect(new Set(a.got.map((g) => g.id)).size).toBe(2);
  });

  it("leaves the firm's own close.ready address as it was: every client, when signed, the same body", async () => {
    const a = firm(FIRM_A, [change(1, "waiting_signature"), change(2, "finished"), change(3, "finished", TWO)]);
    await a.store.put(a.firmId, hook("firm"));
    await a.round();
    expect(a.got.map((g) => g.body)).toEqual([ONE, TWO].map((c) => ({ type: "close.ready", data: { clientId: c, month: "2026-11", link: `/api/v1/months/${c}/2026-11` } })));
  });

  it("carries no amount, no name and no firm", async () => {
    const a = firm(FIRM_A, [change(1, "waiting_signature")]);
    await a.store.put(a.firmId, hook("accountant", forClients(ONE)));
    await a.round();
    expect(a.got[0]!.raw).not.toMatch(/amount|\d+\.\d{2}\b/);
    expect(a.got[0]!.raw).not.toContain(a.firmId);
  });

  it("is kept where the Worker released before this step never looks, so going back a release cannot send it the whole firm's months", async () => {
    const a = firm(FIRM_A, []);
    await a.store.put(a.firmId, hook("firm"));
    await a.store.put(a.firmId, hook("accountant", forClients(ONE)));
    const { runInDurableObject } = await import("cloudflare:test");
    const keys = await runInDurableObject(env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:${a.firmId}`)), (_i, state) => [...state.storage.kv.list({ prefix: "ready:" })].map(([k]) => k));
    expect(keys).toEqual(["ready:firm"]);
    expect((await a.store.list(a.firmId)).map((h) => h.id).sort()).toEqual(["accountant", "firm"]);
    await a.store.drop(a.firmId, "accountant");
    expect((await a.store.list(a.firmId)).map((h) => h.id)).toEqual(["firm"]);
  });
});

// Assumed by Claude:
// - "Ready to sign" is the case file's waiting_signature state: the entries are in the books, the workpapers are not yet signed.
// - The receiver is a stand-in for the accountant's own software. No real accountant's address was used.
