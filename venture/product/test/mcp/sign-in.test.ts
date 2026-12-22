// Step 21: connecting an AI app to one firm. Written before the connector's sign-in. Better Auth runs for real.
import { describe, expect, it, vi } from "vitest";
import { clientDocumentFetch } from "../../src/auth/client-document";
import { resolveConnector } from "../../src/auth/connector";
import { dropHooksOf } from "../../src/mcp/webhooks";
import { createAuth } from "../../src/auth/auth";
import { authWorld, BASE, PASSWORD, SECRET } from "../tenant/auth-kit";
import { knownApp } from "../../src/auth/known-apps";
import { answerScreen, APP_ID, authorizeUrl, CALLBACK, claimsOf, clientDocument, connect, consent, firmShown, follow, token, VERIFIER } from "./connect";

const MCP = `${BASE}/mcp`;
const call = (jwt: string | null) => new Request(MCP, { method: "POST", headers: jwt ? { authorization: `Bearer ${jwt}` } : {} });

async function firmOfTwo() {
  const w = await authWorld();
  const owner = await w.person("Owner");
  const firmId = await w.firm(owner.headers, "Sample Firm");
  const prep = await w.person("Prep");
  await w.join(owner.headers, firmId, prep, "preparer");
  await w.assign(firmId, prep.userId, "client-1");
  return { w, owner, prep, firmId };
}

describe("what an AI app reads before it connects", () => {
  it("finds our sign-in from the product's address, with the two values Claude and ChatGPT look for", async () => {
    const w = await authWorld();
    const about = (await (await w.auth.handler(new Request(`${BASE}/.well-known/oauth-protected-resource/mcp`))).json()) as Record<string, unknown>;
    expect(about.resource).toBe(MCP);
    expect(about.authorization_servers).toEqual([`${BASE}/api/auth`]);
    const server = (await (await w.auth.handler(new Request(`${BASE}/.well-known/oauth-authorization-server/api/auth`))).json()) as Record<string, unknown>;
    expect(server.client_id_metadata_document_supported).toBe(true);
    expect(server.token_endpoint_auth_methods_supported).toContain("none");
    expect(server.code_challenge_methods_supported).toEqual(["S256"]);
    // Nobody can register an app here by posting to us.
    expect(server.registration_endpoint).toBeUndefined();
  });
  it("a call with no token is told where to sign in", async () => {
    const { w } = await firmOfTwo();
    const r = await resolveConnector(w.auth, call(null), w.store);
    if (r.ok) throw new Error("let in");
    expect(r.response.status).toBe(401);
    expect(r.response.headers.get("www-authenticate")).toContain("oauth-protected-resource/mcp");
  });
});

describe("the person connects", () => {
  it("not signed in: our own sign-in page first", async () => {
    const w = await authWorld();
    expect((await follow(w, null)).pathname).toBe("/sign-in");
  });
  it("in no firm yet: they choose the firm first", async () => {
    const w = await authWorld();
    const p = await w.person("New");
    expect((await follow(w, p.headers)).pathname).toBe("/connect/firm");
  });
  it("the token is for the firm they were working in when they pressed Allow, and gives their role there", async () => {
    const { w, prep, firmId } = await firmOfTwo();
    const { access } = await connect(w, prep.headers);
    const r = await resolveConnector(w.auth, call(access), w.store);
    expect(r.ok && r.person).toEqual({ userId: prep.userId, firmId, roles: ["preparer"], kind: "human" });
    const claims = claimsOf(access);
    expect(claims.ledger_firm).toBe(firmId);
    expect(JSON.stringify(claims)).not.toContain(prep.email);
  });
  it("changing firm afterwards does not move a connection; connecting again asks again", async () => {
    const { w, prep, firmId } = await firmOfTwo();
    const { access } = await connect(w, prep.headers);
    const second = await w.firm(prep.headers, "Other Firm");
    await w.auth.api.setActiveOrganization({ headers: prep.headers, body: { organizationId: second } });
    const r = await resolveConnector(w.auth, call(access), w.store);
    expect(r.ok && r.person.firmId).toBe(firmId);
    expect((await follow(w, prep.headers)).pathname).toBe("/connect/allow");
  });
  it("a person who moved to their other firm in another tab connects neither: the screen named one firm, the session another", async () => {
    const { w, prep, firmId } = await firmOfTwo();
    const second = await w.firm(prep.headers, "Other Firm");
    const move = (organizationId: string) => w.auth.api.setActiveOrganization({ headers: prep.headers, body: { organizationId } });
    await move(firmId);
    const page = await follow(w, prep.headers);
    const shown = await firmShown(w, prep.headers);
    expect(shown).toBe(firmId);
    await move(second);
    const res = await answerScreen(w, prep.headers, page, shown);
    expect(res.status).toBe(409);
    const body = await res.text();
    expect(body).toContain("FIRM_CHANGED");
    expect(body).not.toContain("code=");
    // Nothing was kept as agreed: the app still has to ask, in either firm.
    for (const f of [firmId, second]) { await move(f); expect((await follow(w, prep.headers)).pathname).toBe("/connect/allow"); }
  });
  it("an answer that does not say which firm was on the screen connects nothing", async () => {
    const { w, prep } = await firmOfTwo();
    const res = await answerScreen(w, prep.headers, await follow(w, prep.headers), null);
    expect(res.status).toBe(409);
    expect(await res.text()).not.toContain("code=");
  });
  it("saying no gives the app nothing", async () => {
    const { w, prep } = await firmOfTwo();
    const back = await consent(w, prep.headers, await follow(w, prep.headers), false);
    expect(back.searchParams.get("error")).toBe("access_denied");
    expect(back.searchParams.get("code")).toBeNull();
  });
  it("a code works once, and only with the secret the app started with", async () => {
    const { w, prep } = await firmOfTwo();
    const back = await consent(w, prep.headers, await follow(w, prep.headers));
    const body = { grant_type: "authorization_code", code: back.searchParams.get("code")!, redirect_uri: CALLBACK };
    expect((await token(w, { ...body, code_verifier: "someone-else-0123456789-0123456789-0123456789" })).status).toBeGreaterThanOrEqual(400);
    const again = await consent(w, prep.headers, await follow(w, prep.headers, { prompt: "consent" }));
    const good = { ...body, code: again.searchParams.get("code")!, code_verifier: VERIFIER };
    expect((await token(w, good)).status).toBe(200);
    expect((await token(w, good)).status).toBeGreaterThanOrEqual(400);
  });
  it("another address to send the code to is refused", async () => {
    const { w, prep } = await firmOfTwo();
    expect((await follow(w, prep.headers, { redirect_uri: "https://thief.example/callback" })).host).not.toBe("thief.example");
  });
});

describe("on every call, again", () => {
  it("a person removed from the firm is out at once, with the same token", async () => {
    const { w, owner, prep, firmId } = await firmOfTwo();
    const { access } = await connect(w, prep.headers);
    const row = (await w.members()).find((m) => m.userId === prep.userId && m.organizationId === firmId);
    await w.auth.api.removeMember({ headers: owner.headers, body: { memberIdOrEmail: String(row?.id), organizationId: firmId } });
    const r = await resolveConnector(w.auth, call(access), w.store);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.response.status).toBe(403);
  });
  // Step 30 (founder's pick A, 22 December 2026): the message says the firm left, not that the membership is being updated.
  it("a firm that has left: the connection is refused and says so", async () => {
    const { w, prep, firmId } = await firmOfTwo();
    const { access } = await connect(w, prep.headers);
    w.store.markLeaving(firmId);
    const r = await resolveConnector(w.auth, call(access), w.store);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.response.status).toBe(403);
      expect(((await r.response.json()) as { error: { message: string } }).error.message).toBe("This firm has left Ledger Desk and its records are being deleted. Connect again with another firm.");
    }
  });
  it("a changed role counts at once, whatever the token was made with", async () => {
    const { w, owner, prep, firmId } = await firmOfTwo();
    const { access } = await connect(w, prep.headers);
    const row = (await w.members()).find((m) => m.userId === prep.userId && m.organizationId === firmId);
    await w.auth.api.updateMemberRole({ headers: owner.headers, body: { memberId: String(row?.id), role: "viewer" as never, organizationId: firmId } });
    const r = await resolveConnector(w.auth, call(access), w.store);
    expect(r.ok && r.person.roles).toEqual(["viewer"]);
  });
  // Step 24 (founder's decision, 18 December 2026): roles are a list, and the door's copy must hold the same list.
  it("several roles count as a list, and a door copy holding a different list is refused, not guessed", async () => {
    const { w, owner, prep, firmId } = await firmOfTwo();
    const { access } = await connect(w, prep.headers);
    const row = (await w.members()).find((m) => m.userId === prep.userId && m.organizationId === firmId);
    await w.auth.api.updateMemberRole({ headers: owner.headers, body: { memberId: String(row?.id), role: ["preparer", "reviewer"] as never, organizationId: firmId } });
    const r = await resolveConnector(w.auth, call(access), w.store);
    expect(r.ok && r.person.roles).toEqual(["reviewer", "preparer"]);
    const members = [
      { userId: owner.userId, roles: ["owner" as const], kind: "human" as const },
      { userId: prep.userId, roles: ["preparer" as const], kind: "human" as const },
    ];
    await w.store.seed({ firmId, exceptionLimit: "1000.00", members, clients: [], assignments: [] });
    expect((await resolveConnector(w.auth, call(access), w.store)).ok).toBe(false);
  });
  it("a token someone changed, one for another address and a sign-in cookie are refused", async () => {
    const { w, prep } = await firmOfTwo();
    const other = await w.person("Stranger");
    const theirs = await w.firm(other.headers, "Their Firm");
    const { access } = await connect(w, prep.headers);
    const [h, , s] = access.split(".");
    const forged = [h, btoa(JSON.stringify({ ...claimsOf(access), ledger_firm: theirs })).replace(/=/g, ""), s].join(".");
    const session = await w.auth.handler(new Request(`${BASE}/api/auth/token`, { headers: prep.headers }));
    const own = ((await session.json().catch(() => ({}))) as { token?: string }).token ?? "none";
    for (const t of [forged, own, "nonsense"]) {
      const r = await resolveConnector(w.auth, call(t), w.store);
      expect(r.ok, t.slice(0, 12)).toBe(false);
    }
    const withCookie = new Request(MCP, { method: "POST", headers: prep.headers });
    expect((await resolveConnector(w.auth, withCookie, w.store)).ok).toBe(false);
  });
  it("an app that asks only for ledger still gets a refresh token, so it stays connected past 15 minutes (ChatGPT, 15 December 2026)", async () => {
    const { w, prep, firmId } = await firmOfTwo();
    let page = await follow(w, prep.headers, { scope: "ledger" });
    if (page.origin === BASE) page = await consent(w, prep.headers, page);
    const t = await token(w, { grant_type: "authorization_code", code: String(page.searchParams.get("code")), redirect_uri: CALLBACK, code_verifier: VERIFIER });
    expect(t.status).toBe(200);
    expect(typeof t.body.refresh_token).toBe("string");
    const next = await token(w, { grant_type: "refresh_token", refresh_token: String(t.body.refresh_token) });
    expect(next.status).toBe(200);
    expect(claimsOf(String(next.body.access_token)).ledger_firm).toBe(firmId);
  });
  it("an expired token is refused, and the refresh token gives a new one for the same firm", async () => {
    const { w, prep, firmId } = await firmOfTwo();
    const { access, refresh } = await connect(w, prep.headers);
    vi.useFakeTimers({ toFake: ["Date"], now: Number(claimsOf(access).exp) * 1000 + 60_000 });
    const r = await resolveConnector(w.auth, call(access), w.store).finally(() => vi.useRealTimers());
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.response.status).toBe(401);
    const next = await token(w, { grant_type: "refresh_token", refresh_token: refresh });
    expect(next.status).toBe(200);
    expect(claimsOf(String(next.body.access_token)).ledger_firm).toBe(firmId);
  });
});

describe("F-21 (step 24): only Claude and ChatGPT connect", () => {
  it.each(["https://claude.ai/oauth/mcp-oauth-client-metadata", "https://claude.ai/oauth/claude-code-client-metadata", "https://chatgpt.com/oauth/client.json", "https://chatgpt.com/oauth/Abc-123_x/client.json"])("%s is known", (id) => expect(knownApp(id)).toBe(true));
  it.each(["https://assistant.example/oauth/client.json", "https://claude.ai.thief.example/oauth/mcp-oauth-client-metadata", "https://claude.ai/oauth/mcp-oauth-client-metadata?x=1", "https://claude.ai/share/anything", "https://chatgpt.com/oauth/../share/client.json", "https://chatgpt.com/oauth/a/b/client.json", "http://chatgpt.com/oauth/client.json", "https://x@chatgpt.com/oauth/client.json", "https://CHATGPT.com/oauth/client.json\n", "", null, 7])("%s is not", (id) => expect(knownApp(id)).toBe(false));

  it("another app's request never reaches the Allow screen, and its document is never fetched", async () => {
    const w = await authWorld();
    const p = await w.person("Prep");
    await w.firm(p.headers, "Sample Firm");
    let fetched = 0;
    const strict = createAuth({ database: w.database, secret: SECRET, baseURL: BASE, clientDocument: async (i) => { fetched++; return clientDocument(i); } });
    const res = await strict.handler(new Request(await authorizeUrl(), { headers: p.headers, redirect: "manual" }));
    expect(res.status).toBe(403);
    expect(await res.text()).toContain("APP_NOT_KNOWN");
    expect(fetched).toBe(0);
  });

  it("an app connected before the list is refused a new token", async () => {
    const { w, prep } = await firmOfTwo();
    const { refresh } = await connect(w, prep.headers);
    const strict = createAuth({ database: w.database, secret: SECRET, baseURL: BASE, clientDocument });
    const ask = (auth: typeof strict) => auth.handler(new Request(`${BASE}/api/auth/oauth2/token`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: APP_ID, resource: MCP, grant_type: "refresh_token", refresh_token: refresh }) }));
    expect((await ask(strict)).status).toBe(403);
    expect((await ask(w.auth as typeof strict)).status).toBe(200);
  });
});

describe("F-21 (step 24): a person disconnects their AI apps", () => {
  const post = (w: Awaited<ReturnType<typeof authWorld>>, headers: Headers, path: string, body: unknown = {}) =>
    w.auth.handler(new Request(`${BASE}/api/auth${path}`, { method: "POST", headers: { cookie: headers.get("cookie") ?? "", origin: BASE, "content-type": "application/json", "cf-connecting-ip": "2001:db8:c::1" }, body: JSON.stringify(body) }));

  it("at once: the token in use and the refresh token both stop, for that person only", async () => {
    const { w, owner, prep } = await firmOfTwo();
    const mine = await connect(w, prep.headers);
    const theirs = await connect(w, owner.headers);
    expect((await post(w, prep.headers, "/connected-apps/disconnect")).status).toBe(200);
    const r = await resolveConnector(w.auth, call(mine.access), w.store);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.response.status).toBe(401);
    expect((await token(w, { grant_type: "refresh_token", refresh_token: mine.refresh })).status).toBeGreaterThanOrEqual(400);
    expect((await resolveConnector(w.auth, call(theirs.access), w.store)).ok).toBe(true);
    // They can connect again, and are asked again.
    expect((await follow(w, prep.headers)).pathname).toBe("/connect/allow");
    expect((await resolveConnector(w.auth, call((await connect(w, prep.headers)).access), w.store)).ok).toBe(true);
    // F-25 (Codex): the new yes is not a yes to the old token, though it has minutes left to live.
    expect((await resolveConnector(w.auth, call(mine.access), w.store)).ok).toBe(false);
  });

  it("F-26 (Codex): a call that began before the disconnect can ask whether its connection still stands", async () => {
    const { w, prep } = await firmOfTwo();
    const { access } = await connect(w, prep.headers);
    const r = await resolveConnector(w.auth, call(access), w.store);
    if (!r.ok) throw new Error("refused");
    expect(await r.stands()).toBe(true);
    await post(w, prep.headers, "/connected-apps/disconnect");
    expect(await r.stands()).toBe(false);
    await connect(w, prep.headers);
    expect(await r.stands()).toBe(false);
  });

  it("changing the password does it too, and ends every other session; a wrong password changes nothing", async () => {
    const { w, prep } = await firmOfTwo();
    const { access } = await connect(w, prep.headers);
    const thief = await w.signIn(prep.email);
    const change = (currentPassword: string) => post(w, prep.headers, "/change-password", { currentPassword, newPassword: "another-made-up-password-1", revokeOtherSessions: false });
    expect((await change("not-the-password")).status).toBeGreaterThanOrEqual(400);
    expect((await resolveConnector(w.auth, call(access), w.store)).ok).toBe(true);
    expect((await change(PASSWORD)).status).toBe(200);
    expect((await resolveConnector(w.auth, call(access), w.store)).ok).toBe(false);
    expect(await w.auth.api.getSession({ headers: thief })).toBeNull();
  });

  it("the notices their apps asked for stop too, in each of their firms and for nobody else", async () => {
    const { w, prep, firmId } = await firmOfTwo();
    const stopped: string[][] = [];
    const strict = createAuth({ database: w.database, secret: SECRET, baseURL: BASE, knownApp: () => true, clientDocument, stopNotices: async (f, u) => void stopped.push([f, u]) });
    const r = await strict.handler(new Request(`${BASE}/api/auth/connected-apps/disconnect`, { method: "POST", headers: { cookie: prep.headers.get("cookie") ?? "", origin: BASE, "content-type": "application/json" }, body: "{}" }));
    expect(r.status).toBe(200);
    expect(stopped).toEqual([[firmId, prep.userId]]);
    const kept = [{ id: "a", userId: prep.userId }, { id: "b", userId: "someone-else" }] as never[];
    const dropped: string[] = [];
    await dropHooksOf({ list: async () => kept, drop: async (_f, id) => void dropped.push(id) }, firmId, prep.userId);
    expect(dropped).toEqual(["a"]);
  });

  it("signed out, nobody is disconnected", async () => {
    const w = await authWorld();
    expect((await post(w, new Headers(), "/connected-apps/disconnect")).status).toBe(401);
  });
});

describe("an AI app's own document is fetched with care", () => {
  const never = async () => { throw new Error("fetched"); };
  it.each(["http://assistant.example/c.json", "https://127.0.0.1/c.json", "https://[::1]/c.json", "https://localhost/c.json", "https://10.0.0.8/c.json", "https://thing.internal/c.json", "https://localhost./c.json", "https://thing.internal./c.json", "https://nas.home.arpa/c.json", "https://user:pw@assistant.example/c.json"])("%s is not fetched", async (url) => {
    await expect(clientDocumentFetch(never as never)(url)).rejects.toThrow(/not fetched/);
  });
  it("a redirect is handed back, never followed, and nothing of ours is sent", async () => {
    let seen: { redirect?: string; cookie: string | null } | undefined;
    const f = clientDocumentFetch((async (u: RequestInfo, i?: RequestInit) => {
      const r = new Request(u, i);
      seen = { redirect: r.redirect, cookie: r.headers.get("cookie") };
      return new Response(null, { status: 302, headers: { location: "https://127.0.0.1/" } });
    }) as typeof fetch);
    expect((await f("https://assistant.example/c.json", { headers: { cookie: "a=b" } })).status).toBe(302);
    expect(seen).toEqual({ redirect: "manual", cookie: null });
  });
});

// Assumed by Claude:
// - An AI app names itself with a public document (CIMD), as Claude, Claude Code and ChatGPT do. Open registration is off.
