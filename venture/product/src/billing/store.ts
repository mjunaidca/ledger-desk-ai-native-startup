// Step 37: billing's rows, always inside one firm (src/billing/schema.sql says what each table holds).
import type { RecordsConnection } from "../db/records-connection";
import type { Query } from "../dsor/records/postgres-store";
import { SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID } from "../sample/template";
import { DAYS_LATE, DAYS_TO_DISPUTE, daysAfter, priceOf } from "./rules";

import type { Bill, Charge, DisputeAnswer, InvoiceStatus, Plan, SentKind, Terms } from "./types";

const iso = (v: unknown) => new Date(v as string).toISOString();
const SAMPLES = [SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID];
/** One firm's billing writes that depend on each other take turns, for this transaction only. */
const inTurn = (q: Query, firmId: string) => q("SELECT pg_advisory_xact_lock(hashtextextended('billing:' || $1, 0))", [firmId]);
/** Bank and card accounts in our chart (rulebook table: 10100 to 10300 bank, 21100 card). Petty cash is neither. */
const BANK_OR_CARD = "^(10[1-3]|211)[0-9]{2}$";

export function billingStore(sql: Pick<RecordsConnection, "tx" | "ledger">) {
  /** Bank and card transactions of one client month in our own ledger; null when its books are kept elsewhere. */
  const countOf = (firmId: string, clientId: string, month: string) =>
    sql.ledger.tx({ firmId, clientId }, async (q): Promise<number | null> => {
      const [r] = await q(
        `SELECT EXISTS (SELECT 1 FROM ledger_periods WHERE firm_id = $1 AND client_id = $2 AND month = $3) AS ours,
                (SELECT count(*) FROM ledger_entries e WHERE e.firm_id = $1 AND e.client_id = $2 AND e.month = $3
                    AND EXISTS (SELECT 1 FROM ledger_lines l WHERE l.entry_id = e.entry_id AND l.firm_id = $1 AND l.client_id = $2 AND l.account ~ $4)) AS n`,
        [firmId, clientId, month, BANK_OR_CARD],
      );
      return r?.ours === true ? Number(r.n) : null;
    });

  const plan = (firmId: string) =>
    sql.tx(firmId, async (q): Promise<Plan | null> => {
      const [r] = await q("SELECT price::text, bigger_from, bigger_price::text, included, extra::text, currency, email, accepted_at FROM billing_plans WHERE firm_id = $1", [firmId]);
      return r ? { price: String(r.price), bigger: r.bigger_from === null ? null : { from: Number(r.bigger_from), price: String(r.bigger_price) }, included: Number(r.included), extra: String(r.extra), currency: String(r.currency), email: String(r.email), acceptedAt: iso(r.accepted_at) } : null;
    });

  return {
    plan,
    /** The owner agrees to exactly these terms, the ones their screen showed. The first yes stands. */
    accept: (firmId: string, t: Terms, a: { by: string; email: string; at: string }) =>
      sql.tx(firmId, async (q) => void (await q(
        "INSERT INTO billing_plans (firm_id, price, bigger_from, bigger_price, included, extra, currency, accepted_by, email, accepted_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT DO NOTHING",
        [firmId, t.price, t.bigger?.from ?? null, t.bigger?.price ?? null, t.included, t.extra, t.currency, a.by, a.email, a.at],
      ))),

    /** One charge for each client month signed since the firm agreed to a price. Run twice, it adds nothing the second time. */
    async chargeSigned(firmId: string, now: string): Promise<void> {
      const p = await plan(firmId);
      if (!p) return;
      const due = await sql.tx(firmId, (q) => q(
        `SELECT s.client_id, s.month FROM usage_months_signed s
          WHERE s.firm_id = $1 AND NOT s.sample AND s.signed_at >= $2
            AND NOT EXISTS (SELECT 1 FROM billing_charges c WHERE c.firm_id = s.firm_id AND c.client_id = s.client_id AND c.month = s.month)
          ORDER BY s.signed_at, s.client_id, s.month`, [firmId, p.acceptedAt]));
      for (const d of due) {
        const [clientId, month] = [String(d.client_id), String(d.month)];
        const n = await countOf(firmId, clientId, month);
        await sql.tx(firmId, async (q) => {
          await inTurn(q, firmId);
          // The firm's very first signed month is free, also when it was signed before the price was agreed.
          const [f] = await q(
            `SELECT NOT EXISTS (SELECT 1 FROM billing_charges WHERE firm_id = $1 AND free IS NOT NULL)
                AND NOT EXISTS (SELECT 1 FROM usage_months_signed o JOIN usage_months_signed s ON s.firm_id = o.firm_id AND s.client_id = $2 AND s.month = $3
                                 WHERE o.firm_id = $1 AND NOT o.sample AND (o.signed_at, o.client_id, o.month) < (s.signed_at, s.client_id, s.month)) AS free`,
            [firmId, clientId, month]);
          const free = f?.free === true;
          // It goes on the bill of the month it was signed in, or on this month's when that bill is already made.
          await q(
            `INSERT INTO billing_charges (firm_id, client_id, month, bill_month, signed_at, transactions, free, amount, currency)
             SELECT s.firm_id, s.client_id, s.month,
                    CASE WHEN EXISTS (SELECT 1 FROM billing_bills b WHERE b.firm_id = s.firm_id AND b.bill_month = to_char(s.signed_at AT TIME ZONE 'UTC', 'YYYY-MM'))
                         THEN $4 ELSE to_char(s.signed_at AT TIME ZONE 'UTC', 'YYYY-MM') END,
                    s.signed_at, $5::int, $6::text, $7::numeric, $8
               FROM usage_months_signed s WHERE s.firm_id = $1 AND s.client_id = $2 AND s.month = $3
             ON CONFLICT (firm_id, client_id, month) DO NOTHING`,
            [firmId, clientId, month, now.slice(0, 7), n, free ? "first_month" : null, free ? "0.00" : priceOf(p, n), p.currency]);
        });
      }
    },

    charges: (firmId: string) =>
      sql.tx(firmId, async (q): Promise<Charge[]> =>
        (await q(
          `SELECT c.charge_id, c.client_id, c.month, c.bill_month, c.signed_at, c.transactions, c.free, c.amount::text AS amount,
                  d.client_id IS NOT NULL AS disputed, x.upheld, x.answer, s.made_id IS NOT NULL AS credited
             FROM billing_charges c
             LEFT JOIN billing_disputes d ON d.firm_id = c.firm_id AND d.client_id = c.client_id AND d.month = c.month
             LEFT JOIN billing_dispute_decisions x ON x.firm_id = c.firm_id AND x.client_id = c.client_id AND x.month = c.month
             LEFT JOIN billing_sent s ON s.firm_id = c.firm_id AND s.kind = 'credit' AND s.ref = c.charge_id::text
            WHERE c.firm_id = $1 ORDER BY c.signed_at, c.client_id, c.month`, [firmId])
        ).map((r) => ({
          id: String(r.charge_id), clientId: String(r.client_id), month: String(r.month), billMonth: String(r.bill_month), signedAt: iso(r.signed_at),
          transactions: r.transactions === null ? null : Number(r.transactions), free: r.free === null ? null : "first_month", amount: String(r.amount),
          dispute: !r.disputed ? null : r.upheld === null ? "open" : r.upheld ? "upheld" : "refused", credited: r.credited === true, answer: r.answer === null ? null : String(r.answer),
        }))),

    /** Closes the bill of every past month that has something to pay, so no charge joins it later, and lists those bills. */
    billsDue: (firmId: string, thisMonth: string) =>
      sql.tx(firmId, async (q): Promise<string[]> => {
        await inTurn(q, firmId);
        await q("INSERT INTO billing_bills (firm_id, bill_month) SELECT DISTINCT firm_id, bill_month FROM billing_charges WHERE firm_id = $1 AND bill_month < $2 AND amount > 0 ON CONFLICT DO NOTHING", [firmId, thisMonth]);
        return (await q(
          `SELECT bill_month FROM billing_bills b WHERE b.firm_id = $1
              AND NOT EXISTS (SELECT 1 FROM billing_invoice_states i WHERE i.firm_id = b.firm_id AND i.bill_month = b.bill_month AND i.status <> 'draft')
            ORDER BY bill_month`, [firmId])).map((r) => String(r.bill_month));
      }),

    sent: (firmId: string, kind: SentKind, ref: string) =>
      sql.tx(firmId, async (q): Promise<string | null> => {
        const [r] = await q("SELECT made_id FROM billing_sent WHERE firm_id = $1 AND kind = $2 AND ref = $3", [firmId, kind, ref]);
        return r ? String(r.made_id) : null;
      }),
    noteSent: (firmId: string, kind: SentKind, ref: string, madeId: string) =>
      sql.tx(firmId, async (q) => void (await q("INSERT INTO billing_sent (firm_id, kind, ref, made_id) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING", [firmId, kind, ref, madeId]))),

    /** Each bill as it stands. Paid and void are final: an older reading written late never undoes them. */
    invoices: (firmId: string) =>
      sql.tx(firmId, async (q): Promise<Bill[]> =>
        (await q(
          `SELECT DISTINCT ON (invoice_id) invoice_id, bill_month, status, total::text AS total, remaining::text AS remaining, due_at, pay_url
             FROM billing_invoice_states WHERE firm_id = $1 ORDER BY invoice_id, (status IN ('paid', 'void')) DESC, seq DESC`, [firmId])
        ).map((r) => ({
          id: String(r.invoice_id), billMonth: String(r.bill_month), status: r.status as InvoiceStatus, total: String(r.total), remaining: String(r.remaining),
          dueAt: r.due_at === null ? null : iso(r.due_at), payUrl: r.pay_url === null ? null : String(r.pay_url),
        })).sort((a, b) => a.billMonth.localeCompare(b.billMonth))),
    noteInvoice: (firmId: string, b: Bill) =>
      sql.tx(firmId, async (q) => void (await q(
        "INSERT INTO billing_invoice_states (firm_id, invoice_id, bill_month, status, total, remaining, due_at, pay_url) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
        [firmId, b.id, b.billMonth, b.status, b.total, b.remaining, b.dueAt, b.payUrl]))),

    dispute: (firmId: string, d: { clientId: string; month: string; by: string; reason: string; at: string }) =>
      sql.tx(firmId, async (q): Promise<DisputeAnswer> => {
        const [c] = await q("SELECT signed_at FROM billing_charges WHERE firm_id = $1 AND client_id = $2 AND month = $3 AND amount > 0", [firmId, d.clientId, d.month]);
        if (!c) return "no_charge";
        if (d.at > daysAfter(iso(c.signed_at), DAYS_TO_DISPUTE)) return "too_late";
        const added = await q("INSERT INTO billing_disputes (firm_id, client_id, month, raised_by, reason, raised_at) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT DO NOTHING RETURNING month", [firmId, d.clientId, d.month, d.by, d.reason, d.at]);
        return added.length ? "raised" : "already";
      }),

    /** The one client month a firm may start before it agrees to a price: the first to ask gets it, and keeps it. */
    takeFreeStart: (firmId: string, clientId: string, month: string) =>
      sql.tx(firmId, async (q): Promise<boolean> => {
        await q("INSERT INTO billing_free_start (firm_id, client_id, month) VALUES ($1, $2, $3) ON CONFLICT (firm_id) DO NOTHING", [firmId, clientId, month]);
        return (await q("SELECT 1 AS mine FROM billing_free_start WHERE firm_id = $1 AND client_id = $2 AND month = $3", [firmId, clientId, month])).length > 0;
      }),

    /** What the paid check asks about one client month. */
    standing: (firmId: string, clientId: string, month: string, now: string) =>
      sql.tx(firmId, async (q) => {
        const [r] = await q(
          `SELECT EXISTS (SELECT 1 FROM matters WHERE firm_id = $1 AND client_id = $2 AND month = $3) AS this_started,
                  EXISTS (SELECT 1 FROM matters WHERE firm_id = $1 AND client_id <> ALL ($5::text[]))
                    OR EXISTS (SELECT 1 FROM billing_free_start WHERE firm_id = $1 AND (client_id, month) <> ($2, $3)) AS any_started,
                  EXISTS (SELECT 1 FROM billing_plans WHERE firm_id = $1) AS plan,
                  EXISTS (SELECT 1 FROM (SELECT DISTINCT ON (invoice_id) status, remaining, due_at FROM billing_invoice_states WHERE firm_id = $1
                                          ORDER BY invoice_id, (status IN ('paid', 'void')) DESC, seq DESC) i
                           WHERE i.status IN ('open', 'uncollectible') AND i.remaining > 0 AND i.due_at < $4) AS late`,
          [firmId, clientId, month, daysAfter(now, -DAYS_LATE), SAMPLES]);
        return { thisStarted: r?.this_started === true, anyStarted: r?.any_started === true, plan: r?.plan === true, late: r?.late === true };
      }),
  };
}
export type BillingStore = ReturnType<typeof billingStore>;

// Assumed by Claude:
// - When the first signed month's row is recovered late, after another month was already given the free place, the free one stays as given.
// - A "transaction" is a ledger entry of the month that touches a bank or card account. A transfer between two of them counts once.
// - The count is taken when the charge is made, at the first daily run after the signature.
