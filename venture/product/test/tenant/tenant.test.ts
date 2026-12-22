// Step 20, written before the tenant module (14 December 2026). Who is calling, for which firm and
// in which role comes from the signed-in session, re-checked in the database on every request,
// never from the request's body, a header, a document or the model.
import { describe, expect, it } from "vitest";
import { CAN, FIRM_ROLES, may, rolesOf } from "../../src/auth/roles";
import { resolveCaller } from "../../src/auth/tenant";
import { authWorld } from "./auth-kit";

async function twoFirms() {
  const w = await authWorld();
  const ownerA = await w.person("OwnerA");
  const firmA = await w.firm(ownerA.headers, "Sample Firm A");
  const reviewerA = await w.person("ReviewerA");
  await w.join(ownerA.headers, firmA, reviewerA, "reviewer");
  const viewerA = await w.person("ViewerA");
  await w.join(ownerA.headers, firmA, viewerA, "viewer");
  const ownerB = await w.person("OwnerB");
  const firmB = await w.firm(ownerB.headers, "Sample Firm B");
  return { w, ownerA, firmA, reviewerA, viewerA, ownerB, firmB };
}

describe("who is calling comes from the session", () => {
  it("no session: refused as not signed in", async () => {
    const { w } = await twoFirms();
    const r = await resolveCaller(w.auth, new Headers(), w.store);
    expect(r).toMatchObject({ ok: false, status: 401 });
  });

  it("a made-up session cookie is refused", async () => {
    const { w } = await twoFirms();
    const r = await resolveCaller(w.auth, new Headers({ cookie: "better-auth.session_token=forged.value" }), w.store);
    expect(r).toMatchObject({ ok: false, status: 401 });
  });

  it("a signed-in member gets their own firm and their role from the database", async () => {
    const { w, reviewerA, firmA } = await twoFirms();
    const r = await resolveCaller(w.auth, reviewerA.headers, w.store);
    expect(r).toEqual({ ok: true, caller: { userId: reviewerA.userId, firmId: firmA, roles: ["reviewer"], kind: "human" } });
  });

  it("a firm named in a header is ignored (the module is never given the body or the query)", async () => {
    const { w, reviewerA, firmA, firmB } = await twoFirms();
    const h = new Headers(reviewerA.headers);
    h.set("x-firm-id", firmB);
    h.set("x-organization-id", firmB);
    const r = await resolveCaller(w.auth, h, w.store);
    expect(r.ok && r.caller.firmId).toBe(firmA);
  });

  // Changed after the first green run (14 December 2026): Better Auth clears the active firm when the
  // switch is refused, so the person is left in no firm until they choose firm A again. Never in firm B.
  it("a member of firm A cannot make firm B their active firm; they are left in no firm, never in firm B", async () => {
    const { w, reviewerA, firmA, firmB } = await twoFirms();
    await expect(w.auth.api.setActiveOrganization({ headers: reviewerA.headers, body: { organizationId: firmB } })).rejects.toBeTruthy();
    expect(await resolveCaller(w.auth, reviewerA.headers, w.store)).toMatchObject({ ok: false, status: 403 });
    await w.auth.api.setActiveOrganization({ headers: reviewerA.headers, body: { organizationId: firmA } });
    const r = await resolveCaller(w.auth, reviewerA.headers, w.store);
    expect(r.ok && r.caller.firmId).toBe(firmA);
  });

  it("a person signed in but in no firm is refused", async () => {
    const { w } = await twoFirms();
    const loner = await w.person("Loner");
    const r = await resolveCaller(w.auth, loner.headers, w.store);
    expect(r).toMatchObject({ ok: false, status: 403 });
  });

  it("a removed member is refused on the very next request, with the same session", async () => {
    const { w, ownerA, reviewerA, firmA } = await twoFirms();
    expect((await resolveCaller(w.auth, reviewerA.headers, w.store)).ok).toBe(true);
    await w.auth.api.setActiveOrganization({ headers: ownerA.headers, body: { organizationId: firmA } });
    await w.auth.api.removeMember({ headers: ownerA.headers, body: { memberIdOrEmail: reviewerA.email, organizationId: firmA } });
    const r = await resolveCaller(w.auth, reviewerA.headers, w.store);
    expect(r).toMatchObject({ ok: false, status: 403 });
    expect(await w.store.member(firmA, reviewerA.userId)).toBeNull();
  });

  it("a changed role counts on the very next request", async () => {
    const { w, ownerA, reviewerA, firmA } = await twoFirms();
    const member = (await w.members()).find((m) => m.userId === reviewerA.userId);
    await w.auth.api.updateMemberRole({ headers: ownerA.headers, body: { memberId: String(member?.id), role: "viewer" as never, organizationId: firmA } });
    const r = await resolveCaller(w.auth, reviewerA.headers, w.store);
    expect(r.ok && r.caller.roles).toEqual(["viewer"]);
  });

  // Step 24 (founder's decision, 18 December 2026): roles are a list. One membership may hold several.
  it("an owner who is also the firm's reviewer has both roles, as a list, on the next request", async () => {
    const { w, ownerA, firmA } = await twoFirms();
    const member = (await w.members()).find((m) => m.userId === ownerA.userId);
    await w.auth.api.updateMemberRole({ headers: ownerA.headers, body: { memberId: String(member?.id), role: ["owner", "reviewer"] as never, organizationId: firmA } });
    const r = await resolveCaller(w.auth, ownerA.headers, w.store);
    expect(r).toEqual({ ok: true, caller: { userId: ownerA.userId, firmId: firmA, roles: ["owner", "reviewer"], kind: "human" } });
    expect(await w.store.member(firmA, ownerA.userId)).toEqual({ roles: ["owner", "reviewer"], kind: "human" });
  });

  it("roles given as text with commas, in any order, are the same list in the role table's order", async () => {
    const { w, ownerA, reviewerA, firmA } = await twoFirms();
    const member = (await w.members()).find((m) => m.userId === reviewerA.userId);
    await w.auth.api.updateMemberRole({ headers: ownerA.headers, body: { memberId: String(member?.id), role: "preparer,reviewer" as never, organizationId: firmA } });
    const r = await resolveCaller(w.auth, reviewerA.headers, w.store);
    expect(r.ok && r.caller.roles).toEqual(["reviewer", "preparer"]);
  });

  it("if the door's own records disagree with the firm's members, the request is refused, not guessed", async () => {
    const { w, reviewerA, firmA } = await twoFirms();
    // The door's copy loses the reviewer (as if the database's copy had failed): fail closed.
    await w.store.seed({ firmId: firmA, exceptionLimit: "1000.00", members: [], clients: [], assignments: [] });
    const r = await resolveCaller(w.auth, reviewerA.headers, w.store);
    expect(r).toMatchObject({ ok: false, status: 403 });
  });

  it("if the door's copy holds a different list of roles, the request is refused, not guessed", async () => {
    const { w, ownerA, reviewerA, viewerA, firmA } = await twoFirms();
    // The door's copy says the reviewer is also a preparer; the firm's members say reviewer only.
    const members = [
      { userId: ownerA.userId, roles: ["owner" as const], kind: "human" as const },
      { userId: reviewerA.userId, roles: ["reviewer" as const, "preparer" as const], kind: "human" as const },
      { userId: viewerA.userId, roles: ["viewer" as const], kind: "human" as const },
    ];
    await w.store.seed({ firmId: firmA, exceptionLimit: "1000.00", members, clients: [], assignments: [] });
    expect(await resolveCaller(w.auth, reviewerA.headers, w.store)).toMatchObject({ ok: false, status: 403 });
    expect((await resolveCaller(w.auth, viewerA.headers, w.store)).ok).toBe(true);
  });

  it("a session is always a person: the caller is never the AI", async () => {
    const { w, viewerA } = await twoFirms();
    const r = await resolveCaller(w.auth, viewerA.headers, w.store);
    expect(r.ok && r.caller.kind).toBe("human");
  });
});

describe("the membership copy", () => {
  it("an accepted invitation puts the person in the door's records with their role", async () => {
    const { w, firmA, viewerA } = await twoFirms();
    expect(await w.store.member(firmA, viewerA.userId)).toEqual({ roles: ["viewer"], kind: "human" });
  });
  it("a reviewer of firm A is not a member of firm B in the door's records", async () => {
    const { w, firmB, reviewerA } = await twoFirms();
    expect(await w.store.member(firmB, reviewerA.userId)).toBeNull();
  });
});

describe("the role table", () => {
  it("only a reviewer approves, signs or resumes a month", () => {
    for (const action of ["approve", "sign", "resume_month", "sign_workpaper"] as const) {
      expect(FIRM_ROLES.filter((r) => may([r], action))).toEqual(["reviewer"]);
    }
  });
  it("a viewer and a client can start, post or approve nothing", () => {
    for (const role of ["viewer", "client"] as const) {
      for (const action of ["start_month", "workflow_start", "approve", "sign", "open_document", "draft_entry", "reclassify_line", "open_approval", "invite_member"] as const) expect(may([role], action)).toBe(false);
    }
  });
  it("a client sends documents and asks how the month stands, and reads nothing else", () => {
    expect(Object.keys(CAN).filter((a) => may(["client"], a as keyof typeof CAN)).sort()).toEqual(["link_channel", "list_months", "month_status", "send_document", "what_needs_me"]);
  });
  it("no tool in the table lets anyone approve or post from a chat", () => {
    expect(Object.keys(CAN)).not.toContain("approve_batch");
    expect(Object.keys(CAN)).not.toContain("decide_exception");
  });
  // Step 24 (founder's decision, 18 December 2026): roles are a list, so "reviewer,admin" is two roles, not an unknown one.
  it("an unknown role, no role, or a client with another role may do nothing", () => {
    for (const stored of ["", "superuser", "reviewer,superuser", "client,reviewer", undefined, null]) expect(may(rolesOf(stored), "month_status"), String(stored)).toBe(false);
  });
  it("two roles may what either may", () => {
    expect(may(rolesOf("reviewer,admin"), "month_status")).toBe(true);
    expect(may(rolesOf("owner,reviewer"), "approve")).toBe(true);
    expect(may(rolesOf("owner,reviewer"), "invite_member")).toBe(true);
  });
});

// Step 30 (founder's pick A, 22 December 2026): once a firm's deletion is asked for, the database hides its rows from the
// app (firm_not_leaving), so the door has no member row. The message must say why, not "being updated".
describe("a firm that has left", () => {
  it("a person of two firms who chooses the firm that left is told it left, and still reaches their other firm", async () => {
    const { w, ownerA, firmA, ownerB, firmB } = await twoFirms();
    await w.join(ownerB.headers, firmB, ownerA, "reviewer");
    await w.auth.api.setActiveOrganization({ headers: ownerA.headers, body: { organizationId: firmA } });
    w.store.markLeaving(firmA);
    const r = await resolveCaller(w.auth, ownerA.headers, w.store);
    expect(r).toEqual({ ok: false, status: 403, reason: "This firm has left Ledger Desk and its records are being deleted. Choose another firm." });
    await w.auth.api.setActiveOrganization({ headers: ownerA.headers, body: { organizationId: firmB } });
    const s = await resolveCaller(w.auth, ownerA.headers, w.store);
    expect(s.ok && s.caller.firmId).toBe(firmB);
  });

  it("a firm that has not left still gets the old message when the door's copy disagrees", async () => {
    const { w, reviewerA, firmA } = await twoFirms();
    await w.store.seed({ firmId: firmA, exceptionLimit: "1000.00", members: [], clients: [], assignments: [] });
    expect(await resolveCaller(w.auth, reviewerA.headers, w.store)).toMatchObject({ ok: false, reason: "Your membership is being updated. Try again in a moment." });
  });
});
