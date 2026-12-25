// OUR OWN FAKE of QuickBooks Online, for tests. It is NOT Intuit's sandbox, and passing against it proves only that our
// adapter does what we read in Intuit's documentation on 24 December 2026. It answers over `fetch` the few calls the
// adapter makes, in the shapes those pages show. Everything in it is made up.
import type { BooksSeed } from "../../src/dsor/adapters";
import { fromCents, toCents } from "../../src/dsor/money";

interface Line { accountId: string; cents: bigint; memo: string }
interface Txn { id: string; type: string; date: string; name?: string; cleared?: string; docNumber?: string; note?: string; lines: Line[]; /** Already inside the seed's balances. */ opening: boolean }
interface Acc { Id: string; Name: string; AcctNum?: string; Active: boolean; AccountType: string; Classification: string; CurrencyRef: { value: string }; opening: bigint }
export interface FakeCompany {
  realmId: string; name: string; createdAt: string; month: string; currency: string; fiscalYearStart: string;
  accounts: Acc[]; txns: Txn[]; vendors: Array<{ Id: string; DisplayName: string }>;
  receivables: BooksSeed["receivables"]; payables: BooksSeed["payables"];
  byRequest: Map<string, unknown>; closedThrough?: string; warnDuplicateNumbers: boolean; next: number;
}

const KIND = (n: string): [string, string] =>
  n === "10100" ? ["Bank", "Asset"] : n === "11000" ? ["Accounts Receivable", "Asset"] : n === "20000" ? ["Accounts Payable", "Liability"]
  : n.startsWith("1") ? ["Other Current Asset", "Asset"] : n.startsWith("2") ? ["Other Current Liability", "Liability"] : n.startsWith("3") ? ["Equity", "Equity"] : n.startsWith("4") ? ["Income", "Revenue"] : ["Expense", "Expense"];
const lastDay = (m: string) => new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5)), 0)).toISOString().slice(0, 10);
const ENDS = lastDay;
/**
 * As a report writes it. Intuit's own samples show "225.0" beside "131.25", and ".00", ".25" and ".40" with no zero before
 * the point (developer.intuit.com, all report samples, read on 25 December 2026). Its sandbox wrote ten cents as "-.10" that day.
 */
const shown = (c: bigint) => (c > -100n && c < 100n ? fromCents(c).replace(/^(-?)0/, "$1") : fromCents(c).replace(/(\.\d)0$/, "$1"));
/** The day a seed's open invoice or bill was made. The seed's ages are counted to its own month's end. */
const openedOn = (c: { month: string }, ageDays: number) => new Date(Date.parse(ENDS(c.month)) - ageDays * 86_400_000).toISOString().slice(0, 10);
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const fault = (status: number, code: string, Message: string) => json({ Fault: { Error: [{ Message, code }], type: "ValidationFault" } }, status);
const natural = (a: Acc, c: bigint) => (a.Classification === "Asset" || a.Classification === "Expense" ? c : -c);

export class FakeQuickbooks {
  readonly companies = new Map<string, FakeCompany>();
  /** Every call that arrived, in order: which company, what, and the token's company. */
  readonly calls: Array<{ realmId: string; what: string; tokenOf: string | undefined; requestId?: string }> = [];
  refreshes = 0;
  private readonly access = new Map<string, { realmId: string; until: number }>();
  private readonly refresh = new Map<string, string>();
  private n = 0;
  private nextPost: "lands-then-silence" | "silence" | "busy" | "error-500" | undefined;
  private busy = false;
  private down = false;
  /** Runs just before the next journal entry is written: someone typing in QuickBooks at that moment. */
  beforeNextPost: (() => void) | undefined;
  constructor(public now: () => number = () => Date.now()) {}

  addCompany(seed: BooksSeed, realmId: string, name = `Made-up company ${realmId}`): FakeCompany {
    const accounts = seed.accounts.map((a, i): Acc => { const [AccountType, Classification] = KIND(a.account); return { Id: String(i + 1), Name: a.name, AcctNum: a.account, Active: true, AccountType, Classification, CurrencyRef: { value: seed.currency }, opening: toCents(a.balance) }; });
    const id = (n: string) => accounts.find((a) => a.AcctNum === n)!.Id;
    const c: FakeCompany = {
      realmId, name, createdAt: `2020-01-${String(this.companies.size + 1).padStart(2, "0")}T09:00:00-08:00`, month: seed.month, currency: seed.currency, fiscalYearStart: "January", accounts,
      // A real ledger's lines come in balanced entries, so each of the seed's lines gets its other side in accounts payable: a bill being paid.
      txns: seed.lines.map((l) => ({ id: l.id, type: "Expense", date: l.date, name: l.vendor, cleared: l.cleared ? "C" : "", opening: true, lines: [{ accountId: id(l.account), cents: toCents(l.amount), memo: l.memo }, { accountId: id("20000"), cents: -toCents(l.amount), memo: l.memo }] })),
      vendors: [...new Set([...seed.lines.map((l) => l.vendor), ...seed.payables.map((p) => p.party)].filter((v): v is string => !!v))].map((DisplayName, i) => ({ Id: String(i + 1), DisplayName })),
      receivables: seed.receivables, payables: seed.payables, byRequest: new Map(), warnDuplicateNumbers: false, next: 1000,
    };
    this.companies.set(realmId, c);
    return c;
  }

  /** What Intuit would give after the owner signs in: tokens that work for one company only. */
  grant(realmId: string): { accessToken: string; refreshToken: string; accessUntil: number } {
    const [accessToken, refreshToken] = [`made-up-access-${++this.n}`, `made-up-refresh-${this.n}`];
    const accessUntil = this.now() + 3_600_000;
    this.access.set(accessToken, { realmId, until: accessUntil });
    this.refresh.set(refreshToken, realmId);
    return { accessToken, refreshToken, accessUntil };
  }
  expireAccess() { this.access.clear(); }
  revokeAll() { this.access.clear(); this.refresh.clear(); }
  takeNoCalls(yes = true) { this.busy = yes; }
  breakDown() { this.down = true; }
  failNextPost(how: "lands-then-silence" | "silence" | "busy" | "error-500") { this.nextPost = how; }
  /** The accountant enters something in QuickBooks directly, with none of our marks. */
  typeInQuickbooks(realmId: string, t: { date: string; vendor: string; memo: string; lines: Array<[string, string]> }): string {
    const c = this.companies.get(realmId)!;
    const id = String(c.next++);
    c.txns.push({ id, type: "Expense", date: t.date, name: t.vendor, opening: false, lines: t.lines.map(([n, amount]) => ({ accountId: c.accounts.find((a) => a.AcctNum === n)!.Id, cents: toCents(amount), memo: t.memo })) });
    return id;
  }
  /** An entry of ours from an earlier run, with our number and our mark in its note. */
  leaveOurs(realmId: string, date: string, key: string, docNumber: string, lines: Array<[string, string]>, vendor = ""): void {
    const id = this.typeInQuickbooks(realmId, { date, vendor, memo: "left by an earlier run", lines });
    Object.assign(this.companies.get(realmId)!.txns.find((t) => t.id === id)!, { type: "Journal Entry", docNumber, note: `left by an earlier run\nLedger Desk key: ${key}` });
  }
  entries(realmId: string) { return this.companies.get(realmId)!.txns.filter((t) => t.type === "Journal Entry"); }

  readonly fetch: typeof fetch = async (input, init) => {
    const u = new URL(String(input instanceof Request ? input.url : input));
    const h = new Headers(init?.headers);
    if (u.host === "oauth.platform.intuit.com") return this.token(new URLSearchParams(String(init?.body)));
    if (u.host === "developer.api.intuit.com") { this.refresh.delete((JSON.parse(String(init?.body)) as { token: string }).token); return new Response(null, { status: 200 }); }
    const m = /^\/v3\/company\/(\d+)\/(.+)$/.exec(u.pathname);
    if (!m) return json({}, 404);
    const [, realmId, what] = m as unknown as [string, string, string];
    const held = this.access.get(h.get("authorization")?.replace(/^bearer /i, "") ?? "");
    this.calls.push({ realmId, what, tokenOf: held?.realmId, requestId: u.searchParams.get("requestid") ?? undefined });
    if (!held || held.until <= this.now()) return fault(401, "3200", "AuthenticationFailed");
    const c = this.companies.get(realmId);
    if (!c || held.realmId !== realmId) return fault(403, "3100", "ApplicationAuthorizationFailed");
    if (this.busy) return fault(429, "3001", "ThrottleExceeded");
    if (this.down) return json({}, 500);
    if (what.startsWith("companyinfo/")) return json({ CompanyInfo: { Id: "1", CompanyName: c.name, FiscalYearStartMonth: c.fiscalYearStart, MetaData: { CreateTime: c.createdAt } }, time: new Date(this.now()).toISOString() });
    if (what === "query") return this.query(c, u.searchParams.get("query") ?? "");
    if (what.startsWith("reports/")) return this.report(c, what.slice(8), u.searchParams);
    if (what === "account" && init?.method === "POST") {
      const sent = JSON.parse(String(init.body)) as Acc;
      const { opening: _o, ...kept } = Object.assign(c.accounts.find((x) => x.Id === sent.Id)!, { AcctNum: sent.AcctNum });
      return json({ Account: kept });
    }
    if (what === "journalentry" && init?.method === "POST") return this.create(c, JSON.parse(String(init.body)), u.searchParams.get("requestid"));
    return json({}, 404);
  };

  private token(p: URLSearchParams): Response {
    if (p.get("grant_type") !== "refresh_token") { const realmId = /^code-for-(\d+)$/.exec(p.get("code") ?? "")?.[1]; if (!realmId) return json({ error: "invalid_grant" }, 400); return this.tokens(realmId); }
    const old = p.get("refresh_token") ?? "";
    const realmId = this.refresh.get(old);
    // A refresh token works once here. Intuit warns that a second try with the same one can end the whole connection.
    if (!realmId) return json({ error: "invalid_grant" }, 400);
    this.refresh.delete(old);
    this.refreshes++;
    return this.tokens(realmId);
  }
  private tokens(realmId: string): Response {
    const g = this.grant(realmId);
    return json({ token_type: "bearer", access_token: g.accessToken, refresh_token: g.refreshToken, expires_in: 3600, x_refresh_token_expires_in: 8_726_400 });
  }

  private query(c: FakeCompany, q: string): Response {
    const m = /^SELECT \* FROM (\w+) WHERE (.+) STARTPOSITION (\d+) MAXRESULTS (\d+)$/.exec(q);
    if (!m) return fault(400, "4000", "Error parsing query");
    const [, entity, where, start, max] = m as unknown as string[];
    const is = (field: string) => new RegExp(`^${field} = '(.*)'$`).exec(where!)?.[1];
    const all: unknown[] =
      entity === "Account" ? c.accounts.map(({ opening: _o, ...a }) => ({ ...a, CurrentBalance: Number(fromCents(this.balance(c, a.Id))) }))
      : (entity === "Invoice" || entity === "Bill") && where === "Balance > '0'" ? (entity === "Invoice" ? c.receivables : c.payables).map((r, i) => ({ Id: `open-${i + 1}`, TxnDate: openedOn(c, r.ageDays), Balance: Number(r.amount), [entity === "Invoice" ? "CustomerRef" : "VendorRef"]: { value: "1", name: r.party } }))
      : entity === "Vendor" && where === "Active = true" ? c.vendors
      : entity === "Vendor" ? c.vendors.filter((v) => v.DisplayName.toLowerCase() === is("DisplayName")?.toLowerCase())
      : entity === "JournalEntry" ? c.txns.filter((t) => t.type === "Journal Entry" && (is("TxnDate") ? t.date === is("TxnDate") : t.docNumber === is("DocNumber"))).map((t) => this.shownEntry(t)) : [];
    const page = all.slice(Number(start) - 1, Number(start) - 1 + Number(max));
    return json({ QueryResponse: page.length ? { [entity!]: page, startPosition: Number(start), maxResults: page.length } : {}, time: "" });
  }
  private balance(c: FakeCompany, accountId: string, end = "9999-12-31"): bigint {
    return c.accounts.find((a) => a.Id === accountId)!.opening + c.txns.filter((t) => !t.opening && t.date <= end).flatMap((t) => t.lines).filter((l) => l.accountId === accountId).reduce((s, l) => s + l.cents, 0n);
  }
  private shownEntry(t: Txn) {
    return { Id: t.id, SyncToken: "0", TxnDate: t.date, DocNumber: t.docNumber, PrivateNote: t.note, Line: t.lines.map((l, i) => ({ Id: String(i), Description: l.memo, Amount: Number(fromCents(l.cents < 0n ? -l.cents : l.cents)), DetailType: "JournalEntryLineDetail", JournalEntryLineDetail: { PostingType: l.cents < 0n ? "Credit" : "Debit", AccountRef: { value: l.accountId } } })) };
  }

  private create(c: FakeCompany, body: { TxnDate: string; DocNumber?: string; PrivateNote?: string; Line: Array<{ Amount: number; Description?: string; JournalEntryLineDetail: { PostingType: string; AccountRef: { value: string }; Entity?: { EntityRef: { value: string } } } }> }, requestId: string | null): Response {
    const how = this.nextPost;
    this.nextPost = undefined;
    if (how === "silence") throw new TypeError("made-up network failure");
    if (how === "busy") return fault(429, "3001", "ThrottleExceeded");
    const before = this.beforeNextPost;
    this.beforeNextPost = undefined;
    before?.();
    const again = requestId ? c.byRequest.get(requestId) : undefined;
    if (again) return json({ JournalEntry: again });
    if (c.closedThrough && body.TxnDate <= c.closedThrough) return fault(400, "6210", "Account Period Closed");
    if (c.warnDuplicateNumbers && c.txns.some((t) => t.docNumber && t.docNumber === body.DocNumber)) return fault(400, "6140", "Duplicate Document Number Error");
    const lines = body.Line.map((l) => ({ accountId: l.JournalEntryLineDetail.AccountRef.value, memo: l.Description ?? "", cents: toCents(String(l.Amount)) * (l.JournalEntryLineDetail.PostingType === "Credit" ? -1n : 1n), vendor: l.JournalEntryLineDetail.Entity?.EntityRef.value }));
    if (lines.reduce((s, l) => s + l.cents, 0n) !== 0n) return fault(400, "6000", "Business Validation Error");
    if (lines.some((l) => c.accounts.find((a) => a.Id === l.accountId)?.AccountType === "Accounts Payable" && !l.vendor)) return fault(400, "6000", "Business Validation Error");
    const t: Txn = { id: String(c.next++), type: "Journal Entry", date: body.TxnDate, docNumber: body.DocNumber, note: body.PrivateNote, name: c.vendors.find((v) => v.Id === lines[0]!.vendor)?.DisplayName, opening: false, lines };
    c.txns.push(t);
    const made = this.shownEntry(t);
    if (requestId) c.byRequest.set(requestId, made);
    if (how === "lands-then-silence") throw new TypeError("made-up network failure");
    if (how === "error-500") return json({}, 500);
    return json({ JournalEntry: made });
  }

  private report(c: FakeCompany, name: string, p: URLSearchParams): Response {
    const cols = (p.get("columns") ?? "").split(",").filter(Boolean);
    const Columns = { Column: cols.map((k) => ({ ColTitle: k, ColType: k, MetaData: [{ Name: "ColKey", Value: k }] })) };
    const head = (extra: object, none: boolean) => ({ ReportName: name, ReportBasis: "Accrual", Currency: c.currency, Option: [{ Name: "NoReportData", Value: String(none) }], ...extra });
    const cell = (cells: Record<string, { id?: string; value: string }>) => ({ type: "Data", ColData: cols.map((k) => cells[k] ?? { value: "" }) });
    if (name === "TrialBalance") {
      const end = p.get("end_date")!;
      let [dr, cr] = [0n, 0n];
      const Row = c.accounts.flatMap((a) => {
        const b = this.balance(c, a.Id, end);
        if (b === 0n) return [];
        if (b > 0n) dr += b; else cr -= b;
        return [{ ColData: [{ id: a.Id, value: a.Name }, { value: b > 0n ? shown(b) : "" }, { value: b < 0n ? shown(-b) : "" }] }];
      });
      return json({ Header: head({ StartPeriod: p.get("start_date"), EndPeriod: end }, false), Columns, Rows: { Row: [...Row, { type: "Section", group: "GrandTotal", Summary: { ColData: [{ value: "TOTAL" }, { value: shown(dr) }, { value: shown(cr) }] } }] } });
    }
    if (name === "GeneralLedger") {
      const [from, to] = [p.get("start_date")!, p.get("end_date")!];
      const Row = c.accounts.flatMap((a) => {
        const rows = c.txns.filter((t) => t.date >= from && t.date <= to).flatMap((t) => t.lines.filter((l) => l.accountId === a.Id).map((l) => cell({ tx_date: { value: t.date }, txn_type: { id: t.id, value: t.type }, name: { value: t.name ?? "" }, memo: { value: l.memo }, is_cleared: { value: t.cleared ?? "" }, subt_nat_amount: { value: shown(natural(a, l.cents)) } })));
        if (!rows.length) return [];
        const opening = a.Classification === "Asset" ? [cell({ tx_date: { value: "Beginning Balance" }, subt_nat_amount: { value: "" } })] : [];
        return [{ type: "Section", Header: { ColData: [{ id: a.Id, value: a.Name }] }, Rows: { Row: [...opening, ...rows] }, Summary: { ColData: [{ value: `Total for ${a.Name}` }] } }];
      });
      return json({ Header: head({ StartPeriod: from, EndPeriod: to }, Row.length === 0), Columns, Rows: Row.length ? { Row } : {} });
    }
    if (name === "AgedReceivableDetail" || name === "AgedPayableDetail") {
      const asOf = p.get("report_date")!;
      const list = name === "AgedReceivableDetail" ? c.receivables : c.payables;
      const who = name === "AgedReceivableDetail" ? "cust_name" : "vend_name";
      const rows = list.map((r) => cell({ tx_date: { value: openedOn(c, r.ageDays) }, [who]: { id: "1", value: r.party }, subt_open_bal: { value: shown(toCents(r.amount)) } }));
      // In Intuit's sandbox an entry to accounts payable and its reversal left no row (25 December 2026). That one standing alone has a row is our guess.
      if (who === "vend_name") {
        const ours = c.txns.filter((t) => t.type === "Journal Entry" && t.date <= asOf).flatMap((t) => t.lines.filter((l) => c.accounts.find((a) => a.Id === l.accountId)?.AccountType === "Accounts Payable").map((l) => ({ t, cents: -l.cents })));
        const matched = new Set<object>();
        for (const a of ours) { const b = ours.find((x) => x !== a && !matched.has(x) && !matched.has(a) && x.t.name === a.t.name && x.cents === -a.cents); if (b) matched.add(a).add(b); }
        for (const { t, cents } of ours.filter((x) => !matched.has(x))) rows.push(cell({ tx_date: { value: t.date }, vend_name: { id: "1", value: t.name ?? "" }, subt_open_bal: { value: shown(cents) } }));
      }
      return json({ Header: head({ EndPeriod: asOf }, rows.length === 0), Columns, Rows: { Row: [{ type: "Section", Header: { ColData: [{ value: "Current" }] }, Rows: { Row: rows }, Summary: { ColData: [{ value: "Total" }] } }] } });
    }
    return fault(400, "2010", "Unsupported report");
  }
}

// Assumed by Claude:
// - The shapes follow Intuit's pages as read on 24 December 2026. Where a page shows no example (an entry's ID in a ledger row, the open amount's column), this fake has our guess, so a test here cannot show that the guess is wrong.
