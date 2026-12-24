// Step 37: billing with this Worker's own bindings. Off when BILLING is "off" or not set. When it is "on", a start of a month asks the paid
// check, and the daily run and Stripe's messages need the test key and the webhook's secret (Worker secrets).
import { recordsOver, type RecordsConnection } from "../db/records-connection";
import type { MonthKey } from "../month/contract";
import { errorKind } from "../privacy/clean";
import { billingGate } from "./gate";
import type { BillingAnswer } from "./rules";
import { billFirm } from "./run";
import { billingStore } from "./store";
import { stripeOver } from "./stripe";
import { stripeWebhook } from "./webhook";

type BillingEnv = Pick<Env, "BILLING" | "RECORDS_DB" | "STRIPE_SECRET_KEY" | "STRIPE_WEBHOOK_SECRET">;

/** A mistyped setting must not quietly mean "charge nobody": anything but "on", "off" or nothing is an error. */
export function billingOn(env: Pick<Env, "BILLING">): boolean {
  if (env.BILLING === "on") return true;
  if (env.BILLING === undefined || env.BILLING === "off") return false;
  throw new Error('BILLING must be "on" or "off".');
}

export async function mayBill(env: Pick<Env, "BILLING" | "STRIPE_SECRET_KEY">, sql: RecordsConnection | undefined, key: MonthKey, why: "start" | "ask" | "draft" = "start"): Promise<BillingAnswer> {
  if (!billingOn(env)) return { ok: true };
  // On without the key no bill is ever made, so no month starts for nothing.
  if (!env.STRIPE_SECRET_KEY) throw new Error("BILLING is on without STRIPE_SECRET_KEY, so no month can be billed.");
  // On, but with nowhere to look: no month starts unchecked.
  if (!sql) throw new Error("BILLING is on without RECORDS_DB, so the paid check cannot be made.");
  return billingGate({ on: true, store: billingStore(sql), now: () => new Date() }, key, why);
}

const stripeIn = (key: string) => stripeOver({ key, fetch: (input, init) => fetch(input, init) });

export async function runBilling(env: BillingEnv): Promise<void> {
  if (!billingOn(env)) return;
  if (!env.RECORDS_DB || !env.STRIPE_SECRET_KEY) throw new Error("BILLING is on without RECORDS_DB or STRIPE_SECRET_KEY, so no bill can be made.");
  const sql = recordsOver(env.RECORDS_DB.connectionString);
  let failed = 0;
  try {
    const deps = { store: billingStore(sql), stripe: stripeIn(env.STRIPE_SECRET_KEY), now: () => new Date() };
    const firms = await sql.firmIds();
    // One firm's trouble never holds up another's bill.
    for (const firmId of firms) {
      try {
        await billFirm(deps, firmId);
      } catch (e) {
        failed += 1;
        console.warn(JSON.stringify({ event: "billing_firm_failed", firm: firmId, error: errorKind(e) }));
      }
    }
    console.log(JSON.stringify({ event: "billing", firms: firms.length, failed }));
  } finally {
    await sql.close();
  }
}

export async function receiveStripe(request: Request, env: BillingEnv): Promise<Response> {
  if (!billingOn(env) || !env.RECORDS_DB || !env.STRIPE_SECRET_KEY || !env.STRIPE_WEBHOOK_SECRET) return new Response("not found", { status: 404 });
  const sql = recordsOver(env.RECORDS_DB.connectionString);
  try {
    return await stripeWebhook({ store: billingStore(sql), stripe: stripeIn(env.STRIPE_SECRET_KEY), secret: env.STRIPE_WEBHOOK_SECRET, now: () => new Date() })(request);
  } catch (e) {
    // Not 2xx, so Stripe sends it again.
    console.warn(JSON.stringify({ event: "stripe_message_failed", error: errorKind(e) }));
    return new Response("Not read yet. Send it again.", { status: 503 });
  } finally {
    await sql.close();
  }
}
// Assumed by Claude: None.
