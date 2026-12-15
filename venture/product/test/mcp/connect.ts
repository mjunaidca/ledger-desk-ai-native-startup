// Connects to the product the way Claude and ChatGPT do: a client that names itself with a public document
// (CIMD), PKCE, our sign-in, our consent, then a token for /mcp. Everything is made up; nothing leaves the test.
import { FIRM_SHOWN } from "../../src/auth/connector";
import type { AuthWorld } from "../tenant/auth-kit";
import { BASE } from "../tenant/auth-kit";

export const APP_ID = "https://assistant.example/oauth/client.json";
export const CALLBACK = "https://assistant.example/callback";
const resource = () => `${BASE}/mcp`;

/** What the made-up AI app publishes about itself. */
export const clientDocument = async (input: RequestInfo | URL): Promise<Response> => {
  const url = String(input instanceof Request ? input.url : input);
  if (url !== APP_ID) return new Response("no", { status: 404 });
  return Response.json({ client_id: APP_ID, client_name: "Sample Assistant", client_uri: "https://assistant.example", redirect_uris: [CALLBACK], grant_types: ["authorization_code", "refresh_token"], response_types: ["code"], token_endpoint_auth_method: "none" });
};

const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
export const VERIFIER = "made-up-verifier-0123456789-0123456789-0123456789";

export async function authorizeUrl(over: Record<string, string> = {}): Promise<string> {
  const challenge = b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(VERIFIER)));
  const q = new URLSearchParams({ response_type: "code", client_id: APP_ID, redirect_uri: CALLBACK, scope: "ledger offline_access", state: "s1", code_challenge: challenge, code_challenge_method: "S256", resource: resource(), ...over });
  return `${BASE}/api/auth/oauth2/authorize?${q}`;
}
const at = (res: Response) => new URL(res.headers.get("location") ?? "", BASE);

/** Where the product sends a signed-in person who follows an AI app's connect link. */
export async function follow(w: AuthWorld, headers: Headers | null, over?: Record<string, string>): Promise<URL> {
  return at(await w.auth.handler(new Request(await authorizeUrl(over), { headers: headers ?? {}, redirect: "manual" })));
}
/** The person presses Allow (or not) on our own screen. */
/** The firm this person is working in, as the Allow screen reads it when it opens. */
export const firmShown = async (w: AuthWorld, headers: Headers) => String((await w.auth.api.getSession({ headers }))?.session.activeOrganizationId);
/** One answer on our own screen, with the firm that was on it. Returns the raw response. */
export async function answerScreen(w: AuthWorld, headers: Headers, page: URL, firm: string | null, accept = true): Promise<Response> {
  const h = new Headers(headers);
  if (firm) h.set(FIRM_SHOWN, firm);
  h.set("content-type", "application/json");
  h.set("origin", BASE);
  return w.auth.handler(new Request(`${BASE}/api/auth/oauth2/consent`, { method: "POST", headers: h, body: JSON.stringify({ accept, oauth_query: page.search.slice(1) }) }));
}
export async function consent(w: AuthWorld, headers: Headers, page: URL, accept = true): Promise<URL> {
  const res = await answerScreen(w, headers, page, await firmShown(w, headers), accept);
  const body = (await res.json()) as { url?: string };
  if (!body.url) throw new Error(`no consent: ${res.status} ${JSON.stringify(body)}`);
  return new URL(body.url, BASE);
}
export async function token(w: AuthWorld, body: Record<string, string>): Promise<{ status: number; body: Record<string, unknown> }> {
  const res = await w.auth.handler(new Request(`${BASE}/api/auth/oauth2/token`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: APP_ID, resource: resource(), ...body }) }));
  return { status: res.status, body: (await res.json()) as Record<string, unknown> };
}
/** The whole connection. The firm is the one the person is working in when they press Allow. */
export async function connect(w: AuthWorld, headers: Headers): Promise<{ access: string; refresh: string }> {
  let page = await follow(w, headers);
  if (page.origin === BASE) page = await consent(w, headers, page);
  const code = page.searchParams.get("code");
  if (!code) throw new Error(`no code: ${page}`);
  const t = await token(w, { grant_type: "authorization_code", code, redirect_uri: CALLBACK, code_verifier: VERIFIER });
  if (t.status !== 200) throw new Error(`no token: ${JSON.stringify(t.body)}`);
  return { access: String(t.body.access_token), refresh: String(t.body.refresh_token) };
}
export const claimsOf = (jwt: string) => JSON.parse(atob(jwt.split(".")[1]!.replace(/-/g, "+").replace(/_/g, "/"))) as Record<string, unknown>;

// Assumed by Claude:
// - The made-up app's document has the same shape as Claude's public one, read on 15 December 2026.
