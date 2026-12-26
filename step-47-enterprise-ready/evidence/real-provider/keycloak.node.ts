// Step 47: a firm's sign-in against a real identity provider, Keycloak, with OpenID Connect and with SAML.
// The provider is not made up here: Keycloak shows its own sign-in page, checks the password and signs the answer with its
// own keys. Our side is the product's own sign-in code over a throwaway Postgres. Every firm and person is made up.
// How to run it is in README.md beside this file. It costs nothing and touches no live service.
import dns from "node:dns";
import { syncBuiltinESMExports } from "node:module";
import { readFileSync } from "node:fs";
import pg from "pg";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { resolveCaller } from "../../src/auth/tenant";
import { setUpDatabase } from "../../src/db/dev-setup";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { type AuthBackend, BASE } from "../tenant/auth-kit";
import { type Firm, ssoWorld, type SsoWorld } from "../tenant/sso-kit";
import { freshLedger } from "./harness.mjs";

const KEYCLOAK = process.env.KEYCLOAK_URL ?? "http://127.0.0.1:8180";
const ADMIN = { user: process.env.KEYCLOAK_ADMIN ?? "made-up-admin", password: process.env.KEYCLOAK_ADMIN_PASSWORD ?? "made-up-admin" };
const PASSWORD = "made-up-password-at-the-provider";

// ----- Our side: the product's sign-in over a throwaway database, as in sso.node.ts -----
type Db = Awaited<ReturnType<typeof freshLedger>>;
type Pool = { query(text: string, params?: unknown[]): Promise<{ rows: Record<string, unknown>[] }>; end(): Promise<void> };
const open: Array<{ db: Db; pool: Pool }> = [];
let now: { db: Db; pool: Pool };
const file = (p: string) => readFileSync(decodeURIComponent(new URL(`../../${p}`, import.meta.url).pathname), "utf8");
(globalThis as { __authTestBackend?: () => Promise<AuthBackend> }).__authTestBackend = async () => {
  const db = await freshLedger();
  await db.ownerPool.query("DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ledger_auth_login') THEN CREATE ROLE ledger_auth_login LOGIN NOINHERIT; END IF; END $$");
  await setUpDatabase((t: string, p?: unknown[]) => db.ownerPool.query(t, p).then((r: { rows: Record<string, unknown>[] }) => r.rows), file, {}, { worker: "ledger_worker_sso", auth: "ledger_auth_login" });
  await db.ownerPool.query("GRANT ledger_auth TO ledger_auth_login WITH INHERIT FALSE, SET TRUE");
  const pool: Pool = new pg.Pool({ connectionString: db.connectionStringFor("ledger_auth_login"), max: 4, options: "-c role=ledger_auth" });
  now = { db, pool };
  open.push(now);
  return { database: pool as never, store: Object.assign(postgresStore(db.records), { dump: () => null, markLeaving: () => undefined }), assign: async () => undefined, members: async () => (await pool.query('SELECT * FROM "member"')).rows };
};
afterEach(async () => { for (const o of open.splice(0)) { await o.pool.end(); await o.db.close(); } });

// ----- The way to Keycloak: login.<firm>.example is the one Keycloak, told the name it was called by -----
const realFetch = globalThis.fetch;
const realTxt = dns.promises.resolveTxt;
const txt = new Map<string, string>();
const seen: string[] = [];
const toKeycloak = (url: URL, init: RequestInit = {}) => {
  const headers = new Headers(init.headers);
  headers.set("x-forwarded-host", url.hostname);
  headers.set("x-forwarded-proto", "https");
  headers.set("x-forwarded-port", "443");
  return realFetch(`${KEYCLOAK}${url.pathname}${url.search}`, { ...init, headers });
};
beforeAll(() => {
  dns.promises.resolveTxt = (async (name: string) => { const v = txt.get(name); if (!v) throw new Error("ENOTFOUND"); return [[v]]; }) as typeof realTxt;
  syncBuiltinESMExports();
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const asked = input instanceof Request ? input : null;
    const url = new URL(asked ? asked.url : String(input));
    if (!url.hostname.endsWith(".example")) return realFetch(input as RequestInfo, init);
    seen.push(url.pathname);
    return toKeycloak(url, asked ? { method: asked.method, headers: asked.headers, body: asked.method === "GET" ? undefined : await asked.text() } : init);
  }) as typeof fetch;
});
afterAll(() => { globalThis.fetch = realFetch; dns.promises.resolveTxt = realTxt; syncBuiltinESMExports(); });
beforeEach(() => { txt.clear(); seen.length = 0; });

async function admin(method: string, path: string, body?: unknown) {
  const t = await realFetch(`${KEYCLOAK}/realms/master/protocol/openid-connect/token`, { method: "POST", body: new URLSearchParams({ grant_type: "password", client_id: "admin-cli", username: ADMIN.user, password: ADMIN.password }) });
  const { access_token } = (await t.json()) as { access_token: string };
  const r = await realFetch(`${KEYCLOAK}/admin/realms${path}`, { method, headers: { authorization: `Bearer ${access_token}`, "content-type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  if (!r.ok && !(method === "DELETE" && r.status === 404)) throw new Error(`Keycloak ${method} ${path}: ${r.status} ${await r.text()}`);
  return r;
}
const user = (email: string) => ({ username: email.replace("@", "-at-"), email, emailVerified: true, enabled: true, firstName: "Made", lastName: "Up", credentials: [{ type: "password", value: PASSWORD, temporary: false }] });

type Kind = "oidc" | "saml";
/** One firm's own realm at Keycloak, and the firm on our side pointed at it, its domain proved. */
async function provider(w: SsoWorld, name: string, kind: Kind, people: string[]) {
  const f = await w.firm(name);
  const domain = `${name.toLowerCase()}.example`;
  const realm = name.toLowerCase();
  const at = `https://login.${domain}/realms/${realm}`;
  const sp = `${BASE}/api/auth/sso/saml2/sp/metadata?providerId=${f.providerId}`;
  const acs = `${BASE}/api/auth/sso/saml2/sp/acs/${f.providerId}`;
  await admin("DELETE", `/${realm}`);
  await admin("POST", "", {
    realm, enabled: true, sslRequired: "none", loginWithEmailAllowed: true, duplicateEmailsAllowed: false, users: people.map(user),
    clients: [kind === "oidc"
      ? { clientId: "ledger-desk", protocol: "openid-connect", publicClient: false, secret: `made-up-secret-${realm}`, standardFlowEnabled: true, directAccessGrantsEnabled: false, redirectUris: [`${BASE}/api/auth/sso/callback/${f.providerId}`], attributes: { "pkce.code.challenge.method": "S256" } }
      : { clientId: sp, protocol: "saml", redirectUris: [acs], attributes: { "saml.assertion.signature": "true", "saml.server.signature": "true", "saml.client.signature": "false", "saml.signature.algorithm": "RSA_SHA256", "saml.force.post.binding": "true", "saml_force_name_id_format": "true", saml_name_id_format: "email", saml_assertion_consumer_url_post: acs } }],
  });
  let setup: unknown;
  if (kind === "oidc") {
    const d = (await (await toKeycloak(new URL(`${at}/.well-known/openid-configuration`))).json()) as Record<string, string>;
    setup = { domain, issuer: d.issuer, oidcConfig: { clientId: "ledger-desk", clientSecret: `made-up-secret-${realm}`, authorizationEndpoint: d.authorization_endpoint, tokenEndpoint: d.token_endpoint, jwksEndpoint: d.jwks_uri } };
  } else {
    const xml = await (await toKeycloak(new URL(`${at}/protocol/saml/descriptor`))).text();
    const cert = `-----BEGIN CERTIFICATE-----\n${/X509Certificate>([^<]+)</.exec(xml)![1]!.replace(/\s/g, "").match(/.{1,64}/g)!.join("\n")}\n-----END CERTIFICATE-----\n`;
    setup = { domain, samlConfig: { entryPoint: `${at}/protocol/saml`, cert, idpMetadata: { entityID: /entityID="([^"]+)"/.exec(xml)![1] } } };
  }
  const made = await f.ask("/sso/register", setup);
  if (!made.ok) throw new Error(await made.text());
  const { domainVerificationToken: token } = (await made.json()) as { domainVerificationToken: string };
  txt.set(`_ledger-desk-${f.providerId}.${domain}`, `_ledger-desk-${f.providerId}=${token}`);
  const proved = await f.ask("/sso/verify-domain", {});
  if (!proved.ok) throw new Error(await proved.text());
  return f;
}

// ----- A browser, as far as a sign-in needs one -----
const pairs = (r: Response) => r.headers.getSetCookie().filter((c) => !/=;|max-age=0/i.test(c)).map((c) => c.split(";")[0]!);
const jar = (...rs: Response[]) => new Headers({ cookie: rs.flatMap(pairs).join("; ") });
const unescape = (s: string) => s.replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16))).replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const field = (html: string, name: string) => unescape(new RegExp(`name="${name}"[^>]*value="([^"]*)"`, "i").exec(html)?.[1] ?? "");

/** Types an email on our page, then a user name and password on Keycloak's own page. Gives back what Keycloak answered. */
async function atProvider(w: SsoWorld, typed: string, who: string, password = PASSWORD) {
  const began = await w.call(null, "/sign-in/sso", { email: typed });
  if (!began.ok) throw new Error(await began.text());
  const page = await toKeycloak(new URL(((await began.json()) as { url: string }).url), { redirect: "manual" });
  const html = await page.text();
  const action = /<form[^>]*id="kc-form-login"[^>]*action="([^"]+)"/.exec(html)?.[1];
  if (!action) throw new Error(`Keycloak showed no sign-in form: ${page.status} ${html.slice(0, 400)}`);
  const answer = await toKeycloak(new URL(unescape(action)), { method: "POST", redirect: "manual", headers: { cookie: jar(page).get("cookie")!, "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ username: who, password }) });
  return { ours: jar(began), answer };
}
type Answered = Awaited<ReturnType<typeof atProvider>>;
/** Carries Keycloak's answer to us: at the address it names, or at another firm's. */
async function carry(w: SsoWorld, kind: Kind, a: Answered, over: { at?: Firm; change?: (xml: string) => string } = {}) {
  let res: Response;
  if (kind === "oidc") {
    const to = a.answer.headers.get("location");
    if (!to) throw new Error(`Keycloak sent no answer: ${a.answer.status}`);
    const back = new URL(to);
    if (over.at) back.pathname = back.pathname.replace(/sso-.*$/, over.at.providerId);
    res = await w.a.auth.handler(new Request(back, { headers: a.ours, redirect: "manual" }));
  } else {
    const html = await a.answer.text();
    let xml = Buffer.from(field(html, "SAMLResponse"), "base64").toString();
    if (!xml) throw new Error(`Keycloak sent no answer: ${a.answer.status} ${html.slice(0, 300)}`);
    const to = new URL(unescape(/<form[^>]*action="([^"]+)"/i.exec(html)![1]!));
    if (over.at) to.pathname = to.pathname.replace(/sso-.*$/, over.at.providerId);
    if (over.change) { const next = over.change(xml); if (next === xml) throw new Error("nothing was changed"); xml = next; }
    res = await w.a.auth.handler(new Request(to, { method: "POST", redirect: "manual", headers: { "content-type": "application/x-www-form-urlencoded", cookie: a.ours.get("cookie")! }, body: new URLSearchParams({ SAMLResponse: Buffer.from(xml).toString("base64"), RelayState: field(html, "RelayState") }) }));
  }
  const where = res.headers.get("location") ? new URL(res.headers.get("location")!, BASE) : null;
  const headers = jar(res);
  return { status: res.status, error: where?.searchParams.get("error") ?? (res.status >= 400 ? `status ${res.status}` : null), caller: await resolveCaller(w.a.auth, headers, w.a.store) };
}
const invite = async (w: SsoWorld, f: Firm, email: string, role: string) => { const r = await w.call(f.owner.headers, "/organization/invite-member", { email, role }, await w.touch(f.owner.headers, f.key, "people")); if (!r.ok) throw new Error(await r.text()); };
const firmsOf = async (email: string) => (await now.pool.query('SELECT m."organizationId" AS firm, m.role FROM "member" m JOIN "user" u ON u.id = m."userId" WHERE u.email = $1', [email])).rows;
const accounts = async (email: string) => (await now.pool.query('SELECT id FROM "user" WHERE email = $1', [email])).rows.length;

describe.each<Kind>(["oidc", "saml"])("a real Keycloak, %s", (kind) => {
  /** Alder's Keycloak also holds a person with an address at Birch, as a careless or hostile IT team could make. */
  async function twoFirms() {
    const w = await ssoWorld();
    const alder = await provider(w, "Alder", kind, ["pat@alder.example", "new@alder.example", "bea@birch.example"]);
    const birch = await provider(w, "Birch", kind, ["bea@birch.example"]);
    await invite(w, alder, "pat@alder.example", "preparer");
    await invite(w, birch, "bea@birch.example", "reviewer");
    return { w, alder, birch };
  }

  it("each firm's invited person comes in through their own provider, to their own firm, with the role the firm gave", async () => {
    const { w, alder, birch } = await twoFirms();
    const pat = await carry(w, kind, await atProvider(w, "pat@alder.example", "pat@alder.example"));
    expect([pat.status, pat.error]).toEqual([302, null]);
    expect(pat.caller).toMatchObject({ ok: true, caller: { firmId: alder.firmId, roles: ["preparer"] } });
    const bea = await carry(w, kind, await atProvider(w, "bea@birch.example", "bea@birch.example"));
    expect(bea.caller).toMatchObject({ ok: true, caller: { firmId: birch.firmId, roles: ["reviewer"] } });
    expect(await firmsOf("pat@alder.example")).toEqual([{ firm: alder.firmId, role: "preparer" }]);
    // Again, from a new browser: the same account, not a second one.
    expect((await carry(w, kind, await atProvider(w, "pat@alder.example", "pat@alder.example"))).caller).toMatchObject({ ok: true, caller: { firmId: alder.firmId } });
    expect(await accounts("pat@alder.example")).toBe(1);
    if (kind === "oidc") expect(seen).toEqual(expect.arrayContaining(["/realms/alder/protocol/openid-connect/token", "/realms/alder/protocol/openid-connect/certs"]));
  });

  it("firm A's user is refused by firm B: Keycloak's true answer for Alder, brought to Birch's address, opens nothing", async () => {
    const { w, birch } = await twoFirms();
    const r = await carry(w, kind, await atProvider(w, "pat@alder.example", "pat@alder.example"), { at: birch });
    expect(r.error).not.toBeNull();
    expect(r.caller.ok).toBe(false);
    expect(await firmsOf("pat@alder.example")).toEqual([]);
    console.log(`${kind}: Alder's answer at Birch's address was refused: ${r.error}`);
  });

  it("firm A's provider can't name firm B's person, even when Keycloak signs it", async () => {
    const { w } = await twoFirms();
    const r = await carry(w, kind, await atProvider(w, "pat@alder.example", "bea@birch.example"));
    expect(r.error).toBe("NOT_YOUR_DOMAIN");
    expect(r.caller.ok).toBe(false);
    expect(await accounts("bea@birch.example")).toBe(0);
  });

  it("firm A's user has no way in at firm B's own Keycloak, and a wrong password gets no answer", async () => {
    const { w } = await twoFirms();
    for (const [typed, who, password] of [["bea@birch.example", "pat@alder.example", PASSWORD], ["pat@alder.example", "pat@alder.example", "wrong"]] as const) {
      const { answer } = await atProvider(w, typed, who, password);
      expect([answer.status, answer.headers.get("location")]).toEqual([200, null]);
      expect(await answer.text()).not.toContain("SAMLResponse");
    }
  });

  it("someone the provider knows and the firm did not invite is not let in", async () => {
    const { w } = await twoFirms();
    const r = await carry(w, kind, await atProvider(w, "new@alder.example", "new@alder.example"));
    expect([r.error, r.caller.ok, await accounts("new@alder.example")]).toEqual(["NOT_IN_FIRM", false, 0]);
  });

  it.runIf(kind === "saml")("an answer changed after Keycloak signed it is refused", async () => {
    const { w } = await twoFirms();
    const r = await carry(w, kind, await atProvider(w, "new@alder.example", "new@alder.example"), { change: (xml) => xml.replaceAll("new@alder.example", "pat@alder.example") });
    expect(r.error).not.toBeNull();
    expect([r.caller.ok, await accounts("pat@alder.example")]).toEqual([false, 0]);
  });
});

// Assumed by Claude:
// - One Keycloak holds both firms' realms. Each realm has its own keys, users and settings, as two firms' servers would.
// - login.<firm>.example leads to the local Keycloak, and the DNS record that proves a domain is made up. Nobody owns these names.
// - The browser is a few lines of code, not a real one: it follows the forms and keeps the cookies.
