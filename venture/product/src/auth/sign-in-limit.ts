// Step 24, finding F-18: one account's password can be tried only so often, wherever the tries come from. Better
// Auth's own limiter (turned on in auth.ts) counts by address, so guesses spread over many addresses pass it.
// The count is kept in the same table, and each try is counted before the password is looked at.
import type { BetterAuthPlugin } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import type { AuthRecords } from "./step-up";

export const ACCOUNT_TRIES = 10;
export const ACCOUNT_WINDOW_SECONDS = 15 * 60;
const PATH = "/sign-in/email";
type Adapter = Awaited<AuthRecords["$context"]>["adapter"];
interface Row { key: string; count: number; lastRequest: number | string }

/** The address is kept only as a hash: the table says nothing about who has an account. */
async function keyOf(email: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`sign-in:${email.trim().toLowerCase()}`));
  return `account:${[...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("")}`;
}

/** Counts one try. `lastRequest` is when the window began, so a try that waits never makes the wait longer. */
async function count(db: Adapter, key: string): Promise<boolean> {
  const model = "rateLimit";
  // A few rounds are enough: each one that fails means another try was counted at the same moment.
  for (let round = 0; round < 5; round++) {
    const now = Date.now();
    const begins = now - ACCOUNT_WINDOW_SECONDS * 1000;
    if (await db.incrementOne({ model, where: [{ field: "key", value: key }, { field: "lastRequest", operator: "gt", value: begins }, { field: "count", operator: "lt", value: ACCOUNT_TRIES }], increment: { count: 1 } })) return true;
    const row = (await db.findMany<Row>({ model, where: [{ field: "key", value: key }] }))[0];
    if (!row) {
      try {
        await db.create({ model, data: { key, count: 1, lastRequest: now } });
        return true;
      } catch {
        continue; // Another try made the row first.
      }
    }
    const began = Number(row.lastRequest);
    if (began > begins) {
      if (Number(row.count) >= ACCOUNT_TRIES) return false;
      continue;
    }
    if (await db.incrementOne({ model, where: [{ field: "key", value: key }, { field: "lastRequest", operator: "lte", value: began }], increment: {}, set: { count: 1, lastRequest: now } })) return true;
  }
  return false;
}

export function signInLimit() {
  const emailOf = (body: unknown) => (typeof (body as { email?: unknown } | undefined)?.email === "string" ? (body as { email: string }).email : null);
  return {
    id: "sign-in-limit",
    // Matches no path: it tells Better Auth's clean-up of this table to keep rows as long as our window.
    rateLimit: [{ pathMatcher: () => false, window: ACCOUNT_WINDOW_SECONDS, max: ACCOUNT_TRIES }],
    hooks: {
      before: [{
        matcher: (ctx) => ctx.path === PATH,
        handler: createAuthMiddleware(async (ctx) => {
          const email = emailOf(ctx.body);
          if (email !== null && !(await count(ctx.context.adapter, await keyOf(email)))) throw new APIError("TOO_MANY_REQUESTS", { code: "TOO_MANY_TRIES", message: "Too many tries for this account. Wait 15 minutes, or sign in with your passkey." });
        }),
      }],
      after: [{
        matcher: (ctx) => ctx.path === PATH,
        handler: createAuthMiddleware(async (ctx) => {
          const email = emailOf(ctx.body);
          if (email !== null && ctx.context.newSession) await ctx.context.adapter.deleteMany({ model: "rateLimit", where: [{ field: "key", value: await keyOf(email) }] });
        }),
      }],
    },
  } satisfies BetterAuthPlugin;
}

// Assumed by Claude:
// - Ten tries in 15 minutes is Claude's number. Someone who knows an email can hold that account's password sign-in
//   for 15 minutes at a time; its passkey sign-in still works, and people already signed in are not touched.
