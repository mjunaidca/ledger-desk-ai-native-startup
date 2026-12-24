// Step 24, findings F-17 and F-23 (the founder's pick, 16 December 2026): there is no open sign-up. An account needs
// a waiting invitation to that very email, and only a firm owner we named makes a firm. No email is sent, so an
// invitation link in the wrong hands can still make the account: src/auth/reviewer-check.ts is what stops that
// account from deciding anything.
import type { BetterAuthPlugin } from "better-auth";
import { APIError, createAuthMiddleware, getSessionFromCtx } from "better-auth/api";
import { type OpenSignUp, whyNoFirm } from "./open-sign-up";
import { hasRole, rolesOf } from "./roles";

/** The invitation's ID, sent with the sign-up. */
export const INVITATION = "x-ledger-invitation";
const clean = (email: unknown) => (typeof email === "string" ? email.trim().toLowerCase() : "");

/** The named firm owners, from one setting with commas between the emails. */
export const ownersFrom = (setting: string | undefined): string[] => (setting ?? "").split(",").map(clean).filter(Boolean);

/** Step 40: with sign-up open, an account needs no invitation and each person may open one firm. */
export function inviteOnly(firmOwners: readonly string[], open?: Pick<OpenSignUp, "on">) {
  const named = new Set(firmOwners.map(clean).filter(Boolean));
  return {
    id: "invite-only",
    hooks: {
      before: [
        {
          matcher: (ctx) => ctx.path === "/sign-up/email",
          handler: createAuthMiddleware(async (ctx) => {
            // Only tests make accounts without a request.
            if (!ctx.request) return;
            const email = clean((ctx.body as { email?: unknown } | undefined)?.email);
            if (named.has(email) || open?.on) return;
            const id = ctx.headers?.get(INVITATION);
            const inv = id && id.length <= 100 ? await ctx.context.adapter.findOne<Record<string, unknown>>({ model: "invitation", where: [{ field: "id", value: id }] }) : null;
            if (inv && email && clean(inv.email) === email && inv.status === "pending" && new Date(inv.expiresAt as string | Date).getTime() > Date.now()) return;
            // One answer for every case: it does not say who was invited.
            throw new APIError("FORBIDDEN", { code: "INVITATION_NEEDED", message: "Accounts are by invitation only. Open the invitation link you were sent, and use the email it was sent to." });
          }),
        },
        {
          matcher: (ctx) => ctx.path === "/organization/create",
          handler: createAuthMiddleware(async (ctx) => {
            if (!ctx.request) return;
            const session = await getSessionFromCtx(ctx, { disableCookieCache: true });
            if (session && open?.on && !named.has(clean(session.user.email))) {
              const why = await whyNoFirm(ctx.context.adapter, session.user.id);
              if (why) throw new APIError("FORBIDDEN", { code: "NO_NEW_FIRM", message: why });
              return;
            }
            if (!session || !named.has(clean(session.user.email))) throw new APIError("FORBIDDEN", { code: "NOT_A_FIRM_OWNER", message: "New firms are opened by Ledger Desk during the pilot. Ask your firm to invite you." });
          }),
        },
        {
          // Nobody becomes an owner through a link or a role change. Step 24 (founder's decision, 18 December 2026):
          // roles are a list, so several may be asked for at once (text with commas, or a list), read through the one
          // reader: each a role we know, never owner, and a client on its own.
          matcher: (ctx) => ctx.path === "/organization/invite-member" || ctx.path === "/organization/update-member-role",
          handler: createAuthMiddleware(async (ctx) => {
            if (!ctx.request) return;
            const roles = rolesOf((ctx.body as { role?: unknown } | undefined)?.role);
            if (!roles.length || hasRole(roles, "owner")) throw new APIError("FORBIDDEN", { code: "ROLE_NOT_GIVEN_HERE", message: "Choose roles from admin, reviewer, preparer and viewer, or client on its own. Nobody is made an owner here." });
          }),
        },
      ],
    },
  } satisfies BetterAuthPlugin;
}

// Assumed by Claude:
// - The named owners are people's emails, so the setting is a Worker secret, never in a file. It can be removed once each has an account and a firm.
// - Someone who knows a named owner's email could sign up as them before they do; the owner signs up at once after the setting is made.
