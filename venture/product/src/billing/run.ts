// Step 37: once a day for each firm: read how its bills stand, charge what was signed, make last month's bill, and
// credit what the founder upheld. Any step may fail and any run may be repeated: before making anything it looks for
// what an earlier try already made, first in our own rows, then at Stripe, whose idempotency keys may be forgotten.
import { cents, DAYS_TO_PAY, linesOf, money } from "./rules";
import type { BillingStore } from "./store";
import type { Stripe, StripeInvoice } from "./stripe";
import type { Bill, SentKind } from "./types";

export interface BillingDeps { store: BillingStore; stripe: Stripe; now(): Date }

export const billOf = (billMonth: string, v: StripeInvoice): Bill => ({ id: v.id, billMonth, status: v.status, total: v.total, remaining: v.remaining, dueAt: v.dueAt, payUrl: v.payUrl });

/** Keeps what Stripe says about a bill, when it says something new. */
export async function noteIfNew(store: BillingStore, firmId: string, now: Bill): Promise<void> {
  const was = (await store.invoices(firmId)).find((b) => b.id === now.id);
  if (was && (was.status === "paid" || was.status === "void" || (was.status === now.status && was.remaining === now.remaining && was.dueAt === now.dueAt))) return;
  await store.noteInvoice(firmId, now);
}

export async function billFirm({ store, stripe, now }: BillingDeps, firmId: string): Promise<void> {
  const plan = await store.plan(firmId);
  if (!plan) return;
  const at = now().toISOString();

  for (const b of await store.invoices(firmId)) if (b.status !== "paid" && b.status !== "void") await noteIfNew(store, firmId, billOf(b.billMonth, await stripe.invoice(b.id)));

  await store.chargeSigned(firmId, at);
  const toPay = async () => (await store.charges(firmId)).filter((c) => cents(c.amount) > 0n);
  if (!(await toPay()).length) return;

  const once = async (kind: SentKind, ref: string, find: () => Promise<string | null>, make: () => Promise<string>): Promise<string> => {
    const had = await store.sent(firmId, kind, ref);
    if (had) return had;
    const id = (await find()) ?? (await make());
    await store.noteSent(firmId, kind, ref, id);
    return id;
  };
  const customer = await once("customer", "", () => stripe.findCustomer(firmId, plan.email), () => stripe.makeCustomer(firmId, plan.email));

  // The draft comes first, and each line is put on that draft by name: a line can never land on another month's bill.
  for (const billMonth of await store.billsDue(firmId, at.slice(0, 7))) {
    const on = (await toPay()).filter((c) => c.billMonth === billMonth);
    const id = await once("invoice", billMonth, () => stripe.findInvoice(customer, billMonth), () => stripe.makeInvoice(customer, firmId, billMonth, DAYS_TO_PAY));
    let v = await stripe.invoice(id);
    if (v.status === "draft") {
      for (const c of on) for (const l of linesOf(plan, c.transactions)) {
        const ref = `${c.id}:${l.part}`;
        const price = await once("price", `${l.part}:${l.each}`, () => stripe.findPrice(l.part, l.each), () => stripe.makePrice(l.part, l.each));
        const words = `${l.part === "month" ? `One client's month, ${c.month}, signed by your reviewer.` : `${l.count} bank and card transactions above the ${plan.included} included, ${c.month}.`} Reference ${c.id.slice(0, 8)}`;
        await once("item", ref, () => stripe.findItem(id, ref), () => stripe.makeItem(customer, id, { ref, price, count: l.count, words }));
      }
      v = await stripe.invoice(id);
      const expected = money(on.reduce((s, c) => s + cents(c.amount), 0n));
      if (v.total !== expected) throw new Error("A draft bill does not add up to its charges, so it was not sent.");
      v = await stripe.finalize(id);
    }
    await noteIfNew(store, firmId, billOf(billMonth, v));
  }

  const bills = await store.invoices(firmId);
  for (const c of await toPay()) {
    if (c.dispute !== "upheld" || c.credited) continue;
    const bill = bills.find((b) => b.billMonth === c.billMonth);
    // Not billed yet: it is credited once its bill exists.
    if (!bill || bill.status === "draft" || bill.status === "void") continue;
    const v = await stripe.invoice(bill.id);
    await once("credit", c.id, () => stripe.findCredit(v.id, c.id), () => stripe.makeCredit(v, c));
    await noteIfNew(store, firmId, billOf(c.billMonth, await stripe.invoice(bill.id)));
  }
}

// Assumed by Claude:
// - A month upheld before its bill is made still appears on that bill, and its credit follows in the same run.
