// Step 45: the owner's connect page and the way back from Intuit. Better Auth for real, OUR OWN FAKE of QuickBooks, a stand-in
// passkey that takes only a touch for that person and purpose. Made-up firms, people and companies.
import { describe, expect, it } from "vitest";
import { BACK, connectPurpose, quickbooksApi } from "../../src/api/quickbooks";
import { betterAuthChallenges } from "../../src/auth/step-up";
import { resolveCaller } from "../../src/auth/tenant";
import { connecting, ON_HOLD } from "../../src/dsor/adapters/quickbooks/connecting";
import { connectionNow } from "../../src/dsor/adapters/quickbooks/connection";
import type { UnfinishedEntry } from "../../src/dsor/unfinished";
import { booksSeed } from "../kit";
import { authWorld, BASE } from "../tenant/auth-kit";
import { quickbooksWorld } from "./kit";

type Who = { headers: Headers; userId: string };
async function setUp(o: { on?: boolean } = {}) {
  const a = await authWorld();
  const [olu, bri, ada] = [await a.person("Olu"), await a.person("Bri"), await a.person("Ada")];
  const us = await a.firm(olu.headers, "Us");
  const them = await a.firm(bri.headers, "Them");
  await a.join(olu.headers, us, ada, "admin");
  const w = await quickbooksWorld([]);
  for (const [realm, name] of [["777", "Made-up Plumbing"], ["888", "Made-up Heating"]] as const) w.qb.addCompany(booksSeed({ firmId: us, clientId: "qb-1" }), realm, name);
  const asked: string[] = [];
  const fail: { at?: RegExp } = {};
  const fetch: typeof globalThis.fetch = async (u, i) => { asked.push(String(u)); if (fail.at?.test(String(u))) throw new Error("made-up network failure"); return w.qb.fetch(u, i); };
  const part = connecting({ ...w.deps, fetch, stateSecret: "test-only-state-word", once: betterAuthChallenges(a.auth) });
  let left: UnfinishedEntry[] = [];
  const api = quickbooksApi({
    origin: BASE, part: o.on === false ? null : part,
    caller: (h) => resolveCaller(a.auth, h, a.store),
    clients: async (f) => (f === us ? ["qb-1", "qb-2"] : f === them ? ["qb-1"] : []),
    unfinished: async (_f, ids) => left.filter((e) => ids.includes(e.clientId)),
    stepUp: { begin: async (_u, purpose) => ({ ok: true, options: { challenge: purpose } as never }), finish: async (u, purpose, touch) => (touch === `${u}:${purpose}` ? { ok: true } : { ok: false, reason: "not_verified" }) },
  });
  const send = async (method: string, path: string, who: Who | null, body?: unknown, origin = BASE) => {
    const headers = new Headers(method === "GET" ? {} : { origin });
    if (who) headers.set("cookie", who.headers.get("cookie") ?? "");
    return api.handle(new Request(`${BASE}${path}`, { method, headers, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }));
  };
  const post = async (act: string, who: Who, body: object) => { const r = (await send("POST", `/api/v1/quickbooks/${act}`, who, { firmId: us, clientId: "qb-1", ...body }))!; return { status: r.status, body: (await r.json()) as Record<string, any> }; };
  const start = async (who: Who = olu, body: object = {}) => new URL((await post("start", who, body)).body.url).searchParams.get("state")!;
  /** Intuit sends the browser back. `said` is the word our page is opened with. */
  const back = async (who: Who | null, params: Record<string, string>) => {
    const r = (await send("GET", `${BACK}?${new URLSearchParams(params)}`, who))!;
    const to = r.headers.get("location")!;
    expect([r.status, to.startsWith("/connect/quickbooks?said=")]).toEqual([303, true]);
    // Nothing of Intuit's is passed on in the address.
    expect(to).not.toMatch(/code|state=|realm|made-up/i);
    return new URL(to, BASE).searchParams.get("said");
  };
  const page = async (who: Who = olu, clientId = "qb-1") => ((await (await send("GET", "/api/v1/quickbooks", who))!.json()) as { clients: Array<Record<string, any>> }).clients.find((c) => c.clientId === clientId)!;
  const confirm = (who: Who, firmId: string, holdId: string, more: object = {}) => post("confirm", who, { firmId, holdId, touch: `${who.userId}:${connectPurpose(firmId, "qb-1", holdId)}`, ...more });
  /** The whole way, up to the page that shows the company. */
  const signIn = async (realm: string, who: Who = olu, firmId = us) => {
    expect(await back(who, { state: await start(who, { firmId }), code: `code-for-${realm}`, realmId: realm })).toBe("confirm");
    return (await page(who)).hold as { id: string; company: string; replaces: string | null };
  };
  return { a, w, us, them, olu, bri, ada, asked, fail, part, send, post, start, back, page, confirm, signIn, leave: (e: UnfinishedEntry[]) => void (left = e), rows: () => [...w.turns.rows.keys()].map((k) => k.replace(us, "us").replace(them, "them")).sort() };
}
const waiting = (state: UnfinishedEntry["state"]): UnfinishedEntry => ({ proposalId: "p", clientId: "qb-1", month: "2026-11", state, entry: {} as never });

describe("connecting a client's QuickBooks", () => {
  it("the owner signs in, sees the company's own name, and it is connected only after their yes", async () => {
    const s = await setUp();
    const hold = await s.signIn("777");
    expect(hold).toMatchObject({ company: "Made-up Plumbing", replaces: null });
    expect(await s.page()).toMatchObject({ state: "none", company: null });
    await expect(connectionNow(s.w.deps, { firmId: s.us, clientId: "qb-1" })).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(await s.confirm(s.olu, s.us, hold.id)).toEqual({ status: 200, body: { company: "Made-up Plumbing", oldEnded: null } });
    expect(await s.page()).toMatchObject({ state: "connected", company: "Made-up Plumbing", hold: null });
    expect((await connectionNow(s.w.deps, { firmId: s.us, clientId: "qb-1" })).company.realmId).toBe("777");
    expect(s.rows()).toEqual(["us/qb-1/quickbooks-online"]);
  });
  it("what is kept while it waits, and after, is sealed: no token and no name can be read from it", async () => {
    const s = await setUp();
    const hold = await s.signIn("777");
    const read = () => [...s.w.turns.rows.values()].map((r) => new TextDecoder().decode(r.sealed)).join("|");
    expect(s.w.turns.rows.size).toBe(1);
    expect(read()).not.toMatch(/made-up|Plumbing|777/);
    await s.confirm(s.olu, s.us, hold.id);
    expect(read()).not.toMatch(/made-up|Plumbing|777/);
    // Nor does the page's own answer carry one.
    expect(JSON.stringify(await s.page())).not.toMatch(/made-up-(access|refresh)|777/);
  });
  it("only the firm's owner: an admin can see nothing, begin nothing and finish nothing", async () => {
    const s = await setUp();
    expect((await s.send("GET", "/api/v1/quickbooks", s.ada))!.status).toBe(403);
    for (const act of ["start", "touch", "confirm", "cancel", "disconnect"]) expect((await s.post(act, s.ada, { holdId: crypto.randomUUID() })).status, act).toBe(403);
    expect(await s.back(s.ada, { state: await s.start(), code: "code-for-777", realmId: "777" })).toBe("not_owner");
    expect((await s.send("GET", "/api/v1/quickbooks", null))!.status).toBe(401);
    expect(await s.back(null, { state: await s.start(), code: "code-for-777", realmId: "777" })).toBe("signed_out");
    expect([s.asked, s.rows()]).toEqual([[], []]);
  });
  it("a client that is not on QuickBooks, or another firm's, or a press from another website: refused, all the same way", async () => {
    const s = await setUp();
    for (const clientId of ["client-1", "nobody", undefined]) expect(await s.post("start", s.olu, { clientId })).toMatchObject({ status: 404 });
    expect(await s.post("start", s.bri, { clientId: "qb-2", firmId: s.them })).toMatchObject({ status: 404 });
    expect(await s.post("start", s.bri, {})).toMatchObject({ status: 409 });
    expect((await s.send("POST", "/api/v1/quickbooks/start", s.olu, { firmId: s.us, clientId: "qb-1" }, "https://evil.example"))!.status).toBe(403);
  });
});

describe("coming back from Intuit", () => {
  it("the same return twice, also at the same moment: the code is used once and one company waits", async () => {
    const s = await setUp();
    const params = { state: await s.start(), code: "code-for-777", realmId: "777" };
    const said = await Promise.all([s.back(s.olu, params), s.back(s.olu, params)]);
    expect(said.sort()).toEqual(["confirm", "used"]);
    expect(await s.back(s.olu, params)).toBe("used");
    expect(s.asked.filter((u) => u.includes("tokens/bearer"))).toHaveLength(1);
    expect((await s.page()).hold.company).toBe("Made-up Plumbing");
  });
  it("another firm's return, one that was changed, or one with none: nothing is asked of Intuit and nothing is kept", async () => {
    const s = await setUp();
    const state = await s.start();
    expect(await s.back(s.bri, { state, code: "code-for-777", realmId: "777" })).toBe("not_yours");
    for (const bad of [`${state}x`, "", "a.b"]) expect(await s.back(s.olu, { state: bad, code: "code-for-777", realmId: "777" })).toBe("not_yours");
    expect([s.asked, s.rows()]).toEqual([[], []]);
    // Their own is still good: nobody else's try used it up.
    expect(await s.back(s.olu, { state, code: "code-for-777", realmId: "777" })).toBe("confirm");
  });
  it("the owner moved to another of their firms meanwhile: refused", async () => {
    const s = await setUp();
    const state = await s.start();
    await s.a.join(s.bri.headers, s.them, s.olu as never, "admin").catch(() => undefined);
    await s.a.auth.api.setActiveOrganization({ headers: s.olu.headers, body: { organizationId: s.them } });
    expect(["not_owner", "not_yours"]).toContain(await s.back(s.olu, { state, code: "code-for-777", realmId: "777" }));
    expect([s.asked, s.rows()]).toEqual([[], []]);
  });
  it("more than ten minutes later: refused", async () => {
    const s = await setUp();
    const state = await s.start();
    s.w.clock.ms += 10 * 60_000;
    expect(await s.back(s.olu, { state, code: "code-for-777", realmId: "777" })).toBe("not_yours");
    expect(s.asked).toEqual([]);
  });
  it("the owner said no at Intuit, Intuit sent an error, or left something out: each in its own words, and that way back is used up", async () => {
    const s = await setUp();
    for (const [params, said] of [[{ error: "access_denied" }, "refused"], [{ error: "server_error", error_description: "made-up text" }, "intuit_error"], [{ code: "code-for-777" }, "intuit_error"], [{ realmId: "777" }, "intuit_error"], [{ code: "code-for-777", realmId: "../888" }, "intuit_error"]] as const) {
      const state = await s.start();
      expect(await s.back(s.olu, { state, ...params } as Record<string, string>)).toBe(said);
      expect(await s.back(s.olu, { state, code: "code-for-777", realmId: "777" })).toBe("used");
    }
    expect([s.asked, s.rows()]).toEqual([[], []]);
  });
  it("Intuit's code ran out, Intuit is silent, or our own save fails: nothing is connected and nothing is kept", async () => {
    const s = await setUp();
    expect(await s.back(s.olu, { state: await s.start(), code: "an-old-code", realmId: "777" })).toBe("too_late");
    for (const at of [/tokens\/bearer/, /companyinfo/]) {
      s.fail.at = at;
      expect(await s.back(s.olu, { state: await s.start(), code: "code-for-777", realmId: "777" })).toBe("busy");
    }
    delete s.fail.at;
    s.w.turns.failSaves = true;
    expect(await s.back(s.olu, { state: await s.start(), code: "code-for-777", realmId: "777" })).toBe("not_kept");
    s.w.turns.failSaves = false;
    expect(s.rows()).toEqual([]);
    // And they can simply try again.
    expect((await s.signIn("777")).company).toBe("Made-up Plumbing");
  });
  it("a company number in the address that the sign-in does not open: nothing waits", async () => {
    const s = await setUp();
    expect(await s.back(s.olu, { state: await s.start(), code: "code-for-777", realmId: "888" })).toBe("no_company");
    expect(s.rows()).toEqual([]);
  });
});

describe("the owner's yes", () => {
  it("needs a touch for this client and this sign-in, and counts once", async () => {
    const s = await setUp();
    const hold = await s.signIn("777");
    for (const touch of [undefined, `${s.olu.userId}:${connectPurpose(s.us, "qb-2", hold.id)}`, `${s.olu.userId}:${connectPurpose(s.us, "qb-1", crypto.randomUUID())}`]) expect(await s.confirm(s.olu, s.us, hold.id, { touch })).toMatchObject({ status: 403 });
    expect((await s.page()).state).toBe("none");
    const both = await Promise.all([s.confirm(s.olu, s.us, hold.id), s.confirm(s.olu, s.us, hold.id)]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 409]);
    expect((await s.page()).state).toBe("connected");
  });
  it("a second sign-in for another company replaced the first: the yes to the first connects neither", async () => {
    const s = await setUp();
    const first = await s.signIn("777");
    const second = await s.signIn("888");
    expect(await s.confirm(s.olu, s.us, first.id)).toMatchObject({ status: 409, body: { error: expect.stringContaining("replaced by a newer one") } });
    expect((await s.page()).state).toBe("none");
    expect(await s.confirm(s.olu, s.us, second.id)).toMatchObject({ status: 200, body: { company: "Made-up Heating" } });
  });
  it("a yes after ten minutes connects nothing, and the sign-in is deleted when the page is opened", async () => {
    const s = await setUp();
    const hold = await s.signIn("777");
    s.w.clock.ms += 10 * 60_000;
    expect(await s.confirm(s.olu, s.us, hold.id)).toMatchObject({ status: 409 });
    expect(await s.page()).toMatchObject({ state: "none", hold: null });
    expect(s.rows()).toEqual([]);
  });
  it("another owner of the firm is not shown it, can't confirm it, and does not delete it by looking", async () => {
    const s = await setUp();
    const hold = await s.signIn("777");
    const other = { firmId: s.us, clientId: "qb-1", userId: "u-other-owner" };
    expect((await s.part.standing(other, other.userId)).hold).toBeNull();
    expect(await s.part.confirm(other, hold.id)).toMatchObject({ ok: false });
    await s.part.cancel(other);
    expect(s.rows()).toEqual([`us/qb-1/${ON_HOLD}`]);
  });
  it("not this company: the sign-in is deleted, and Intuit is not told to end it", async () => {
    const s = await setUp();
    await s.signIn("777");
    expect((await s.post("cancel", s.olu, {})).status).toBe(200);
    expect(s.rows()).toEqual([]);
    expect(s.asked.filter((u) => u.includes("revoke"))).toEqual([]);
  });
  it("another firm has the company: refused without naming it, nothing is left here, and that firm still works", async () => {
    const s = await setUp();
    const theirs = await s.signIn("777", s.bri, s.them);
    expect((await s.confirm(s.bri, s.them, theirs.id)).status).toBe(200);
    const r = await s.confirm(s.olu, s.us, (await s.signIn("777")).id);
    expect(r).toMatchObject({ status: 409, body: { error: expect.stringContaining("another accounting firm") } });
    expect(JSON.stringify(r)).not.toContain(s.them);
    expect(s.rows()).toEqual(["them/qb-1/quickbooks-online"]);
    expect(s.asked.filter((u) => u.includes("revoke"))).toEqual([]);
    s.w.clock.ms += 3_600_000;
    expect((await connectionNow(s.w.deps, { firmId: s.them, clientId: "qb-1" })).company.realmId).toBe("777");
  });
  it("connecting another company says whose place it takes, and ends our access to the old one", async () => {
    const s = await setUp();
    await s.confirm(s.olu, s.us, (await s.signIn("777")).id);
    const hold = await s.signIn("888");
    expect(hold.replaces).toBe("Made-up Plumbing");
    expect(await s.confirm(s.olu, s.us, hold.id)).toMatchObject({ body: { company: "Made-up Heating", oldEnded: true } });
    // The old company is free: another firm can have it now.
    expect((await s.confirm(s.bri, s.them, (await s.signIn("777", s.bri, s.them)).id)).status).toBe(200);
  });
  it("Intuit does not say that the old access ended: the page is told so, and the new company is connected", async () => {
    const s = await setUp();
    await s.confirm(s.olu, s.us, (await s.signIn("777")).id);
    const hold = await s.signIn("888");
    s.fail.at = /revoke/;
    expect(await s.confirm(s.olu, s.us, hold.id)).toMatchObject({ status: 200, body: { oldEnded: false } });
    expect((await s.page()).company).toBe("Made-up Heating");
  });
});

describe("entries that would be left behind", () => {
  it.each(["APPROVED", "EXECUTING", "OUTCOME_UNKNOWN"] as const)("%s: disconnecting, and connecting another company, stop and ask first", async (state) => {
    const s = await setUp();
    await s.confirm(s.olu, s.us, (await s.signIn("777")).id);
    s.leave([waiting(state)]);
    expect(await s.post("disconnect", s.olu, {})).toMatchObject({ status: 409, body: { unfinished: 1 } });
    const hold = await s.signIn("888");
    expect(await s.confirm(s.olu, s.us, hold.id)).toMatchObject({ status: 409, body: { unfinished: 1 } });
    expect((await s.page()).company).toBe("Made-up Plumbing");
    expect((await s.confirm(s.olu, s.us, hold.id, { anyway: true })).status).toBe(200);
    expect((await s.post("disconnect", s.olu, { anyway: true })).status).toBe(200);
    expect(s.rows()).toEqual([]);
  });
  it("signing in to the same company again never asks: nothing is left behind", async () => {
    const s = await setUp();
    await s.confirm(s.olu, s.us, (await s.signIn("777")).id);
    s.leave([waiting("OUTCOME_UNKNOWN")]);
    const hold = await s.signIn("777");
    expect(hold.replaces).toBeNull();
    expect(await s.confirm(s.olu, s.us, hold.id)).toMatchObject({ status: 200, body: { oldEnded: null } });
  });
});

it("switched off, none of it is there: not the way back, not the page's reads, not one press", async () => {
  const s = await setUp({ on: false });
  expect(await s.send("GET", `${BACK}?state=x&code=y&realmId=1`, s.olu)).toBeNull();
  expect(await s.send("GET", "/api/v1/quickbooks", s.olu)).toBeNull();
  for (const act of ["start", "touch", "confirm", "cancel", "disconnect"]) expect(await s.send("POST", `/api/v1/quickbooks/${act}`, s.olu, { firmId: s.us, clientId: "qb-1" })).toBeNull();
});

// Assumed by Claude: the real passkey check has its own tests (test/tenant).
