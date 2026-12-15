// Who is calling through an AI app (step 21). The token proves the person and the firm they allowed; it is
// never enough by itself. On every call the membership and role are read again from the firm's members, and
// the door's own copy must agree, as for a session (src/auth/tenant.ts). Nothing in the call can name a firm.
import { requireMcpAuth } from "@better-auth/mcp";
import type { DoorStore } from "../dsor/store";
import type { Caller } from "../dsor/types";
import type { LedgerAuth } from "./auth";
import { isFirmRole } from "./roles";

/** The token's own name for the firm. Written when the person presses Allow. */
export const FIRM_CLAIM = "ledger_firm";
export const SCOPE = "ledger";
/** Our Allow screen says here which firm it named. Sign-in compares it with the session when it makes the connection. */
export const FIRM_SHOWN = "x-ledger-firm-shown";

export type Connected = { ok: true; person: Caller; app: string } | { ok: false; response: Response };

const refuse = (say: string): Connected => ({ ok: false, response: Response.json({ jsonrpc: "2.0", error: { code: -32001, message: say }, id: null }, { status: 403 }) });

export async function resolveConnector(auth: LedgerAuth, request: Request, store: Pick<DoorStore, "member">): Promise<Connected> {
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
  const member = await ctx.adapter.findOne<{ role: string }>({ model: "member", where: [{ field: "userId", value: userId }, { field: "organizationId", value: firmId }] });
  if (!member || !isFirmRole(member.role)) return refuse("You are no longer in this firm. Connect again with a firm you belong to.");
  const door = await store.member(firmId, userId);
  if (!door || door.kind !== "human" || door.role !== member.role) return refuse("Your membership is being updated. Try again in a moment.");
  return { ok: true, person: { userId, firmId, role: member.role, kind: "human" }, app: String(claims.azp ?? "") };
}

// Assumed by Claude:
// - Reading the membership twice (sign-in's table and the door's copy) on every call is worth its few milliseconds, because a token lives for 15 minutes.
