// Step 24, F-17: a reviewer decides nothing until the firm's owner has confirmed, with their own passkey, that the
// account and its passkey are that person's. Made-up people; Better Auth's real HTTP routes.
import { describe, expect, it } from "vitest";
import { confirmedPasskeys, selfConfirmed } from "../../src/auth/reviewer-check";
import { rolesOf } from "../../src/auth/roles";
import { authWorld, BASE } from "./auth-kit";
import { softPasskey, type SoftPasskey } from "./soft-passkey";

let n = 0;
async function setUp() {
  const w = await authWorld();
  const { adapter } = await w.auth.$context;
  const olu = await w.person("Olu");
  const ana = await w.person("Ana");
  const ade = await w.person("Ade");
  const pat = await w.person("Pat");
  const bri = await w.person("Bri");
  const firmA = await w.firm(olu.headers, "Firm A");
  const firmB = await w.firm(bri.headers, "Firm B");
  await w.join(olu.headers, firmA, ana, "reviewer");
  await w.join(olu.headers, firmA, ade, "admin");
  await w.join(olu.headers, firmA, pat, "preparer");
  for (const [who, firm] of [[olu, firmA], [bri, firmB]] as const) await w.auth.api.setActiveOrganization({ headers: who.headers, body: { organizationId: firm } });
  const give = async (who: { userId: string }, at = new Date()) => {
    const k = await softPasskey();
    await adapter.create({ model: "passkey", data: { ...k.row(who.userId), createdAt: at } });
    return k;
  };
  const call = (who: { headers: Headers }, path: string, body?: unknown, proof?: unknown) =>
    w.auth.handler(new Request(`${BASE}/api/auth${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: { origin: BASE, "content-type": "application/json", cookie: who.headers.get("cookie") ?? "", "cf-connecting-ip": `2001:db8:b${(++n).toString(16)}::1`, ...(proof ? { "x-passkey-proof": JSON.stringify(proof) } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    }));
  const memberOf = async (who: { userId: string }) => String((await w.members()).find((m) => m.userId === who.userId)?.id);
  const touch = async (who: { headers: Headers }, key: SoftPasskey, body: unknown) => {
    const res = await call(who, "/passkey-guard/begin", body);
    return res.ok ? key.answer(((await res.json()) as { challenge: string }).challenge) : null;
  };
  const confirm = async (who: { headers: Headers }, key: SoftPasskey, memberId: string) =>
    call(who, "/reviewer-check/confirm", { memberId }, (await touch(who, key, { for: "confirm-reviewer", memberId })) ?? { id: "none" });
  const ok = (who: { userId: string }, firm = firmA) => confirmedPasskeys(w.auth, firm, who.userId).then((ids) => ids.length > 0);
  return { w, adapter, olu, ana, ade, pat, bri, firmA, firmB, give, call, memberOf, touch, confirm, ok };
}

describe("confirming a reviewer", () => {
  it("a new reviewer is not confirmed; the owner's touch confirms them, in that firm only", async () => {
    const s = await setUp();
    await s.give(s.ana);
    const key = await s.give(s.olu);
    expect(await s.ok(s.ana)).toBe(false);
    expect((await s.confirm(s.olu, key, await s.memberOf(s.ana))).status).toBe(200);
    expect(await s.ok(s.ana)).toBe(true);
    expect(await s.ok(s.ana, s.firmB)).toBe(false);
  });

  it("an admin, the reviewer themselves, another firm's owner and a session without a touch confirm nobody", async () => {
    const s = await setUp();
    const anas = await s.give(s.ana);
    const ades = await s.give(s.ade);
    const bris = await s.give(s.bri);
    await s.give(s.olu);
    const id = await s.memberOf(s.ana);
    expect((await s.confirm(s.ade, ades, id)).status).toBe(403);
    expect((await s.confirm(s.ana, anas, id)).status).toBe(403);
    // An owner, but not of this firm: to them there is no such reviewer.
    expect((await s.confirm(s.bri, bris, id)).status).toBe(409);
    expect((await s.call(s.olu, "/reviewer-check/confirm", { memberId: id })).status).toBe(403);
    expect(await s.ok(s.ana)).toBe(false);
  });

  it("a touch for people, or for another reviewer, does not confirm this one", async () => {
    const s = await setUp();
    await s.give(s.ana);
    const cy = await s.w.person("Cy");
    await s.w.join(s.olu.headers, s.firmA, cy, "reviewer");
    await s.give(cy);
    const key = await s.give(s.olu);
    const id = await s.memberOf(s.ana);
    for (const body of [{ for: "people" }, { for: "confirm-reviewer", memberId: await s.memberOf(cy) }]) {
      const proof = await s.touch(s.olu, key, body);
      expect(proof).not.toBeNull();
      expect((await s.call(s.olu, "/reviewer-check/confirm", { memberId: id }, proof)).status).toBe(403);
    }
    expect(await s.ok(s.ana)).toBe(false);
  });

  it("nobody is confirmed before they have a passkey, or while they are not a reviewer", async () => {
    const s = await setUp();
    const key = await s.give(s.olu);
    await s.give(s.pat);
    expect((await s.confirm(s.olu, key, await s.memberOf(s.ana))).status).toBe(409);
    expect((await s.confirm(s.olu, key, await s.memberOf(s.pat))).status).toBe(409);
    expect(await s.ok(s.pat)).toBe(false);
  });

  it("a passkey added after the owner looked does not count once the ones they saw are gone", async () => {
    const s = await setUp();
    const first = await s.give(s.ana);
    const key = await s.give(s.olu);
    await s.confirm(s.olu, key, await s.memberOf(s.ana));
    await s.give(s.ana, new Date(Date.now() + 60_000));
    expect(await s.ok(s.ana)).toBe(true);
    await s.adapter.deleteMany({ model: "passkey", where: [{ field: "credentialID", value: String(first.row(s.ana.userId).credentialID) }] });
    expect(await s.ok(s.ana)).toBe(false);
  });

  it("F-24 (Codex): only the passkeys the owner's confirmation covers are given, never a later one", async () => {
    const s = await setUp();
    const first = await s.give(s.ana);
    const key = await s.give(s.olu);
    await s.confirm(s.olu, key, await s.memberOf(s.ana));
    await s.give(s.ana, new Date(Date.now() + 60_000));
    expect(await confirmedPasskeys(s.w.auth, s.firmA, s.ana.userId)).toEqual([first.credentialID]);
  });

  it("someone removed and invited again must be confirmed again", async () => {
    const s = await setUp();
    await s.give(s.ana);
    const key = await s.give(s.olu);
    await s.confirm(s.olu, key, await s.memberOf(s.ana));
    await s.w.auth.api.removeMember({ headers: s.olu.headers, body: { memberIdOrEmail: s.ana.email, organizationId: s.firmA } });
    expect(await s.ok(s.ana)).toBe(false);
    await s.w.join(s.olu.headers, s.firmA, s.ana, "reviewer");
    expect(await s.ok(s.ana)).toBe(false);
  });

  // Step 24 (founder's decision, 18 December 2026): roles are a list. A reviewer among other roles is a reviewer here
  // too; an owner who is also the reviewer is listed, and still cannot confirm themselves.
  it("a reviewer with other roles is listed and confirmed; an owner who is also the reviewer cannot confirm themselves", async () => {
    const s = await setUp();
    await s.w.auth.api.updateMemberRole({ headers: s.olu.headers, body: { memberId: await s.memberOf(s.pat), role: ["preparer", "reviewer"] as never, organizationId: s.firmA } });
    await s.w.auth.api.updateMemberRole({ headers: s.olu.headers, body: { memberId: await s.memberOf(s.olu), role: "owner,reviewer" as never, organizationId: s.firmA } });
    await s.give(s.pat);
    const key = await s.give(s.olu);
    const list = (await (await s.call(s.olu, "/reviewer-check/list")).json()) as Array<Record<string, unknown>>;
    expect(list.map((r) => r.email).sort()).toEqual([s.ana.email, s.olu.email, s.pat.email].sort());
    expect((await s.confirm(s.olu, key, await s.memberOf(s.pat))).status).toBe(200);
    expect(await s.ok(s.pat)).toBe(true);
    expect((await s.confirm(s.olu, key, await s.memberOf(s.olu))).status).toBe(409);
    expect(await s.ok(s.olu)).toBe(false);
  });

  it("only the owner reads the list: each reviewer, when their passkeys were added, and whether they are confirmed", async () => {
    const s = await setUp();
    await s.give(s.ana);
    expect((await s.call(s.ade, "/reviewer-check/list")).status).toBe(403);
    const list = (await (await s.call(s.olu, "/reviewer-check/list")).json()) as Array<Record<string, unknown>>;
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ email: s.ana.email, confirmed: false });
    expect(list[0]!.passkeysAdded).toHaveLength(1);
    expect(Object.keys(list[0]!).sort()).toEqual(["confirmed", "email", "memberId", "name", "passkeysAdded", "self", "selfConfirmed"]);
  });
});

// Step 24 (founder's decision, 18 December 2026): an owner who works alone, or also reviews, makes themselves a reviewer
// with a fresh touch of their own passkey. It is kept as a self-confirmation (finding F-31).
describe("I also review and sign", () => {
  const rolesNow = async (s: Awaited<ReturnType<typeof setUp>>, who: { userId: string }) => rolesOf((await s.w.members()).find((m) => m.userId === who.userId)?.role);
  const reviewMyself = async (s: Awaited<ReturnType<typeof setUp>>, who: { headers: Headers }, key: SoftPasskey | null, begin: unknown = { for: "review-myself" }) =>
    s.call(who, "/reviewer-check/review-myself", {}, key ? ((await s.touch(who, key, begin)) ?? { id: "none" }) : undefined);

  it("the owner's own touch makes them owner and reviewer, self-confirmed, in that firm only", async () => {
    const s = await setUp();
    const key = await s.give(s.olu);
    const res = await reviewMyself(s, s.olu, key);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ reviewer: true, selfConfirmed: true });
    expect(await rolesNow(s, s.olu)).toEqual(["owner", "reviewer"]);
    expect(await s.ok(s.olu)).toBe(true);
    expect(await selfConfirmed(s.w.auth, s.firmA, s.olu.userId)).toBe(true);
    expect(await selfConfirmed(s.w.auth, s.firmB, s.olu.userId)).toBe(false);
    const mine = ((await (await s.call(s.olu, "/reviewer-check/list")).json()) as Array<Record<string, unknown>>).find((r) => r.email === s.olu.email);
    expect(mine).toMatchObject({ self: true, selfConfirmed: true, confirmed: true });
  });

  it("a reviewer the owner confirmed is not self-confirmed", async () => {
    const s = await setUp();
    await s.give(s.ana);
    const key = await s.give(s.olu);
    await s.confirm(s.olu, key, await s.memberOf(s.ana));
    expect(await s.ok(s.ana)).toBe(true);
    expect(await selfConfirmed(s.w.auth, s.firmA, s.ana.userId)).toBe(false);
  });

  it("without a touch, or with a touch given for something else, nothing changes", async () => {
    const s = await setUp();
    const key = await s.give(s.olu);
    expect((await reviewMyself(s, s.olu, null)).status).toBe(403);
    for (const begin of [{ for: "people" }, { for: "passkeys" }, { for: "confirm-reviewer", memberId: await s.memberOf(s.ana) }]) {
      expect((await reviewMyself(s, s.olu, key, begin)).status).toBe(403);
    }
    expect(await rolesNow(s, s.olu)).toEqual(["owner"]);
    expect(await s.ok(s.olu)).toBe(false);
  });

  it("a touch begun in one firm does not make the owner a reviewer of another", async () => {
    const s = await setUp();
    const key = await s.give(s.olu);
    const firmC = await s.w.firm(s.olu.headers, "Firm C");
    await s.w.auth.api.setActiveOrganization({ headers: s.olu.headers, body: { organizationId: firmC } });
    const proof = await s.touch(s.olu, key, { for: "review-myself" });
    await s.w.auth.api.setActiveOrganization({ headers: s.olu.headers, body: { organizationId: s.firmA } });
    expect((await s.call(s.olu, "/reviewer-check/review-myself", {}, proof)).status).toBe(403);
    expect(await rolesNow(s, s.olu)).toEqual(["owner"]);
  });

  it("a touch counts once", async () => {
    const s = await setUp();
    const key = await s.give(s.olu);
    const proof = await s.touch(s.olu, key, { for: "review-myself" });
    expect((await s.call(s.olu, "/reviewer-check/review-myself", {}, proof)).status).toBe(200);
    expect((await s.call(s.olu, "/reviewer-check/review-myself", {}, proof)).status).toBe(403);
  });

  it("an admin, a reviewer and a preparer cannot make themselves reviewers; an owner with no passkey cannot start", async () => {
    const s = await setUp();
    for (const who of [s.ade, s.ana, s.pat]) {
      const key = await s.give(who);
      expect((await reviewMyself(s, who, key)).status).toBe(403);
    }
    expect(await rolesNow(s, s.ade)).toEqual(["admin"]);
    expect(await rolesNow(s, s.pat)).toEqual(["preparer"]);
    expect(await s.ok(s.ana)).toBe(false);
    expect((await s.call(s.olu, "/passkey-guard/begin", { for: "review-myself" })).status).toBe(409);
  });

  it("the owner's confirm button still refuses themselves, and says where to go", async () => {
    const s = await setUp();
    const key = await s.give(s.olu);
    await reviewMyself(s, s.olu, key);
    const res = await s.confirm(s.olu, key, await s.memberOf(s.olu));
    expect(res.status).toBe(409);
    expect(((await res.json()) as { code: string }).code).toBe("SELF");
  });

  it("doing it again after a new passkey confirms the owner again, still as themselves", async () => {
    const s = await setUp();
    const first = await s.give(s.olu);
    await reviewMyself(s, s.olu, first);
    // A new phone, added after the first confirmation: that confirmation does not cover it.
    await new Promise((r) => setTimeout(r, 5));
    const second = await s.give(s.olu);
    // Codex's review of the solo change, 18 December 2026, finding 2: confirming again changes the record in place; a reader never finds none in between.
    const checks = () => s.adapter.findMany<{ id: string }>({ model: "reviewerCheck", where: [{ field: "userId", value: s.olu.userId }] });
    const kept = (await checks()).map((c) => c.id);
    expect(kept).toHaveLength(1);
    await s.adapter.deleteMany({ model: "passkey", where: [{ field: "credentialID", value: first.credentialID }] });
    expect(await s.ok(s.olu)).toBe(false);
    // With the passkey it covered gone, the self-confirmation no longer counts either.
    expect(await selfConfirmed(s.w.auth, s.firmA, s.olu.userId)).toBe(false);
    const res = await reviewMyself(s, s.olu, second);
    expect(res.status).toBe(200);
    expect(await rolesNow(s, s.olu)).toEqual(["owner", "reviewer"]);
    expect(await selfConfirmed(s.w.auth, s.firmA, s.olu.userId)).toBe(true);
    expect((await checks()).map((c) => c.id)).toEqual(kept);
  });
});
