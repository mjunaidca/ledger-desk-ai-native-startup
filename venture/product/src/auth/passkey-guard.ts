// Step 24, finding F-01: changing a person's passkeys needs a touch of one they already have. Better Auth's
// passkey plugin asks only for a session less than a day old to add one, and only a session to delete one
// (@better-auth/passkey 1.7.30, read 16 December 2026), so a stolen session could add its own key and approve.
// Finding F-19 is the same for people: an owner's or admin's stolen session could make a preparer a reviewer.
// The touch travels with the very request it allows, in a header, and its challenge is used once.
import type { BetterAuthPlugin } from "better-auth";
import { APIError, createAuthEndpoint, createAuthMiddleware, getSessionFromCtx, sessionMiddleware } from "better-auth/api";
import { z } from "zod";
import { type AuthRecords, betterAuthChallenges, betterAuthPasskeys, createStepUp } from "./step-up";

export const PASSKEY_PROOF = "x-passkey-proof";
/** What a touch to make oneself a reviewer of a firm is for (step 24, founder's decision, 18 December 2026): one begun for another firm is no use. */
export const reviewMyselfPurpose = (firmId: string) => `review-myself:${firmId}`;
/** What a touch is for. One given for passkeys does not change people, nor the other way round. */
const ACTS = { passkeys: "change-passkeys", people: "change-people" } as const;
/** Step 47: a touch for a firm's own sign-in is for that firm and that one change, so none given for another counts. */
const firmSignInPurpose = (what: string, firmId: string) => `firm-sign-in:${what}:${firmId}`;
const GUARDED = new Map<string, keyof typeof ACTS | "firm-sign-in">([
  ["/passkey/verify-registration", "passkeys"],
  ["/passkey/delete-passkey", "passkeys"],
  ["/organization/invite-member", "people"],
  ["/organization/update-member-role", "people"],
  ["/organization/remove-member", "people"],
  // Step 47: whoever sets the firm's identity provider decides who can sign in as its people.
  ["/sso/register", "firm-sign-in"],
  ["/sso/verify-domain", "firm-sign-in"],
  ["/sso/delete-provider", "firm-sign-in"],
  ["/sso/passwords-off", "firm-sign-in"],
  ["/sso/passwords-on", "firm-sign-in"],
]);

/** Step 33: who pressed to change a role or remove a person, kept before sign-in does it (src/controls/schema.sql, activity_asked). */
export type Asked = (i: { firmId: string; who: string; what: "ask_change_role" | "ask_remove_member"; memberId: string }) => Promise<void>;
const ASKS: Record<string, "ask_change_role" | "ask_remove_member"> = { "/organization/update-member-role": "ask_change_role", "/organization/remove-member": "ask_remove_member" };

/** The step-up over the sign-in records of the request being answered. */
export function stepUpOf(context: unknown, baseURL: string) {
  const { origin, hostname } = new URL(baseURL);
  const records: AuthRecords = { $context: Promise.resolve(context as Awaited<AuthRecords["$context"]>) };
  const passkeys = betterAuthPasskeys(records);
  return { passkeys, stepUp: createStepUp({ rpID: hostname, origin, passkeys, challenges: betterAuthChallenges(records), now: () => new Date() }) };
}
/** The touch in the header, or null when it is missing or not JSON. */
export function proofOf(header: string | null | undefined): unknown {
  try {
    return JSON.parse(header ?? "null");
  } catch {
    return null;
  }
}
const Begin = z.union([
  z.object({ for: z.enum(["passkeys", "people"]) }),
  // The firm is the one the page shows; it must still be the one the person is working in.
  z.object({ for: z.literal("firm-sign-in"), what: z.enum(["register", "verify-domain", "delete-provider", "passwords-off", "passwords-on"]), firmId: z.string().min(1).max(100) }),
  z.object({ for: z.literal("confirm-reviewer"), memberId: z.string().min(1).max(100) }),
  // Step 24 (founder's decision, 18 December 2026): "I also review and sign", for the firm the person is working in.
  z.object({ for: z.literal("review-myself") }),
]);

export function passkeyGuard(baseURL: string, asked?: Asked) {
  return {
    id: "passkey-guard",
    endpoints: {
      beginPasskeyChange: createAuthEndpoint("/passkey-guard/begin", { method: "POST", body: Begin, use: [sessionMiddleware] }, async (ctx) => {
        const firm = (ctx.context.session.session as { activeOrganizationId?: string | null }).activeOrganizationId ?? "";
        const purpose = ctx.body.for === "confirm-reviewer" ? `confirm-reviewer:${ctx.body.memberId}` : ctx.body.for === "review-myself" ? reviewMyselfPurpose(firm) : ctx.body.for === "firm-sign-in" ? firmSignInPurpose(ctx.body.what, ctx.body.firmId) : ACTS[ctx.body.for];
        if (ctx.body.for === "firm-sign-in" && ctx.body.firmId !== firm) throw new APIError("CONFLICT", { code: "FIRM_CHANGED", message: "The firm on the screen is not the firm you are working in now. Nothing was changed. Open the page again." });
        const began = await stepUpOf(ctx.context, baseURL).stepUp.begin(ctx.context.session.user.id, purpose);
        if (!began.ok) throw new APIError("CONFLICT", { code: "NO_PASSKEY", message: "You have no passkey yet. Add your first one on the passkeys page." });
        return ctx.json(began.options);
      }),
    },
    hooks: {
      before: [
        {
          matcher: (ctx) => GUARDED.has(ctx.path ?? ""),
          handler: createAuthMiddleware(async (ctx) => {
            const act = GUARDED.get(ctx.path ?? "") ?? "passkeys";
            // Our own code calling Better Auth without a request is not a person at a browser. Nothing in src/ does it for people.
            if (act === "people" && !ctx.request) return;
            const session = await getSessionFromCtx(ctx, { disableCookieCache: true });
            if (!session) throw new APIError("UNAUTHORIZED", { code: "UNAUTHORIZED", message: "Sign in first." });
            const { passkeys, stepUp } = stepUpOf(ctx.context, baseURL);
            // The first passkey has none before it to touch; the plugin still asks for a session less than a day old.
            if (act === "passkeys" && (await passkeys.forUser(session.user.id)).length === 0) return;
            const purpose = act === "firm-sign-in" ? firmSignInPurpose((ctx.path ?? "").slice("/sso/".length), (session.session as { activeOrganizationId?: string | null }).activeOrganizationId ?? "") : ACTS[act];
            const proof = proofOf(ctx.headers?.get(PASSKEY_PROOF));
            if (!proof || !(await stepUp.finish(session.user.id, purpose, proof)).ok) {
              throw new APIError("FORBIDDEN", { code: "PASSKEY_TOUCH_NEEDED", message: "Touch a passkey you already have first. Nothing was changed." });
            }
            // If this cannot be kept it throws, and the change does not happen.
            const what = ASKS[ctx.path ?? ""];
            if (!what || !asked) return;
            const body = (ctx.body ?? {}) as { organizationId?: unknown; memberId?: unknown; memberIdOrEmail?: unknown };
            const firmId = String(body.organizationId ?? (session.session as { activeOrganizationId?: string | null }).activeOrganizationId ?? "");
            await asked({ firmId, who: session.user.id, what, memberId: String(body.memberId ?? body.memberIdOrEmail ?? "") });
          }),
        },
      ],
    },
  } satisfies BetterAuthPlugin;
}

// Assumed by Claude:
// - A person who has lost every passkey cannot add one themselves. That is on purpose; the firm's way back in is the written procedure in venture/docs/security-review.md.
// - A thief who holds a session less than a day old, of a person with no passkey yet, can still add the first one.
