// Step 24, finding F-01: a signed-in session alone must not add or delete a passkey once the person has one.
// Otherwise a stolen session, or an AI driving the browser, adds its own key and then approves with it.
// Written before the fix. Every call goes through Better Auth's real HTTP routes.
import { describe, expect, it } from "vitest";
import { authWorld, BASE } from "./auth-kit";
import { softPasskey, type SoftPasskey } from "./soft-passkey";

const PROOF = "x-passkey-proof";

async function setUp() {
  const a = await authWorld();
  const ana = await a.person("Ana");
  const bo = await a.person("Bo");
  const call = async (who: Headers, path: string, body?: unknown, extra: Record<string, string> = {}) => {
    const headers = new Headers({ cookie: who.get("cookie")!, origin: BASE, ...extra });
    if (extra.cookie) headers.set("cookie", `${who.get("cookie")}; ${extra.cookie}`);
    if (body !== undefined) headers.set("content-type", "application/json");
    return a.auth.handler(new Request(`${BASE}/api/auth${path}`, { method: body === undefined ? "GET" : "POST", headers, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }));
  };
  const add = async (who: Headers, key: SoftPasskey, proof?: unknown) => {
    const began = await call(who, "/passkey/generate-register-options");
    expect(began.status).toBe(200);
    const { challenge } = (await began.json()) as { challenge: string };
    const cookie = began.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
    return call(who, "/passkey/verify-registration", { response: await key.register(challenge), name: "a key" }, { cookie, ...(proof === undefined ? {} : { [PROOF]: JSON.stringify(proof) }) });
  };
  const keysOf = async (who: Headers) => (await (await call(who, "/passkey/list-user-passkeys")).json()) as Array<{ id: string; credentialID: string }>;
  /** A touch of this key for a change to the person's passkeys. */
  const touch = async (who: Headers, key: SoftPasskey, opts = {}, act = "passkeys") => {
    const res = await call(who, "/passkey-guard/begin", { for: act });
    expect(res.status).toBe(200);
    return key.answer(((await res.json()) as { challenge: string }).challenge, opts);
  };
  return { a, ana, bo, call, add, keysOf, touch };
}

describe("F-01: changing a person's passkeys needs one of the passkeys they already have", () => {
  it("the first passkey needs no touch, because there is none to touch", async () => {
    const w = await setUp();
    expect((await w.add(w.ana.headers, await softPasskey())).status).toBe(200);
    expect(await w.keysOf(w.ana.headers)).toHaveLength(1);
  });

  it("a fresh session alone cannot add a second passkey", async () => {
    const w = await setUp();
    await w.add(w.ana.headers, await softPasskey());
    const thief = await w.a.signIn(w.ana.email);
    const res = await w.add(thief, await softPasskey());
    expect(res.status).toBe(403);
    expect(await res.json()).toMatchObject({ code: "PASSKEY_TOUCH_NEEDED" });
    expect(await w.keysOf(w.ana.headers)).toHaveLength(1);
  });

  it("a session alone cannot delete a passkey, which would make the next one a first one", async () => {
    const w = await setUp();
    await w.add(w.ana.headers, await softPasskey());
    const [key] = await w.keysOf(w.ana.headers);
    expect((await w.call(w.ana.headers, "/passkey/delete-passkey", { id: key!.id })).status).toBe(403);
    expect(await w.keysOf(w.ana.headers)).toHaveLength(1);
  });

  it("with a touch of their own passkey, the person adds and deletes", async () => {
    const w = await setUp();
    const phone = await softPasskey();
    const laptop = await softPasskey();
    await w.add(w.ana.headers, phone);
    expect((await w.add(w.ana.headers, laptop, await w.touch(w.ana.headers, phone))).status).toBe(200);
    const old = (await w.keysOf(w.ana.headers)).find((k) => k.credentialID === phone.credentialID)!;
    const proof = JSON.stringify(await w.touch(w.ana.headers, laptop));
    expect((await w.call(w.ana.headers, "/passkey/delete-passkey", { id: old.id }, { [PROOF]: proof })).status).toBe(200);
    expect((await w.keysOf(w.ana.headers)).map((k) => k.credentialID)).toEqual([laptop.credentialID]);
  });

  it("a touch is good once, needs a fingerprint or PIN, and must be the person's own key", async () => {
    const w = await setUp();
    const anas = await softPasskey();
    const bos = await softPasskey();
    await w.add(w.ana.headers, anas);
    await w.add(w.bo.headers, bos);
    const proof = await w.touch(w.ana.headers, anas, { counter: 0 });
    expect((await w.add(w.ana.headers, await softPasskey(), proof)).status).toBe(200);
    expect((await w.add(w.ana.headers, await softPasskey(), proof)).status).toBe(403);
    expect((await w.add(w.ana.headers, await softPasskey(), await w.touch(w.ana.headers, anas, { uv: false }))).status).toBe(403);
    expect((await w.add(w.ana.headers, await softPasskey(), await w.touch(w.ana.headers, bos))).status).toBe(403);
    expect((await w.add(w.ana.headers, await softPasskey(), "not a touch")).status).toBe(403);
    expect(await w.keysOf(w.ana.headers)).toHaveLength(2);
  });

  it("nobody signed out gets a challenge", async () => {
    const w = await setUp();
    expect((await w.call(new Headers({ cookie: "none=1" }), "/passkey-guard/begin", { for: "passkeys" })).status).toBe(401);
  });
});

describe("F-19: who is in the firm, and in what role, changes only with the owner's or admin's passkey", () => {
  async function firm() {
    const w = await setUp();
    const firmId = await w.a.firm(w.ana.headers, "Firm");
    await w.a.join(w.ana.headers, firmId, w.bo, "preparer");
    const member = String((await w.a.members()).find((m) => m.userId === w.bo.userId)?.id);
    const acts = [
      ["/organization/update-member-role", { memberId: member, role: "reviewer", organizationId: firmId }],
      ["/organization/invite-member", { email: "new@example.test", role: "reviewer", organizationId: firmId }],
      ["/organization/remove-member", { memberIdOrEmail: member, organizationId: firmId }],
    ] as const;
    const roleOfBo = async () => (await w.a.members()).find((m) => m.userId === w.bo.userId)?.role;
    return { ...w, acts, roleOfBo };
  }

  it("a session alone changes nobody, also when its owner has no passkey yet", async () => {
    const w = await firm();
    for (const [path, body] of w.acts) {
      const res = await w.call(w.ana.headers, path, body);
      expect(res.status).toBe(403);
      expect(await res.json()).toMatchObject({ code: "PASSKEY_TOUCH_NEEDED" });
    }
    await w.add(w.ana.headers, await softPasskey());
    const thief = await w.a.signIn(w.ana.email);
    for (const [path, body] of w.acts) expect((await w.call(thief, path, body)).status).toBe(403);
    expect(await w.roleOfBo()).toBe("preparer");
    expect(w.a.invitations.filter((i) => i.email === "new@example.test")).toEqual([]);
  });

  it("with a touch for this kind of change each one works, and a touch for passkeys does not count", async () => {
    const w = await firm();
    const key = await softPasskey();
    await w.add(w.ana.headers, key);
    for (const [path, body] of w.acts) {
      expect((await w.call(w.ana.headers, path, body, { [PROOF]: JSON.stringify(await w.touch(w.ana.headers, key)) })).status).toBe(403);
      expect((await w.call(w.ana.headers, path, body, { [PROOF]: JSON.stringify(await w.touch(w.ana.headers, key, {}, "people")) })).status).toBe(200);
      if (path.endsWith("role")) expect(await w.roleOfBo()).toBe("reviewer");
    }
    expect(await w.roleOfBo()).toBeUndefined();
  });

  it("a preparer's own touch does not make them a reviewer", async () => {
    const w = await firm();
    const key = await softPasskey();
    await w.add(w.bo.headers, key);
    const [path, body] = w.acts[0];
    expect((await w.call(w.bo.headers, path, body, { [PROOF]: JSON.stringify(await w.touch(w.bo.headers, key, {}, "people")) })).status).toBe(403);
    expect(await w.roleOfBo()).toBe("preparer");
  });
});
