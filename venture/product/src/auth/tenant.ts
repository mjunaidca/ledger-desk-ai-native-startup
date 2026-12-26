// The tenant module (step 20): the one place that works out who is calling, for which firm and in
// which role. Every route, tool, page and channel asks it first, once per request:
// 1. The session, verified by Better Auth from its own database (no cookie cache).
// 2. The firm: the session's active firm. Better Auth lets a person choose only a firm they belong to.
// 3. The membership and role, read again from the firm's members on this request, so a removed
//    person or a changed role counts at once.
// 4. The door's own copy of the members must agree. If it does not, the request is refused, not guessed.
// Nothing in the request's body, headers, query or any document can name the firm.
import type { DoorStore } from "../dsor/store";
import type { Caller } from "../dsor/types";
import type { LedgerAuth } from "./auth";
import { isVisitor, SANDBOX_SHUT } from "../sandbox/enter";
import { rolesOf, sameRoles } from "./roles";

export type Resolved = { ok: true; caller: Caller } | { ok: false; status: 401 | 403 | 503; reason: string };

const no = (status: 401 | 403 | 503, reason: string): Resolved => ({ ok: false, status, reason });
// Step 28 (A4): when the sign-in records could not be reached, say that, not "Not signed in". Any other error still
// counts as not signed in, as before, so a forged or broken cookie is refused the same way.
const UNREACHABLE = "Sign-in could not be checked just now. Nothing was done; try again in a minute.";
const unreachable = (e: unknown) => {
  const code = String((e as { code?: unknown })?.code ?? "");
  return /^(ECONN|ENOTFOUND|ETIMEDOUT|EPIPE|EAI_|57P0|08)/.test(code) || /Connection terminated|not queryable|timeout|socket|fetch failed/i.test(String((e as Error)?.message));
};

/** Only the cookie or the bearer token is passed on: nothing else in the request reaches sign-in. */
function signInHeaders(headers: Headers): Headers {
  const forAuth = new Headers();
  for (const name of ["cookie", "authorization"]) {
    const v = headers.get(name);
    if (v) forAuth.set(name, v);
  }
  return forAuth;
}
/** The ID of the session itself, for a record sign-in writes about it (step 44). Null when nobody is signed in. */
export async function sessionIdOf(auth: LedgerAuth, headers: Headers): Promise<string | null> {
  return (await auth.api.getSession({ headers: signInHeaders(headers), query: { disableCookieCache: true } }))?.session.id ?? null;
}

export async function resolveCaller(auth: LedgerAuth, headers: Headers, store: DoorStore): Promise<Resolved> {
  const forAuth = signInHeaders(headers);
  let session: Awaited<ReturnType<LedgerAuth["api"]["getSession"]>>;
  try {
    session = await auth.api.getSession({ headers: forAuth, query: { disableCookieCache: true } });
  } catch (e) {
    return unreachable(e) ? no(503, UNREACHABLE) : no(401, "Not signed in.");
  }
  if (!session) return no(401, "Not signed in.");
  const userId = session.user.id;
  const firmId = (session.session as { activeOrganizationId?: string | null }).activeOrganizationId;
  if (!firmId) return no(403, "Choose a firm first.");

  // Read again from the firm's members, on this request.
  let member: Awaited<ReturnType<LedgerAuth["api"]["getActiveMember"]>> | null;
  try {
    member = await auth.api.getActiveMember({ headers: forAuth });
  } catch (e) {
    if (unreachable(e)) return no(503, UNREACHABLE);
    member = null;
  }
  if (!member || member.userId !== userId || member.organizationId !== firmId) return no(403, "You are not a member of this firm.");
  // Step 24 (founder's decision, 18 December 2026): roles are a list. Better Auth keeps them as one text value with
  // commas; they are read here, once, through the one reader, and passed on as a list.
  const roles = rolesOf(member.role);
  if (!roles.length) return no(403, "Your role in this firm is not one this product knows.");

  // The door's own records must say the same, or nothing runs.
  const door = await store.member(firmId, userId);
  // Step 30: a firm whose deletion was asked for has its rows hidden from the app, so say so, truthfully.
  if (!door && (await store.leaving(firmId))) return no(403, "This firm has left Ledger Desk and its records are being deleted. Choose another firm.");
  // Step 47: the sandbox was turned off, or their day is over. The database hides them from that moment.
  if (!door && isVisitor(userId)) return no(403, SANDBOX_SHUT);
  if (!door || door.kind !== "human" || !sameRoles(door.roles, roles)) return no(403, "Your membership is being updated. Try again in a moment.");

  return { ok: true, caller: { userId, firmId, roles, kind: "human" } };
}
