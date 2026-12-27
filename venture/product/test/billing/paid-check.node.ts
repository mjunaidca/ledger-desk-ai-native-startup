// Step 37, tests first: the paid check, disputes and Stripe's messages (the founder's pick, 23 December 2026).
// A throwaway Postgres and a made-up Stripe. No key, no real money, no real firm.
import { readdirSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { billingGate } from "../../src/billing/gate";
import { forgetKeys, mayBill, runBilling } from "../../src/billing/in-worker";
import { stripeWebhook } from "../../src/billing/webhook";
import { startMonthIn } from "../../src/month/start";
import { A, B, P, decide, world } from "./kit";

/** What Stripe answers when a start asks whether the key works. */
let answer: () => Response = () => Response.json({ object: "list", data: [], has_more: false });
let asked = 0;
beforeEach(() => {
  forgetKeys();
  asked = 0;
  answer = () => Response.json({ object: "list", data: [], has_more: false });
  vi.stubGlobal("fetch", async () => { asked += 1; return answer(); });
});
afterEach(() => vi.unstubAllGlobals());

describe("the paid check", () => {
  /** A firm whose bill of 1 December was due on the 15th. */
  async function late() {
    const w = await world();
    await w.paying(A);
    await w.signed(A, "client-2", "2026-10", "2026-11-10T10:00:00Z");
    await w.run(A, "2026-12-01T03:00:00Z");
    return w;
  }
  it("new months stop 14 days after the due date, not before, and start again once the bill is paid", async () => {
    const w = await late();
    expect(await w.gate(A, "client-3", "2026-11", "2026-12-29T02:59:00Z")).toEqual({ ok: true });
    expect(await w.gate(A, "client-3", "2026-11", "2026-12-29T03:01:00Z")).toEqual({ ok: false, reason: "unpaid" });
    w.stripe.pay(String(w.stripe.invoices[0]!.id));
    await w.run(A, "2026-12-29T03:02:00Z");
    expect(await w.gate(A, "client-3", "2026-11", "2026-12-29T03:03:00Z")).toEqual({ ok: true });
  });
  it("a late payer stops only itself, and may still try a sample", async () => {
    const w = await late();
    expect(await w.gate(B, "client-1", "2026-11", "2027-01-15T00:00:00Z")).toEqual({ ok: true });
    expect(await w.gate(A, "mock_sample", "2026-11", "2027-01-15T00:00:00Z")).toEqual({ ok: true });
  });
  it("without a plan a firm may start one client month, and that same one again, but not a second", async () => {
    const w = await world();
    expect(await w.gate(A, "client-1", "2026-11", "2026-12-01T00:00:00Z")).toEqual({ ok: true });
    await w.q("INSERT INTO matters (firm_id, client_id, month, matter_id, workflow_id, state, started_at) VALUES ($1, 'client-1', '2026-11', 'm-1', 'w-1', 'starting', now())", [A]);
    expect(await w.gate(A, "client-1", "2026-11", "2026-12-01T00:00:00Z")).toEqual({ ok: true });
    expect(await w.gate(A, "client-2", "2026-11", "2026-12-01T00:00:00Z")).toEqual({ ok: false, reason: "needs_plan" });
    await w.accept(A);
    expect(await w.gate(A, "client-2", "2026-11", "2026-12-01T00:00:00Z")).toEqual({ ok: true });
  });
  it("step 40: nothing is drafted for a month before it starts, unless the firm has a plan in good standing; a sample and a started month always are", async () => {
    const w = await late();
    const at = "2027-01-15T00:00:00Z";
    const draft = (firm: string, clientId: string, now = at) => billingGate({ on: true, store: w.store, now: () => new Date(now) }, { firmId: firm, clientId, month: "2026-11" }, "draft");
    expect(await draft(A, "client-3")).toEqual({ ok: false, reason: "unpaid" });
    expect(await draft(A, "client-3", "2026-12-20T00:00:00Z")).toEqual({ ok: true });
    // No plan: the free month is still theirs to start, and trying to draft took nothing.
    for (const c of ["client-1", "client-2", "client-3"]) expect(await draft(B, c)).toEqual({ ok: false, reason: "needs_plan" });
    expect(await draft(B, "mock_sample")).toEqual({ ok: true });
    expect(await w.gate(B, "client-2", "2026-11", at)).toEqual({ ok: true });
    await w.q("INSERT INTO matters (firm_id, client_id, month, matter_id, workflow_id, state, started_at) VALUES ($1, 'client-2', '2026-11', 'm-9', 'w-9', 'starting', now())", [B]);
    expect(await draft(B, "client-2")).toEqual({ ok: true });
  });
  it("two first months started at the same moment without a plan: one starts; asking alone takes nothing", async () => {
    const w = await world();
    const ask = (client: string) => billingGate({ on: true, store: w.store, now: () => new Date() }, { firmId: A, clientId: client, month: "2026-11" }, "ask");
    expect([await ask("client-1"), await ask("client-2")]).toEqual([{ ok: true }, { ok: true }]);
    const both = await Promise.all(["client-1", "client-2", "client-3"].map((c) => w.gate(A, c, "2026-11", "2026-12-01T00:00:00Z")));
    expect(both.filter((x) => x.ok)).toHaveLength(1);
    // The one that got it may try again; the others are told before they confirm.
    const got = ["client-1", "client-2", "client-3"][both.findIndex((x) => x.ok)]!;
    expect(await w.gate(A, got, "2026-11", "2026-12-01T00:00:00Z")).toEqual({ ok: true });
    expect(await ask(got === "client-1" ? "client-2" : "client-1")).toEqual({ ok: false, reason: "needs_plan" });
  });
  it("a mistyped setting or a missing key starts nothing, instead of charging nobody", async () => {
    const key = { firmId: A, clientId: "client-1", month: "2026-11" };
    for (const BILLING of ["On", "true", ""]) await expect(mayBill({ BILLING }, undefined, key)).rejects.toThrow(/BILLING/);
    await expect(mayBill({ BILLING: "on" }, undefined, key)).rejects.toThrow(/STRIPE_SECRET_KEY/);
    await expect(runBilling({ BILLING: "on" } as Env)).rejects.toThrow(/no bill/);
    for (const env of [{}, { BILLING: "off" }]) expect(await mayBill(env, undefined, key)).toEqual({ ok: true });
  });
  describe("a key that can't make a bill", () => {
    const key = { firmId: B, clientId: "client-1", month: "2026-11" };
    async function ask(STRIPE_SECRET_KEY = "sk_test_made_up", w?: Awaited<ReturnType<typeof world>>) {
      const own = w ?? await world();
      return { w: own, said: await mayBill({ BILLING: "on", STRIPE_SECRET_KEY }, own.records, key) };
    }
    it("a well-formed key that Stripe refuses starts no month, and takes no free start", async () => {
      vi.spyOn(console, "error").mockImplementation(() => undefined);
      for (const status of [401, 403]) {
        forgetKeys();
        answer = () => Response.json({ error: { message: "Invalid API Key provided" } }, { status });
        const { w, said } = await ask();
        expect(said, String(status)).toEqual({ ok: false, reason: "cannot_bill" });
        expect(await w.q("SELECT 1 FROM billing_free_start")).toEqual([]);
      }
    });
    it("a key that is not a test key starts no month, and is never sent to Stripe", async () => {
      vi.spyOn(console, "error").mockImplementation(() => undefined);
      expect((await ask(`${"sk"}_live_made_up`)).said).toEqual({ ok: false, reason: "cannot_bill" });
      expect(asked).toBe(0);
    });
    it("the refusal is logged without the key, and a key put right works at once", async () => {
      const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
      answer = () => new Response("{}", { status: 401 });
      const { w } = await ask();
      expect(log.mock.calls.flat().join(" ")).toContain("stripe_key_refused");
      expect(log.mock.calls.flat().join(" ")).not.toContain("sk_test");
      // Refused once is not known from then on: the second month is refused too.
      expect((await ask("sk_test_made_up", w)).said).toMatchObject({ ok: false, reason: "cannot_bill" });
      answer = () => Response.json({ data: [] });
      expect((await ask("sk_test_made_up", w)).said).toEqual({ ok: true });
    });
    it("Stripe being down is not a wrong key: the month starts and is billed later", async () => {
      vi.spyOn(console, "warn").mockImplementation(() => undefined);
      for (const down of [() => new Response("", { status: 503 }), () => new Response("", { status: 429 }), () => { throw new TypeError("network"); }]) {
        forgetKeys();
        answer = down;
        expect((await ask()).said).toEqual({ ok: true });
      }
    });
    it("a key that worked is not asked about again for ten minutes, another key is", async () => {
      const { w } = await ask();
      await ask("sk_test_made_up", w);
      expect(asked).toBe(1);
      await ask("sk_test_another", w);
      expect(asked).toBe(2);
      vi.useFakeTimers({ now: Date.now() + 10 * 60_000 + 1, toFake: ["Date"] });
      try { await ask("sk_test_another", w); } finally { vi.useRealTimers(); }
      expect(asked).toBe(3);
    });
    it("a month already started and a sample never depend on it", async () => {
      vi.spyOn(console, "error").mockImplementation(() => undefined);
      answer = () => new Response("{}", { status: 401 });
      const w = await world();
      await w.q("INSERT INTO matters (firm_id, client_id, month, matter_id, workflow_id, state, started_at) VALUES ($1, 'client-1', '2026-11', 'm-1', 'w-1', 'starting', now())", [B]);
      expect((await ask("sk_test_made_up", w)).said).toEqual({ ok: true });
      expect(await mayBill({ BILLING: "on", STRIPE_SECRET_KEY: "sk_test_made_up" }, w.records, { ...key, clientId: "mock_sample" })).toEqual({ ok: true });
      expect(asked).toBe(0);
    });
  });
  it("no other code makes a month's Workflow, and every way in calls the one start", () => {
    const src = new URL("../../src/", import.meta.url).pathname;
    const files = readdirSync(src, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".ts") && !f.endsWith(".generated.ts"));
    const having = (re: RegExp) => files.filter((f) => re.test(readFileSync(src + f, "utf8"))).sort();
    expect(having(/MONTHLY_CLOSE\s*[?!]?\.\s*create|createOnce\(workflow, id, k\)/)).toEqual(["month/start.ts"]);
    // The person's page and API, a firm's software and an AI app (app.ts), the schedule and events, and the chat.
    const calls = Object.fromEntries(having(/startMonthIn\((env|this\.env), /).map((f) => [f, readFileSync(src + f, "utf8").match(/startMonthIn\((env|this\.env), /g)!.length]));
    expect(calls).toEqual({ "app.ts": 2, "month/events.ts": 1, "worker/close-worker.ts": 1 });
  });
  it("sits in the one start that a person, an AI app, a firm's software and the schedule all use", async () => {
    const w = await late();
    const made: string[] = [];
    const env = {
      BILLING: "on", STRIPE_SECRET_KEY: "sk_test_made_up", RECORDS_DB: { connectionString: w.url },
      COORDINATOR: { idFromName: (x: string) => x, get: () => ({ mayStartMonth: async () => ({ ok: true }), acquire: async () => ({ granted: true, holder: "h" }), release: async () => undefined }) },
      MONTHLY_CLOSE: { create: async ({ id }: { id: string }) => void made.push(id) },
    } as unknown as Parameters<typeof startMonthIn>[0];
    // The bill is long overdue: the due date is moved back, since this start reads the real clock.
    await w.q("INSERT INTO billing_invoice_states (firm_id, invoice_id, bill_month, status, total, remaining, due_at) VALUES ($1, 'in_old', '2026-01', 'open', 25, 25, '2026-01-01')", [A]);
    expect(await startMonthIn(env, { firmId: A, clientId: "client-3", month: "2026-11" })).toMatchObject({ started: false, reason: "unpaid" });
    expect(made).toEqual([]);
    expect(await startMonthIn(env, { firmId: B, clientId: "client-3", month: "2026-11" })).toMatchObject({ started: true });
  });
});

describe("a dispute", () => {
  async function billed(paid: boolean) {
    const w = await world();
    await w.paying(A);
    await w.signed(A, "client-2", "2026-10", "2026-11-28T10:00:00Z");
    await w.run(A, "2026-12-01T03:00:00Z");
    if (paid) { w.stripe.pay(String(w.stripe.invoices[0]!.id)); await w.run(A, "2026-12-02T03:00:00Z"); }
    return w;
  }
  const on = { clientId: "client-2", month: "2026-10" };
  for (const paid of [true, false]) {
    it(`upheld on a ${paid ? "paid" : "still unpaid"} bill: credited in full, once`, async () => {
      const w = await billed(paid);
      expect(await w.store.dispute(A, { ...on, by: "own-a", reason: "One balance was wrong.", at: "2026-12-05T00:00:00Z" })).toBe("raised");
      await w.run(A, "2026-12-06T03:00:00Z");
      expect(w.stripe.notes).toEqual([]);
      await decide(w, true);
      w.stripe.fail("lost", /credit_notes$/);
      await w.run(A, "2026-12-07T03:00:00Z").catch(() => undefined);
      w.stripe.forgetKeys();
      for (const day of ["08", "09"]) await w.run(A, `2026-12-${day}T03:00:00Z`);
      expect(w.stripe.notes.map((c) => c.amount)).toEqual([P]);
      expect((await w.store.charges(A)).find((c) => c.clientId === "client-2")).toMatchObject({ dispute: "upheld", credited: true });
    });
  }
  it("upheld on a partly paid bill: what is still owed goes down first, the rest is kept as credit", async () => {
    const w = await billed(false);
    w.stripe.payPart(String(w.stripe.invoices[0]!.id), P - 1000);
    await w.store.dispute(A, { ...on, by: "own-a", reason: "Wrong.", at: "2026-12-05T00:00:00Z" });
    await decide(w, true);
    for (const day of ["07", "08"]) await w.run(A, `2026-12-${day}T03:00:00Z`);
    expect(w.stripe.notes.map((c) => c.amount)).toEqual([P]);
    expect(w.stripe.seen.find((x) => x.path === "/v1/credit_notes" && x.method === "POST")!.body).toMatchObject({ amount: String(P), credit_amount: String(P - 1000) });
    expect(w.stripe.invoices[0]).toMatchObject({ status: "paid", amount_remaining: 0 });
  });
  it("refused: nothing is credited", async () => {
    const w = await billed(true);
    await w.store.dispute(A, { ...on, by: "own-a", reason: "Changed our mind.", at: "2026-12-05T00:00:00Z" });
    await decide(w, false);
    await w.run(A, "2026-12-07T03:00:00Z");
    expect(w.stripe.notes).toEqual([]);
  });
  it("only within 30 days of signing, only the firm's own month, and only the founder decides", async () => {
    const w = await billed(true);
    expect(await w.store.dispute(A, { ...on, by: "own-a", reason: "Late.", at: "2026-12-28T10:00:01Z" })).toBe("too_late");
    expect(await w.store.dispute(B, { ...on, by: "own-b", reason: "Not mine.", at: "2026-12-05T00:00:00Z" })).toBe("no_charge");
    await w.store.dispute(A, { ...on, by: "own-a", reason: "In time.", at: "2026-12-05T00:00:00Z" });
    await expect(w.records.tx(A, (q) => q("INSERT INTO billing_dispute_decisions (firm_id, client_id, month, upheld) VALUES ($1, 'client-2', '2026-10', true)", [A]))).rejects.toThrow(/permission denied/);
  });
});

describe("Stripe's messages", () => {
  const SECRET = "whsec_made_up";
  const sign = async (body: string, t: number, secret = SECRET) => {
    const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    return `t=${t},v1=${Buffer.from(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(`${t}.${body}`))).toString("hex")}`;
  };
  it("a signed one makes us read the bill from Stripe; a forged, changed or old one does nothing", async () => {
    const w = await world();
    await w.paying(A);
    await w.signed(A, "client-2", "2026-10", "2026-11-28T10:00:00Z");
    await w.run(A, "2026-12-01T03:00:00Z");
    const v = w.stripe.invoices[0]!;
    const now = Date.parse("2026-12-03T00:00:00Z") / 1000;
    const handle = stripeWebhook({ ...w.deps, secret: SECRET, now: () => new Date(now * 1000) });
    const send = (body: string, signature: string) => handle(new Request("https://ledger.example/events/stripe", { method: "POST", body, headers: { "stripe-signature": signature } }));
    const body = JSON.stringify({ id: "evt_1", type: "invoice.paid", data: { object: { id: v.id, object: "invoice", customer: v.customer, status: "paid" } } });
    // The message says paid, but Stripe itself says open: Stripe is believed.
    expect((await send(body, await sign(body, now))).status).toBe(200);
    expect((await w.store.invoices(A))[0]!.status).toBe("open");
    w.stripe.pay(String(v.id));
    for (const bad of [await sign(body, now, "whsec_other"), await sign(`${body} `, now), await sign(body, now - 301), "t=1", ""]) expect((await send(body, bad)).status).toBe(400);
    expect((await w.store.invoices(A))[0]!.status).toBe("open");
    for (let i = 0; i < 2; i++) expect((await send(body, await sign(body, now))).status).toBe(200);
    expect((await w.store.invoices(A)).map((i) => i.status)).toEqual(["paid"]);
  });
});

// Assumed by Claude: None.
