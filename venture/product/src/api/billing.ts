// Step 37: the owner's billing page. The firm and the person come from the session, as in src/api/controls.ts. Nothing
// here takes a card: a bill is paid on the payment company's own page, whose address is given for each open bill.
//
//   GET  /api/v1/billing          the offer, what the firm agreed to, its bills and its charges
//   POST /api/v1/billing/accept   { firmId, offer }: the owner's yes to every part of the offer on their screen
//   POST /api/v1/billing/dispute  { firmId, clientId, month, reason }
import { may } from "../auth/roles";
import type { Resolved } from "../auth/tenant";
import { DAYS_TO_DISPUTE, OFFER, sameTerms } from "../billing/rules";
import type { BillingStore } from "../billing/store";

export interface BillingApiDeps {
  origin: string;
  on: boolean;
  caller(headers: Headers): Promise<Resolved>;
  store: Pick<BillingStore, "plan" | "accept" | "charges" | "invoices" | "dispute">;
  /** The person's own sign-in address, where the bill goes. */
  emailOf(userId: string): Promise<string | null>;
  now(): Date;
}
const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const refuse = (status: number, error: string) => json(status, { error });
const PATHS = ["GET /api/v1/billing", "POST /api/v1/billing/accept", "POST /api/v1/billing/dispute"];

export function billingApi(d: BillingApiDeps): { handle(request: Request): Promise<Response | null> } {
  return {
    async handle(request) {
      const route = `${request.method} ${new URL(request.url).pathname}`;
      if (!PATHS.includes(route)) return null;
      if (request.method === "POST" && request.headers.get("origin") !== d.origin) return refuse(403, "This press did not come from our page.");
      const who = await d.caller(request.headers);
      if (!who.ok) return refuse(who.status, who.reason);
      const { firmId, userId, roles } = who.caller;
      if (!may(roles, "manage_billing")) return refuse(403, "Only the firm's owner can see and pay its bills.");
      if (!d.on) return route === PATHS[0] ? json(200, { on: false }) : refuse(409, "Billing is not switched on. Nothing was done.");

      if (route === PATHS[0]) {
        const [plan, bills, charges] = [await d.store.plan(firmId), await d.store.invoices(firmId), await d.store.charges(firmId)];
        return json(200, { on: true, firmId, offer: OFFER, plan, bills, charges, daysToDispute: DAYS_TO_DISPUTE });
      }
      const body = (await request.json().catch(() => ({}))) as Record<string, unknown> | null;
      // The firm is the session's. The page also says whose bills it shows: another tab may have moved the session.
      if (body?.firmId !== firmId) return refuse(409, "You are now working in another firm. Open this page again. Nothing was done.");
      if (route === PATHS[1]) {
        if (!sameTerms(OFFER, body.offer)) return refuse(409, "The price on your screen is not today's. Open this page again. Nothing was agreed.");
        const email = await d.emailOf(userId);
        if (!email) return refuse(409, "Your account has no email to send a bill to. Nothing was agreed.");
        await d.store.accept(firmId, OFFER, { by: userId, email, at: d.now().toISOString() });
        return json(200, { accepted: true });
      }
      const { clientId, month, reason } = body;
      if (typeof clientId !== "string" || typeof month !== "string" || typeof reason !== "string" || !reason.trim() || reason.length > 1000) return refuse(400, "Name the client's month and say what is wrong, in up to 1,000 characters.");
      const r = await d.store.dispute(firmId, { clientId, month, by: userId, reason: reason.trim(), at: d.now().toISOString() });
      if (r === "no_charge") return refuse(404, "Your firm has no charge for that month.");
      if (r === "too_late") return refuse(409, `A signed month can be disputed for ${DAYS_TO_DISPUTE} days. That time has passed for this one.`);
      return json(200, { raised: true, already: r === "already" });
    },
  };
}

// Assumed by Claude:
// - The owner alone sees bills, agrees to a price and disputes a month; an admin does not.
