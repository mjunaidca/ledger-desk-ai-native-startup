// Step 29: the owner's own page for company keys and webhook addresses, and pausing the worker. Better Auth runs for
// real (memory adapter); the passkey is a stand-in that takes only a touch made for that person and that act.
import { describe, expect, it } from "vitest";
import { companyApi, makeKeyPurpose } from "../../src/api/company";
import { resolveCaller } from "../../src/auth/tenant";
import { memoryApiKeys } from "../../src/platform/api-keys";
import type { ReadyHook } from "../../src/platform/webhook";
import { type AuthWorld, authWorld, BASE } from "../tenant/auth-kit";

type Person = Awaited<ReturnType<AuthWorld["person"]>>;
async function setUp(webhooks: boolean | null = true) {
  const a = await authWorld();
  const [olu, ana, pat, bri] = [await a.person("Olu"), await a.person("Ana"), await a.person("Pat"), await a.person("Bri")];
  const firmA = await a.firm(olu.headers, "Firm A");
  await a.join(olu.headers, firmA, ana, "reviewer");
  await a.join(olu.headers, firmA, pat, "preparer");
  const firmB = await a.firm(bri.headers, "Firm B");
  const keys = memoryApiKeys(() => Date.now(), 60);
  const hooks = new Map<string, ReadyHook[]>();
  const worker: unknown[] = [];
  const noted: string[] = [];
  const posted: string[] = [];
  let logDown = false;
  let echoes = true;
  const api = companyApi({
    origin: BASE,
    caller: (h) => resolveCaller(a.auth, h, a.store),
    keys,
    clients: async () => ["client-1", "client-2"],
    stepUp: { begin: async (_u, purpose) => ({ ok: true, options: { challenge: purpose } as never }), finish: async (u, purpose, touch) => (touch === `touched:${u}:${purpose}` ? { ok: true } : { ok: false, reason: "not_verified" }) },
    ...(webhooks === null ? {} : { webhooks }),
    hooks: (firmId) => ({ list: async () => hooks.get(firmId) ?? [], put: async (h) => Boolean(hooks.set(firmId, [...(hooks.get(firmId) ?? []), h])), drop: async (id: string) => void hooks.set(firmId, (hooks.get(firmId) ?? []).filter((h) => h.id !== id)) }),
    newest: async () => ({ at: "2026-12-01T00:00:00.000Z", matterId: "m", step: 3 }),
    fetch: async (u, init) => (posted.push(u), Response.json({ challenge: echoes ? (JSON.parse(String(init.body)) as { challenge: string }).challenge : "no" })),
    now: () => Date.now(),
    noted: async (firmId, who, what, about) => { if (logDown && what === "webhook_added") throw new Error("the log is down"); noted.push([firmId, who, what, about].join("/")); },
    worker: (firmId) => ({ states: async () => ({ worker: "active", chat: "active", month: "active" }), set: async (by, state, place) => (worker.push([firmId, by, state, place]), { allow: true }) }),
  });
  const call = async (method: string, path: string, who: Person | null, body?: unknown, origin = BASE) => {
    const headers = new Headers(method === "GET" ? {} : { origin });
    if (who) headers.set("cookie", who.headers.get("cookie") ?? "");
    const res = (await api.handle(new Request(`${BASE}${path}`, { method, headers, ...(body === undefined ? {} : { body: JSON.stringify(body) }) })))!;
    return { status: res.status, body: (await res.json()) as Record<string, any> };
  };
  const ask = (who: Person, firmId: string, over = {}) => ({ name: "month-end script", scope: "viewer", clientIds: ["client-1"], touch: `touched:${who.userId}:${makeKeyPurpose(firmId)}`, ...over });
  return { olu, ana, pat, bri, firmA, firmB, keys, call, ask, worker, noted, posted, hooks, quiet: () => void (echoes = false), logDown: () => void (logDown = true) };
}

describe("company keys on the owner's page", () => {
  it("the owner makes one with a passkey touch, sees it once, and the list never shows it again", async () => {
    const s = await setUp();
    const made = await s.call("POST", "/api/v1/keys", s.olu, s.ask(s.olu, s.firmA));
    expect(made.status).toBe(201);
    expect(made.body.key).toMatch(/^ldk_/);
    const list = await s.call("GET", "/api/v1/keys", s.olu);
    expect(list.body).toMatchObject({ clients: ["client-1", "client-2"], keys: [{ id: made.body.id, name: "month-end script", scope: "viewer", clientIds: ["client-1"], cancelled: false }] });
    expect(JSON.stringify(list.body)).not.toContain(made.body.key);
    expect((await s.call("GET", "/api/v1/keys", s.bri)).body.keys).toEqual([]);
    expect((await s.call("POST", `/api/v1/keys/${made.body.id}/cancel`, s.bri)).status).toBe(404);
    expect((await s.call("POST", `/api/v1/keys/${made.body.id}/cancel`, s.olu)).status).toBe(200);
    expect(await s.keys.check(made.body.key, { clientId: "client-1", tool: "month_status" })).toMatchObject({ status: 401 });
  });
  it("without the touch, or with a touch for another firm, no key is made", async () => {
    const s = await setUp();
    for (const touch of [undefined, `touched:${s.olu.userId}:${makeKeyPurpose(s.firmB)}`]) expect((await s.call("POST", "/api/v1/keys", s.olu, s.ask(s.olu, s.firmA, { touch }))).status).toBe(403);
    expect(s.keys.rows()).toEqual([]);
  });
  it("nobody but the owner sees, makes or cancels one, and a press from another website does nothing", async () => {
    const s = await setUp();
    for (const who of [s.ana, s.pat]) {
      expect((await s.call("GET", "/api/v1/keys", who)).status).toBe(403);
      expect((await s.call("POST", "/api/v1/keys", who, s.ask(who, s.firmA))).status).toBe(403);
      expect((await s.call("GET", "/api/v1/webhooks", who)).status).toBe(403);
    }
    expect((await s.call("GET", "/api/v1/keys", null)).status).toBe(401);
    expect((await s.call("POST", "/api/v1/keys", s.olu, s.ask(s.olu, s.firmA), "https://elsewhere.example")).status).toBe(403);
    expect(s.keys.rows()).toEqual([]);
  });
  it("a reviewer's scope is refused", async () => {
    const s = await setUp();
    expect((await s.call("POST", "/api/v1/keys", s.olu, s.ask(s.olu, s.firmA, { scope: "reviewer" }))).status).toBe(400);
  });
});

describe("webhook addresses on the owner's page", () => {
  it("keeps one that answers, shows its signing secret once, and starts from now", async () => {
    const s = await setUp();
    const made = await s.call("POST", "/api/v1/webhooks", s.olu, { url: "https://hooks.example.com/ledger" });
    expect(made.status).toBe(201);
    expect(made.body.secret).toMatch(/^whsec_/);
    const list = await s.call("GET", "/api/v1/webhooks", s.olu);
    expect(list.body.webhooks).toMatchObject([{ id: made.body.id, url: "https://hooks.example.com/ledger", event: "close.ready" }]);
    expect(JSON.stringify(list.body)).not.toContain(made.body.secret);
    expect((await s.call("GET", "/api/v1/webhooks", s.bri)).body.webhooks).toEqual([]);
    expect((await s.call("POST", `/api/v1/webhooks/${made.body.id}/remove`, s.olu)).status).toBe(200);
    expect((await s.call("GET", "/api/v1/webhooks", s.olu)).body.webhooks).toEqual([]);
  });
  it("keeps who added or removed an address in the firm's log, by its host only, and adds none when that can't be kept (step 33)", async () => {
    const s = await setUp();
    const made = await s.call("POST", "/api/v1/webhooks", s.olu, { url: "https://hooks.example.com/ledger?token=hidden" });
    await s.call("POST", `/api/v1/webhooks/${made.body.id}/remove`, s.olu);
    expect(s.noted).toEqual([`${s.firmA}/${s.olu.userId}/webhook_added/hooks.example.com`, `${s.firmA}/${s.olu.userId}/webhook_removed/hooks.example.com`]);
    s.logDown();
    expect((await s.call("POST", "/api/v1/webhooks", s.olu, { url: "https://hooks.example.com/two" })).status).toBe(503);
    expect((await s.call("GET", "/api/v1/webhooks", s.olu)).body.webhooks).toEqual([]);
  });
  it("adds an address for one client's accountant, told when that client's month is ready to sign (step 45)", async () => {
    const s = await setUp();
    const url = "https://accountant.example.com/ledger";
    const add = (who: Person, body: object) => s.call("POST", "/api/v1/webhooks", who, { url, ...body });
    const made = await add(s.olu, { event: "month.ready_to_sign", clientIds: ["client-1"] });
    expect(made.status).toBe(201);
    expect((await s.call("GET", "/api/v1/webhooks", s.olu)).body.webhooks).toMatchObject([{ id: made.body.id, url, event: "month.ready_to_sign", clientIds: ["client-1"] }]);
    // It names its clients, each one of this firm's. Nothing is added otherwise.
    for (const clientIds of [undefined, [], ["client-9"], ["client-1", "client-9"], "client-1", [7]]) expect((await add(s.olu, { event: "month.ready_to_sign", clientIds })).status, JSON.stringify(clientIds)).toBe(400);
    // Clients with the firm's own event would be quietly ignored, so that is refused too, and so is an unknown event.
    expect((await add(s.olu, { clientIds: ["client-1"] })).status).toBe(400);
    expect((await add(s.olu, { event: "month.everything", clientIds: ["client-1"] })).status).toBe(400);
    expect((await add(s.pat, { event: "month.ready_to_sign", clientIds: ["client-1"] })).status).toBe(403);
    expect((await s.call("GET", "/api/v1/webhooks", s.olu)).body.webhooks).toHaveLength(1);
  });
  it("the same registration sent again, its first answer lost, adds nothing: one address and event is one subscription", async () => {
    const s = await setUp();
    const add = (body: object) => s.call("POST", "/api/v1/webhooks", s.olu, body);
    const ready = { event: "month.ready_to_sign", clientIds: ["client-1"] };
    const url = "https://hooks.example.com/ledger";
    expect((await add({ url, ...ready })).status).toBe(201);
    // The same address however it is written, and whichever clients are named the second time.
    for (const body of [{ url, ...ready }, { url: "https://HOOKS.example.com:443/ledger", ...ready }, { url: `${url}#again`, ...ready }, { url, ...ready, clientIds: ["client-1", "client-2"] }]) {
      const again = await add(body);
      expect(again.status, JSON.stringify(body)).toBe(409);
      expect(JSON.stringify(again.body)).not.toContain("whsec_");
    }
    expect((await s.call("GET", "/api/v1/webhooks", s.olu)).body.webhooks).toHaveLength(1);
    expect(s.noted).toHaveLength(1);
    // Another event, or another path, is another subscription.
    expect((await add({ url })).status).toBe(201);
    expect((await add({ url: `${url}/two`, ...ready })).status).toBe(201);
  });
  it("refuses an address that does not answer the check, or one inside a network", async () => {
    const s = await setUp();
    for (const url of ["http://hooks.example.com/x", "https://127.0.0.1/x", "https://localhost/x", "https://ledger.test/x", "not an address"]) expect((await s.call("POST", "/api/v1/webhooks", s.olu, { url })).status, url).toBe(400);
    s.quiet();
    expect((await s.call("POST", "/api/v1/webhooks", s.olu, { url: "https://hooks.example.com/ledger" })).status).toBe(400);
    expect((await s.call("GET", "/api/v1/webhooks", s.olu)).body.webhooks).toEqual([]);
  });
});

describe("webhooks switched off (step 45)", () => {
  const ADDRESS = "https://hooks.example.com/ledger";
  it.each([["off", false], ["not set", null]])("%s: adding an address is refused in words, nobody is posted to and nothing is kept", async (_n, on) => {
    const s = await setUp(on);
    for (const body of [{ url: ADDRESS }, { url: ADDRESS, event: "month.ready_to_sign", clientIds: ["client-1"] }]) {
      const r = await s.call("POST", "/api/v1/webhooks", s.olu, body);
      expect(r).toMatchObject({ status: 409, body: { error: expect.stringMatching(/webhooks are not switched on yet.*was not added.*nothing will be sent/) } });
    }
    expect(s.posted).toEqual([]);
    expect(s.noted).toEqual([]);
    expect((await s.call("GET", "/api/v1/webhooks", s.olu)).body).toEqual({ sending: false, webhooks: [] });
  });
  it("an address kept while they were on can still be seen and removed", async () => {
    const s = await setUp(false);
    s.hooks.set(s.firmA, [{ id: "h1", url: ADDRESS, secret: "made-up", by: s.olu.userId, madeAt: "2026-12-20T00:00:00.000Z", after: null, start: null }]);
    expect((await s.call("GET", "/api/v1/webhooks", s.olu)).body).toMatchObject({ sending: false, webhooks: [{ id: "h1", url: ADDRESS }] });
    expect((await s.call("POST", "/api/v1/webhooks/h1/remove", s.olu)).status).toBe(200);
    expect((await s.call("GET", "/api/v1/webhooks", s.olu)).body.webhooks).toEqual([]);
  });
  it("on: the owner's page is told that messages are sent", async () => {
    const s = await setUp();
    expect((await s.call("GET", "/api/v1/webhooks", s.olu)).body.sending).toBe(true);
  });
});

describe("pausing the worker from the page", () => {
  it("passes the session's firm and person on, and only the two moves a page may ask for", async () => {
    const s = await setUp();
    expect((await s.call("POST", "/api/v1/worker", s.pat, { place: "month", state: "suspended", firmId: s.firmB })).status).toBe(200);
    expect(s.worker).toEqual([[s.firmA, s.pat.userId, "suspended", "month"]]);
    expect((await s.call("POST", "/api/v1/worker", s.olu, { place: "month", state: "retired" })).status).toBe(400);
    expect((await s.call("GET", "/api/v1/worker", s.pat)).body).toMatchObject({ month: "active" });
    expect((await s.call("POST", "/api/v1/worker", null, { place: "month", state: "suspended" })).status).toBe(401);
  });
});

// Assumed by Claude: who may pause or let the worker go on is the coordinator's to check (governed-worker.test.ts), so here it always says yes.
