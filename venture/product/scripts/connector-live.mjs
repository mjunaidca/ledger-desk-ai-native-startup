// Connects to the staging connector as a made-up test account, the way Claude Code does, and calls it (step 21).
//   node scripts/connector-live.mjs <email> '<json list of calls>'
// A call is {"method":"tools/call","params":{...}} or any other MCP request. The account's password is read
// from the git-ignored .dev.vars and never shown; no token is shown or kept.
import { createHash, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";

const BASE = "https://ledger-desk-staging.mr-junaid-ca.workers.dev";
const APP = "https://claude.ai/oauth/claude-code-client-metadata";
const BACK = "http://localhost:53682/callback";
const [email, calls = "[]"] = process.argv.slice(2);
if (!email?.endsWith("@example.test")) throw new Error("Only a made-up @example.test account.");
const password = readFileSync(".dev.vars", "utf8").split("\n").find((l) => l.startsWith("#") && l.includes(`${email} / `))?.split(`${email} / `)[1]?.trim();
if (!password) throw new Error("That account is not noted in .dev.vars.");

const jar = new Map();
async function ask(path, init = {}) {
  const r = await fetch(new URL(path, BASE), { redirect: "manual", ...init, headers: { origin: BASE, ...(jar.size ? { cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") } : {}), ...init.headers } });
  for (const c of r.headers.getSetCookie()) { const [pair] = c.split(";"); const i = pair.indexOf("="); jar.set(pair.slice(0, i), pair.slice(i + 1)); }
  return r;
}
const json = (body, headers = {}) => ({ method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
const need = async (r, what) => { if (r.status >= 400) throw new Error(`${what}: ${r.status} ${(await r.text()).slice(0, 300)}`); return r; };

await need(await ask("/api/auth/sign-in/email", json({ email, password })), "sign in");
let session = await (await ask("/api/auth/get-session")).json();
if (!session.session.activeOrganizationId) {
  const firms = await (await ask("/api/auth/organization/list")).json();
  await need(await ask("/api/auth/organization/set-active", json({ organizationId: firms[0].id })), "choose the firm");
  session = await (await ask("/api/auth/get-session")).json();
}
const firm = session.session.activeOrganizationId;

const verifier = randomBytes(48).toString("base64url");
const q = new URLSearchParams({ response_type: "code", client_id: APP, redirect_uri: BACK, scope: "ledger offline_access", state: "live", code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256", resource: `${BASE}/mcp` });
const first = await need(await ask(`/api/auth/oauth2/authorize?${q}`), "authorize");
// A browser is redirected; a script gets the same address as JSON.
let at = new URL(first.headers.get("location") ?? (await first.json()).url, BASE);
console.log(`Sent to: ${at.origin === BASE ? at.pathname : "back to the app"}`);
if (at.origin === BASE) {
  const send = (headers) => ask("/api/auth/oauth2/consent", json({ accept: true, oauth_query: at.search.slice(1) }, headers));
  const wrong = await send({ "x-ledger-firm-shown": "another-firm" });
  console.log(`Allow, with another firm on the screen: ${wrong.status} ${(await wrong.json()).code ?? ""}`);
  const ok = await (await need(await send({ "x-ledger-firm-shown": firm }), "allow")).json();
  at = new URL(ok.url, BASE);
}
const t = await need(await fetch(`${BASE}/api/auth/oauth2/token`, { method: "POST", body: new URLSearchParams({ client_id: APP, resource: `${BASE}/mcp`, grant_type: "authorization_code", code: at.searchParams.get("code"), redirect_uri: BACK, code_verifier: verifier }) }), "token");
const { access_token: access, expires_in } = await t.json();
console.log(`Connected as ${email}; the token lasts ${expires_in} seconds.`);

let id = 0;
async function mcp(method, params = {}) {
  const started = Date.now();
  const r = await fetch(`${BASE}/mcp`, { method: "POST", headers: { authorization: `Bearer ${access}`, "content-type": "application/json", accept: "application/json, text/event-stream" }, body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }) });
  const text = await r.text();
  const data = text.split("\n").find((l) => l.startsWith("data:"))?.slice(5) ?? text;
  return { status: r.status, ms: Date.now() - started, body: JSON.parse(data) };
}
const hello = await mcp("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "connector-live", version: "1" } });
console.log(`initialize: ${hello.status} ${hello.body.result?.serverInfo?.name ?? JSON.stringify(hello.body)}`);
for (const c of JSON.parse(calls)) {
  const r = await mcp(c.method, c.params);
  console.log(`\n== ${c.method} ${JSON.stringify(c.params ?? {})}\n${r.status}, ${r.ms} ms`);
  const res = r.body.result;
  if (res?.tools) console.log(res.tools.map((x) => `${x.name} ${JSON.stringify(x.annotations)}`).join("\n"));
  else if (res?.content) console.log(`${res.isError ? "[refused] " : ""}${res.content.map((x) => x.text ?? `[${x.type}]`).join("\n")}`);
  else console.log(JSON.stringify(res ?? r.body.error, null, 1));
}

// Assumed by Claude:
// - Claude Code's public document is a fair stand-in for an AI app signing in: a person's own app sends the same requests.
