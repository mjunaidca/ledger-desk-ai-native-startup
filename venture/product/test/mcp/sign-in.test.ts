// Step 21: connecting an AI app to one firm. Written before the connector's sign-in. Better Auth runs for real.
import { describe, expect, it, vi } from "vitest";
import { clientDocumentFetch } from "../../src/auth/client-document";
import { resolveConnector } from "../../src/auth/connector";
import { authWorld, BASE } from "../tenant/auth-kit";
import { answerScreen, CALLBACK, claimsOf, connect, consent, firmShown, follow, token, VERIFIER } from "./connect";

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
    expect(r.ok && r.person).toEqual({ userId: prep.userId, firmId, role: "preparer", kind: "human" });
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
  it("a changed role counts at once, whatever the token was made with", async () => {
    const { w, owner, prep, firmId } = await firmOfTwo();
    const { access } = await connect(w, prep.headers);
    const row = (await w.members()).find((m) => m.userId === prep.userId && m.organizationId === firmId);
    await w.auth.api.updateMemberRole({ headers: owner.headers, body: { memberId: String(row?.id), role: "viewer" as never, organizationId: firmId } });
    const r = await resolveConnector(w.auth, call(access), w.store);
    expect(r.ok && r.person.role).toBe("viewer");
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

describe("an AI app's own document is fetched with care", () => {
  const never = async () => { throw new Error("fetched"); };
  it.each(["http://assistant.example/c.json", "https://127.0.0.1/c.json", "https://[::1]/c.json", "https://localhost/c.json", "https://10.0.0.8/c.json", "https://thing.internal/c.json", "https://user:pw@assistant.example/c.json"])("%s is not fetched", async (url) => {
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
