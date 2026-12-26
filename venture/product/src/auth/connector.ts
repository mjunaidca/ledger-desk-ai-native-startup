// Who is calling through an AI app (step 21). The token proves the person and the firm they allowed; it is
// never enough by itself. On every call the membership and role are read again from the firm's members, and
// the door's own copy must agree, as for a session (src/auth/tenant.ts). Nothing in the call can name a firm.
import { requireMcpAuth } from "@better-auth/mcp";
import type { DoorStore } from "../dsor/store";
import type { Caller } from "../dsor/types";
import type { LedgerAuth } from "./auth";
import { mayConnect, NOT_LET_IN } from "./connect-rule";
import { isVisitor, SANDBOX_SHUT } from "../sandbox/enter";
import { rolesOf, sameRoles } from "./roles";

/** The token's own name for the firm. Written when the person presses Allow. */
export const FIRM_CLAIM = "ledger_firm";
/** Which of the person's yeses the token was made under (step 24, F-25). Saying yes again later does not revive an older token. */
export const YES_CLAIM = "ledger_yes";
export const SCOPE = "ledger";
/** Our Allow screen says here which firm it named. Sign-in compares it with the session when it makes the connection. */
export const FIRM_SHOWN = "x-ledger-firm-shown";

export type Connected = { ok: true; person: Caller; app: string; stands(): Promise<boolean> } | { ok: false; response: Response };

const refuse = (say: string): Connected => ({ ok: false, response: Response.json({ jsonrpc: "2.0", error: { code: -32001, message: say }, id: null }, { status: 403 }) });

export async function resolveConnector(auth: LedgerAuth, request: Request, store: Pick<DoorStore, "member" | "leaving" | "connectRule">): Promise<Connected> {
  // Only the token is looked at. A cookie that came along signs nobody in here.
  const forAuth = new Headers();
  const bearer = request.headers.get("authorization");
  if (bearer) forAuth.set("authorization", bearer);
  const ctx = await auth.$context;
  const resource = `${new URL(ctx.baseURL).origin}/mcp`;
  let claims: Record<string, unknown> | undefined;
  const response = await requireMcpAuth(
    auth as never,
    (_req: Request, verified: unknown) => {
      claims = verified as Record<string, unknown>;
      return new Response(null);
    },
    { resource, requiredScopes: [SCOPE] },
  )(new Request(request.url, { method: "POST", headers: forAuth }));
  if (!claims) return { ok: false, response };
  const userId = claims.sub;
  const firmId = claims[FIRM_CLAIM];
  if (typeof userId !== "string" || typeof firmId !== "string" || !firmId) return refuse("This connection names no firm. Connect again and choose one.");
  // Step 24 (F-21): a token lives for 15 minutes, so the person's yes is looked for on every call. Disconnecting deletes it.
  const app = String(claims.azp ?? "");
  const under = Array.isArray(claims[YES_CLAIM]) ? (claims[YES_CLAIM] as unknown[]) : [];
  const stands = async () => {
    const yes = await ctx.adapter.findOne<{ id: string }>({ model: "oauthConsent", where: [{ field: "userId", value: userId }, { field: "clientId", value: app }, { field: "referenceId", value: firmId }] });
    return yes !== null && under.includes(yes.id);
  };
  if (!(await stands())) return { ok: false, response: Response.json({ jsonrpc: "2.0", error: { code: -32001, message: "This app was disconnected. Connect it again to use it." }, id: null }, { status: 401, headers: { "www-authenticate": `Bearer error="invalid_token", resource_metadata="${new URL(ctx.baseURL).origin}/.well-known/oauth-protected-resource/mcp"` } }) };
  const member = await ctx.adapter.findOne<{ role: string }>({ model: "member", where: [{ field: "userId", value: userId }, { field: "organizationId", value: firmId }] });
  // Step 24 (founder's decision, 18 December 2026): roles are a list, read once here through the one reader.
  const roles = member ? rolesOf(member.role) : [];
  if (!roles.length) return refuse("You are no longer in this firm. Connect again with a firm you belong to.");
  const door = await store.member(firmId, userId);
  // Step 30: a firm whose deletion was asked for has its rows hidden from the app, so say so, truthfully.
  if (!door && (await store.leaving(firmId))) return refuse("This firm has left Ledger Desk and its records are being deleted. Connect again with another firm.");
  if (!door && isVisitor(userId)) return refuse(SANDBOX_SHUT);
  if (!door || door.kind !== "human" || !sameRoles(door.roles, roles)) return refuse("Your membership is being updated. Try again in a moment.");
  // Step 39: asked on every call, so a change counts at once for someone already connected.
  if (!mayConnect(await store.connectRule(firmId), roles)) return refuse(NOT_LET_IN);
  return { ok: true, person: { userId, firmId, roles, kind: "human" }, app, stands };
}

// Assumed by Claude:
// - A token made before 16 December 2026 does not say which yes it is under, so it is refused once and the app asks for a new one.
// - Reading the membership twice (sign-in's table and the door's copy) on every call is worth its few milliseconds, because a token lives for 15 minutes.
