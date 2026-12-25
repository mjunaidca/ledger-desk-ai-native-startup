// Step 33: the owner's page for the activity log and the monthly access list, and what is kept before a document is
// shown or a person's role is changed. Better Auth runs for real (memory adapter); the records are stand-ins here, and
// their own rules are tested in Postgres (test/controls/controls.node.ts).
import { describe, expect, it, vi } from "vitest";
import { controlsApi } from "../../src/api/controls";
import { createAuth } from "../../src/auth/auth";
import { resolveCaller } from "../../src/auth/tenant";
import { controlsFor } from "../../src/controls/run";
import { type AuthWorld, authWorld, BASE, SECRET } from "../tenant/auth-kit";
import { softPasskey } from "../tenant/soft-passkey";

type Person = Awaited<ReturnType<AuthWorld["person"]>>;
const ROW = { id: "log:1", source: "log" as const, at: "2026-12-23T08:00:00.000000Z", who: "x", what: "entered", clientId: null, about: null, detail: null };
async function setUp() {
  const a = await authWorld();
  const [olu, ana, bri] = [await a.person("Olu"), await a.person("Ana"), await a.person("Bri")];
  const firmA = await a.firm(olu.headers, "Firm A");
  await a.join(olu.headers, firmA, ana, "admin");
  const firmB = await a.firm(bri.headers, "Firm B");
  const asked: unknown[][] = [];
  const api = controlsApi({
    origin: BASE,
    caller: (h) => resolveCaller(a.auth, h, a.store),
    log: { page: async (...args) => (asked.push(["page", ...args]), { rows: [{ ...ROW, who: args[1] }] }) },
    reviews: {
      latest: async (...args) => (asked.push(["latest", ...args]), { month: "2026-12", madeAt: "2026-12-01T03:00:00Z", people: [{ userId: olu.userId, roles: ["owner"], clients: [], lastSeen: null, apps: 0 }], keys: [], confirmed: null }),
      confirm: async (...args) => (asked.push(["confirm", ...args]), "confirmed"),
    },
    names: async (_firm, ids) => Object.fromEntries(ids.map((id) => [id, `name of ${id}`])),
  });
  const call = async (method: string, path: string, who: Person | null, body?: unknown, origin = BASE) => {
    const headers = new Headers(method === "GET" ? {} : { origin });
    if (who) headers.set("cookie", who.headers.get("cookie") ?? "");
    const res = (await api.handle(new Request(`${BASE}${path}`, { method, headers, ...(body === undefined ? {} : { body: JSON.stringify(body) }) })))!;
    return { status: res.status, body: (await res.json()) as Record<string, any> };
  };
  return { a, olu, ana, bri, firmA, firmB, asked, call };
}

describe("the owner's controls page", () => {
  it("asks for the session's own firm and person, whatever the address says, and names the people", async () => {
    const s = await setUp();
    const r = await s.call("GET", `/api/v1/activity?firmId=${s.firmB}&firm=${s.firmB}&all=1`, s.olu);
    expect(r.status).toBe(200);
    expect(s.asked).toEqual([["page", s.firmA, s.olu.userId, { everything: true }]]);
    expect(r.body.names).toEqual({ [s.olu.userId]: `name of ${s.olu.userId}` });
    expect((await s.call("GET", "/api/v1/access", s.olu)).body).toMatchObject({ review: { month: "2026-12" }, names: { [s.olu.userId]: `name of ${s.olu.userId}` } });
  });
  it("an admin, and someone signed out, get nothing, and the records are not even asked", async () => {
    const s = await setUp();
    for (const [method, path] of [["GET", "/api/v1/activity"], ["GET", "/api/v1/access"], ["POST", "/api/v1/access/confirm"]] as const) {
      expect((await s.call(method, path, s.ana, method === "POST" ? { month: "2026-12" } : undefined)).status, path).toBe(403);
      expect((await s.call(method, path, null, method === "POST" ? { month: "2026-12" } : undefined)).status, path).toBe(401);
    }
    expect(s.asked).toEqual([]);
  });
  it("confirms the month named, only from our own page, and a page mark that is not ours is refused", async () => {
    const s = await setUp();
    expect((await s.call("POST", "/api/v1/access/confirm", s.olu, { month: "2026-12" }, "https://elsewhere.example")).status).toBe(403);
    expect((await s.call("POST", "/api/v1/access/confirm", s.olu, { month: "last" })).status).toBe(400);
    expect((await s.call("GET", "/api/v1/activity?before=%27%3B--", s.olu)).status).toBe(400);
    expect(s.asked).toEqual([]);
    expect((await s.call("POST", "/api/v1/access/confirm", s.olu, { month: "2026-12", firmId: s.firmB })).status).toBe(409);
    expect(s.asked).toEqual([]);
    // The list on the screen names its firm, so a switch in another tab can't make this a yes to the other firm's list.
    const shown = (await s.call("GET", "/api/v1/access", s.olu)).body.firmId;
    expect(shown).toBe(s.firmA);
    s.asked.length = 0;
    expect((await s.call("POST", "/api/v1/access/confirm", s.olu, { month: "2026-12", firmId: shown })).status).toBe(200);
    expect(s.asked).toEqual([["confirm", s.firmA, s.olu.userId, "2026-12"]]);
  });
});

describe("who pressed is kept before a person's role changes", () => {
  it("one ask per allowed press, none for a refused one; and if it cannot be kept, nothing changes", async () => {
    const s = await setUp();
    const kept: unknown[] = [];
    let broken = false;
    const auth = createAuth({ database: s.a.database, secret: SECRET, baseURL: BASE, asked: async (i) => { if (broken) throw new Error("the log is down"); kept.push(i); } });
    const post = (path: string, body: unknown, extra: Record<string, string> = {}) => auth.handler(new Request(`${BASE}/api/auth${path}`, { method: "POST", headers: { cookie: s.olu.headers.get("cookie")!, origin: BASE, "content-type": "application/json", ...extra }, body: JSON.stringify(body) }));
    const key = await softPasskey();
    await (await s.a.auth.$context).adapter.create({ model: "passkey", data: key.row(s.olu.userId) });
    const touch = async () => ({ "x-passkey-proof": JSON.stringify(await key.answer(((await (await post("/passkey-guard/begin", { for: "people" })).json()) as { challenge: string }).challenge)) });
    const member = (await s.a.members()).find((m) => m.userId === s.ana.userId)!;
    const role = async () => (await s.a.members()).find((m) => m.userId === s.ana.userId)!.role;
    const change = { memberId: member.id, role: "preparer", organizationId: s.firmA };

    expect((await post("/organization/update-member-role", change)).status).toBe(403);
    expect(kept).toEqual([]);
    broken = true;
    expect((await post("/organization/update-member-role", change, await touch())).status).toBeGreaterThanOrEqual(500);
    expect(await role()).toBe("admin");
    broken = false;
    expect((await post("/organization/update-member-role", change, await touch())).status).toBe(200);
    expect(kept).toEqual([{ firmId: s.firmA, who: s.olu.userId, what: "ask_change_role", memberId: member.id }]);
    expect(await role()).toBe("preparer");
  });
});

describe("the daily run", () => {
  it("makes each firm's list, one firm's failure holds up no other, and the clean-up runs whatever happened", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    const did: string[] = [];
    await controlsFor({ firmIds: async () => ["a", "b", "c"], make: async (f) => { if (f === "b") throw new Error("no"); did.push(f); return true; }, clean: async () => (did.push("clean"), { session: 2 }) });
    expect(did).toEqual(["a", "c", "clean"]);
    expect(warn.mock.calls.flat().join(" ")).toContain('"failed":1');
    expect(warn.mock.calls.flat().join(" ")).toContain('"errors":["Error"]');
    await controlsFor({ firmIds: async () => { throw new Error("no"); }, make: async () => true, clean: async () => (did.push("clean"), {}) });
    expect(did.at(-1)).toBe("clean");
    expect(did).toHaveLength(4);
    warn.mockRestore();
    log.mockRestore();
  });
});
