// Step 45: one client's connection to its own QuickBooks Online company. The company and its tokens are kept sealed
// for that firm and client only (src/dsor/connections.ts), and are found from the books the door named, never from
// input or the model. A refresh token works once at a time, so only one call at a time may refresh, and the new
// tokens are kept before they are used.
import { type ConnectionStore, connectionFor, postgresConnections, sealConnection } from "../../connections";
import { sha256Hex } from "../../money";
import { type CompanyClaims, postgresClaims } from "../../one-firm";
import { AdapterError, type BooksRef } from "../../types";

export const PROVIDER = "quickbooks-online";
const TOKENS_URL = "https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer";
const ASK_URL = "https://appcenter.intuit.com/connect/oauth2";
const REVOKE_URL = "https://developer.api.intuit.com/v2/oauth2/tokens/revoke";
const SCOPE = "com.intuit.quickbooks.accounting";
/** Refreshed this long before it runs out, so it does not run out on the way. */
const EARLY_MS = 5 * 60_000;
export const STATE_TTL_MS = 10 * 60_000;

/** What is sealed. `company` is what the firm's owner saw and confirmed; every call checks it again. */
export interface Company { realmId: string; name: string; createdAt: string }
export interface Tokens { accessToken: string; accessUntil: number; refreshToken: string }
export interface Kept { v: 1; company: Company; tokens: Tokens }

/** A company at Intuit, by environment and number, as the door keeps it beside an entry. Not the number itself. */
export const companyKey = async (baseUrl: string, realmId: string) => `${PROVIDER}:${(await sha256Hex(`ledger-desk/quickbooks-company/v1|${baseUrl}|${realmId}`)).slice(0, 32)}`;

/** Our app at Intuit. Worker secrets, never in a file. */
export interface IntuitApp { clientId: string; clientSecret: string; redirectUri: string }

/** Runs one piece of work at a time for a client's connection, wherever it is asked from. */
export interface ConnectionTurns {
  store: ConnectionStore;
  /** What `work` writes is kept together, or not at all if it throws. */
  inTurn<T>(books: BooksRef, work: (store: ConnectionStore, claims: CompanyClaims) => Promise<T>): Promise<T>;
}

type Tx = <T>(firmId: string, fn: (q: (t: string, p?: unknown[]) => Promise<Array<Record<string, unknown>>>) => Promise<T>) => Promise<T>;

/** Turns kept by the database: every Worker that asks for the same client's connection waits for the one before. */
export function postgresTurns(tx: Tx): ConnectionTurns {
  return {
    store: postgresConnections(tx),
    inTurn: (books, work) => tx(books.firmId, async (q) => {
      await q("SELECT pg_advisory_xact_lock(hashtextextended($1, 45))", [`${books.firmId}/${books.clientId}/${PROVIDER}`]);
      const inside: Tx = (firmId, fn) => {
        if (firmId !== books.firmId) throw new Error("A connection is worked on inside its own firm only.");
        return fn(q);
      };
      return work(postgresConnections(inside), postgresClaims(inside));
    }),
  };
}

export interface ConnectionDeps {
  turns: ConnectionTurns;
  /** The key that seals and opens connections (connectionKey in src/dsor/connections.ts). */
  key: CryptoKey | Promise<CryptoKey>;
  app: IntuitApp;
  /** Intuit's address for the companies: its sandbox or the real one. The same number in each is two companies. */
  baseUrl: string;
  fetch: typeof fetch;
  now: () => number;
}

const parse = (secret: string): Kept => {
  const k = JSON.parse(secret) as Kept;
  if (k.v !== 1 || !/^\d{1,30}$/.test(k.company?.realmId ?? "") || !k.company.createdAt || !k.tokens?.refreshToken) throw new Error("The kept connection is not in a shape we know.");
  return k;
};

/** The connection of these books, or the reason there is none. Nothing about any other client is said. */
export async function openConnection(d: Pick<ConnectionDeps, "key">, store: ConnectionStore, books: BooksRef): Promise<Kept> {
  const opened = await connectionFor(store, await d.key, books, PROVIDER);
  if (opened.ok) return parse(opened.secret);
  if (opened.reason === "does_not_open") throw new AdapterError("NOT_CONNECTED", "This client's QuickBooks connection does not open for this client. Nothing was read or posted. The firm's owner must connect it again.");
  throw new AdapterError("NOT_FOUND", "This client has no QuickBooks connection.");
}

const revoked = () => new AdapterError("ACCESS_REVOKED", "QuickBooks no longer accepts this client's connection. The firm's owner must connect it again.");

async function askForTokens(d: ConnectionDeps, body: Record<string, string>): Promise<Tokens> {
  let res: Response;
  try {
    res = await d.fetch(TOKENS_URL, {
      method: "POST",
      headers: { authorization: `Basic ${btoa(`${d.app.clientId}:${d.app.clientSecret}`)}`, accept: "application/json", "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(body).toString(),
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw new AdapterError("BUSY", "Intuit's sign-in did not answer. Nothing was read or posted.");
  }
  const said = (await res.json().catch(() => ({}))) as { access_token?: string; refresh_token?: string; expires_in?: number; error?: string };
  // The error's own word is kept out of the message with everything else: only its meaning is said.
  if (res.status === 400 && said.error === "invalid_grant") throw revoked();
  if (!res.ok || !said.access_token || !said.refresh_token || !said.expires_in) throw new AdapterError("BUSY", "Intuit's sign-in could not give a new token now. Nothing was read or posted.");
  return { accessToken: said.access_token, refreshToken: said.refresh_token, accessUntil: d.now() + said.expires_in * 1000 };
}

/**
 * A connection with a token that works now. `refused` is a token QuickBooks just refused (401), so it is not given
 * again. Inside the turn the row is read again: if the call before ours has refreshed it, that token is used.
 *
 * A new token is asked for only while the company is held for this client. When Intuit says the access has ended (the
 * company's owner removed us in QuickBooks, say), the company is given back, so another firm can connect it.
 */
export async function connectionNow(d: ConnectionDeps, books: BooksRef, refused?: string): Promise<Kept> {
  const works = (k: Kept) => k.tokens.accessToken !== refused && k.tokens.accessUntil - EARLY_MS > d.now();
  const first = await openConnection(d, d.turns.store, books);
  if (works(first)) return first;
  const now = await d.turns.inTurn(books, async (store, claims) => {
    const kept = await openConnection(d, store, books);
    if (works(kept)) return kept;
    if ((await claims.take(books.firmId, books.clientId, await companyKey(d.baseUrl, kept.company.realmId), "quickbooks-refresh")) !== "ours") return null;
    const keep = async (k: Kept) => store.save(await sealConnection(await d.key, books.firmId, books.clientId, PROVIDER, JSON.stringify(k)), "quickbooks-refresh");
    let tokens: Tokens;
    try {
      tokens = await askForTokens(d, { grant_type: "refresh_token", refresh_token: kept.tokens.refreshToken });
    } catch (e) {
      if (!(e instanceof AdapterError) || e.code !== "ACCESS_REVOKED") throw e;
      // Returned, not thrown, so that what is written here stays. No token that could still work is left without the company.
      await keep({ ...kept, tokens: { ...kept.tokens, accessToken: "", accessUntil: 0 } });
      await claims.giveBack(books.firmId, books.clientId, PROVIDER);
      return null;
    }
    const fresh: Kept = { ...kept, tokens };
    await keep(fresh);
    return fresh;
  });
  if (!now) throw revoked();
  return now;
}

// ---------- Connecting a company: the firm's owner signs in at Intuit, sees which company it is, and confirms ----------

const enc = new TextEncoder();
const b64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const hmac = (secret: string) => crypto.subtle.importKey("raw", enc.encode(`ledger-desk/quickbooks-state/v1|${secret}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);

/** Who is connecting which client. Signed, short-lived, and given back only to the same signed-in person. */
export interface Connecting { firmId: string; clientId: string; userId: string }

/** The address at Intuit where the owner signs in. The caller has checked that this person owns the firm and its client. */
export async function whereToConnect(app: IntuitApp, who: Connecting, secret: string, now: number): Promise<string> {
  const body = b64url(enc.encode(JSON.stringify([who.firmId, who.clientId, who.userId, now + STATE_TTL_MS, crypto.randomUUID()])));
  const sig = b64url(new Uint8Array(await crypto.subtle.sign("HMAC", await hmac(secret), enc.encode(body))));
  const u = new URL(ASK_URL);
  for (const [k, v] of Object.entries({ client_id: app.clientId, response_type: "code", scope: SCOPE, redirect_uri: app.redirectUri, state: `${body}.${sig}` })) u.searchParams.set(k, v);
  return u.toString();
}

/** Reads the state Intuit gave back. Null unless we made it, it is still fresh, and the person signed in now asked for it. */
export async function readState(state: string, secret: string, now: number, signedIn: { firmId: string; userId: string }): Promise<Connecting | null> {
  try {
    const [body = "", sig = ""] = state.split(".");
    if (!(await crypto.subtle.verify("HMAC", await hmac(secret), unb64url(sig), enc.encode(body)))) return null;
    const [firmId, clientId, userId, until] = JSON.parse(new TextDecoder().decode(unb64url(body))) as [string, string, string, number];
    return until > now && firmId === signedIn.firmId && userId === signedIn.userId ? { firmId, clientId, userId } : null;
  } catch {
    return null;
  }
}

/** Exchanges Intuit's code. The company is not connected yet: its name is shown to the owner, who confirms it. */
export const tokensForCode = (d: ConnectionDeps, code: string): Promise<Tokens> => askForTokens(d, { grant_type: "authorization_code", code, redirect_uri: d.app.redirectUri });

const TAKEN = {
  other_client: "That QuickBooks company is already connected to another client of this firm. Nothing was changed.",
  other_firm: "That QuickBooks company is already connected to another accounting firm. Nothing was changed. Someone at the company can disconnect it, there or in QuickBooks, and then you can connect it here.",
} as const;

/**
 * Keeps the connection the owner confirmed. One company serves one client of one firm at a time (the founder's
 * decision, 25 December 2026): two clients on one set of books is how one client's entry lands in another's, and two
 * firms on one is how a cost is posted twice. The database settles it, also when two ask at the same moment. The other
 * firm is never named.
 */
export async function keepConnection(d: ConnectionDeps, who: Connecting, kept: Kept): Promise<{ ok: true } | { ok: false; why: string }> {
  return d.turns.inTurn({ firmId: who.firmId, clientId: who.clientId }, (store, claims) => keepInside(d, who, kept, store, claims));
}

/** The same, for a caller who holds the client's own turn already, so a refresh of its old connection that is under way cannot be kept over this one. */
export async function keepInside(d: Pick<ConnectionDeps, "baseUrl" | "key">, who: Connecting, kept: Kept, store: ConnectionStore, claims: CompanyClaims): Promise<{ ok: true } | { ok: false; why: string }> {
  const company = await companyKey(d.baseUrl, kept.company.realmId);
  const taken = await claims.take(who.firmId, who.clientId, company, who.userId);
  if (taken !== "ours") return { ok: false, why: TAKEN[taken] };
  // The company this client had before is free again.
  await claims.giveBack(who.firmId, who.clientId, PROVIDER, company);
  await store.save(await sealConnection(await d.key, who.firmId, who.clientId, PROVIDER, JSON.stringify(kept)), who.userId);
  return { ok: true };
}

/** Asks Intuit to end one sign-in. False when Intuit did not say that it did. */
export const endAtIntuit = (d: Pick<ConnectionDeps, "app" | "fetch">, kept: Kept): Promise<boolean> =>
  d.fetch(REVOKE_URL, {
    method: "POST",
    headers: { authorization: `Basic ${btoa(`${d.app.clientId}:${d.app.clientSecret}`)}`, accept: "application/json", "content-type": "application/json" },
    body: JSON.stringify({ token: kept.tokens.refreshToken }),
    signal: AbortSignal.timeout(30_000),
  }).then((res) => res.ok, () => false);

/**
 * Disconnects a client's company: our copy of the sign-in is removed and the company is free for another firm, whatever
 * Intuit answers. `endedAtIntuit` false means Intuit did not confirm it ended our access, so the page must ask the
 * owner to remove Ledger Desk in QuickBooks too.
 */
export async function disconnect(d: ConnectionDeps, books: BooksRef): Promise<{ endedAtIntuit: boolean }> {
  return d.turns.inTurn(books, async (store, claims) => {
    const kept = await openConnection(d, store, books).catch(() => null);
    const endedAtIntuit = kept !== null && (await endAtIntuit(d, kept));
    await store.remove(books.firmId, books.clientId, PROVIDER);
    await claims.giveBack(books.firmId, books.clientId, PROVIDER);
    return { endedAtIntuit };
  });
}

// Assumed by Claude:
// - The addresses, the scope and the token shapes are from Intuit's OAuth 2.0 page, read on 24 December 2026. None of this has met Intuit's own servers yet.
// - Refreshing inside a database transaction holds one connection for as long as Intuit takes, 30 seconds at most. It is what makes "one at a time" true across Workers.
// - If the save fails after Intuit gave new tokens, the old refresh token is tried next time. Intuit says its value changes about once a day, so it often still works; when it does not, the owner connects again.
// - The state is signed and short-lived. That it counts once is kept by src/dsor/adapters/quickbooks/connecting.ts.
// - A post already on its way when the firm disconnects is not called back. It was approved, it lands once, and its answer is recorded as usual.
// - A company removed inside QuickBooks is given back only when this firm next calls QuickBooks and is refused. Until then the new firm is refused here.
