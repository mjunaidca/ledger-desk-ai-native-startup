// Step 37: the owner's billing page, and what an AI app is told when a month may not start. Better Auth runs for real
// (memory adapter); billing's own rules are tested in Postgres (test/billing/).
import { describe, expect, it } from "vitest";
import { billingApi } from "../../src/api/billing";
import { resolveCaller } from "../../src/auth/tenant";
import { type BillingAnswer, OFFER } from "../../src/billing/rules";
import { CLIENT_1, FIRM_A, MONTH, PREPARER } from "../kit";
import { longWorkFirm, NEW, OLD, FULL, PLAIN, rpc } from "../long-work/kit";
import { type AuthWorld, authWorld, BASE } from "../tenant/auth-kit";

type Person = Awaited<ReturnType<AuthWorld["person"]>>;
async function setUp(on = true) {
  const a = await authWorld();
  const [olu, ana] = [await a.person("Olu"), await a.person("Ana")];
  const firm = await a.firm(olu.headers, "Firm A");
  await a.join(olu.headers, firm, ana, "admin");
  const asked: unknown[][] = [];
  const api = billingApi({
    origin: BASE, on, caller: (h) => resolveCaller(a.auth, h, a.store), emailOf: async (id) => `${id}@example.test`, now: () => new Date("2026-12-23T10:00:00Z"),
    store: {
      plan: async (f) => (asked.push(["plan", f]), null), invoices: async () => [], charges: async () => [],
      accept: async (...x) => void asked.push(["accept", ...x]), dispute: async (...x) => (asked.push(["dispute", ...x]), x[1].clientId === "theirs" ? "no_charge" : "raised"),
    },
  });
  const call = async (method: string, path: string, who: Person | null, body?: unknown, origin = BASE) => {
    const headers = new Headers(method === "GET" ? {} : { origin });
    if (who) headers.set("cookie", who.headers.get("cookie") ?? "");
    const res = (await api.handle(new Request(`${BASE}${path}`, { method, headers, ...(body === undefined ? {} : { body: JSON.stringify(body) }) })))!;
    return { status: res.status, body: (await res.json()) as Record<string, any> };
  };
  return { olu, ana, firm, asked, call };
}

describe("the owner's billing page", () => {
  it("reads and agrees for the session's own firm, at the price on the screen, billed to the owner's own address", async () => {
    const s = await setUp();
    expect((await s.call("GET", "/api/v1/billing?firm=other", s.olu)).body).toMatchObject({ on: true, firmId: s.firm, offer: { price: OFFER.price }, plan: null });
    expect((await s.call("POST", "/api/v1/billing/accept", s.olu, { firmId: s.firm, offer: OFFER })).status).toBe(200);
    expect(s.asked).toEqual([["plan", s.firm], ["accept", s.firm, OFFER, { by: s.olu.userId, email: `${s.olu.userId}@example.test`, at: "2026-12-23T10:00:00.000Z" }]]);
  });
  it("refuses an admin, a stranger, another site's press, another firm's page and an old price, and writes nothing", async () => {
    const s = await setUp();
    const yes = { firmId: s.firm, offer: OFFER };
    expect((await s.call("GET", "/api/v1/billing", s.ana)).status).toBe(403);
    expect((await s.call("POST", "/api/v1/billing/accept", s.ana, yes)).status).toBe(403);
    expect((await s.call("POST", "/api/v1/billing/accept", null, yes)).status).toBe(401);
    expect((await s.call("POST", "/api/v1/billing/accept", s.olu, yes, "https://evil.example")).status).toBe(403);
    expect((await s.call("POST", "/api/v1/billing/accept", s.olu, { ...yes, firmId: "other" })).status).toBe(409);
    expect((await s.call("POST", "/api/v1/billing/accept", s.olu, { ...yes, offer: { ...OFFER, price: "1.00" } })).status).toBe(409);
    // The price is today's, but fewer transactions were included on the screen than now, or more (Codex, 23 December 2026).
    for (const included of [300, 500]) expect((await s.call("POST", "/api/v1/billing/accept", s.olu, { ...yes, offer: { ...OFFER, included } })).status).toBe(409);
    expect((await s.call("POST", "/api/v1/billing/accept", s.olu, { firmId: s.firm, price: OFFER.price })).status).toBe(409);
    expect((await s.call("POST", "/api/v1/billing/dispute", s.olu, { firmId: s.firm, clientId: "theirs", month: "2026-11", reason: "x" })).status).toBe(404);
    expect((await s.call("POST", "/api/v1/billing/dispute", s.olu, { firmId: s.firm, clientId: "c", month: "2026-11", reason: " " })).status).toBe(400);
    expect(s.asked.filter(([w]) => w === "accept")).toEqual([]);
  });
  it("switched off, it says so and agrees to nothing", async () => {
    const s = await setUp(false);
    expect((await s.call("GET", "/api/v1/billing", s.olu)).body).toEqual({ on: false });
    expect((await s.call("POST", "/api/v1/billing/accept", s.olu, { firmId: s.firm, offer: OFFER })).status).toBe(409);
    expect(s.asked).toEqual([]);
  });
});

describe("a month that may not start by the firm's bills, asked from an AI app", () => {
  const PAGE = `${BASE}/billing?firm=${FIRM_A}`;
  const M = { clientId: CLIENT_1, month: MONTH };
  const ask = async (answer: BillingAnswer, caps: Record<string, unknown>, era = NEW, more: Record<string, unknown> = {}) => {
    const f = await longWorkFirm({ billing: async () => answer });
    return { f, r: (await rpc(f.connection(PREPARER), "tools/call", { name: "start_month", arguments: M, ...more }, era, caps)).result };
  };
  it("an app that can open an address is asked to open our billing page, never for a card, and nothing starts", async () => {
    const { f, r } = await ask({ ok: false, reason: "unpaid" }, FULL);
    expect(r.inputRequests.billing).toMatchObject({ method: "elicitation/create", params: { mode: "url", url: PAGE } });
    expect(Object.keys(r.inputRequests)).toEqual(["billing"]);
    expect(f.months.started).toEqual([]);
  });
  it("once opened and still not paid, it says so with the address, and does not ask in a ring", async () => {
    const { f, r } = await ask({ ok: false, reason: "unpaid" }, FULL, NEW, { inputResponses: { billing: { action: "accept" } } });
    expect(r.inputRequests).toBeUndefined();
    expect(r.content[0].text).toContain(PAGE);
    expect(f.months.started).toEqual([]);
  });
  for (const [name, era, caps] of [["2025 revision", OLD, FULL], ["no elicitation", NEW, PLAIN]] as const) {
    it(`${name}: the same address in words, and nothing starts`, async () => {
      const { f, r } = await ask({ ok: false, reason: "needs_plan" }, caps, era);
      expect(r.content[0].text).toContain(PAGE);
      expect(f.months.started).toEqual([]);
    });
  }
  it("a month already started still answers with its handle, and a paid firm is asked to confirm as before", async () => {
    const f = await longWorkFirm({ billing: async () => ({ ok: false, reason: "unpaid" }) });
    f.months.rows.set(`${CLIENT_1}:${MONTH}`, { state: "started", startedAt: "2026-12-01T00:00:00Z" });
    expect(JSON.stringify((await rpc(f.connection(PREPARER), "tools/call", { name: "start_month", arguments: M }, NEW, PLAIN)).result)).toMatch(/Its handle is/);
    expect((await ask({ ok: true }, FULL)).r.inputRequests.confirm).toBeDefined();
  });
});

// Assumed by Claude: None.
