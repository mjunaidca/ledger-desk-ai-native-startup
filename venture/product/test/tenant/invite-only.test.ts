// Step 24, F-17 and F-23: an account needs an invitation, and only a named firm owner makes a firm. Over Better
// Auth's real HTTP routes, the way a stranger would call them. Made-up people.
import { describe, expect, it } from "vitest";
import { INVITATION } from "../../src/auth/invite-only";
import { authWorld, type AuthWorld, BASE, FIRM_OWNER, PASSWORD } from "./auth-kit";
import { softPasskey } from "./soft-passkey";

let n = 0;
const post = (w: AuthWorld, path: string, body: unknown, headers: Record<string, string> = {}) =>
  w.auth.handler(new Request(`${BASE}/api/auth${path}`, { method: "POST", headers: { origin: BASE, "content-type": "application/json", "cf-connecting-ip": `2001:db8:a${(++n).toString(16)}::1`, ...headers }, body: JSON.stringify(body) }));
const signUp = (w: AuthWorld, email: string, invitation?: string) => post(w, "/sign-up/email", { email, password: PASSWORD, name: "Sample" }, invitation ? { [INVITATION]: invitation } : {});

async function invited(email = "new@example.test", role = "reviewer") {
  const w = await authWorld();
  const olu = await w.person("Olu");
  const firmId = await w.firm(olu.headers, "Firm");
  await w.auth.api.setActiveOrganization({ headers: olu.headers, body: { organizationId: firmId } });
  const inv = (await w.auth.api.createInvitation({ headers: olu.headers, body: { email, role: role as never, organizationId: firmId } })) as { id: string };
  return { w, olu, firmId, id: inv.id };
}

describe("sign-up is by invitation only", () => {
  it("a stranger gets no account: no invitation, a made-up one, or someone else's", async () => {
    const { w, id } = await invited();
    const none = await signUp(w, "stranger@example.test");
    const wrong = await signUp(w, "stranger@example.test", "no-such-invitation");
    const other = await signUp(w, "stranger@example.test", id);
    const noLink = await signUp(w, "new@example.test");
    const said = await Promise.all([none, wrong, other, noLink].map(async (r) => [r.status, await r.json()]));
    // The same answer each time, so it does not say who was invited.
    for (const s of said) expect(s).toEqual(said[0]);
    expect(said[0]![0]).toBe(403);
  });

  it("the invited person, with the link and their own email, gets one and joins", async () => {
    const { w, id } = await invited();
    const res = await signUp(w, "New@Example.test", id);
    expect(res.status).toBe(200);
    const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
    expect((await post(w, "/organization/accept-invitation", { invitationId: id }, { cookie })).status).toBe(200);
  });

  it("a cancelled or run-out invitation makes no account", async () => {
    const a = await invited();
    await a.w.auth.api.cancelInvitation({ headers: a.olu.headers, body: { invitationId: a.id } });
    expect((await signUp(a.w, "new@example.test", a.id)).status).toBe(403);
    const b = await invited();
    const { adapter } = await b.w.auth.$context;
    await adapter.update({ model: "invitation", where: [{ field: "id", value: b.id }], update: { expiresAt: new Date(Date.now() - 1000) } });
    expect((await signUp(b.w, "new@example.test", b.id)).status).toBe(403);
  });

  it("only a firm owner we named makes an account and a firm without an invitation", async () => {
    const w = await authWorld();
    const res = await signUp(w, FIRM_OWNER.toUpperCase());
    expect(res.status).toBe(200);
    const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
    expect((await post(w, "/organization/create", { name: "Firm", slug: `firm-${n}` }, { cookie })).status).toBe(200);
    const ana = await w.person("Ana");
    expect((await post(w, "/organization/create", { name: "Mine", slug: `mine-${n}` }, { cookie: ana.headers.get("cookie") ?? "" })).status).toBe(403);
  });

  it("nobody is made an owner by an invitation or a role change, even by the owner", async () => {
    const { w, olu, firmId } = await invited();
    const pat = await w.person("Pat");
    await w.join(olu.headers, firmId, pat, "preparer");
    const key = await softPasskey();
    await (await w.auth.$context).adapter.create({ model: "passkey", data: key.row(olu.userId) });
    const cookie = { cookie: olu.headers.get("cookie") ?? "" };
    const proof = async () => {
      const begun = (await (await post(w, "/passkey-guard/begin", { for: "people" }, cookie)).json()) as { challenge: string };
      return { ...cookie, "x-passkey-proof": JSON.stringify(await key.answer(begun.challenge)) };
    };
    const member = String((await w.members()).find((m) => m.userId === pat.userId)?.id);
    for (const role of ["owner", ["reviewer", "owner"], "reviewer,owner"]) {
      expect((await post(w, "/organization/invite-member", { email: "x@example.test", role, organizationId: firmId }, await proof())).status).toBe(403);
      expect((await post(w, "/organization/update-member-role", { memberId: member, role, organizationId: firmId }, await proof())).status).toBe(403);
    }
    expect((await w.members()).find((m) => m.userId === pat.userId)?.role).toBe("preparer");
  });

  // Step 24 (founder's decision, 18 December 2026): roles are a list. Several may be given at once, never owner.
  it("several roles at once, as a list or as text with commas, are given; a client with another role or an unknown role is not", async () => {
    const { w, olu, firmId } = await invited();
    const pat = await w.person("Pat");
    await w.join(olu.headers, firmId, pat, "preparer");
    const key = await softPasskey();
    await (await w.auth.$context).adapter.create({ model: "passkey", data: key.row(olu.userId) });
    const cookie = { cookie: olu.headers.get("cookie") ?? "" };
    const proof = async () => {
      const begun = (await (await post(w, "/passkey-guard/begin", { for: "people" }, cookie)).json()) as { challenge: string };
      return { ...cookie, "x-passkey-proof": JSON.stringify(await key.answer(begun.challenge)) };
    };
    const member = String((await w.members()).find((m) => m.userId === pat.userId)?.id);
    for (const role of [["client", "reviewer"], "client,viewer", "reviewer,superuser", [], ""]) {
      expect((await post(w, "/organization/update-member-role", { memberId: member, role, organizationId: firmId }, await proof())).status, JSON.stringify(role)).toBe(403);
    }
    expect(await w.store.member(firmId, pat.userId)).toEqual({ roles: ["preparer"], kind: "human" });
    expect((await post(w, "/organization/update-member-role", { memberId: member, role: ["preparer", "reviewer"], organizationId: firmId }, await proof())).status).toBe(200);
    expect(await w.store.member(firmId, pat.userId)).toEqual({ roles: ["reviewer", "preparer"], kind: "human" });
    expect((await post(w, "/organization/invite-member", { email: "y@example.test", role: "viewer, preparer", organizationId: firmId }, await proof())).status).toBe(200);
  });
});
