// Step 45: the calls to QuickBooks Online's API for one client's company. Every call says which kind of failure it was:
// known to have changed nothing (BUSY, REFUSED and the others), or not known (TIMEOUT). A write is sent once.
import { AdapterError, type AdapterErrorCode, type BooksRef, type MayStillPost } from "../../types";
import { type Company, companyKey, type ConnectionDeps, connectionNow, type Kept } from "./connection";

export const PRODUCTION = "https://quickbooks.api.intuit.com";
export const SANDBOX = "https://sandbox-quickbooks.api.intuit.com";
/** Intuit ends a request itself after 45 seconds. We wait a little longer, so its own answer is what we hear. */
export const ANSWER_WITHIN_MS = 50_000;
/** 10 requests a second for each company and app (Intuit's limits page), so at least this long between two. */
const BETWEEN_CALLS_MS = 110;
const PAGE = 1000;

export interface QuickbooksDeps extends ConnectionDeps {
  sleep: (ms: number) => Promise<void>;
  /** When each company may be called next, shared by every call this Worker makes. A company's number and a time, and nothing from its books. */
  nextCall: Map<string, number>;
}

interface Fault { code: string; message: string }
const faultOf = (body: unknown): Fault | null => {
  const f = (body as { Fault?: { Error?: Array<{ code?: string; Message?: string }> } } | null)?.Fault?.Error?.[0];
  return f ? { code: String(f.code ?? ""), message: String(f.Message ?? "") } : null;
};

/** Intuit's error codes that mean something particular to the door. The rest are a refusal with Intuit's code. */
const MEANS: Record<string, [AdapterErrorCode, string]> = {
  "6210": ["PERIOD_CLOSED", "The books for that date are closed in QuickBooks."],
  "6190": ["ACCESS_REVOKED", "The client's QuickBooks subscription has ended."],
  "3100": ["ACCESS_REVOKED", "QuickBooks refused this connection's access."],
  "120": ["ACCESS_REVOKED", "QuickBooks refused this connection's access."],
};

export interface Api {
  /** The company that answered, checked against the one the owner confirmed. Fails if it is any other. */
  company(): Promise<{ fiscalYearStart: number }>;
  query<T>(entity: string, where: string): Promise<T[]>;
  report(name: string, params: Record<string, string>): Promise<Report>;
  /** Sends one write. `notAfter` is the last moment it may be sent. A failure that is not TIMEOUT changed nothing. */
  create(entity: string, body: unknown, requestId: string, notAfter: number, mayStillPost?: MayStillPost): Promise<Record<string, unknown>>;
  /** The one company every call of this object goes to. */
  which(): string;
}

export interface Cell { id?: string; value?: string }
export interface Row { type?: string; group?: string; ColData?: Cell[]; Header?: { ColData?: Cell[] }; Rows?: { Row?: Row[] }; Summary?: { ColData?: Cell[] } }
export interface Report {
  Header?: { ReportBasis?: string; StartPeriod?: string; EndPeriod?: string; Currency?: string; Option?: Array<{ Name?: string; Value?: string }> };
  Columns?: { Column?: Array<{ ColTitle?: string; ColType?: string; MetaData?: Array<{ Name?: string; Value?: string }> }> };
  Rows?: { Row?: Row[] };
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** The company's own record: its name, and when it was made, which a rename does not change. */
export async function readCompany(d: Pick<QuickbooksDeps, "fetch" | "baseUrl">, realmId: string, accessToken: string): Promise<{ status: number; company?: Company; fiscalYearStart: number }> {
  const res = await d.fetch(`${d.baseUrl}/v3/company/${realmId}/companyinfo/${realmId}`, { headers: { authorization: `Bearer ${accessToken}`, accept: "application/json" }, signal: AbortSignal.timeout(ANSWER_WITHIN_MS) });
  const body = (await res.json().catch(() => null)) as { CompanyInfo?: { CompanyName?: string; FiscalYearStartMonth?: string; MetaData?: { CreateTime?: string } } } | null;
  const c = body?.CompanyInfo;
  const fiscalYearStart = Math.max(0, MONTHS.indexOf(c?.FiscalYearStartMonth ?? "January")) + 1;
  return c?.MetaData?.CreateTime ? { status: res.status, company: { realmId, name: c.CompanyName ?? "", createdAt: c.MetaData.CreateTime }, fiscalYearStart } : { status: res.status, fiscalYearStart };
}

export function quickbooksApi(d: QuickbooksDeps, books: BooksRef): Api {
  let kept: Kept | undefined;
  /** The company this work is for: the one the door named, or else the first one we were connected to. */
  let bound = books.company;

  async function turn(realmId: string) {
    const now = d.now();
    const mine = Math.max(now, d.nextCall.get(realmId) ?? 0);
    d.nextCall.set(realmId, mine + BETWEEN_CALLS_MS);
    if (mine > now) await d.sleep(mine - now);
  }

  /** One call, with one new token if this one was refused. A refused token means the call did not run, so asking again is safe. */
  async function call(make: (k: Kept) => { url: string; init?: RequestInit }, write?: { notAfter: number; mayStillPost?: MayStillPost | undefined }): Promise<unknown> {
    let refused: string | undefined;
    for (;;) {
      kept = await connectionNow(d, books, refused);
      // The connection is read again for every call, and an owner may have connected another company since the last one.
      const company = await companyKey(d.baseUrl, kept.company.realmId);
      bound ??= company;
      if (company !== bound) throw new AdapterError("OTHER_BOOKS", "This client is now connected to another QuickBooks company than the one this was for. Nothing was sent.");
      await turn(kept.company.realmId);
      // After the last read and the wait for our turn, so nothing that takes time is left between this and the write.
      await write?.mayStillPost?.();
      if (write && d.now() > write.notAfter) throw new AdapterError("BUSY", "QuickBooks was slow, so the entry was not sent. Nothing was posted.");
      const { url, init } = make(kept);
      let res: Response;
      let text: string;
      try {
        res = await d.fetch(url, { ...init, headers: { authorization: `Bearer ${kept.tokens.accessToken}`, accept: "application/json", ...(init?.body ? { "content-type": "application/json" } : {}) }, signal: AbortSignal.timeout(ANSWER_WITHIN_MS) });
        text = await res.text();
      } catch {
        throw new AdapterError("TIMEOUT", "QuickBooks did not answer.");
      }
      let body: unknown = null;
      try { body = JSON.parse(text); } catch { /* a body that is not JSON is judged by its status alone */ }
      const fault = faultOf(body);
      if (res.status === 401) {
        if (refused) throw new AdapterError("ACCESS_REVOKED", "QuickBooks refused this connection, also with a new token.");
        refused = kept.tokens.accessToken;
        continue;
      }
      if (res.status === 403) throw new AdapterError("ACCESS_REVOKED", "QuickBooks refused this connection's access.");
      if (res.status === 429) throw new AdapterError("BUSY", "QuickBooks is taking no more calls for this company for a minute. Nothing was posted.");
      if (fault && res.status < 500) {
        const [code, message] = MEANS[fault.code] ?? ["REFUSED", `QuickBooks refused it (its code ${fault.code || "is missing"}).`];
        throw Object.assign(new AdapterError(code, message), { intuitCode: fault.code });
      }
      if (res.status >= 400 && res.status < 500) throw new AdapterError("REFUSED", `QuickBooks refused it (HTTP ${res.status}).`);
      // A 5xx, or an answer we cannot read: for a write, nobody can say whether it landed.
      if (!res.ok || body === null || fault) throw new AdapterError("TIMEOUT", "QuickBooks gave no usable answer.");
      return body;
    }
  }
  const at = (k: Kept, path: string, params: Record<string, string> = {}) => `${d.baseUrl}/v3/company/${k.company.realmId}/${path}${Object.keys(params).length ? `?${new URLSearchParams(params)}` : ""}`;

  return {
    async company() {
      const body = (await call((k) => ({ url: at(k, `companyinfo/${k.company.realmId}`) }))) as { CompanyInfo?: { FiscalYearStartMonth?: string; MetaData?: { CreateTime?: string } } };
      const made = body.CompanyInfo?.MetaData?.CreateTime;
      if (!made || Date.parse(made) !== Date.parse(kept!.company.createdAt)) throw new AdapterError("NOT_CONNECTED", "The QuickBooks company that answered is not the one connected for this client. Nothing was read or posted.");
      return { fiscalYearStart: Math.max(0, MONTHS.indexOf(body.CompanyInfo?.FiscalYearStartMonth ?? "January")) + 1 };
    },
    async query<T>(entity: string, where: string) {
      const out: T[] = [];
      for (let start = 1; ; start += PAGE) {
        const body = (await call((k) => ({ url: at(k, "query", { query: `SELECT * FROM ${entity} ${where} STARTPOSITION ${start} MAXRESULTS ${PAGE}` }) }))) as { QueryResponse?: Record<string, T[] | number> };
        if (!body.QueryResponse) throw new AdapterError("TIMEOUT", "QuickBooks gave no usable answer.");
        const page = (body.QueryResponse[entity] as T[] | undefined) ?? [];
        out.push(...page);
        if (page.length < PAGE) return out;
      }
    },
    report: async (name, params) => (await call((k) => ({ url: at(k, `reports/${name}`, params) }))) as Report,
    which: () => bound!,
    create: async (entity, body, requestId, notAfter, mayStillPost) => (await call((k) => ({ url: at(k, entity, { requestid: requestId }), init: { method: "POST", body: JSON.stringify(body) } }), { notAfter, mayStillPost })) as Record<string, unknown>,
  };
}

/** Text inside a query's quotes. Intuit's query has no parameters, so only letters, digits and a few marks pass. */
export function quoted(text: string): string {
  if (!/^[\p{L}\p{N} .,&()#/+_:'-]{1,100}$/u.test(text)) throw new AdapterError("REFUSED", "That name has a character we do not send to QuickBooks.");
  return `'${text.replace(/'/g, "\\'")}'`;
}

// Assumed by Claude:
// - The limits, the codes and the shapes are from Intuit's own pages, read on 24 December 2026 (docs/architecture.md lists them). Only its sandbox can prove them.
// - The pause between calls is kept in one Worker's memory. Two Workers on one company can still go over 10 a second; Intuit then answers 429, which changes nothing and is tried again later.
// - A refused token (401) means the call did not run. The same request ID goes with the second try, so if that were wrong Intuit would still return the first entry.
// - A quote inside a name is sent as \', from Intuit's older guide; the pages read on 24 December do not show it.
