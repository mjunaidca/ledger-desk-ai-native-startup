// Step 24, finding F-21 (the founder's answer, 16 December 2026): during the pilot only Claude and ChatGPT connect.
// An AI app names itself with the address of a public document, and the name written in that document is the app's
// own word. So the address is compared with the ones the two companies publish, before anything is fetched or shown.
//
// Read 16 December 2026:
// - Claude on the web, desktop and phone, and Cowork: the document itself, which sends people back only to
//   https://claude.ai/api/mcp/auth_callback, the address in claude.com/docs/connectors/building/authentication.
// - Claude Code: the document that same page links.
// - ChatGPT: developers.openai.com/plugins/build/auth gives one address, or one with the connection's ID in it.
import type { BetterAuthPlugin } from "better-auth";
import { APIError, createAuthEndpoint, createAuthMiddleware, sessionMiddleware } from "better-auth/api";
import type { AuthRecords } from "./step-up";

const EXACT = new Set(["https://claude.ai/oauth/mcp-oauth-client-metadata", "https://claude.ai/oauth/claude-code-client-metadata", "https://chatgpt.com/oauth/client.json"]);
const CHATGPT_OF_ONE_CONNECTION = /^https:\/\/chatgpt\.com\/oauth\/[A-Za-z0-9_-]{1,128}\/client\.json$/;

/** Compared as plain text: an address written in any other way is not one of these. */
/** Step 40: the connection is ChatGPT's, by the document it signed in with. Never by the name an app gives itself in a call. */
export const isChatGpt = (id: unknown): boolean => typeof id === "string" && id.startsWith("https://chatgpt.com/");
export const knownApp = (id: unknown): boolean => typeof id === "string" && !/\s/.test(id) && (EXACT.has(id) || CHATGPT_OF_ONE_CONNECTION.test(id));

/** Ends the notices an AI app asked for in this person's name, in one firm (mcp/webhooks.ts). */
export type StopNotices = (firmId: string, userId: string) => Promise<void>;

/** Ends every AI app's connection of this person: their refresh tokens, the yes that each call looks for (connector.ts) and their notices. */
async function disconnectAll(adapter: Awaited<AuthRecords["$context"]>["adapter"], userId: string, stopNotices?: StopNotices): Promise<void> {
  // The yes goes first: once it is gone, no token works, whatever happens to the next two lines.
  for (const model of ["oauthConsent", "oauthAccessToken", "oauthRefreshToken"]) await adapter.deleteMany({ model, where: [{ field: "userId", value: userId }] });
  if (!stopNotices) return;
  const firms = await adapter.findMany<{ organizationId: string }>({ model: "member", where: [{ field: "userId", value: userId }] });
  for (const f of firms) await stopNotices(f.organizationId, userId);
}

export function connectedApps(known: (id: unknown) => boolean, stopNotices?: StopNotices) {
  return {
    id: "connected-apps",
    endpoints: {
      disconnectApps: createAuthEndpoint("/connected-apps/disconnect", { method: "POST", use: [sessionMiddleware] }, async (ctx) => {
        await disconnectAll(ctx.context.adapter, ctx.context.session.user.id, stopNotices);
        return ctx.json({ disconnected: true });
      }),
    },
    hooks: {
      before: [
        {
          matcher: (ctx) => ctx.path === "/oauth2/authorize" || ctx.path === "/oauth2/token",
          handler: createAuthMiddleware(async (ctx) => {
            const from = (ctx.path === "/oauth2/token" ? ctx.body : ctx.query) as { client_id?: unknown } | undefined;
            if (!known(from?.client_id)) throw new APIError("FORBIDDEN", { code: "APP_NOT_KNOWN", message: "During the pilot only Claude and ChatGPT can connect to Ledger Desk. Nothing was connected." });
          }),
        },
        {
          // Someone who changes their password may be shutting a thief out, so every other session ends too.
          matcher: (ctx) => ctx.path === "/change-password",
          handler: createAuthMiddleware(async (ctx) => ({ context: { ...ctx, body: { ...(ctx.body as object), revokeOtherSessions: true } } })),
        },
      ],
      after: [
        {
          matcher: (ctx) => ctx.path === "/change-password",
          handler: createAuthMiddleware(async (ctx) => {
            // A new session is made only when the password was right and has been changed.
            const userId = ctx.context.newSession?.user.id;
            if (userId) await disconnectAll(ctx.context.adapter, userId, stopNotices);
          }),
        },
      ],
    },
  } satisfies BetterAuthPlugin;
}

// Assumed by Claude:
// - "Claude" covers Claude Code, which sends people back to their own computer. Another program on that computer could answer in its place; no website can.
// - Both companies can change these addresses. A refused connection then says only Claude and ChatGPT can connect, and this list needs the new one.
