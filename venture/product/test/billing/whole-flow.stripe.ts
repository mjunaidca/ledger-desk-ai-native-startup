// Step 37: one made-up firm from its yes to the price to its credit, with Stripe's own test mode. The database is a
// throwaway one on this computer, and the dates we give our own code are made up, because a bill is made on the 1st.
// Stripe itself, the payment on its page and every amount it answers are real test-mode ones. No real money.
import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { decideDispute } from "../../src/billing/decide";
import { billingGate } from "../../src/billing/gate";
import { billFirm } from "../../src/billing/run";
import { stripeOver } from "../../src/billing/stripe";
import { world } from "./kit";

/** Where the bill's payment address goes, for whoever pays it, and where the timed lines go. */
const PAY_AT = process.env.PAY_AT ?? "/dev/null", SHOW = process.env.SHOW ?? "/dev/null";

it("agree, sign, bill, stop when late, pay, dispute, credit, and run everything twice", async () => {
  const key = /^STRIPE_SECRET_KEY=(.+)$/m.exec(readFileSync(".dev.vars", "utf8"))?.[1] ?? "";
  const w = await world();
  // Its own name each run, because Stripe keeps what earlier runs made.
  const run = Date.now().toString(36), firm = `demo-${run}`, other = `demo-other-${run}`;
  const began = Date.now(), lines: string[] = [];
  const say = (what: string) => {
    lines.push(`${((Date.now() - began) / 1000).toFixed(1).padStart(6)} s  ${what}`);
    writeFileSync(SHOW, `${lines.join("\n")}\n`);
  };
  let writes = 0;
  const counted: typeof fetch = (u, i) => {
    if (i?.method === "POST") writes++;
    return fetch(u, i);
  };
  const stripe = stripeOver({ key, fetch: counted });
  const daily = (f: string, now: string) => billFirm({ store: w.store, stripe, now: () => new Date(now) }, f);
  const gate = (now: string) => billingGate({ on: true, store: w.store, now: () => new Date(now) }, { firmId: firm, clientId: "client-3", month: "2026-12" });
  for (const f of [firm, other]) {
    await w.q("INSERT INTO door_firms (firm_id, exception_limit) VALUES ($1, '500.00')", [f]);
    for (const c of ["client-1", "client-2", "client-3"]) await w.q("INSERT INTO door_clients (firm_id, client_id, settings) VALUES ($1, $2, '{\"adapter\":\"fake\"}')", [f, c]);
    await w.accept(f);
  }
  say("Two made-up firms agreed to the price: $25, $37 above 200 transactions, $0.25 for each above 400");

  await w.signed(firm, "client-1", "2026-10", "2026-11-05T10:00:00Z");
  await w.payments(firm, "client-2", "2026-10", 410);
  await w.signed(firm, "client-2", "2026-10", "2026-11-10T10:00:00Z");
  await w.payments(firm, "client-3", "2026-10", 90);
  await w.signed(firm, "client-3", "2026-10", "2026-11-12T10:00:00Z");
  await w.signed(other, "client-1", "2026-10", "2026-11-05T10:00:00Z");
  await w.signed(other, "client-2", "2026-10", "2026-11-06T10:00:00Z");
  say("Signed: 3 months at the first firm (the first is free, one has 410 transactions, one has 90), 2 at the other");

  await daily(firm, "2026-12-01T03:00:00Z");
  await daily(other, "2026-12-01T03:00:00Z");
  const [bill] = await w.store.invoices(firm), [theirs] = await w.store.invoices(other);
  expect(bill).toMatchObject({ status: "open", total: "64.50", remaining: "64.50" });
  expect(theirs).toMatchObject({ status: "open", total: "25.00" });
  say(`Stripe made one bill for each firm: $${bill!.total} ($37.00 + 10 x $0.25 + $25.00) and $${theirs!.total}`);

  const before = writes;
  await daily(firm, "2026-12-02T03:00:00Z");
  expect(writes).toBe(before);
  say("The daily run ran again: nothing new was sent to Stripe");

  const late = new Date(Date.parse(bill!.dueAt!) + 15 * 86_400_000).toISOString();
  expect(await gate(late)).toEqual({ ok: false, reason: "unpaid" });
  say("Pretending it is 15 days past the due date: a new month is refused");

  writeFileSync(PAY_AT, bill!.payUrl!);
  say("Waiting for the bill to be paid on Stripe's page");
  for (let i = 0; i < 300 && (await stripe.invoice(bill!.id)).status !== "paid"; i++) await new Promise((r) => setTimeout(r, 2500));
  await daily(firm, "2026-12-05T03:00:00Z");
  expect((await w.store.invoices(firm))[0]).toMatchObject({ status: "paid", remaining: "0.00" });
  expect(await gate(late)).toEqual({ ok: true });
  say("Paid with a test card on Stripe's page. The next daily run saw it, and a new month may start again");

  expect(await w.store.dispute(firm, { clientId: "client-2", month: "2026-10", by: "own", reason: "Made up: a repair is in the wrong account.", at: "2026-12-06T10:00:00Z" })).toBe("raised");
  const c = await w.d.ownerPool.connect();
  try {
    await decideDispute(c, firm, "client-2", "2026-10", true, "You are right.");
  } finally {
    c.release();
  }
  await daily(firm, "2026-12-07T03:00:00Z");
  const credits = writes;
  await daily(firm, "2026-12-08T03:00:00Z");
  expect(writes).toBe(credits);
  expect((await w.store.charges(firm)).find((x) => x.clientId === "client-2")).toMatchObject({ amount: "39.50", credited: true });
  const customer = (await w.store.sent(firm, "customer", ""))!;
  const kept = (await (await fetch(`https://api.stripe.com/v1/customers/${customer}`, { headers: { authorization: `Bearer ${key}` } })).json()) as { balance: number };
  expect(kept.balance).toBe(-3950);
  say("One month disputed and upheld: Stripe keeps $39.50 as credit. The run after that added nothing");

  await w.payments(firm, "client-3", "2026-11", 210);
  await w.signed(firm, "client-3", "2026-11", "2026-12-10T10:00:00Z");
  await daily(firm, "2027-01-01T03:00:00Z");
  expect((await w.store.invoices(firm))[1]).toMatchObject({ total: "37.00", remaining: "0.00", status: "paid" });
  say("Next month's bill of $37.00 was paid from the credit, so the firm owes nothing and $2.50 of credit is left");
});

// Assumed by Claude:
// - Signing in, starting a month and the reviewer's signature are not in this run: the signed month's usage row is written directly. Other tests cover those parts.
