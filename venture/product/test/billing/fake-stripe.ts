// A made-up Stripe for the tests: the few calls src/billing/stripe.ts makes, with the behaviour the billing relies on.
// The same idempotency key answers the first answer again; keys can be forgotten, as Stripe may after a day.
// Written from Stripe's public API docs (docs.stripe.com, 23 December 2026), not from a run against the real thing.
type Obj = Record<string, unknown> & { id: string };
export function fakeStripe() {
  const items: Obj[] = [], prices: Obj[] = [], invoices: Obj[] = [], notes: Obj[] = [], customers: Obj[] = [];
  const keys = new Map<string, unknown>();
  const seen: Array<{ method: string; path: string; body: Record<string, string>; key: string | null; auth: string | null }> = [];
  let n = 0;
  /** What happens to the next call that writes: "lost" does the work and loses the answer; "down" does nothing. */
  let next: { how: "lost" | "down"; path: RegExp } | null = null;
  let clock = Date.parse("2026-12-01T03:00:00Z");
  const meta = (b: Record<string, string>) => Object.fromEntries(Object.entries(b).flatMap(([k, v]) => { const m = /^metadata\[(.+)\]$/.exec(k); return m ? [[m[1]!, v]] : []; }));
  const list = (rows: Obj[], q: URLSearchParams) => {
    const from = q.get("starting_after") ? rows.findIndex((r) => r.id === q.get("starting_after")) + 1 : 0;
    const size = Number(q.get("limit") ?? 10);
    return { object: "list", data: rows.slice(from, from + size), has_more: rows.length > from + size };
  };
  const err = (status: number, message: string) => ({ status, body: { error: { message } } });
  function act(method: string, path: string, q: URLSearchParams, b: Record<string, string>): { status: number; body: unknown } {
    const ok = (body: unknown) => ({ status: 200, body });
    if (method === "POST" && path === "/v1/customers") { const c = { id: `cus_${++n}`, email: b.email, metadata: meta(b) }; customers.push(c); return ok(c); }
    if (method === "GET" && path === "/v1/customers") return ok(list(customers, q));
    if (method === "POST" && path === "/v1/invoiceitems") {
      const price = prices.find((p) => p.id === b["pricing[price]"]), v = invoices.find((x) => x.id === b.invoice);
      if (!price) return err(400, "No such price.");
      if (v && (v.status !== "draft" || v.customer !== b.customer)) return err(400, "This invoice takes no such line.");
      const i = { id: `ii_${++n}`, customer: b.customer, amount: (price.unit_amount as number) * Number(b.quantity), description: b.description, metadata: meta(b), invoice: b.invoice ?? null };
      items.push(i);
      if (v) v.total = v.amount_remaining = (v.total as number) + i.amount;
      return ok(i);
    }
    if (method === "GET" && path === "/v1/invoiceitems") return ok(list(items.filter((i) => i.invoice === q.get("invoice")), q));
    if (method === "GET" && path === "/v1/prices") return ok(list(prices.filter((p) => p.lookup_key === q.get("lookup_keys[0]")), q));
    if (method === "POST" && path === "/v1/prices") {
      if (prices.some((p) => p.lookup_key === b.lookup_key)) return err(400, "A price already uses that lookup key.");
      const p = { id: `price_${++n}`, unit_amount: Number(b.unit_amount), lookup_key: b.lookup_key, name: b["product_data[name]"] };
      prices.push(p); return ok(p);
    }
    if (method === "POST" && path === "/v1/invoices") {
      if (!customers.find((c) => c.id === b.customer)?.email) return err(400, "Missing email.");
      const id = `in_${++n}`;
      const mine = b.pending_invoice_items_behavior === "include" ? items.filter((i) => i.customer === b.customer && !i.invoice) : [];
      for (const i of mine) i.invoice = id;
      const total = mine.reduce((s, i) => s + (i.amount as number), 0);
      const v = { id, customer: b.customer, status: "draft", total, amount_remaining: total, due_date: null, days: Number(b.days_until_due), metadata: meta(b), hosted_invoice_url: null, collection_method: b.collection_method };
      invoices.push(v); return ok(v);
    }
    if (method === "GET" && path === "/v1/invoices") return ok(list(invoices.filter((i) => i.customer === q.get("customer")), q));
    const inv = /^\/v1\/invoices\/(in_\d+)(\/\w+)?$/.exec(path);
    if (inv) {
      const v = invoices.find((i) => i.id === inv[1]);
      if (!v) return err(404, "No such invoice.");
      if (inv[2] === "/finalize") {
        if (v.status !== "draft") return err(400, "This invoice is already finalized.");
        Object.assign(v, { status: "open", due_date: Math.floor(clock / 1000) + (v.days as number) * 86400, hosted_invoice_url: `https://invoice.stripe.com/i/test/${v.id}` });
        return ok(v);
      }
      if (inv[2] === "/lines") return ok(list(items.filter((i) => i.invoice === v.id).map((i) => ({ id: `il_${i.id}`, amount: i.amount, metadata: i.metadata })), q));
      return ok(v);
    }
    if (method === "POST" && path === "/v1/credit_notes") {
      const v = invoices.find((i) => i.id === b.invoice)!;
      if (v.status === "draft" || v.status === "void") return err(400, "Only a finalized invoice can be credited.");
      // docs.stripe.com/api/credit_notes/create: it lowers what remains first; the rest needs a place to go.
      const before = Math.min(v.amount_remaining as number, Number(b.amount)), after = Number(b.amount) - before;
      if (Number(b.credit_amount ?? 0) !== after) return err(400, "Credit amounts do not fit the invoice.");
      v.amount_remaining = (v.amount_remaining as number) - before;
      if (v.amount_remaining === 0) v.status = "paid";
      const c = { id: `cn_${++n}`, invoice: b.invoice, amount: Number(b.amount), metadata: meta(b) };
      notes.push(c); return ok(c);
    }
    if (method === "GET" && path === "/v1/credit_notes") return ok(list(notes.filter((c) => c.invoice === q.get("invoice")), q));
    return err(404, `Not in the made-up Stripe: ${method} ${path}`);
  }
  const f = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(String(input));
    if (url.origin !== "https://api.stripe.com") throw new Error(`Not Stripe: ${url.origin}`);
    const method = init?.method ?? "GET";
    const body = Object.fromEntries(new URLSearchParams(String(init?.body ?? "")));
    const h = new Headers(init?.headers);
    const key = h.get("idempotency-key");
    seen.push({ method, path: url.pathname, body, key, auth: h.get("authorization") });
    const trouble = method === "POST" && next?.path.test(url.pathname) ? next.how : null;
    if (trouble) next = null;
    if (trouble === "down") throw new TypeError("network down");
    let r: { status: number; body: unknown };
    if (key && keys.has(key)) r = { status: 200, body: keys.get(key) };
    else {
      r = act(method, url.pathname, url.searchParams, body);
      if (key && r.status === 200) keys.set(key, structuredClone(r.body));
    }
    if (trouble === "lost") throw new TypeError("the answer was lost");
    return Response.json(structuredClone(r.body), { status: r.status });
  }) as typeof fetch;
  return {
    fetch: f, items, prices, invoices, notes, customers, seen,
    fail: (how: "lost" | "down", path: RegExp) => { next = { how, path }; },
    forgetKeys: () => keys.clear(),
    at: (iso: string) => { clock = Date.parse(iso); },
    payPart: (id: string, cents: number) => { const v = invoices.find((i) => i.id === id)!; v.amount_remaining = (v.amount_remaining as number) - cents; },
    pay: (id: string) => Object.assign(invoices.find((i) => i.id === id)!, { status: "paid", amount_remaining: 0 }),
  };
}
