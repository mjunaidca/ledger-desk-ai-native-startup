// Step 29, instruction 6: the public API. A firm's own software calls the same tools as our chat and the connector, with
// a company key. The tools, the door and the role table are the real ones; the books and firms are made up.
import { describe, expect, it } from "vitest";
import OPENAPI from "../../docs/openapi.json";
import { API_TOOLS, publicApi } from "../../src/api/public";
import { openApi } from "../../src/api/openapi";
import { fakeAdapter } from "../../src/dsor/adapters";
import { createDoor } from "../../src/dsor/door";
import { memoryStore } from "../../src/dsor/store";
import type { Connection } from "../../src/mcp/server";
import { memoryApiKeys } from "../../src/platform/api-keys";
import { keyPerson, withCompanyKeys } from "../../src/platform/key-caller";
import type { Position, Transition } from "../../src/mcp/events";
import { deliverReady, READY_PAGE, type ReadyHook, type ReadyStore } from "../../src/platform/webhook";
import { TOOLS } from "../../src/tools/index";
import { draftArgs } from "../draft-kit";
import { booksSeed, CLIENT_1, CLIENT_2, FIRM_A, FIRM_B, firmSeed, LINK_SECRET, MONTH, NOW, RULES } from "../kit";
import { person } from "./kit";

const BASE = "https://ledger.test";
async function world(perMinute = 60) {
  const store = memoryStore();
  for (const f of [FIRM_A, FIRM_B]) {
    await store.seed(firmSeed(f));
    await store.saveDocument(f, CLIENT_1, { name: "receipt.png", mediaType: "image/png", sha256: "a".repeat(64) });
  }
  const fake = fakeAdapter([FIRM_A, FIRM_B].flatMap((firmId) => [CLIENT_1, CLIENT_2].map((clientId) => booksSeed({ firmId, clientId }))));
  const keys = memoryApiKeys(() => NOW.getTime(), perMinute);
  const reached: string[] = [];
  const started: unknown[] = [];
  const api = publicApi({
    check: keys.check,
    brief: async (key) => (reached.push(key.firmId), key.month === MONTH ? ({ matter: { state: "finished" }, waitingFor: null, facts: [{ kind: "claim", origin: "reported", body: { note: "SECRET NOTE", amount: "4242.42" } }], instructions: [] } as never) : null),
    connection: (use): Connection => {
      reached.push(use.firmId);
      const own = withCompanyKeys(store, async (firmId, keyId) => (firmId === use.firmId && keyId === use.keyId ? use : null));
      return {
        person: keyPerson(use), store: own, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, origin: BASE, now: () => NOW,
        door: createDoor({ store: own, adapterFor: () => fake, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW }),
        desk: (clientId, month) => ({ about: { firmId: use.firmId, clientId, month }, desk: { openLink: async () => null, openPages: async () => [], brief: async () => ({ matter: { state: "finished" }, waitingFor: null, facts: [{ kind: "claim", origin: "reported", body: { note: "SECRET NOTE", amount: "4242.42" } }], instructions: [] }) as never, takesEntries: async () => ({ ok: true }), entryArrived: async () => "told" } as never }),
        file: async () => null,
        startMonth: async (clientId, month) => (started.push([use.firmId, clientId, month]), { started: true, workflowId: "close-x" }),
        log: () => undefined,
      };
    },
  });
  const make = async (firmId: string, scope: "viewer" | "preparer", clientIds = [CLIENT_1]) => {
    const r = await keys.create(person(firmId, "owner"), { name: "script", scope, clientIds });
    if (!r.ok) throw new Error(r.reason);
    return r;
  };
  const call = async (method: string, path: string, key: string | null, body?: unknown, extra: Record<string, string> = {}) => {
    const res = await api.handle(new Request(`${BASE}${path}`, { method, headers: { ...(key ? { authorization: `Bearer ${key}` } : {}), ...extra }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }));
    return res ? { status: res.status, body: (await res.json()) as Record<string, any> } : null;
  };
  return { store, keys, make, call, reached, started };
}
const M = { clientId: CLIENT_1, month: MONTH };
const SHA = "a".repeat(64);
const RECEIPT = draftArgs(M, SHA, { vendor: "Northwind Supply (made up)", date: `${MONTH}-12`, total: "40.00", currency: "USD", account: "51000" });

describe("the public API", () => {
  it("gives a firm's software its finished month", async () => {
    const w = await world();
    const { key } = await w.make(FIRM_A, "viewer");
    expect(await w.call("GET", `/api/v1/months/${CLIENT_1}/${MONTH}`, key)).toMatchObject({ status: 200, body: { state: "finished" } });
    expect(new Set(w.reached)).toEqual(new Set([FIRM_A]));
  });
  it("a viewer's key never gets the case file's own records, only where the month stands and its balances", async () => {
    const w = await world();
    for (const scope of ["viewer", "preparer"] as const) {
      const { key } = await w.make(FIRM_A, scope);
      const r = await w.call("GET", `/api/v1/months/${CLIENT_1}/${MONTH}`, key);
      expect(r!.body).toMatchObject({ clientId: CLIENT_1, month: MONTH, state: "finished", status: expect.stringContaining(MONTH), balances: expect.any(String) });
      expect(JSON.stringify(r!.body)).not.toMatch(/SECRET NOTE|4242/);
    }
    const viewer = await w.make(FIRM_A, "viewer");
    expect(JSON.stringify((await w.call("POST", "/api/v1/tools/month_status", viewer.key, M))!.body)).not.toMatch(/SECRET NOTE|4242/);
  });
  it("input the tool cannot take is an error of the call (400), not an answer", async () => {
    const w = await world();
    const { key } = await w.make(FIRM_A, "viewer");
    expect(await w.call("POST", "/api/v1/tools/month_status", key, { clientId: CLIENT_1, month: "November" })).toMatchObject({ status: 400, body: { error: expect.stringContaining("month") } });
  });
  it("the same key gets nothing of another firm, whatever the call names", async () => {
    const w = await world();
    const { key } = await w.make(FIRM_A, "preparer");
    expect((await w.call("GET", `/api/v1/months/${CLIENT_1}/${MONTH}?firmId=${FIRM_B}`, key))?.status).toBe(200);
    expect((await w.call("POST", "/api/v1/tools/month_status", key, { ...M, firmId: FIRM_B }))?.status).toBe(403);
    await w.call("POST", "/api/v1/tools/month_status", key, M, { "x-firm-id": FIRM_B });
    expect(new Set(w.reached)).toEqual(new Set([FIRM_A]));
    expect((await w.call("POST", "/api/v1/tools/month_status", key, { ...M, clientId: CLIENT_2 }))?.status).toBe(403);
    expect((await w.call("GET", `/api/v1/months/${CLIENT_2}/${MONTH}`, key))?.status).toBe(403);
  });
  it("runs the shared tool itself, with its own words", async () => {
    const w = await world();
    const { key } = await w.make(FIRM_A, "viewer");
    const r = await w.call("POST", "/api/v1/tools/list_accounts", key, M);
    expect(r).toMatchObject({ status: 200, body: { status: "ok" } });
    expect(r!.body.returned).toContain("10100");
  });
  it("a viewer's key cannot draft or start a month; a preparer's can, and the entry says the key reported it", async () => {
    const w = await world();
    const viewer = await w.make(FIRM_A, "viewer");
    const preparer = await w.make(FIRM_A, "preparer");
    expect((await w.call("POST", "/api/v1/tools/draft_entry", viewer.key, RECEIPT))?.status).toBe(403);
    expect((await w.call("POST", "/api/v1/tools/start_month", viewer.key, M))?.status).toBe(403);
    expect(w.started).toEqual([]);
    expect((await w.call("POST", "/api/v1/tools/start_month", preparer.key, M))?.status).toBe(200);
    expect(w.started).toEqual([[FIRM_A, CLIENT_1, MONTH]]);
    const drafted = await w.call("POST", "/api/v1/tools/draft_entry", preparer.key, RECEIPT);
    expect(drafted).toMatchObject({ status: 200, body: { status: "ok" } });
    // The same call again is the same entry.
    await w.call("POST", "/api/v1/tools/draft_entry", preparer.key, RECEIPT);
    const made = await w.store.proposalsFor(FIRM_A, CLIENT_1, MONTH);
    expect(made).toHaveLength(1);
    expect(made[0]!.reportedBy).toBe(`key:${preparer.id}`);
    expect(await w.store.proposalsFor(FIRM_B, CLIENT_1, MONTH)).toEqual([]);
  });
  it("no key reaches a tool that approves, signs, hands out approval links or answers as a person", async () => {
    const w = await world();
    const { key } = await w.make(FIRM_A, "preparer");
    const open: string[] = API_TOOLS.map((t) => t.name);
    for (const t of TOOLS.filter((x) => !open.includes(x.name))) expect((await w.call("POST", `/api/v1/tools/${t.name}`, key, M))?.status, t.name).toBe(404);
    for (const t of ["approve", "sign_workpaper", "approval_links", "answer_question", "sign"]) expect(open).not.toContain(t);
    expect((await w.call("GET", `/api/v1/months/${CLIENT_1}/${MONTH}/approval-links`, key))?.status).toBe(404);
    expect((await w.call("POST", "/api/v1/keys", key, {}))?.status).toBe(404);
  });
  it("refuses a cancelled key, a made-up key, and a call past the minute's limit", async () => {
    const w = await world(2);
    const { id, key } = await w.make(FIRM_A, "viewer");
    const ask = () => w.call("GET", `/api/v1/months/${CLIENT_1}/${MONTH}`, key);
    expect([(await ask())?.status, (await ask())?.status, (await ask())?.status]).toEqual([200, 200, 429]);
    await w.keys.revoke(person(FIRM_A, "owner"), id);
    expect((await ask())?.status).toBe(401);
    expect((await w.call("GET", `/api/v1/months/${CLIENT_1}/${MONTH}`, "ldk_made-up"))?.status).toBe(401);
  });
  it("leaves a call with no company key to the rest of the site", async () => {
    const w = await world();
    expect(await w.call("GET", `/api/v1/months/${CLIENT_1}/${MONTH}`, null)).toBeNull();
  });
});

describe("openapi.json", () => {
  it("is what the tools say today: run `node scripts/openapi.mjs` after changing a tool", () => {
    expect(OPENAPI).toEqual(JSON.parse(JSON.stringify(openApi())));
  });
  it("has one address for each open tool, with the tool's own words and input, and none that names a firm", () => {
    const doc = openApi();
    for (const t of API_TOOLS) {
      const op = (doc.paths as Record<string, any>)[`/api/v1/tools/${t.name}`].post;
      expect(op.description).toContain(t.description);
      expect(Object.keys(op.requestBody.content["application/json"].schema.properties)).toContain("clientId");
    }
    expect(JSON.stringify(doc.paths)).not.toMatch(/"(firmId|firm_id|tenant|organizationId)"/);
  });
  it("is served to anyone, without a key", async () => {
    const w = await world();
    expect(await w.call("GET", "/api/v1/openapi.json", null)).toMatchObject({ status: 200, body: { openapi: "3.1.0" } });
  });
});

describe("close.ready, from the month's own changes", () => {
  const secret = `whsec_${btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))}`;
  const t = (step: number, toState: Transition["toState"], clientId = CLIENT_1): Transition => ({ workflowId: `close-${clientId}`, clientId, month: MONTH, step, toState, at: `2026-12-05T08:0${step}:00.000Z`, matterId: `m-${clientId}` });
  function hooks(...list: ReadyHook[]): ReadyStore & { all(): ReadyHook[] } {
    let held: string | null = null;
    const at = new Map(list.map((h) => [h.id, h]));
    return {
      list: async () => [...at.values()],
      drop: async (_f, id) => void at.delete(id),
      put: async (_f, h) => Boolean(at.set(h.id, h)),
      advance: async (_f, id, from, to, sent) => {
        const h = at.get(id);
        if (!h || JSON.stringify(h.after) !== JSON.stringify(from)) return false;
        at.set(id, { ...h, after: to, sent });
        return true;
      },
      claim: async (_f, _id, holder) => (held === null || held === holder ? ((held = holder), true) : false),
      release: async () => void (held = null),
      all: () => [...at.values()],
    };
  }
  const hook = (id: string): ReadyHook => ({ id, url: "https://hooks.example.com/ledger", secret, by: "u-owner", madeAt: "2026-12-01T00:00:00.000Z", after: null });
  const rows = [t(1, "started"), t(2, "waiting_signature"), t(3, "finished"), t(4, "stopped", CLIENT_2)];
  const after = (p: Position | null) => rows.filter((r) => !p || r.at > p.at);

  it("is posted once for a signed month and for no other change; after a failure the same message comes again", async () => {
    const h = hooks(hook("h1"));
    const ids: string[] = [];
    let down = true;
    const round = () => deliverReady(FIRM_A, { hooks: h, now: () => NOW.getTime(), transitions: async (p) => after(p), fetch: async (_u, init) => (ids.push(new Headers(init.headers).get("webhook-id")!), new Response(null, { status: down ? 500 : 200 })) });
    expect(await round()).toMatchObject({ posted: 0, failed: 1 });
    down = false;
    expect(await round()).toMatchObject({ posted: 1, failed: 0 });
    expect(await round()).toMatchObject({ posted: 0, failed: 0 });
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(1);
    expect(h.all()[0]!.after).toMatchObject({ step: 4 });
  });
  it("a month whose change was saved late, with an earlier time, is still told, and nothing is told twice", async () => {
    const h = hooks(hook("h1"));
    const known = [t(3, "finished")];
    const got: string[] = [];
    const round = () => deliverReady(FIRM_A, { hooks: h, now: () => NOW.getTime(), transitions: async (p) => known.filter((r) => !p || r.at > p.at), fetch: async (_u, init) => (got.push(JSON.parse(String(init.body)).data.clientId), new Response(null, { status: 200 })) });
    await round();
    known.unshift(t(2, "finished", CLIENT_2));
    await round();
    await round();
    expect(got).toEqual([CLIENT_1, CLIENT_2]);
  });
  it("a new address hears nothing from before it was added, and a long backlog is read to its end", async () => {
    const many = Array.from({ length: 450 }, (_, i): Transition => ({ ...t(1, i === 0 || i === 449 ? "finished" : "started", i ? CLIENT_2 : CLIENT_1), step: i, at: new Date(Date.parse("2026-12-05T08:00:00.000Z") + i * 1000).toISOString() }));
    const start = { at: many[0]!.at, matterId: many[0]!.matterId, step: 0 };
    const h = hooks({ ...hook("h1"), after: start, start });
    const got: string[] = [];
    await deliverReady(FIRM_A, { hooks: h, now: () => NOW.getTime(), transitions: async (p) => many.filter((r) => !p || r.at > p.at).slice(0, READY_PAGE), fetch: async (_u, init) => (got.push(JSON.parse(String(init.body)).data.clientId), new Response(null, { status: 200 })) });
    expect(got).toEqual([CLIENT_2]);
  });
  it("one receiver that is down does not hold up another", async () => {
    const h = hooks({ ...hook("h1"), url: "https://down.example.com/x" }, hook("h2"));
    const r = await deliverReady(FIRM_A, { hooks: h, now: () => NOW.getTime(), transitions: async (p) => after(p), fetch: async (u) => new Response(null, { status: u.includes("down.") ? 503 : 200 }) });
    expect(r).toMatchObject({ posted: 1, failed: 1 });
  });
});

// Assumed by Claude:
// - "Finished" in the case file is the state after the signature and hand-over, so it is what close.ready tells.
// - A tool that refuses for its own reason answers 200 with status "refused", as in the connector; 4xx is for the key.

it("a company key's one look: its own client gives its role, another client or another key nothing, and a person's look goes to the firm's records", async () => {
  const store = memoryStore();
  await store.seed(firmSeed(FIRM_A));
  const own = withCompanyKeys(store, async (firmId, keyId) => (firmId === FIRM_A && keyId === "k1" ? { scope: "preparer" as const, clientIds: [CLIENT_1] } : null));
  expect(await own.memberFor(FIRM_A, "key:k1", CLIENT_1)).toEqual({ roles: ["preparer"], kind: "human" });
  expect(await own.memberFor(FIRM_A, "key:k1", CLIENT_2)).toBeNull();
  expect(await own.memberFor(FIRM_A, "key:cancelled", CLIENT_1)).toBeNull();
  expect(await own.memberFor(FIRM_A, "u-reviewer", CLIENT_1)).toMatchObject({ kind: "human", roles: expect.arrayContaining(["reviewer"]) });
});
