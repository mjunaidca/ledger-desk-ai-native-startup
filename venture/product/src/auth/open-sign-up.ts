// Step 40 (the founder's pick, 24 December 2026): anyone may open an account and one firm, to try Ledger Desk on the
// made-up client. A firm brings in real books only once the founder has approved it. Off unless OPEN_SIGN_UP is "on".
//
// We send no email, so an email here is only what someone typed. Two rules follow:
// - approval names the firm's ID, never an email, so typing someone's email gains nothing;
// - nobody can list the invitations made for the email they typed: Better Auth refuses that for an unchecked email, and
//   test/tenant/open-sign-up.test.ts fails if that ever changes. Only the invitation link says which one it is.
import { hasRole, rolesOf } from "./roles";
import type { AuthRecords } from "./step-up";

type Adapter = Awaited<AuthRecords["$context"]>["adapter"];

/** What a day may cost us: each firm's AI work has its own monthly cap, so new firms are capped too. */
export const NEW_FIRMS_A_DAY = 20;
const DAY = 24 * 60 * 60 * 1000;
const MINUTE = 60 * 1000;

export type OpenSignUp = { on: boolean; approvedFirms: readonly string[]; firmOwners: readonly string[] };

/** Anything but "on" or "off" is a mistake, and a mistake never opens the door. */
export function openSignUpFrom(env: { OPEN_SIGN_UP?: string; APPROVED_FIRMS?: string }, firmOwners: readonly string[]): OpenSignUp {
  const list = (env.APPROVED_FIRMS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return { on: env.OPEN_SIGN_UP === "on", approvedFirms: list, firmOwners };
}

export const ONE_FIRM = "You already own a firm in Ledger Desk. One person opens one firm.";
export const FULL_TODAY = "Ledger Desk has opened as many new firms as it takes in a day. Try again tomorrow.";

export const OPENING = "Your firm is already being opened. If you don't see it in a minute, try again.";

/** Keeps `id` for this request alone: the row's ID is the table's key, so of two requests at the same moment one gets it. */
async function take(db: Adapter, id: string, until: number, now: number): Promise<boolean> {
  const held = await db.findOne<{ expiresAt: string | Date }>({ model: "verification", where: [{ field: "id", value: id }] });
  if (held && new Date(held.expiresAt).getTime() > now) return false;
  if (held) await db.deleteMany({ model: "verification", where: [{ field: "id", value: id }, { field: "expiresAt", operator: "lte", value: new Date(now) }] });
  try {
    await db.create({ model: "verification", data: { id, identifier: id, value: "taken", expiresAt: new Date(until), createdAt: new Date(now), updatedAt: new Date(now) }, forceAllowId: true });
    return true;
  } catch (e) {
    // Somebody else got it in between. Any other trouble is not a "no": it goes up, and no firm is opened.
    if (await db.findOne({ model: "verification", where: [{ field: "id", value: id }] })) return false;
    throw e;
  }
}

/**
 * Null when this person may open a firm now, with their place taken; otherwise the sentence to show. A place is counted
 * by the UTC day and is not given back, so deleting a firm or a failed try frees none.
 */
export async function whyNoFirm(db: Adapter, userId: string, now = Date.now()): Promise<string | null> {
  const owns = async () => (await db.findMany<{ role: string }>({ model: "member", where: [{ field: "userId", value: userId }] })).some((m) => hasRole(rolesOf(m.role), "owner"));
  if (await owns()) return ONE_FIRM;
  if (!(await take(db, `opening-firm:${userId}`, now + MINUTE, now))) return OPENING;
  // Read again: an earlier try of theirs may have finished before the line above.
  if (await owns()) return ONE_FIRM;
  const day = new Date(now).toISOString().slice(0, 10);
  for (let n = 1; n <= NEW_FIRMS_A_DAY; n++) if (await take(db, `new-firm:${day}:${n}`, now + 2 * DAY, now)) return null;
  // Nothing is being opened, so their next try should hear the same answer, not "already being opened".
  await db.deleteMany({ model: "verification", where: [{ field: "id", value: `opening-firm:${userId}` }] });
  return FULL_TODAY;
}

export const NO_REAL_PAPERS = "This firm is trying Ledger Desk on the made-up client, so it takes no documents or messages of yours yet. That opens once Ledger Desk has approved the firm. Nothing was kept.";
/** OpenAI checks that we run this address by reading one word here (its submission guide, read 24 December 2026). */
export const CHALLENGE_PATH = "/.well-known/openai-apps-challenge";
export function challengeAnswer(request: Request, word: string | undefined): Response | null {
  if (new URL(request.url).pathname !== CHALLENGE_PATH) return null;
  return word ? new Response(word, { headers: { "content-type": "text/plain; charset=utf-8" } }) : new Response("Not found", { status: 404 });
}
export const NOT_APPROVED = "This firm is trying Ledger Desk on the made-up client. Real books open once Ledger Desk has approved the firm. Nothing was brought in.";

/**
 * May this firm bring in real books, documents or a phone? The firm's ID is on our list. While sign-up is closed, a firm
 * of an owner we named counts too, as before step 40; once anyone may sign up it doesn't, because an email is only typed.
 */
export async function mayBringBooks(auth: AuthRecords, open: OpenSignUp, firmId: string): Promise<boolean> {
  if (open.approvedFirms.includes(firmId)) return true;
  if (open.on) return false;
  const { adapter } = await auth.$context;
  const owners = (await adapter.findMany<{ role: string; userId: string }>({ model: "member", where: [{ field: "organizationId", value: firmId }] })).filter((m) => hasRole(rolesOf(m.role), "owner"));
  const named = new Set(open.firmOwners.map((e) => e.trim().toLowerCase()));
  for (const o of owners) {
    const user = await adapter.findOne<{ email: string }>({ model: "user", where: [{ field: "id", value: o.userId }] });
    if (user && named.has(user.email.trim().toLowerCase())) return true;
  }
  return false;
}

// Assumed by Claude:
// - 20 new firms a day. With the $1.00 monthly cap on each firm's AI work, a day of made-up firms can cost at most $20.
// - The places are kept in sign-in's own verification table, so no new table is needed. A row holds a user's ID for a minute, and nothing else about them.
// - The check on real books runs whether sign-up is open or closed, so closing it again frees no firm opened meanwhile.
