// Step 26 (the founder's yes of 20 December 2026): /api/v1/imports. Bringing a client's month in, showing it, and the
// reviewer confirming it with a passkey touch. Better Auth runs for real (memory adapter) and so does the door over the
// memory store; the passkey is a stand-in that accepts only a touch made for that very person, package and key.
import { describe, expect, it } from "vitest";
import { type ApiDeps, apiV1 } from "../../src/api/v1";
import { resolveCaller } from "../../src/auth/tenant";
import { fakeAdapter } from "../../src/dsor/adapters";
import { createDoor } from "../../src/dsor/door";
import { checkImport } from "../../src/import/package";
import { confirmSourcePurpose, touchedImports } from "../../src/import/touched";
import { admittedRules } from "../../src/rules/admitted";
import { booksFrom, COPPERLEAF } from "../import-kit";
import { LINK_SECRET } from "../kit";
import { type AuthWorld, authWorld, BASE } from "../tenant/auth-kit";

type Person = Awaited<ReturnType<AuthWorld["person"]>>;
const MONTH = "2026-10";

async function setUp() {
  const a = await authWorld();
  const olu = await a.person("Olu");
  const ana = await a.person("Ana");
  const pat = await a.person("Pat");
  const vic = await a.person("Vic");
  const firmA = await a.firm(olu.headers, "Firm A");
  await a.join(olu.headers, firmA, ana, "reviewer");
  await a.join(olu.headers, firmA, pat, "preparer");
  await a.join(olu.headers, firmA, vic, "viewer");
  const bri = await a.person("Bri");
  const bo = await a.person("Bo");
  const firmB = await a.firm(bri.headers, "Firm B");
  await a.join(bri.headers, firmB, bo, "preparer");

  const checked = await checkImport(COPPERLEAF, MONTH);
  if (!checked.ok) throw new Error(checked.problems.join(" / "));
  const door = createDoor({ store: a.store, adapterFor: (books) => fakeAdapter([booksFrom(checked.checked, books.firmId, books.clientId)]), rules: admittedRules(), linkSecret: LINK_SECRET, now: () => new Date("2026-11-03T09:00:00Z") });
  const kept: string[] = [];
  const asked: string[] = [];
  let r2Down = false;
  const approved = { yes: true };
  const imports = touchedImports({
    door,
    store: a.store,
    stepUp: {
      begin: async (userId, purpose, only) => (asked.push(`begin ${userId} ${purpose} ${only?.join(",")}`), { ok: true, options: { challenge: purpose } as never }),
      finish: async (userId, purpose, touch, only) => (touch === `touched:${userId}:${purpose}` && only?.includes(`key-${userId}`) ? { ok: true } : { ok: false, reason: "not_verified" }),
    },
    // The firm confirmed one passkey of Ana's as a reviewer's; nobody else has one confirmed.
    confirmedKeys: async (_firmId, userId) => (userId === ana.userId ? [`key-${ana.userId}`] : []),
    keep: async (firmId, clientId, files) => {
      if (r2Down) throw new Error("R2 is down");
      for (const f of files) kept.push(`evidence/${firmId}/${clientId}/imports/${f.sha256}`);
    },
  });
  const unused = async () => {
    throw new Error("not used by these tests");
  };
  const deps: ApiDeps = {
    mayBring: async () => approved.yes,
    origin: BASE,
    caller: (h) => resolveCaller(a.auth, h, a.store),
    assigned: (f, u, c) => a.store.assigned(f, u, c),
    coordinator: () => ({ brief: unused, openPages: unused, stop: unused, resume: unused, status: unused }),
    opensOn: async () => ({ month: "2026-11", why: "last" }),
    stopped: async () => [],
    myClients: unused,
    start: unused,
    previewChannel: unused,
    myChannels: unused,
    unlinkChannel: unused,
    confirmChannel: unused,
    chat: unused,
    imports,
  };
  const api = apiV1(deps);
  const call = (method: string, path: string, who: Person | null, body?: unknown, extra: Record<string, string> = {}) => {
    const headers = new Headers({ ...extra });
    if (who) headers.set("cookie", who.headers.get("cookie") ?? "");
    if (body !== undefined) headers.set("content-type", "application/json");
    if (method !== "GET" && !("origin" in extra)) headers.set("origin", BASE);
    return api.handle(new Request(`${BASE}${path}`, { method, headers, ...(body !== undefined ? { body: typeof body === "string" ? body : JSON.stringify(body) } : {}) })) as Promise<Response>;
  };
  const pkg = (over: Record<string, unknown> = {}) => ({ clientId: "copperleaf", clientName: "Copperleaf Supply (synthetic)", month: MONTH, reviewerUserId: ana.userId, files: COPPERLEAF, ...over });
  const fingerprint = `sha256:${checked.checked.packageSha256}`;
  return { a, olu, ana, pat, vic, bo, firmA, firmB, call, pkg, fingerprint, kept, asked, approved, down: () => void (r2Down = true) };
}

describe("POST /api/v1/imports", () => {
  it("a preparer brings Copperleaf's October in for their own firm: 201, its fingerprint, and each file kept under that firm", async () => {
    const w = await setUp();
    const res = await w.call("POST", "/api/v1/imports", w.pat, w.pkg());
    expect(res.status).toBe(201);
    const body = (await res.json()) as { fingerprint: string; files: unknown[]; flags: string[]; reviewerUserId: string };
    expect(body.fingerprint).toBe(w.fingerprint);
    expect(body.files).toHaveLength(17);
    expect(body.reviewerUserId).toBe(w.ana.userId);
    expect(w.kept).toHaveLength(17);
    expect(w.kept.every((k) => k.startsWith(`evidence/${w.firmA}/copperleaf/imports/`))).toBe(true);
    expect((await w.a.store.client(w.firmA, "copperleaf"))?.import?.by).toBe(w.pat.userId);
  });

  it("a viewer, the reviewer alone, no session, and a press from another site are refused; nothing is kept", async () => {
    const w = await setUp();
    expect((await w.call("POST", "/api/v1/imports", w.vic, w.pkg())).status).toBe(403);
    expect((await w.call("POST", "/api/v1/imports", w.ana, w.pkg())).status).toBe(403);
    expect((await w.call("POST", "/api/v1/imports", null, w.pkg())).status).toBe(401);
    expect((await w.call("POST", "/api/v1/imports", w.pat, w.pkg(), { origin: "https://elsewhere.example" })).status).toBe(403);
    expect(w.kept).toEqual([]);
    expect(await w.a.store.client(w.firmA, "copperleaf")).toBeNull();
  });

  it("step 40: a firm that is only trying Ledger Desk brings in no real books, and no file of its is kept", async () => {
    const w = await setUp();
    w.approved.yes = false;
    const res = await w.call("POST", "/api/v1/imports", w.pat, w.pkg());
    expect([res.status, ((await res.json()) as { error: string }).error]).toEqual([403, expect.stringMatching(/made-up client/)]);
    expect(w.kept).toEqual([]);
    expect(await w.a.store.client(w.firmA, "copperleaf")).toBeNull();
    // Nor a phone: the stand-in channel throws if it is ever reached.
    const phone = await w.call("POST", "/api/v1/channels/confirm", w.pat, { channel: "telegram", code: "123456" });
    expect([phone.status, ((await phone.json()) as { error: string }).error]).toEqual([403, expect.stringMatching(/approved the firm/)]);
  });

  it("risk (b): firm B's preparer cannot name firm A's reviewer, and a firm in the body changes nothing", async () => {
    const w = await setUp();
    const res = await w.call("POST", "/api/v1/imports", w.bo, w.pkg());
    expect(res.status).toBe(400);
    expect(((await res.json()) as { error: string }).error).toMatch(/not a reviewer of this firm/);
    expect((await w.call("POST", "/api/v1/imports", w.pat, { ...w.pkg(), firmId: w.firmB })).status).toBe(201);
    expect(await w.a.store.client(w.firmB, "copperleaf")).toBeNull();
    expect(w.kept.every((k) => k.startsWith(`evidence/${w.firmA}/`))).toBe(true);
  });

  it("risk (a): the same package a second time is 409, under any client ID", async () => {
    const w = await setUp();
    expect((await w.call("POST", "/api/v1/imports", w.pat, w.pkg())).status).toBe(201);
    const again = await w.call("POST", "/api/v1/imports", w.olu, w.pkg({ clientId: "copperleaf_two" }));
    expect(again.status).toBe(409);
    expect(((await again.json()) as { error: string }).error).toMatch(/already brought in/);
  });

  it("risk (e): a body over the limit is refused before it is read as a package", async () => {
    const w = await setUp();
    const big = JSON.stringify(w.pkg({ files: [{ name: "ledger.csv", text: "x".repeat(400_001) }] }));
    const res = await w.call("POST", "/api/v1/imports", w.pat, big);
    expect(res.status).toBe(400);
    expect(((await res.json()) as { error: string }).error).toBe("Too much was sent.");
    // The role is asked before the body is read, so someone who may not import never makes the Worker read 400,000 characters.
    const viewer = await w.call("POST", "/api/v1/imports", w.vic, big);
    expect(viewer.status).toBe(403);
    expect(((await viewer.json()) as { error: string }).error).toBe("Your role cannot do this.");
    expect(w.kept).toEqual([]);
  });

  it("when the evidence store is down: 503, and nothing is loaded", async () => {
    const w = await setUp();
    w.down();
    const res = await w.call("POST", "/api/v1/imports", w.pat, w.pkg());
    expect(res.status).toBe(503);
    expect(await w.a.store.client(w.firmA, "copperleaf")).toBeNull();
  });

  it("a malformed request is refused with what to send", async () => {
    const w = await setUp();
    for (const bad of [w.pkg({ month: "October" }), w.pkg({ files: "ledger.csv" }), w.pkg({ files: [{ name: "ledger.csv" }] }), w.pkg({ reviewerUserId: "../x" })]) {
      const res = await w.call("POST", "/api/v1/imports", w.pat, bad);
      expect(res.status).toBe(400);
    }
    expect(w.kept).toEqual([]);
  });
});

describe("GET /api/v1/imports/:clientId and POST .../confirm (risk c)", () => {
  it("the named reviewer sees the package and a passkey request for that package only; the preparer sees no request", async () => {
    const w = await setUp();
    await w.call("POST", "/api/v1/imports", w.pat, w.pkg());
    const seen = (await (await w.call("GET", "/api/v1/imports/copperleaf", w.ana)).json()) as { confirmed: boolean; fingerprint: string; touch?: { challenge: string }; flags: string[]; files: unknown[] };
    expect(seen).toMatchObject({ confirmed: false, fingerprint: w.fingerprint, month: MONTH, by: w.pat.userId });
    expect(seen.files).toHaveLength(17);
    expect(seen.flags.length).toBeGreaterThan(0);
    expect(seen.touch?.challenge).toBe(confirmSourcePurpose(w.firmA, "copperleaf", MONTH, w.fingerprint));
    expect(w.asked).toEqual([`begin ${w.ana.userId} ${confirmSourcePurpose(w.firmA, "copperleaf", MONTH, w.fingerprint)} key-${w.ana.userId}`]);
    const prep = (await (await w.call("GET", "/api/v1/imports/copperleaf", w.pat)).json()) as { touch?: unknown; cannotConfirm?: string };
    expect(prep.touch).toBeUndefined();
    expect(prep.cannotConfirm).toBe("not_a_reviewer");
    expect((await w.call("GET", "/api/v1/imports/copperleaf", w.vic)).status).toBe(403);
    expect((await w.call("GET", "/api/v1/imports/copperleaf", w.bo)).status).toBe(403);
  });

  it("confirming needs the reviewer's role, a touch made for this exact package, and the package on file", async () => {
    const w = await setUp();
    await w.call("POST", "/api/v1/imports", w.pat, w.pkg());
    const purpose = confirmSourcePurpose(w.firmA, "copperleaf", MONTH, w.fingerprint);
    const confirm = (who: Person, body: Record<string, unknown>) => w.call("POST", "/api/v1/imports/copperleaf/confirm", who, body);
    expect((await confirm(w.pat, { month: MONTH, fingerprint: w.fingerprint, touch: `touched:${w.pat.userId}:${purpose}` })).status).toBe(403);
    const none = await confirm(w.ana, { month: MONTH, fingerprint: w.fingerprint });
    expect(none.status).toBe(403);
    expect(((await none.json()) as { error: string }).error).toBe("Touch your passkey to confirm this package. Nothing was confirmed.");
    const other = `sha256:${"0".repeat(64)}`;
    expect((await confirm(w.ana, { month: MONTH, fingerprint: other, touch: `touched:${w.ana.userId}:${purpose}` })).status).toBe(403);
    expect((await confirm(w.ana, { month: MONTH, fingerprint: other, touch: `touched:${w.ana.userId}:${confirmSourcePurpose(w.firmA, "copperleaf", MONTH, other)}` })).status).toBe(409);
    expect(((await (await w.call("GET", "/api/v1/imports/copperleaf", w.ana)).json()) as { confirmed: boolean }).confirmed).toBe(false);

    const ok = await confirm(w.ana, { month: MONTH, fingerprint: w.fingerprint, touch: `touched:${w.ana.userId}:${purpose}` });
    expect(ok.status).toBe(200);
    expect(await ok.json()).toEqual({ confirmed: true, fingerprint: w.fingerprint });
    expect(await (await w.call("GET", "/api/v1/imports/copperleaf", w.ana)).json()).toMatchObject({ confirmed: true, cannotConfirm: "already_confirmed" });
    expect((await w.a.store.decisions()).filter((d) => d.operation === "confirm_source").map((d) => [d.callerId, d.outcome])).toContainEqual([w.ana.userId, "ALLOW"]);
  });

  it("a reviewer whose passkey the firm has not confirmed cannot confirm a package", async () => {
    const w = await setUp();
    const rex = await w.a.person("Rex");
    await w.a.join(w.olu.headers, w.firmA, rex, "reviewer");
    await w.call("POST", "/api/v1/imports", w.pat, w.pkg({ reviewerUserId: rex.userId }));
    expect(await (await w.call("GET", "/api/v1/imports/copperleaf", rex)).json()).toMatchObject({ confirmed: false, cannotConfirm: "no_confirmed_passkey" });
    const purpose = confirmSourcePurpose(w.firmA, "copperleaf", MONTH, w.fingerprint);
    const res = await w.call("POST", "/api/v1/imports/copperleaf/confirm", rex, { month: MONTH, fingerprint: w.fingerprint, touch: `touched:${rex.userId}:${purpose}` });
    expect(res.status).toBe(403);
    expect(((await res.json()) as { error: string }).error).toMatch(/has not confirmed a passkey of yours/);
  });
});
