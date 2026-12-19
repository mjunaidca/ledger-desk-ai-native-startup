// Step 24, finding F-17 (the founder's pick B, 16 December 2026): a reviewer approves and signs nothing until the
// firm's owner has checked with them, in person or by phone, that the account and its passkey are theirs, and has
// confirmed it here with the owner's own passkey touch. The approval page asks confirmedPasskeys on every press.
//
// A confirmation is for one membership and for the passkeys that were there at that moment. Once none of those is
// left (a lost phone, a new one), it no longer counts and the owner confirms again. A passkey added later decides
// nothing until the owner confirms again (F-24, found by Codex).
//
// Step 24 (founder's decision, 18 December 2026): an owner who works alone, or also reviews, makes themselves a
// reviewer here with a fresh touch of their own passkey ("I also review and sign"). That is a self-confirmation, and
// it is kept as one: everything they approve or sign says "self-confirmed reviewer" (finding F-31 says what still
// stands between a stolen session and this, and what does not).
import type { BetterAuthPlugin } from "better-auth";
import { APIError, createAuthEndpoint, sessionMiddleware } from "better-auth/api";
import { z } from "zod";
import { PASSKEY_PROOF, proofOf, reviewMyselfPurpose, stepUpOf } from "./passkey-guard";
import { hasRole, rolesOf } from "./roles";
import type { AuthRecords } from "./step-up";

type Adapter = Awaited<AuthRecords["$context"]>["adapter"];
type Row = Record<string, unknown>;
const time = (v: unknown) => (v ? new Date(v as string | Date).getTime() : Number.NaN);
const one = (db: Adapter, model: string, where: Record<string, string>) => db.findOne<Row>({ model, where: Object.entries(where).map(([field, value]) => ({ field, value })) });
const passkeyTimes = async (db: Adapter, userId: string) => (await db.findMany<Row>({ model: "passkey", where: [{ field: "userId", value: userId }] })).map((p) => time(p.createdAt));

/**
 * This member's confirmation, from one read of its record: the passkeys it covers (the ones there when it was made)
 * and whether it was the person's own (Codex's review of the solo change, 18 December 2026, finding 2: never two reads that could disagree).
 */
async function confirmationOf(db: Adapter, member: Row): Promise<{ keys: string[]; self: boolean }> {
  const check = await one(db, "reviewerCheck", { memberId: String(member.id) });
  if (!check || String(check.userId) !== String(member.userId)) return { keys: [], self: false };
  const at = time(check.confirmedAt);
  const all = await db.findMany<Row>({ model: "passkey", where: [{ field: "userId", value: String(member.userId) }] });
  const keys = all.filter((k) => time(k.createdAt) <= at).map((k) => String(k.credentialID));
  return { keys, self: keys.length > 0 && String(check.confirmedBy) === String(member.userId) };
}

/** The passkeys this member's confirmation covers: the ones that were there when the owner confirmed. */
const coveredPasskeys = async (db: Adapter, member: Row): Promise<string[]> => (await confirmationOf(db, member)).keys;

/** Records a confirmation, changing the one there in place, so a reader never finds none in between (Codex's review of the solo change, 18 December 2026, finding 2). */
async function keepConfirmation(db: Adapter, data: { memberId: string; userId: string; confirmedBy: string; confirmedAt: Date }) {
  const where = [{ field: "memberId", value: data.memberId }];
  if (await db.findOne<Row>({ model: "reviewerCheck", where })) await db.update({ model: "reviewerCheck", where, update: { userId: data.userId, confirmedBy: data.confirmedBy, confirmedAt: data.confirmedAt } });
  else await db.create({ model: "reviewerCheck", data });
}

/** True when this member's confirmation was their own, and still counts. */
const selfConfirmedMember = async (db: Adapter, member: Row): Promise<boolean> => (await confirmationOf(db, member)).self;

/** True when this person is a reviewer of this firm by their own confirmation, not the owner's of someone else. */
export async function selfConfirmed(auth: AuthRecords, firmId: string, userId: string): Promise<boolean> {
  const { adapter } = await auth.$context;
  const member = await one(adapter, "member", { organizationId: firmId, userId });
  return member ? selfConfirmedMember(adapter, member) : false;
}

/** This person's confirmation as a reviewer of this firm, in one read: the passkeys they may decide with, and whether they confirmed themselves. */
export async function reviewerConfirmation(auth: AuthRecords, firmId: string, userId: string): Promise<{ keys: string[]; self: boolean }> {
  const { adapter } = await auth.$context;
  const member = await one(adapter, "member", { organizationId: firmId, userId });
  return member ? confirmationOf(adapter, member) : { keys: [], self: false };
}

/** The passkeys this person may decide with as a reviewer of this firm; none when not confirmed. Read from the records each time. */
export async function confirmedPasskeys(auth: AuthRecords, firmId: string, userId: string): Promise<string[]> {
  const { adapter } = await auth.$context;
  const member = await one(adapter, "member", { organizationId: firmId, userId });
  return member ? coveredPasskeys(adapter, member) : [];
}

export function reviewerCheck(baseURL: string, changed?: (firmId: string) => Promise<void>) {
  /** The firm this person is working in, when they are its owner. An admin is not enough: they came by an invitation too. */
  async function ownFirm(db: Adapter, session: { user: { id: string }; session: unknown }): Promise<string> {
    const firm = (session.session as { activeOrganizationId?: string | null }).activeOrganizationId;
    const me = firm ? await one(db, "member", { organizationId: firm, userId: session.user.id }) : null;
    if (!firm || !hasRole(rolesOf(me?.role), "owner")) throw new APIError("FORBIDDEN", { code: "OWNER_ONLY", message: "Only the firm's owner confirms reviewers." });
    return firm;
  }
  return {
    id: "reviewer-check",
    schema: {
      reviewerCheck: {
        fields: {
          memberId: { type: "string", required: true, unique: true },
          userId: { type: "string", required: true },
          confirmedBy: { type: "string", required: true },
          confirmedAt: { type: "date", required: true },
        },
      },
    },
    endpoints: {
      listReviewerChecks: createAuthEndpoint("/reviewer-check/list", { method: "GET", use: [sessionMiddleware] }, async (ctx) => {
        const db = ctx.context.adapter;
        const firm = await ownFirm(db, ctx.context.session);
        // Step 24 (founder's decision, 18 December 2026): roles are a list, so "owner,reviewer" is a reviewer too.
        // Sign-in keeps them as one text value, so the firm's members are read and each one's roles through rolesOf.
        const members = (await db.findMany<Row>({ model: "member", where: [{ field: "organizationId", value: firm }] })).filter((m) => hasRole(rolesOf(m.role), "reviewer"));
        const out = [];
        const me = ctx.context.session.user.id;
        for (const m of members) {
          const user = await one(db, "user", { id: String(m.userId) });
          const added = (await passkeyTimes(db, String(m.userId))).filter(Number.isFinite).sort((a, b) => a - b);
          out.push({ memberId: String(m.id), name: String(user?.name ?? ""), email: String(user?.email ?? ""), passkeysAdded: added.map((t) => new Date(t).toISOString()), self: String(m.userId) === me, selfConfirmed: await selfConfirmedMember(db, m), confirmed: (await coveredPasskeys(db, m)).length > 0 });
        }
        return ctx.json(out);
      }),
      confirmReviewer: createAuthEndpoint("/reviewer-check/confirm", { method: "POST", body: z.object({ memberId: z.string().min(1).max(100) }), use: [sessionMiddleware] }, async (ctx) => {
        const db = ctx.context.adapter;
        const me = ctx.context.session.user.id;
        const { memberId } = ctx.body;
        const firm = await ownFirm(db, ctx.context.session);
        // The time is taken before the passkeys are read, so one added during this request is not covered by it.
        const confirmedAt = new Date();
        const touched = await stepUpOf(ctx.context, baseURL).stepUp.finish(me, `confirm-reviewer:${memberId}`, proofOf(ctx.headers?.get(PASSKEY_PROOF)));
        if (!touched.ok) throw new APIError("FORBIDDEN", { code: "PASSKEY_TOUCH_NEEDED", message: "Touch your own passkey to confirm this reviewer. Nothing was changed." });
        const member = await one(db, "member", { id: memberId, organizationId: firm });
        if (member && String(member.userId) === me) throw new APIError("CONFLICT", { code: "SELF", message: "You make yourself a reviewer with \"I also review and sign\", which marks everything you approve or sign as self-confirmed. Nothing was changed." });
        if (!member || !hasRole(rolesOf(member.role), "reviewer")) throw new APIError("CONFLICT", { code: "NOT_A_REVIEWER", message: "That person is not a reviewer in this firm." });
        if (!(await passkeyTimes(db, String(member.userId))).some((added) => added <= confirmedAt.getTime())) throw new APIError("CONFLICT", { code: "NO_PASSKEY", message: "They have no passkey yet. Ask them to add one, then confirm." });
        await keepConfirmation(db, { memberId, userId: String(member.userId), confirmedBy: me, confirmedAt });
        return ctx.json({ confirmed: true });
      }),
      // Step 24 (founder's decision, 18 December 2026): "I also review and sign". The owner adds the reviewer role to
      // their own membership and confirms themselves, with one fresh touch of a passkey they already have. A stolen
      // session alone cannot do it, and a passkey cannot be added without touching one already there (F-01).
      reviewMyself: createAuthEndpoint("/reviewer-check/review-myself", { method: "POST", body: z.object({}).strict(), use: [sessionMiddleware] }, async (ctx) => {
        const db = ctx.context.adapter;
        const me = ctx.context.session.user.id;
        const firm = await ownFirm(db, ctx.context.session);
        const confirmedAt = new Date();
        const touched = await stepUpOf(ctx.context, baseURL).stepUp.finish(me, reviewMyselfPurpose(firm), proofOf(ctx.headers?.get(PASSKEY_PROOF)));
        if (!touched.ok) throw new APIError("FORBIDDEN", { code: "PASSKEY_TOUCH_NEEDED", message: "Touch your own passkey to review and sign yourself. Nothing was changed." });
        const member = await one(db, "member", { organizationId: firm, userId: me });
        if (!member) throw new APIError("FORBIDDEN", { code: "OWNER_ONLY", message: "Only the firm's owner does this." });
        const roles = rolesOf(member.role);
        if (!hasRole(roles, "reviewer")) {
          await db.update({ model: "member", where: [{ field: "id", value: String(member.id) }], update: { role: rolesOf([...roles, "reviewer"]).join(",") } });
          await changed?.(firm);
        }
        await keepConfirmation(db, { memberId: String(member.id), userId: me, confirmedBy: me, confirmedAt });
        return ctx.json({ reviewer: true, selfConfirmed: true });
      }),
    },
  } satisfies BetterAuthPlugin;
}

// Assumed by Claude:
// - Only the owner confirms someone else. An owner who reviews too confirms themselves ("I also review and sign"), and
//   that is marked on everything they approve or sign (the founder's decision, 18 December 2026).
// - There is no email to tell the owner that someone made them a reviewer: Ledger Desk sends no email (invite-only
//   sign-up was chosen instead, 16 December 2026). The home page and every signature say it instead (F-31).
// - A preparer later made a reviewer is confirmed then, not before.
