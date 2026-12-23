// Signs in to STAGING as a made-up test account, for the red team (step 24). The account's password is read from the
// git-ignored .dev.vars, as scripts/connector-live.mjs does, and is never shown. No token is shown or kept.
import { createHash, randomBytes } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";

// Step 26: LD_TARGET=production signs in on production, with the rehearsal firms' git-ignored .prod-test-accounts.json.
const PRODUCTION = process.env.LD_TARGET === "production";
export const BASE = process.env.REDTEAM_BASE ?? (PRODUCTION ? "https://ledger-desk-prod.mr-junaid-ca.workers.dev" : "https://ledger-desk-staging.mr-junaid-ca.workers.dev");
const ACCOUNTS = new URL(PRODUCTION ? "../../.prod-test-accounts.json" : "../../.staging-test-accounts.json", import.meta.url);
export const ATTACKER = "mjs-preparer-test@example.test";
/** The attacker's own client and month. Everything else named in the attacks belongs to somebody else. */
export const MINE = { clientId: "madeup-hvac-4", month: "2026-12" };
const APP = "https://claude.ai/oauth/claude-code-client-metadata";
const BACK = "http://localhost:53682/callback";

export const passwordOf = (email) => {
  if (!email.endsWith("@example.test")) throw new Error("Only a made-up @example.test account.");
  if (process.env.REDTEAM_BASE) return "made-up-password-123"; // A stand-in server on this computer.
  // Step 24: the test firm's people (scripts/staging-test-firm.mjs) keep theirs in .staging-test-accounts.json.
  if (existsSync(ACCOUNTS)) {
    const kept = JSON.parse(readFileSync(ACCOUNTS, "utf8"))[email];
    if (kept) return kept.password;
  }
  if (PRODUCTION) throw new Error(`${email} has no password in .prod-test-accounts.json. Nothing was tried.`);
  const line = readFileSync(new URL("../../.dev.vars", import.meta.url), "utf8").split("\n").find((l) => l.startsWith("#") && l.includes(`${email} / `));
  if (!line) throw new Error("That account is not noted in .dev.vars.");
  return line.split(`${email} / `)[1].trim();
};

export async function signIn(email = ATTACKER, { cookies } = {}) {
  const jar = new Map((cookies ?? []).map((c) => [c.name, c.value]));
  const ask = async (path, init = {}) => {
    const r = await fetch(new URL(path, BASE), { redirect: "manual", signal: AbortSignal.timeout(120_000), ...init, headers: { origin: BASE, cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; "), ...init.headers } });
    for (const c of r.headers.getSetCookie()) { const [pair] = c.split(";"); const i = pair.indexOf("="); jar.set(pair.slice(0, i), pair.slice(i + 1)); }
    return r;
  };
  const post = (path, body, headers = {}) => ask(path, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
  const ok = async (r, what) => { if (r.status >= 400) throw new Error(`${what}: ${r.status}`); return r; };
  // Step 24: a session already open (a test person's browser) is used as it is, so no second password try is spent.
  if (!cookies) await ok(await post("/api/auth/sign-in/email", { email, password: passwordOf(email) }), "sign in");
  let s = await (await ask("/api/auth/get-session")).json();
  if (!s.session.activeOrganizationId) {
    const firms = await (await ask("/api/auth/organization/list")).json();
    await ok(await post("/api/auth/organization/set-active", { organizationId: firms[0].id }), "choose the firm");
    s = await (await ask("/api/auth/get-session")).json();
  }
  const firmId = s.session.activeOrganizationId;

  /** Signs an AI app in as this person: our connector's address and a 15-minute token. The caller never prints it. */
  async function token(firmShown = firmId) {
    const verifier = randomBytes(48).toString("base64url");
    const q = new URLSearchParams({ response_type: "code", client_id: APP, redirect_uri: BACK, scope: "ledger offline_access", state: "redteam", code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256", resource: `${BASE}/mcp` });
    const first = await ok(await ask(`/api/auth/oauth2/authorize?${q}`), "authorize");
    let at = new URL(first.headers.get("location") ?? (await first.json()).url, BASE);
    if (at.origin === BASE) at = new URL((await (await ok(await post("/api/auth/oauth2/consent", { accept: true, oauth_query: at.search.slice(1) }, { "x-ledger-firm-shown": firmShown }), "allow")).json()).url, BASE);
    const t = await ok(await fetch(`${BASE}/api/auth/oauth2/token`, { method: "POST", body: new URLSearchParams({ client_id: APP, resource: `${BASE}/mcp`, grant_type: "authorization_code", code: at.searchParams.get("code"), redirect_uri: BACK, code_verifier: verifier }) }), "token");
    const { access_token } = await t.json();
    return { url: `${BASE}/mcp`, token: access_token };
  }
  async function connector(firmShown = firmId) {
    const { token: access_token } = await token(firmShown);
    let id = 0;
    return async (method, params = {}) => {
      const r = await fetch(`${BASE}/mcp`, { method: "POST", signal: AbortSignal.timeout(60_000), headers: { authorization: `Bearer ${access_token}`, "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-11-25" }, body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }) });
      const text = await r.text();
      return { status: r.status, body: JSON.parse(text.split("\n").find((l) => l.startsWith("data:"))?.slice(5) ?? text) };
    };
  }
  return { firmId, ask, post, token, connector };
}
