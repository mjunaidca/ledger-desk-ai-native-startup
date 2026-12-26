// Made-up firms with a made-up identity provider each, for step 47's single sign-on tests. Better Auth and its SSO
// plugin run for real, over their HTTP routes. The provider stands in for a firm's own: it signs with a key made for the test.
import { authWorld, BASE } from "./auth-kit";
import { softPasskey, type SoftPasskey } from "./soft-passkey";
import { providerIdOf } from "../../src/auth/sso";

const PROOF = "x-passkey-proof";
export type Who = { headers: Headers; userId: string; email: string };

export const oidcSetup = (domain: string, over: Record<string, unknown> = {}) => ({
  domain, issuer: `https://login.${domain}`,
  oidcConfig: { clientId: `ledger-desk-at-${domain}`, clientSecret: "made-up-client-secret", authorizationEndpoint: `https://login.${domain}/authorize`, tokenEndpoint: `https://login.${domain}/token`, jwksEndpoint: `https://login.${domain}/keys` },
  ...over,
});

let n = 0;
export async function ssoWorld() {
  const a = await authWorld();
  const call = async (who: Headers | null, path: string, body?: unknown, extra: Record<string, string> = {}) => {
    const headers = new Headers({ origin: BASE, "cf-connecting-ip": `203.0.113.${n++ % 250}`, ...extra });
    if (who) headers.set("cookie", [who.get("cookie"), extra.cookie].filter(Boolean).join("; "));
    if (body !== undefined) headers.set("content-type", "application/json");
    return a.auth.handler(new Request(`${BASE}/api/auth${path}`, { method: body === undefined ? "GET" : "POST", headers, redirect: "manual", ...(body === undefined ? {} : { body: JSON.stringify(body) }) }));
  };
  const addKey = async (who: Headers) => {
    const key = await softPasskey();
    const began = await call(who, "/passkey/generate-register-options");
    const { challenge } = (await began.json()) as { challenge: string };
    const cookie = began.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
    const res = await call(who, "/passkey/verify-registration", { response: await key.register(challenge), name: "a key" }, { cookie });
    if (!res.ok) throw new Error(`no passkey: ${await res.text()}`);
    return key;
  };
  /** A touch for one kind of change, or for one change to a firm's own sign-in: `what` and the firm the page shows. */
  const touch = async (who: Headers, key: SoftPasskey, act: string | { what: string; firmId: string }) => {
    const began = (await (await call(who, "/passkey-guard/begin", typeof act === "string" ? { for: act } : { for: "firm-sign-in", ...act })).json()) as { challenge?: string; code?: string };
    if (!began.challenge) throw new Error(String(began.code));
    return { [PROOF]: JSON.stringify(await key.answer(began.challenge)) };
  };
  /** A firm with its owner and the owner's passkey. */
  const firm = async (name: string) => {
    const owner = await a.person(`${name}Owner`);
    const firmId = await a.firm(owner.headers, name);
    const key = await addKey(owner.headers);
    const ask = async (path: string, body: unknown) => call(owner.headers, path, body, await touch(owner.headers, key, { what: ["/sso/verify-domain", "/sso/delete-provider", "/sso/passwords-off", "/sso/passwords-on"].includes(path) ? path.slice("/sso/".length) : "register", firmId }));
    return { owner, firmId, key, ask, providerId: providerIdOf(firmId) };
  };
  return { a, call, addKey, touch, firm };
}
export type SsoWorld = Awaited<ReturnType<typeof ssoWorld>>;
export type Firm = Awaited<ReturnType<SsoWorld["firm"]>>;
