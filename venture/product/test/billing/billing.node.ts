// Step 37, tests first: a firm pays for each client month its reviewer signed (the founder's pick, 23 December 2026).
// A throwaway Postgres and a made-up Stripe. No key, no real money, no real firm.
import { describe, expect, it } from "vitest";
import { linesOf, OFFER, priceOf, sameTerms } from "../../src/billing/rules";
import { stripeOver } from "../../src/billing/stripe";
import { writeUsage } from "../../src/usage/postgres-usage";
import { A, B, P, amounts, world } from "./kit";

describe("what is charged", () => {
  it("a signed month is charged once; a rejected month, which is never signed, and a sample month are not", async () => {
    const w = await world();
    await w.paying(A);
    await w.signed(A, "client-2", "2026-11", "2026-12-04T10:00:00Z");
    await w.signed(A, "mock_sample", "2026-11", "2026-12-04T10:00:00Z", true);
    // client-3's month was rejected: its job and outcome are on record, and no signed row.
    await writeUsage(w.records, A, { jobs: [{ correlationId: "month-rejected", kind: "month_close", clientId: "client-3", month: "2026-11", what: null, startedAt: "2026-12-02T10:00:00Z" }], calls: [], entries: [], signed: [],
      outcomes: [{ correlationId: "month-rejected", clientId: "client-3", outcome: "corrected", entries: 1, correctedEntries: 1, reviewMinutes: null, decidedAt: "2026-12-04T10:00:00Z", rule: "r", key: "k" }] });
    await w.run(A, "2026-12-05T03:00:00Z");
    expect(await amounts(w)).toEqual([P]);
  });

  it("the first signed month is free, and stays the only free one", async () => {
    const w = await world();
    await w.accept(A);
    await w.signed(A, "client-1", "2026-11", "2026-12-02T10:00:00Z");
    await w.signed(A, "client-2", "2026-11", "2026-12-03T10:00:00Z");
    await w.run(A, "2026-12-05T03:00:00Z");
    expect((await w.store.charges(A)).map((c) => [c.clientId, c.free, c.amount])).toEqual([["client-1", "first_month", "0.00"], ["client-2", null, OFFER.price]]);
    expect(await amounts(w)).toEqual([P]);
  });

  it("up to 200 transactions is $25, above 200 is $37, and the 401st and on cost 0.25 each", async () => {
    const w = await world();
    await w.paying(A);
    await w.payments(A, "client-1", "2026-11", 200);
    await w.payments(A, "client-2", "2026-11", 201);
    await w.payments(A, "client-3", "2026-11", 410);
    await w.signed(A, "client-1", "2026-11", "2026-12-01T10:00:00Z");
    await w.signed(A, "client-2", "2026-11", "2026-12-02T10:00:00Z");
    await w.signed(A, "client-3", "2026-11", "2026-12-03T10:00:00Z");
    await w.run(A, "2026-12-05T03:00:00Z");
    expect(await amounts(w)).toEqual([2500, 3700, 3950]);
    expect([400, 401].map((n) => priceOf(OFFER, n))).toEqual(["37.00", "37.25"]);
  });

  // Made up for this test, so another offer than today's is tried too.
  const TWO = { ...OFFER, price: "25.00", bigger: { from: 500, price: "37.00" }, included: 1000 };
  it("with two sizes, a bigger month costs the bigger price from its limit on, and is kept as agreed", async () => {
    expect([null, 0, 499, 500, 1000, 1002].map((n) => priceOf(TWO, n))).toEqual(["25.00", "25.00", "25.00", "37.00", "37.00", "37.50"]);
    expect(linesOf(TWO, 1002)).toEqual([{ part: "month", each: "37.00", count: 1 }, { part: "extra", each: "0.25", count: 2 }]);
    const w = await world();
    await w.accept(A, "2026-11-01T00:00:00Z", TWO);
    expect(await w.store.plan(A)).toMatchObject(TWO);
  });

  it("an offer is the same only when every part is", () => {
    for (const t of [OFFER, TWO]) {
      expect(sameTerms(t, JSON.parse(JSON.stringify(t)))).toBe(true);
      for (const change of [{ price: "1.00" }, { included: 300 }, { extra: "0.50" }, { currency: "EUR" }, { bigger: { from: 1, price: "99.00" } }, { bigger: undefined }]) expect(sameTerms(t, { ...t, ...change })).toBe(false);
    }
    expect(sameTerms(TWO, OFFER)).toBe(false);
    expect(sameTerms(OFFER, null)).toBe(false);
  });

  it("nothing is charged to a firm that has not agreed to a price", async () => {
    const w = await world();
    await w.signed(A, "client-1", "2026-10", "2026-11-05T10:00:00Z");
    await w.signed(A, "client-2", "2026-10", "2026-11-06T10:00:00Z");
    await w.run(A, "2026-12-01T03:00:00Z");
    expect(w.stripe.seen).toEqual([]);
    await w.accept(A, "2026-12-02T00:00:00Z");
    await w.run(A, "2026-12-05T03:00:00Z");
    expect(w.stripe.items).toEqual([]);
  });
});

describe("never twice", () => {
  it("the same run again, and two runs at the same moment, charge once", async () => {
    const w = await world();
    await w.paying(A);
    await w.signed(A, "client-2", "2026-11", "2026-12-04T10:00:00Z");
    await Promise.allSettled([w.run(A, "2027-01-01T03:00:00Z"), w.run(A, "2027-01-01T03:00:00Z")]);
    await w.run(A, "2027-01-02T03:00:00Z");
    expect(await amounts(w)).toEqual([P]);
    expect([w.stripe.customers.length, w.stripe.items.length, w.stripe.prices.length]).toEqual([1, 1, 1]);
    expect(w.stripe.invoices).toMatchObject([{ status: "open", total: P }]);
  });

  for (const [what, path] of [["charge", /invoiceitems$/], ["bill", /invoices$/], ["bill's last step", /finalize$/], ["customer", /customers$/], ["price", /prices$/]] as const) {
    it(`Stripe did the ${what} but the answer was lost, and Stripe has since forgotten the key: found, not sent again`, async () => {
      const w = await world();
      await w.paying(A);
      await w.signed(A, "client-2", "2026-11", "2026-11-28T10:00:00Z");
      w.stripe.fail("lost", path);
      await w.run(A, "2026-12-01T03:00:00Z").catch(() => undefined);
      w.stripe.forgetKeys();
      await w.run(A, "2026-12-02T03:00:00Z");
      expect([w.stripe.customers.length, w.stripe.items.length, w.stripe.invoices.length, w.stripe.prices.length]).toEqual([1, 1, 1, 1]);
      expect(w.stripe.invoices[0]).toMatchObject({ status: "open", total: P });
    });
  }

  it("Stripe could not be reached: nothing is lost, the next run sends it", async () => {
    const w = await world();
    await w.paying(A);
    await w.signed(A, "client-2", "2026-11", "2026-12-04T10:00:00Z");
    w.stripe.fail("down", /invoiceitems$/);
    await w.run(A, "2027-01-01T03:00:00Z").catch(() => undefined);
    expect(w.stripe.items).toEqual([]);
    await w.run(A, "2027-01-02T03:00:00Z");
    expect(w.stripe.invoices).toMatchObject([{ status: "open", total: P }]);
  });
});

describe("the bill", () => {
  it("one bill a month for all the months signed, due in 14 days, and one firm's work never on another's", async () => {
    const w = await world();
    for (const f of [A, B]) await w.paying(f);
    await w.signed(A, "client-2", "2026-10", "2026-11-10T10:00:00Z");
    await w.signed(A, "client-3", "2026-10", "2026-11-11T10:00:00Z");
    await w.signed(B, "client-2", "2026-10", "2026-11-12T10:00:00Z");
    for (const f of [A, B]) for (const day of ["2026-11-13", "2026-12-01", "2026-12-02"]) await w.run(f, `${day}T03:00:00Z`);
    expect(w.stripe.invoices.map((i) => i.total)).toEqual([2 * P, P]);
    expect(w.stripe.invoices[0]!.due_date).toBe(Date.parse("2026-12-15T03:00:00Z") / 1000);
    const [ofA, ofB] = w.stripe.customers.map((c) => c.id);
    expect(ofA).not.toBe(ofB);
    for (const i of w.stripe.items) expect(w.stripe.invoices.find((v) => v.id === i.invoice)!.customer).toBe(i.customer);
    expect((await w.store.charges(B)).every((c) => c.clientId !== "client-3")).toBe(true);
    expect(await w.store.invoices(B)).toHaveLength(1);
  });

  it("a month signed early on the 1st waits for its own bill, it does not join last month's", async () => {
    const w = await world();
    await w.paying(A);
    await w.signed(A, "client-2", "2026-10", "2026-11-28T10:00:00Z");
    await w.signed(A, "client-3", "2026-10", "2026-12-01T01:00:00Z");
    await w.run(A, "2026-12-01T03:00:00Z");
    expect(w.stripe.invoices.map((i) => i.total)).toEqual([P]);
    await w.run(A, "2027-01-01T03:00:00Z");
    expect(w.stripe.invoices.map((i) => i.total)).toEqual([P, P]);
  });

  it("a signature that reached us late gets its own line on its own month's bill, whatever else is waiting", async () => {
    const w = await world();
    await w.paying(A);
    await w.signed(A, "client-3", "2026-11", "2026-12-04T10:00:00Z");
    await w.run(A, "2026-12-05T03:00:00Z");
    // Signed in November, its row recovered only now.
    await w.signed(A, "client-2", "2026-10", "2026-11-20T10:00:00Z");
    await w.run(A, "2026-12-06T03:00:00Z");
    expect(w.stripe.invoices).toMatchObject([{ status: "open", total: P }]);
    await w.run(A, "2027-01-01T03:00:00Z");
    expect(w.stripe.invoices).toMatchObject([{ status: "open", total: P }, { status: "open", total: P }]);
  });

  it("a month with extra transactions is two lines, each at a price kept at Stripe", async () => {
    const w = await world();
    await w.paying(A);
    await w.payments(A, "client-2", "2026-10", 410);
    await w.signed(A, "client-2", "2026-10", "2026-11-28T10:00:00Z");
    await w.run(A, "2026-12-01T03:00:00Z");
    expect(w.stripe.items.map((i) => i.amount)).toEqual([3700, 250]);
    expect(w.stripe.prices.map((p) => p.unit_amount)).toEqual([3700, 25]);
    expect(w.stripe.invoices).toMatchObject([{ status: "open", total: 3950 }]);
  });

  it("a draft that does not add up to our own charges is not sent", async () => {
    const w = await world();
    await w.paying(A);
    await w.signed(A, "client-2", "2026-11", "2026-11-28T10:00:00Z");
    // The draft was made, then something else was put on it by hand in Stripe's dashboard.
    w.stripe.fail("down", /invoiceitems$/);
    await w.run(A, "2026-12-01T03:00:00Z").catch(() => undefined);
    w.stripe.invoices[0]!.total = 900;
    await expect(w.run(A, "2026-12-02T03:00:00Z")).rejects.toThrow(/does not add up/);
    expect(w.stripe.invoices[0]!.status).toBe("draft");
  });

  it("a client's ID never goes to Stripe", async () => {
    const w = await world();
    await w.paying(A);
    await w.signed(A, "client-2", "2026-11", "2026-11-28T10:00:00Z");
    await w.run(A, "2026-12-01T03:00:00Z");
    expect(JSON.stringify(w.stripe.seen)).not.toContain("client-2");
  });

  it("a live key is refused: test mode only", () => {
    for (const key of ["sk_live_x", "rk_live_x", "", "nonsense"]) expect(() => stripeOver({ key, fetch })).toThrow(/test/i);
  });
});

// Assumed by Claude:
// - The made-up Stripe follows Stripe's docs; the same path run against Stripe's real test mode is still to do.
// - A rejected month has no usage_months_signed row, because only the reviewer's signature writes one (test/usage/usage-rows.test.ts).
