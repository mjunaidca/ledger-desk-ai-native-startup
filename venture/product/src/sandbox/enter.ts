// Step 47: walking into the sandbox (src/sandbox/schema.sql says what it is). One press makes a throwaway visitor, a
// viewer in today's made-up firm, and signs them in. Nothing is asked of them, so nothing about them is kept.
import type { BetterAuthPlugin } from "better-auth";
import { getCurrentAdapter, runWithTransaction } from "@better-auth/core/context";
import { APIError, createAuthEndpoint, createAuthMiddleware, getSessionFromCtx } from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import { z } from "zod";

/** Visitors a day. They cost us rows only: a viewer can start nothing that uses the AI model. */
export const VISITORS_A_DAY = 100;
/** Of those, from one address: enough for a small office, not for one person to use the day up. */
export const VISITS_AN_ADDRESS = 10;
/** The reset runs every 24 hours. A sandbox older than this missed one, and is shut until the next. */
export const OPEN_FOR_MS = 27 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

export const SANDBOX_SHUT = "The sandbox is not open now. Try again tomorrow, or write to us on the support page.";
export const SANDBOX_FULL = "The sandbox has had as many visitors as it takes in a day. Try again tomorrow.";
export const VISITOR_ONLY_LOOKS = "You are visiting the sandbox, where you can look at everything and change nothing. To try more, sign out and open your own firm.";

export const isVisitor = (userId: unknown): boolean => typeof userId === "string" && userId.startsWith("visitor-");
/** Tools a visitor may use: they read the made-up books, and cost us no model call and keep no words of theirs. Any other, a new one too, is refused. */
const VISITOR_TOOLS: ReadonlySet<string> = new Set(["my_clients", "what_needs_me", "explain_balance", "ask_books", "show_dashboard", "get_job_status"]);
export const visitorMay = (userId: unknown, tool: string): boolean => !isVisitor(userId) || VISITOR_TOOLS.has(tool);
/** What a visitor may ask of our own API: only to look. Linking a phone, or a chat on our key, is not looking. */
const VISITOR_ROUTES: ReadonlySet<string> = new Set(["me", "clients", "opens_on", "stopped", "stop_show", "month", "channels"]);
export const visitorMayOpen = (route: string): boolean => VISITOR_ROUTES.has(route);
/** What a visitor's session may ask of sign-in: who am I, leave, and connect an AI app. Everything else changes something. */
const OPEN_TO_VISITORS = [/^\/get-session$/, /^\/sign-out$/, /^\/sandbox\/enter$/, /^\/organization\/(list|set-active|get-full-organization|get-active-member)$/, /^\/oauth2\//, /^\/passkey\/list-user-passkeys$/, /^\/connected-apps\/disconnect$/, /^\/sign-(in|up)\//];

export function sandboxVisits(now: () => number = Date.now) {
  return {
    id: "sandbox-visits",
    endpoints: {
      enterSandbox: createAuthEndpoint("/sandbox/enter", { method: "POST", body: z.strictObject({}).optional() }, async (ctx) => {
        const db = ctx.context.adapter;
        const at = now();
        // The newest sandbox: today's, or yesterday's in the hours before the night's run. The reset alone can make one.
        let firmId = "";
        for (const day of [at, at - DAY].map((t) => new Date(t).toISOString().slice(0, 10))) {
          const firm = await db.findOne<{ id: string; createdAt: string | Date }>({ model: "organization", where: [{ field: "id", value: `sandbox-${day}` }] });
          if (firm && at - new Date(firm.createdAt).getTime() < OPEN_FOR_MS) { firmId = firm.id; break; }
        }
        if (!firmId) throw new APIError("NOT_FOUND", { code: "SANDBOX_SHUT", message: SANDBOX_SHUT });
        // Each place is the user's own ID, so two people arriving together cannot share one or pass the day's limit.
        const taken = (await db.findMany<{ id: string }>({ model: "member", where: [{ field: "organizationId", value: firmId }], limit: VISITORS_A_DAY + 1 })).length;
        for (let n = Math.max(1, taken); n <= VISITORS_A_DAY; n++) {
          const id = `visitor-${firmId.slice("sandbox-".length)}-${n}`;
          if (await db.findOne({ model: "user", where: [{ field: "id", value: id }] })) continue;
          const made = { createdAt: new Date(at), updatedAt: new Date(at) };
          let user: { id: string } & Record<string, unknown>;
          try {
            // The visitor and their place, both or neither. The database asks the switch, and whether this is still the
            // newest sandbox, at the moment the place is made (src/sandbox/schema.sql).
            user = await runWithTransaction(db, async () => {
              const tx = await getCurrentAdapter(db);
              const visitor: { id: string } & Record<string, unknown> = await tx.create({ model: "user", data: { id, name: `Visitor ${n}`, email: `visitor-${crypto.randomUUID()}@sandbox.invalid`, emailVerified: false, ...made }, forceAllowId: true });
              await tx.create({ model: "member", data: { organizationId: firmId, userId: id, role: "viewer", createdAt: new Date(at) } });
              return visitor;
            });
          } catch (e) {
            if (/SANDBOX_OFF/.test(String((e as Error)?.message))) throw new APIError("NOT_FOUND", { code: "SANDBOX_SHUT", message: SANDBOX_SHUT });
            if (await db.findOne({ model: "user", where: [{ field: "id", value: id }] })) continue;
            throw e;
          }
          const session = await ctx.context.internalAdapter.createSession(id, false, { activeOrganizationId: firmId });
          await setSessionCookie(ctx, { session, user: user as never });
          return ctx.json({ entered: true });
        }
        throw new APIError("TOO_MANY_REQUESTS", { code: "SANDBOX_FULL", message: SANDBOX_FULL });
      }),
    },
    rateLimit: [{ pathMatcher: (path: string) => path === "/sandbox/enter", window: 24 * 60 * 60, max: VISITS_AN_ADDRESS }],
    hooks: {
      before: [
        {
          matcher: (ctx) => !OPEN_TO_VISITORS.some((p) => p.test(ctx.path ?? "")),
          handler: createAuthMiddleware(async (ctx) => {
            const session = await getSessionFromCtx(ctx, { disableCookieCache: true }).catch(() => null);
            if (session && isVisitor(session.user.id)) throw new APIError("FORBIDDEN", { code: "VISITOR_ONLY_LOOKS", message: VISITOR_ONLY_LOOKS });
          }),
        },
      ],
    },
  } satisfies BetterAuthPlugin;
}

// Assumed by Claude:
// - 100 visitors a day is plenty before there is a sales channel; past it, the page says to come back tomorrow.
// - A visitor may connect Claude or ChatGPT, because that is what a prospect wants to try. The connection ends with them, at the next reset.
