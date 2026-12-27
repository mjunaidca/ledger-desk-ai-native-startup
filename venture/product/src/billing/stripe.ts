// Step 37: the few Stripe calls billing makes, over plain fetch (docs.stripe.com, read 23 December 2026). Test mode only:
// a key that is not a test key is refused before any call. Every call that makes something carries an idempotency key,
// and the caller looks for what an earlier try made before it makes anything (src/billing/run.ts).
import { z } from "zod";
import { cents, money } from "./rules";
import type { InvoiceStatus } from "./types";

const API = "https://api.stripe.com";
/** Pinned, so a change of the account's default version changes nothing here. */
const VERSION = "2026-12-16.endive";

const Meta = z.record(z.string(), z.string()).nullish().transform((m) => m ?? {});
const Thing = z.object({ id: z.string(), metadata: Meta });
const Invoice = z.object({
  id: z.string(), customer: z.string(), status: z.enum(["draft", "open", "paid", "void", "uncollectible"]),
  total: z.number().int(), amount_remaining: z.number().int(), due_date: z.number().int().nullable(), hosted_invoice_url: z.string().nullish(), metadata: Meta,
});
export interface StripeInvoice { id: string; customer: string; status: InvoiceStatus; total: string; remaining: string; dueAt: string | null; payUrl: string | null; metadata: Record<string, string> }

export class StripeRefused extends Error {
  constructor(readonly status: number) {
    // Never Stripe's own message: it can quote what was sent.
    super(`Stripe answered ${status}.`);
    this.name = "StripeRefused";
  }
}

const signed = (n: number) => (n < 0 ? `-${money(BigInt(-n))}` : money(BigInt(n)));
const invoiceOf = (raw: unknown): StripeInvoice => {
  const v = Invoice.parse(raw);
  return {
    id: v.id, customer: v.customer, status: v.status, total: signed(v.total), remaining: signed(v.amount_remaining),
    dueAt: v.due_date === null ? null : new Date(v.due_date * 1000).toISOString(),
    payUrl: v.hosted_invoice_url?.startsWith("https://") ? v.hosted_invoice_url : null, metadata: v.metadata,
  };
};

const PRODUCT = { month: "A client's month, signed by your reviewer", extra: "Bank and card transactions above those included" };
const priceKey = (part: "month" | "extra", each: string) => `ledger-desk-${part}-usd-${cents(each)}`;

export function stripeOver(d: { key: string; fetch: typeof fetch }) {
  if (!/^(sk|rk)_test_/.test(d.key)) throw new Error("Billing runs in Stripe's test mode only: this is not a test key.");
  const call = async (method: "GET" | "POST", path: string, params: Record<string, string>, idempotencyKey?: string, waitMs = 20_000): Promise<unknown> => {
    const q = new URLSearchParams(params).toString();
    const res = await d.fetch(`${API}${path}${method === "GET" && q ? `?${q}` : ""}`, {
      method,
      headers: {
        authorization: `Bearer ${d.key}`, "stripe-version": VERSION,
        ...(method === "POST" ? { "content-type": "application/x-www-form-urlencoded", "idempotency-key": idempotencyKey! } : {}),
      },
      ...(method === "POST" ? { body: q } : {}),
      signal: AbortSignal.timeout(waitMs),
    });
    if (!res.ok) throw new StripeRefused(res.status);
    return res.json();
  };
  /** The one in a list that carries our own reference, on whichever page it is. */
  const find = async (path: string, params: Record<string, string>, name: string, ref: string): Promise<string | null> => {
    let after: string | undefined;
    for (;;) {
      const page = z.object({ data: z.array(Thing), has_more: z.boolean() }).parse(await call("GET", path, { ...params, limit: "100", ...(after ? { starting_after: after } : {}) }));
      const hit = page.data.find((x) => x.metadata[name] === ref);
      if (hit) return hit.id;
      after = page.data.at(-1)?.id;
      if (!page.has_more || !after) return null;
    }
  };
  const make = async (path: string, params: Record<string, string>, key: string) => Thing.parse(await call("POST", path, params, key)).id;

  return {
    /** Whether Stripe takes this key, asked by reading one bill. "unknown": Stripe didn't say, which is not a no. A read can't show that a restricted key may also write. */
    keyWorks: async (): Promise<"yes" | "no" | "unknown"> => {
      try {
        await call("GET", "/v1/invoices", { limit: "1" }, undefined, 5_000);
        return "yes";
      } catch (e) {
        return e instanceof StripeRefused && (e.status === 401 || e.status === 403) ? "no" : "unknown";
      }
    },
    findCustomer: (firm: string, email: string) => find("/v1/customers", { email }, "firm", firm),
    makeCustomer: (firm: string, email: string) => make("/v1/customers", { email, "metadata[firm]": firm }, `customer-${firm}`),
    /** A price at Stripe is one product and one amount, the same for every firm. Its lookup key is ours, so it is found again. */
    findPrice: async (part: "month" | "extra", each: string): Promise<string | null> =>
      z.object({ data: z.array(Thing) }).parse(await call("GET", "/v1/prices", { "lookup_keys[0]": priceKey(part, each), limit: "1" })).data[0]?.id ?? null,
    makePrice: (part: "month" | "extra", each: string) =>
      make("/v1/prices", { currency: "usd", unit_amount: String(cents(each)), lookup_key: priceKey(part, each), "product_data[name]": PRODUCT[part] }, `price-${priceKey(part, each)}`),
    findItem: (invoice: string, ref: string) => find("/v1/invoiceitems", { invoice }, "charge", ref),
    /** What the firm reads on its bill: the month and our reference, never the client's name or ID. */
    makeItem: (customer: string, invoice: string, i: { ref: string; price: string; count: number; words: string }) =>
      make("/v1/invoiceitems", { customer, invoice, "pricing[price]": i.price, quantity: String(i.count), description: i.words, "metadata[charge]": i.ref }, `item-${i.ref}`),
    findInvoice: (customer: string, billMonth: string) => find("/v1/invoices", { customer }, "bill_month", billMonth),
    makeInvoice: (customer: string, firm: string, billMonth: string, days: number) =>
      make("/v1/invoices", {
        customer, collection_method: "send_invoice", days_until_due: String(days), auto_advance: "false", pending_invoice_items_behavior: "exclude",
        "metadata[firm]": firm, "metadata[bill_month]": billMonth,
      }, `invoice-${firm}-${billMonth}`),
    invoice: async (id: string) => invoiceOf(await call("GET", `/v1/invoices/${encodeURIComponent(id)}`, {})),
    finalize: async (id: string) => invoiceOf(await call("POST", `/v1/invoices/${encodeURIComponent(id)}/finalize`, {}, `finalize-${id}`)),
    findCredit: (invoice: string, chargeId: string) => find("/v1/credit_notes", { invoice }, "charge", chargeId),
    /** Stripe first lowers what is still owed on the bill; what was already paid is kept as the firm's credit for its next bill. */
    makeCredit: (invoice: StripeInvoice, c: { id: string; amount: string }) => {
      const all = cents(c.amount), owed = cents(invoice.remaining), paid = all > owed ? all - owed : 0n;
      return make("/v1/credit_notes", { invoice: invoice.id, amount: String(all), ...(paid > 0n ? { credit_amount: String(paid) } : {}), "metadata[charge]": c.id }, `credit-${c.id}`);
    },
  };
}
export type Stripe = ReturnType<typeof stripeOver>;

// Assumed by Claude:
// - Written from Stripe's docs and tested against a made-up Stripe (test/billing/fake-stripe.ts); and run once from start to end on Stripe's test mode, 23 December 2026 (step-37-get-paid/evidence/stripe-test-mode-run.txt). Stripe's own messages to our webhook were not part of that run.
