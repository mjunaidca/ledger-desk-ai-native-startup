// Step 37: Stripe tells us a bill changed. The message only says which bill to look at: what it claims is never
// believed, the bill is read again from Stripe. So a replay, an old message or two out of order do no harm.
import { z } from "zod";
import { billOf, noteIfNew, type BillingDeps } from "./run";
import { StripeRefused } from "./stripe";

export const STRIPE_PATH = "/events/stripe";
const MOST_CHARACTERS = 500_000;
const TOLERANCE_SECONDS = 300;
const Event = z.object({ type: z.string(), data: z.object({ object: z.object({ id: z.string() }) }) });

/** docs.stripe.com/webhooks, "Verify webhook signatures manually": HMAC-SHA256 of "<t>.<body>"; only v1 counts. */
async function genuine(raw: string, header: string, secret: string, now: number): Promise<boolean> {
  const parts = header.split(",").map((p) => p.trim().split("=", 2) as [string, string | undefined]);
  const t = parts.find(([k]) => k === "t")?.[1];
  if (!t || !/^\d{1,12}$/.test(t) || Math.abs(now / 1000 - Number(t)) > TOLERANCE_SECONDS) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  for (const [k, v] of parts) {
    if (k !== "v1" || !v || !/^[0-9a-f]{64}$/.test(v)) continue;
    if (await crypto.subtle.verify("HMAC", key, Uint8Array.from(v.match(/../g)!, (h) => parseInt(h, 16)), enc.encode(`${t}.${raw}`))) return true;
  }
  return false;
}

export function stripeWebhook(d: BillingDeps & { secret: string }) {
  return async (request: Request): Promise<Response> => {
    if (request.method !== "POST") return new Response("Only POST is answered here.", { status: 405, headers: { allow: "POST" } });
    const raw = await request.text();
    if (raw.length > MOST_CHARACTERS) return new Response("too long", { status: 413 });
    if (!(await genuine(raw, request.headers.get("stripe-signature") ?? "", d.secret, d.now().getTime()))) return new Response("refused", { status: 400 });
    let body: unknown;
    try { body = JSON.parse(raw); } catch { return new Response("refused", { status: 400 }); }
    const e = Event.safeParse(body);
    if (!e.success || !e.data.type.startsWith("invoice.") || !/^in_\w+$/.test(e.data.data.object.id)) return new Response("nothing to do");
    let v;
    try {
      v = await d.stripe.invoice(e.data.data.object.id);
    } catch (err) {
      // A bill Stripe does not have (a deleted draft) stays that way: a retry would not help.
      if (err instanceof StripeRefused && err.status === 404) return new Response("nothing to do");
      throw err;
    }
    const { firm, bill_month: billMonth } = v.metadata;
    // The firm is the one we wrote on the bill ourselves, and only if the bill's customer is that firm's.
    if (!firm || !/^[A-Za-z0-9_-]{1,64}$/.test(firm) || !billMonth || v.status === "draft" || (await d.store.sent(firm, "customer", "")) !== v.customer) return new Response("nothing to do");
    await noteIfNew(d.store, firm, billOf(billMonth, v));
    return new Response("ok");
  };
}

// Assumed by Claude:
// - Five minutes between Stripe signing a message and our reading it is Stripe's own default tolerance.
