// Step 37: shared by the billing tests. A firm pays for each client month its reviewer signed (the founder's pick, 23 December 2026).
// A throwaway Postgres with every part a deploy adds, and a made-up Stripe. No key, no real money, no real firm.
import { readFileSync } from "node:fs";
import { afterEach } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { recordsOver, WORKER_ROLE_SQL } from "../../src/db/records-connection";
import { billingGate } from "../../src/billing/gate";
import { decideDispute } from "../../src/billing/decide";
import { cents, OFFER } from "../../src/billing/rules";
import { billFirm } from "../../src/billing/run";
import { billingStore } from "../../src/billing/store";
import { stripeOver } from "../../src/billing/stripe";
import { writeUsage } from "../../src/usage/postgres-usage";
import { freshLedger } from "../native/harness.mjs";
import { fakeStripe } from "./fake-stripe";

type Row = Record<string, unknown>;
const read = (p: string) => readFileSync(decodeURIComponent(new URL(`../../${p}`, import.meta.url).pathname), "utf8");
const closers: Array<() => Promise<unknown>> = [];
afterEach(async () => { for (const c of closers.splice(0)) await c().catch(() => undefined); });
const KEY = "sk_test_made_up";
/** One client month at today's price, in cents, so a new price in src/billing/rules.ts breaks no test. */
export const P = Number(cents(OFFER.price));
export const A = "firm-a", B = "firm-b";
let n = 0;

export async function world() {
  const d = await freshLedger();
  closers.push(() => d.close());
  const q = (t: string, p?: unknown[]): Promise<Row[]> => d.ownerPool.query(t, p).then((r: { rows: Row[] }) => r.rows);
  const id = `${process.pid}_${++n}`;
  await setUpDatabase(q, read, {}, { worker: `t_bw_${id}`, auth: `t_ba_${id}` });
  const login = `t_bl_${id}`;
  await q(`DROP ROLE IF EXISTS ${login}`);
  for (const s of WORKER_ROLE_SQL) await q(s.replaceAll("ledger_worker", login).replace("$PASSWORD", "'test-only-not-a-real-password'"));
  const url = d.connectionStringFor(login);
  const records = recordsOver(url);
  closers.unshift(() => records.close());
  for (const f of [A, B]) {
    await q("INSERT INTO door_firms (firm_id, exception_limit) VALUES ($1, '500.00')", [f]);
    for (const c of ["client-1", "client-2", "client-3", "mock_sample"]) await q("INSERT INTO door_clients (firm_id, client_id, settings) VALUES ($1, $2, '{\"adapter\":\"fake\"}')", [f, c]);
  }
  const stripe = fakeStripe();
  const store = billingStore(records);
  const at = { now: "2026-12-01T03:00:00Z" };
  const deps = { store, stripe: stripeOver({ key: KEY, fetch: stripe.fetch }), now: () => new Date(at.now) };
  /** The reviewer signed this client's month: the usage row the firm's coordinator writes. */
  const signed = (firm: string, clientId: string, month: string, signedAt: string, sample = false) =>
    writeUsage(records, firm, { jobs: [], calls: [], entries: [], outcomes: [], signed: [{ correlationId: `month-${clientId}-${month}`, clientId, month, signedAt, openItems: 0, selfConfirmed: false, sample }] });
  /** `count` made-up card payments in the client's own ledger. */
  const payments = async (firm: string, clientId: string, month: string, count: number) => {
    await q("INSERT INTO ledger_accounts (firm_id, client_id, code, name, currency) VALUES ($1,$2,'10100','Checking','USD'), ($1,$2,'50000','Parts','USD') ON CONFLICT DO NOTHING", [firm, clientId]);
    await q("INSERT INTO ledger_periods (firm_id, client_id, month) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING", [firm, clientId, month]);
    await q(`WITH e AS (INSERT INTO ledger_entries (firm_id, client_id, month, entry_date, memo, currency, idempotency_key, payload_hash, rule_id, rulebook_version)
               SELECT $1, $2, $3::text, ($3::text || '-05')::date, 'made up', 'USD', $2::text || '-' || $3::text || '-' || g, 'h', 'r', 'v' FROM generate_series(1, $4::int) g RETURNING entry_id)
             INSERT INTO ledger_lines (entry_id, line_no, firm_id, client_id, account, amount)
               SELECT entry_id, l.no, $1, $2, l.account, l.amount FROM e CROSS JOIN (VALUES (1, '10100', -1.00), (2, '50000', 1.00)) AS l(no, account, amount)`, [firm, clientId, month, count]);
  };
  const run = async (firm: string, now: string) => { at.now = now; stripe.at(now); await billFirm(deps, firm); };
  const accept = (firm: string, when = "2026-11-01T00:00:00Z", terms = OFFER) => store.accept(firm, terms, { by: `own-${firm}`, email: `billing@${firm}.example`, at: when });
  /** The free first month is behind it, and the plan is agreed. */
  const paying = async (firm: string) => { await accept(firm); await signed(firm, "client-1", "2026-10", "2026-11-05T10:00:00Z"); };
  const gate = (firm: string, clientId: string, month: string, now: string) => billingGate({ on: true, store, now: () => new Date(now) }, { firmId: firm, clientId, month });
  return { d, q, url, records, stripe, store, deps, signed, payments, run, accept, paying, gate };
}
/** The founder's decision on a dispute, on one owner connection, as scripts/billing-dispute.sh runs it. */
export async function decide(w: Awaited<ReturnType<typeof world>>, upheld: boolean) {
  const c = await w.d.ownerPool.connect();
  try { await decideDispute(c, A, "client-2", "2026-10", upheld, upheld ? "" : "The reviewer signed it with the invoice in front of them."); } finally { c.release(); }
}
/** What each charge is, in cents, free ones left out. */
export const amounts = async (w: Awaited<ReturnType<typeof world>>, firm = A) => (await w.store.charges(firm)).filter((c) => !c.free).map((c) => Number(cents(c.amount)));

// Assumed by Claude: None.
