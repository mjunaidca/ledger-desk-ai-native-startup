// Step 47: signing in through a firm's own identity provider, over real Postgres with every part production has. Better
// Auth's SSO plugin runs for real: the redirect, the code, the signed answer, its check against the provider's keys, and
// the database transaction. Only the provider itself is made up: it signs with keys made for the test.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import dns from "node:dns";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { exportJWK, generateKeyPair, SignJWT } from "jose";
import pg from "pg";
import { SignedXml } from "xml-crypto";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { resolveCaller } from "../../src/auth/tenant";
import { setUpDatabase } from "../../src/db/dev-setup";
import { runStage, startRun } from "../../src/deletion/delete-firm";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { createAuth } from "../../src/auth/auth";
import { APP_ID } from "../mcp/connect";
import { type AuthBackend, BASE, FIRM_OWNER, PASSWORD, SECRET } from "../tenant/auth-kit";
import { type Firm, oidcSetup, ssoWorld, type SsoWorld } from "../tenant/sso-kit";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
type Pool = { query(text: string, params?: unknown[]): Promise<{ rows: Record<string, unknown>[] }>; end(): Promise<void> };
const open: Array<{ db: Db; pool: Pool }> = [];
const path = (p: string) => decodeURIComponent(new URL(`../../${p}`, import.meta.url).pathname);
let now: { db: Db; pool: Pool };
(globalThis as { __authTestBackend?: () => Promise<AuthBackend> }).__authTestBackend = async () => {
  const db = await freshLedger();
  await db.ownerPool.query("DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ledger_auth_login') THEN CREATE ROLE ledger_auth_login LOGIN NOINHERIT; END IF; END $$");
  await setUpDatabase((t: string, p?: unknown[]) => db.ownerPool.query(t, p).then((r: { rows: Record<string, unknown>[] }) => r.rows), (f) => readFileSync(path(f), "utf8"), {}, { worker: "ledger_worker_sso", auth: "ledger_auth_login" });
  await db.ownerPool.query("GRANT ledger_auth TO ledger_auth_login WITH INHERIT FALSE, SET TRUE");
  const pool: Pool = new pg.Pool({ connectionString: db.connectionStringFor("ledger_auth_login"), max: 4, options: "-c role=ledger_auth" });
  now = { db, pool };
  open.push(now);
  return {
    database: pool as never,
    store: Object.assign(postgresStore(db.records), { dump: () => null, markLeaving: () => undefined }),
    assign: async () => undefined,
    members: async () => (await pool.query('SELECT * FROM "member"')).rows,
  };
};
afterEach(async () => {
  for (const o of open.splice(0)) { await o.pool.end(); await o.db.close(); }
});

await import("../tenant/sso.test");

// ----- The made-up world outside: DNS and each firm's provider -----
const records = new Map<string, string>();
type Person = { sub: string; email: string; [claim: string]: unknown };
const codes = new Map<string, { claims: Record<string, unknown>; as?: string }>();
let keys: Awaited<ReturnType<typeof generateKeyPair>>;
let stranger: typeof keys;
let dir = "";
let cert = "";
let key = "";
const realFetch = globalThis.fetch;
const realTxt = dns.promises.resolveTxt;
beforeAll(async () => {
  keys = await generateKeyPair("RS256");
  stranger = await generateKeyPair("RS256");
  dir = mkdtempSync(join(tmpdir(), "sso-"));
  execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", join(dir, "k"), "-out", join(dir, "c"), "-days", "2", "-subj", "/CN=made-up"], { stdio: "ignore" });
  [key, cert] = [readFileSync(join(dir, "k"), "utf8"), readFileSync(join(dir, "c"), "utf8")];
  dns.promises.resolveTxt = (async (name: string) => { const v = records.get(name); if (!v) throw new Error("ENOTFOUND"); return [[v]]; }) as typeof realTxt;
  syncBuiltinESMExports();
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    if (!url.hostname.endsWith(".example")) return realFetch(input as RequestInfo, init);
    if (url.pathname === "/keys") return Response.json({ keys: [{ ...(await exportJWK(keys.publicKey)), kid: "k1", alg: "RS256", use: "sig" }] });
    const sent = codes.get(new URLSearchParams(String(init?.body ?? "")).get("code") ?? "");
    if (!sent) return Response.json({ error: "invalid_grant" }, { status: 400 });
    const domain = url.hostname.replace(/^login\./, "");
    const id = await new SignJWT(sent.claims).setProtectedHeader({ alg: "RS256", kid: "k1" }).setIssuer(sent.as ?? `https://login.${domain}`).setAudience(`ledger-desk-at-${domain}`).setIssuedAt().setExpirationTime("5m").sign(sent.claims.forged ? stranger.privateKey : keys.privateKey);
    return Response.json({ access_token: "a", token_type: "Bearer", id_token: id });
  }) as typeof fetch;
});
afterAll(() => {
  globalThis.fetch = realFetch;
  dns.promises.resolveTxt = realTxt;
  syncBuiltinESMExports();
  rmSync(dir, { recursive: true, force: true });
});
beforeEach(() => { records.clear(); codes.clear(); });

const jar = (...rs: Response[]) => new Headers({ cookie: rs.flatMap((r) => r.headers.getSetCookie()).map((c) => c.split(";")[0]).join("; ") });
/** Sets a firm's provider up and proves its domain with the record it was told to add. */
async function proven(f: Firm, domain: string, setup: unknown = oidcSetup(domain)) {
  const res = await f.ask("/sso/register", setup);
  if (!res.ok) throw new Error(await res.text());
  const { domainVerificationToken: t } = (await res.json()) as { domainVerificationToken: string };
  records.set(`_ledger-desk-${f.providerId}.${domain}`, `_ledger-desk-${f.providerId}=${t}`);
  const v = await f.ask("/sso/verify-domain", {});
  if (!v.ok) throw new Error(await v.text());
}
/**
 * One whole sign-in at the provider this email leads to. `at` answers at another firm's address instead; `here` is the
 * session this browser already has with us; `meanwhile` happens while the person is at the provider.
 */
async function signIn(w: SsoWorld, typed: string, person: Person, over: { as?: string; at?: string; here?: Headers; meanwhile?: (cookies: Headers) => Promise<Headers | void> } = {}) {
  const began = await w.call(over.here ?? null, "/sign-in/sso", { email: typed });
  if (!began.ok) return { status: began.status, error: ((await began.json()) as { code: string }).code, headers: new Headers() };
  const to = new URL(((await began.json()) as { url: string }).url);
  const c = crypto.randomUUID();
  codes.set(c, { claims: { name: "Made Up", ...person }, as: over.as });
  const back = new URL(to.searchParams.get("redirect_uri")!);
  if (over.at) back.pathname = back.pathname.replace(/sso-.*$/, over.at);
  back.searchParams.set("code", c);
  back.searchParams.set("state", to.searchParams.get("state")!);
  const cookies = (await over.meanwhile?.(jar(began))) ?? jar(began);
  const res = await w.a.auth.handler(new Request(back, { headers: cookies, redirect: "manual" }));
  const where = new URL(res.headers.get("location") ?? "/none", BASE);
  return { status: res.status, error: where.searchParams.get("error"), headers: jar(res), where };
}
const invite = async (w: SsoWorld, f: Firm, email: string, role: string) => { const r = await w.call(f.owner.headers, "/organization/invite-member", { email, role }, await w.touch(f.owner.headers, f.key, "people")); if (!r.ok) throw new Error(await r.text()); return ((await r.json()) as { id: string }).id; };
const membersOf = async (email: string) => (await now.pool.query('SELECT m."organizationId" AS firm, m.role FROM "member" m JOIN "user" u ON u.id = m."userId" WHERE u.email = $1', [email])).rows;
const users = async (email: string) => (await now.pool.query('SELECT id FROM "user" WHERE email = $1', [email])).rows.length;
async function twoFirms() {
  const w = await ssoWorld();
  const [alder, birch] = [await w.firm("Alder"), await w.firm("Birch")];
  await proven(alder, "alder.example");
  await proven(birch, "birch.example");
  return { w, alder, birch };
}

describe("a firm's provider lets people into that firm and no other", () => {
  it("an invited person comes in with the role the firm gave, already working in that firm", async () => {
    const { w, alder } = await twoFirms();
    await invite(w, alder, "pat@alder.example", "preparer");
    const r = await signIn(w, "pat@alder.example", { sub: "p1", email: "Pat@alder.example", role: "owner", groups: ["owner"] });
    expect([r.status, r.error]).toEqual([302, null]);
    expect(await membersOf("pat@alder.example")).toEqual([{ firm: alder.firmId, role: "preparer" }]);
    expect(await resolveCaller(w.a.auth, r.headers, w.a.store)).toMatchObject({ ok: true, caller: { firmId: alder.firmId, roles: ["preparer"] } });
    // The second time there is no invitation left to use, and nothing is made twice.
    expect((await signIn(w, "pat@alder.example", { sub: "p1", email: "pat@alder.example" })).error).toBeNull();
    expect(await membersOf("pat@alder.example")).toHaveLength(1);
  });

  it("someone it knows but the firm did not invite is not let in, and no account is made", async () => {
    const { w, alder } = await twoFirms();
    expect((await signIn(w, "new@alder.example", { sub: "n1", email: "new@alder.example" })).error).toBe("NOT_IN_FIRM");
    // An invitation to the other firm is no invitation to this one.
    const birch = await w.firm("Cedar");
    await invite(w, birch, "new@alder.example", "viewer");
    expect((await signIn(w, "new@alder.example", { sub: "n1", email: "new@alder.example" })).error).toBe("NOT_IN_FIRM");
    expect(await users("new@alder.example")).toBe(0);
    expect(alder.firmId).not.toBe(birch.firmId);
  });

  it("it cannot name a person of another firm: not by email, not by a look-alike domain", async () => {
    const { w, birch } = await twoFirms();
    await invite(w, birch, "bea@birch.example", "reviewer");
    for (const email of ["bea@birch.example", birch.owner.email, "x@sub.alder.example", "x@notalder.example", "x@alder.example@birch.example"]) {
      const r = await signIn(w, "a@alder.example", { sub: "evil", email });
      expect(r.error, email).toBe("NOT_YOUR_DOMAIN");
      expect((await resolveCaller(w.a.auth, r.headers, w.a.store)).ok).toBe(false);
    }
    expect(await users("bea@birch.example")).toBe(0);
  });

  it("an answer for one firm is no use at the other's address, from another issuer, or signed with another key", async () => {
    const { w, alder, birch } = await twoFirms();
    await invite(w, alder, "pat@alder.example", "viewer");
    await invite(w, birch, "pat@birch.example", "viewer");
    const pat = { sub: "p", email: "pat@alder.example" };
    expect((await signIn(w, "pat@alder.example", pat, { at: birch.providerId })).error).toBe("invalid_state");
    expect((await signIn(w, "pat@alder.example", pat, { as: "https://login.birch.example" })).error).toBe("invalid_provider");
    expect((await signIn(w, "pat@alder.example", { ...pat, forged: true })).error).toBe("invalid_provider");
    expect([await users("pat@alder.example"), await users("pat@birch.example")]).toEqual([0, 0]);
  });

  it("a member who joined with a password is signed in to the same account; a stranger's account with that email is not handed over", async () => {
    const { w, alder } = await twoFirms();
    const up = async (email: string) => jar(await w.a.auth.api.signUpEmail({ body: { email, password: PASSWORD, name: "Made Up" }, asResponse: true }));
    const eve = await up("vic@alder.example"); // Someone who only typed the address.
    await invite(w, alder, "vic@alder.example", "reviewer");
    expect((await signIn(w, "vic@alder.example", { sub: "v1", email: "vic@alder.example" })).error).toBe("ACCOUNT_THERE");
    expect(await membersOf("vic@alder.example")).toEqual([]);
    expect(eve.get("cookie")).toBeTruthy();
    const mo = await up("mo@alder.example");
    const id = await invite(w, alder, "mo@alder.example", "preparer");
    expect((await w.call(mo, "/organization/accept-invitation", { invitationId: id })).status).toBe(200);
    // The first time, the address alone is not enough: the account's own holder shows it is theirs by being signed in to it.
    expect((await signIn(w, "mo@alder.example", { sub: "m1", email: "mo@alder.example" })).error).toBe("SIGN_IN_FIRST");
    expect((await signIn(w, "mo@alder.example", { sub: "m1", email: "mo@alder.example" }, { here: mo })).error).toBeNull();
    expect(await users("mo@alder.example")).toBe(1);
    // From then on their firm's sign-in is enough, from any browser.
    expect((await signIn(w, "mo@alder.example", { sub: "m1", email: "mo@alder.example" })).error).toBeNull();
    // The address given later to a new person at the firm does not open the old person's account.
    for (const here of [undefined, mo]) expect((await signIn(w, "mo@alder.example", { sub: "m2-new-hire", email: "mo@alder.example" }, { here })).error).toBe("OTHER_PERSON");
  });

  it("being signed in to the account counts only for that account, while that session is open, and only as we wrote it", async () => {
    const { w, alder } = await twoFirms();
    const up = async (email: string) => jar(await w.a.auth.api.signUpEmail({ body: { email, password: PASSWORD, name: "Made Up" }, asResponse: true }));
    const mo = await up("mo@alder.example");
    expect((await w.call(mo, "/organization/accept-invitation", { invitationId: await invite(w, alder, "mo@alder.example", "reviewer") })).status).toBe(200);
    const eve = await up("eve@alder.example");
    const hire = { sub: "m2-new-hire", email: "mo@alder.example" };
    const refused = async (over: Parameters<typeof signIn>[3]) => {
      const r = await signIn(w, "mo@alder.example", hire, over);
      expect(r.error).toBe("SIGN_IN_FIRST");
      expect((await resolveCaller(w.a.auth, r.headers, w.a.store)).ok).toBe(false);
    };
    await refused({ here: eve });
    await refused({ here: mo, meanwhile: async () => void (await now.pool.query(`UPDATE "session" SET "expiresAt" = now() - interval '1 minute' WHERE "userId" = (SELECT id FROM "user" WHERE email = 'mo@alder.example')`)) });
    await now.pool.query(`UPDATE "session" SET "expiresAt" = now() + interval '1 day'`);
    // The session's own ID, written into the cookie by somebody without our signature.
    const id = String((await now.pool.query(`SELECT s.id FROM "session" s JOIN "user" u ON u.id = s."userId" WHERE u.email = 'mo@alder.example'`)).rows[0]!.id);
    await refused({ meanwhile: async (c) => new Headers({ cookie: `${c.get("cookie")!.split("; ").filter((x) => !x.startsWith("ledger-was-here")).join("; ")}; ledger-was-here=${id}.${btoa("x".repeat(32))}` }) });
    await refused({ here: mo, meanwhile: async () => void (await w.call(mo, "/sign-out", {})) });
    expect((await now.pool.query('SELECT id FROM "account" WHERE "providerId" = $1', [alder.providerId])).rows).toEqual([]);
  });

  it("a person of two firms is refused, so one firm's IT team cannot reach the other through them", async () => {
    const { w, alder, birch } = await twoFirms();
    const both = jar(await w.a.auth.api.signUpEmail({ body: { email: "both@alder.example", password: PASSWORD, name: "Made Up" }, asResponse: true }));
    for (const f of [alder, birch]) expect((await w.call(both, "/organization/accept-invitation", { invitationId: await invite(w, f, "both@alder.example", "viewer") })).status).toBe(200);
    expect((await signIn(w, "both@alder.example", { sub: "b", email: "both@alder.example" })).error).toBe("IN_ANOTHER_FIRM");
  });

  it("a person signed in this way can join or open no other firm, and the database says so too", async () => {
    const { w, alder, birch } = await twoFirms();
    await invite(w, alder, "pat@alder.example", "viewer");
    const pat = await signIn(w, "pat@alder.example", { sub: "p", email: "pat@alder.example" });
    const id = await invite(w, birch, "pat@alder.example", "viewer");
    const res = await w.call(pat.headers, "/organization/accept-invitation", { invitationId: id });
    expect([res.status, ((await res.json()) as { code: string }).code]).toEqual([403, "ONE_FIRM_ONLY"]);
    expect((await w.call(pat.headers, "/organization/create", { name: "Mine", slug: "mine" })).status).toBe(403);
    const user = String((await now.pool.query(`SELECT id FROM "user" WHERE email = 'pat@alder.example'`)).rows[0]!.id);
    await expect(now.pool.query('INSERT INTO "member" (id, "organizationId", "userId", role, "createdAt") VALUES ($1, $2, $3, $4, now())', ["m-x", birch.firmId, user, "viewer"])).rejects.toThrow(/SSO_ONE_FIRM/);
    const other = String((await now.pool.query('SELECT "userId" FROM "member" WHERE "organizationId" = $1', [birch.firmId])).rows[0]!.userId);
    await expect(now.pool.query('INSERT INTO "account" (id, "accountId", "providerId", "userId", "updatedAt") VALUES ($1, $2, $3, $4, now())', ["a-x", "s", alder.providerId, other])).rejects.toThrow(/SSO_ONE_FIRM/);
  });

  it.each(["READ COMMITTED", "REPEATABLE READ"])("joining another firm and being tied to a provider at the same moment: one of them loses (%s)", async (level) => {
    const { alder, birch } = await twoFirms();
    // Two open transactions on one person: the second must wait for the first, then see what it did.
    const connect = () => (now.pool as unknown as { connect(): Promise<{ query(t: string, p?: unknown[]): Promise<unknown>; release(): void }> }).connect();
    const join = ['INSERT INTO "member" (id, "organizationId", "userId", role, "createdAt") VALUES ($1, $2, $1, \'viewer\', now())', birch.firmId] as const;
    const tie = ['INSERT INTO "account" (id, "accountId", "providerId", "userId", "updatedAt") VALUES ($1, $1, $2, $1, now())', alder.providerId] as const;
    for (const [u, first, second] of [["race-1", join, tie], ["race-2", tie, join]] as const) {
      await now.pool.query('INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") VALUES ($1, $1, $2, false, now(), now())', [u, `${u}@alder.example`]);
      const [a, b] = [await connect(), await connect()];
      try {
        await a.query(`BEGIN ISOLATION LEVEL ${level}`);
        await b.query(`BEGIN ISOLATION LEVEL ${level}`);
        // Under REPEATABLE READ the second one's view of the database is fixed here, before the first has written.
        await b.query("SELECT 1");
        await a.query(first[0], [u, first[1]]);
        const late = b.query(second[0], [u, second[1]]).then(() => "passed", (e) => String((e as Error).message));
        await new Promise((r) => setTimeout(r, 150));
        await a.query("COMMIT");
        // With a fixed view it cannot see what the first did, so the database must stop it instead.
        expect(await late).toMatch(level === "READ COMMITTED" ? /SSO_ONE_FIRM/ : /could not serialize access/);
      } finally {
        await b.query("ROLLBACK");
        a.release();
        b.release();
      }
    }
  });

  it("removed from the firm, their provider no longer opens it; a new invitation does", async () => {
    const { w, alder } = await twoFirms();
    await invite(w, alder, "pat@alder.example", "viewer");
    const pat = { sub: "p", email: "pat@alder.example" };
    const first = await signIn(w, "pat@alder.example", pat);
    expect((await w.call(alder.owner.headers, "/organization/remove-member", { memberIdOrEmail: "pat@alder.example" }, await w.touch(alder.owner.headers, alder.key, "people"))).status).toBe(200);
    // The session still open is of no use either.
    expect((await resolveCaller(w.a.auth, first.headers, w.a.store)).ok).toBe(false);
    expect((await signIn(w, "pat@alder.example", pat)).error).toBe("NOT_IN_FIRM");
    await invite(w, alder, "pat@alder.example", "preparer");
    expect((await signIn(w, "pat@alder.example", pat)).error).toBeNull();
    expect(await membersOf("pat@alder.example")).toEqual([{ firm: alder.firmId, role: "preparer" }]);
  });
});

describe("the tie to one firm outlasts the link to its provider", () => {
  /** Mo is a member of Alder with a password; whoever runs Alder's provider signs in as Mo. */
  async function mo() {
    const f = await twoFirms();
    const { w, alder } = f;
    const own = jar(await w.a.auth.api.signUpEmail({ body: { email: "mo@alder.example", password: PASSWORD, name: "Made Up" }, asResponse: true }));
    expect((await w.call(own, "/organization/accept-invitation", { invitationId: await invite(w, alder, "mo@alder.example", "preparer") })).status).toBe(200);
    const operator = await signIn(w, "mo@alder.example", { sub: "m1", email: "mo@alder.example" }, { here: own });
    expect(operator.error).toBeNull();
    return { ...f, own, operator };
  }
  const inBirch = async (w: SsoWorld, invitationId: string, who: Headers) => {
    const res = await w.call(who, "/organization/accept-invitation", { invitationId });
    return [res.status, ((await res.json()) as { code?: string }).code];
  };

  it("the link cannot be unlinked, whoever asks", async () => {
    const { w, alder, own, operator } = await mo();
    for (const who of [own, operator.headers]) {
      const res = await w.call(who, "/unlink-account", { providerId: alder.providerId });
      expect([res.status, ((await res.json()) as { code: string }).code]).toEqual([403, "NOT_OFFERED"]);
    }
  });

  it("with the link gone, or the whole provider, Mo still can't join a second firm, so the first firm's operator is never in it", async () => {
    const { w, alder, birch, own, operator } = await mo();
    const id = await invite(w, birch, "mo@alder.example", "reviewer");
    const key = await w.addKey(operator.headers);
    expect(key).toBeTruthy(); // A passkey the operator planted.
    await now.pool.query('DELETE FROM "account" WHERE "providerId" = $1', [alder.providerId]);
    expect(await inBirch(w, id, own)).toEqual([403, "ONE_FIRM_ONLY"]);
    expect((await alder.ask("/sso/delete-provider", {})).status).toBe(200);
    const again = jar(await w.a.auth.api.signInEmail({ body: { email: "mo@alder.example", password: PASSWORD }, asResponse: true }));
    expect(await inBirch(w, id, again)).toEqual([403, "ONE_FIRM_ONLY"]);
    const user = String((await now.pool.query(`SELECT id FROM "user" WHERE email = 'mo@alder.example'`)).rows[0]!.id);
    await expect(now.pool.query('INSERT INTO "member" (id, "organizationId", "userId", role, "createdAt") VALUES ($1, $2, $3, $4, now())', ["m-y", birch.firmId, user, "viewer"])).rejects.toThrow(/SSO_ONE_FIRM/);
    // Nor can another firm's provider take the account over.
    await now.pool.query('DELETE FROM "member" WHERE "userId" = $1', [user]);
    await expect(now.pool.query('INSERT INTO "account" (id, "accountId", "providerId", "userId", "updatedAt") VALUES ($1, $2, $3, $4, now())', ["a-y", "s", birch.providerId, user])).rejects.toThrow(/SSO_ONE_FIRM/);
    // Sign-in itself cannot undo the tie, and neither can its database login.
    await expect(now.pool.query('DELETE FROM "ssoTie"')).rejects.toThrow(/permission denied/);
  });

  it("removing the provider signs out everyone it signed in, and ends their AI apps, at that moment", async () => {
    const { w, alder, operator } = await mo();
    const user = String((await now.pool.query(`SELECT id FROM "user" WHERE email = 'mo@alder.example'`)).rows[0]!.id);
    await now.db.ownerPool.query(`INSERT INTO "oauthClient" (id, "clientId", "redirectUris", "createdAt", "updatedAt") VALUES ('c1', 'c1', '[]', now(), now())`);
    await now.db.ownerPool.query(`INSERT INTO "oauthConsent" (id, "clientId", "userId", "referenceId", scopes, "createdAt", "updatedAt") VALUES ('y1', 'c1', $1, $2, '[]', now(), now())`, [user, alder.firmId]);
    expect((await resolveCaller(w.a.auth, operator.headers, w.a.store)).ok).toBe(true);
    expect((await alder.ask("/sso/delete-provider", {})).status).toBe(200);
    expect((await resolveCaller(w.a.auth, operator.headers, w.a.store)).ok).toBe(false);
    expect((await now.pool.query('SELECT id FROM "oauthConsent"')).rows).toEqual([]);
    // The owner, whom it never signed in, is still there.
    expect((await resolveCaller(w.a.auth, alder.owner.headers, w.a.store)).ok).toBe(true);
  });

  it("a new provider that gives a new person an old number opens no old account", async () => {
    const { w, alder } = await twoFirms();
    for (const [email, role] of [["ann@alder.example", "reviewer"], ["new@alder.example", "viewer"]] as const) await invite(w, alder, email, role);
    await signIn(w, "ann@alder.example", { sub: "7", email: "ann@alder.example" });
    await alder.ask("/sso/delete-provider", {});
    await proven(alder, "alder.example");
    const r = await signIn(w, "new@alder.example", { sub: "7", email: "new@alder.example" });
    expect(r.error).toBeNull();
    expect(await resolveCaller(w.a.auth, r.headers, w.a.store)).toMatchObject({ ok: true, caller: { roles: ["viewer"] } });
    expect(await membersOf("ann@alder.example")).toEqual([{ firm: alder.firmId, role: "reviewer" }]);
  });

  it("a new provider does not hand a leaver's account to the next holder of the address (Codex, 26 December 2026)", async () => {
    const { w, alder, own } = await mo();
    const old = String((await now.pool.query(`SELECT id FROM "user" WHERE email = 'mo@alder.example'`)).rows[0]!.id);
    // Mo left the firm, nobody removed them here, and the firm changed its provider. A new person has the address.
    expect((await alder.ask("/sso/delete-provider", {})).status).toBe(200);
    await proven(alder, "alder.example");
    const hire = { sub: "x-new-hire", email: "mo@alder.example" };
    const r = await signIn(w, "mo@alder.example", hire);
    expect(r.error).toBe("SIGN_IN_FIRST");
    expect((await resolveCaller(w.a.auth, r.headers, w.a.store)).ok).toBe(false);
    // The old session is gone with the old provider, so it is no proof either.
    expect((await signIn(w, "mo@alder.example", hire, { here: own })).error).toBe("SIGN_IN_FIRST");
    expect((await now.pool.query('SELECT id FROM "account" WHERE "providerId" = $1', [alder.providerId])).rows).toEqual([]);
    // The owner puts it right: the old member is removed, the address invited again, and the new person gets their own account.
    expect((await w.call(alder.owner.headers, "/organization/remove-member", { memberIdOrEmail: "mo@alder.example" }, await w.touch(alder.owner.headers, alder.key, "people"))).status).toBe(200);
    await invite(w, alder, "mo@alder.example", "viewer");
    const fresh = await signIn(w, "mo@alder.example", hire);
    expect(fresh.error).toBeNull();
    const who = await resolveCaller(w.a.auth, fresh.headers, w.a.store);
    expect(who).toMatchObject({ ok: true, caller: { roles: ["viewer"] } });
    expect(who.ok && who.caller.userId).not.toBe(old);
  });

  it("the same person after a change of provider: signed in with their password first, they keep their account", async () => {
    const { w, alder } = await mo();
    const old = String((await now.pool.query(`SELECT id FROM "user" WHERE email = 'mo@alder.example'`)).rows[0]!.id);
    await alder.ask("/sso/delete-provider", {});
    await proven(alder, "alder.example");
    const here = jar(await w.call(null, "/sign-in/email", { email: "mo@alder.example", password: PASSWORD }));
    const r = await signIn(w, "mo@alder.example", { sub: "new-number", email: "mo@alder.example" }, { here });
    expect(r.error).toBeNull();
    const who = await resolveCaller(w.a.auth, r.headers, w.a.store);
    expect(who.ok && who.caller.userId).toBe(old);
  });

  it("an address given to a new person: once the old member is removed and the email invited again, they get their own account", async () => {
    const { w, alder, own, operator } = await mo();
    await w.addKey(operator.headers);
    const old = String((await now.pool.query(`SELECT id FROM "user" WHERE email = 'mo@alder.example'`)).rows[0]!.id);
    const hire = { sub: "m2-new-hire", email: "mo@alder.example" };
    expect((await signIn(w, "mo@alder.example", hire)).error).toBe("OTHER_PERSON");
    expect((await w.call(alder.owner.headers, "/organization/remove-member", { memberIdOrEmail: "mo@alder.example" }, await w.touch(alder.owner.headers, alder.key, "people"))).status).toBe(200);
    expect((await signIn(w, "mo@alder.example", hire)).error).toBe("NOT_IN_FIRM");
    await invite(w, alder, "mo@alder.example", "viewer");
    const r = await signIn(w, "mo@alder.example", hire);
    expect(r.error).toBeNull();
    const who = await resolveCaller(w.a.auth, r.headers, w.a.store);
    expect(who).toMatchObject({ ok: true, caller: { firmId: alder.firmId, roles: ["viewer"] } });
    expect(who.ok && who.caller.userId).not.toBe(old);
    // The old person's session, password and passkey open nothing.
    for (const h of [own, operator.headers]) expect((await resolveCaller(w.a.auth, h, w.a.store)).ok).toBe(false);
    for (const t of ["session", "passkey", "account"]) expect((await now.pool.query(`SELECT id FROM "${t}" WHERE "userId" = $1`, [old])).rows, t).toEqual([]);
    expect((await w.a.auth.api.signInEmail({ body: { email: "mo@alder.example", password: PASSWORD }, asResponse: true })).ok).toBe(false);
  });
});

describe("whose domain it is", () => {
  it("the way back is a page of ours, also when the sign-in works", async () => {
    const { w } = await twoFirms();
    const ask = (callbackURL: string) => w.call(null, "/sign-in/sso", { email: "a@alder.example", callbackURL });
    expect((await ask("/connect?state=a%20b")).status).toBe(200);
    for (const bad of ["https://elsewhere.example/", "//elsewhere.example", "/\\elsewhere.example", "/\t/elsewhere.example"]) expect((await ask(bad)).status, bad).toBe(400);
    const off = await signIn(w, "a@alder.example", { sub: "z", email: "a@alder.example" });
    expect(off.where?.origin).toBe(BASE);
  });

  it("without the DNS record it stays closed, and a stranger's unproven claim to a domain does not get in its owner's way", async () => {
    const w = await ssoWorld();
    const [alder, birch] = [await w.firm("Alder"), await w.firm("Birch")];
    expect((await birch.ask("/sso/register", oidcSetup("alder.example"))).status).toBe(200);
    expect((await birch.ask("/sso/verify-domain", {})).status).toBe(502);
    expect((await signIn(w, "x@alder.example", { sub: "x", email: "x@alder.example" })).error).toBe("NO_SSO");
    await proven(alder, "alder.example");
    await invite(w, alder, "pat@alder.example", "viewer");
    expect((await signIn(w, "pat@alder.example", { sub: "p", email: "pat@alder.example" })).error).toBeNull();
    // Nor can it be proven twice, whatever the DNS says, and the second firm is told why.
    const token = ((await (await birch.ask("/sso/request-domain-verification", {})).json()) as { domainVerificationToken: string }).domainVerificationToken;
    records.set(`_ledger-desk-${birch.providerId}.alder.example`, `_ledger-desk-${birch.providerId}=${token}`);
    const second = await birch.ask("/sso/verify-domain", {});
    expect([second.status, ((await second.json()) as { code: string }).code]).toEqual([409, "DOMAIN_TAKEN"]);
    await expect(now.pool.query('UPDATE "ssoProvider" SET "domainVerified" = true WHERE "organizationId" = $1', [birch.firmId])).rejects.toThrow(/sso_one_firm_a_domain/);
  });

  it("removing the provider ends it at once, and people keep their places", async () => {
    const { w, alder } = await twoFirms();
    await invite(w, alder, "pat@alder.example", "viewer");
    await signIn(w, "pat@alder.example", { sub: "p", email: "pat@alder.example" });
    expect((await alder.ask("/sso/delete-provider", {})).status).toBe(200);
    expect((await signIn(w, "pat@alder.example", { sub: "p", email: "pat@alder.example" })).error).toBe("NO_SSO");
    expect(await membersOf("pat@alder.example")).toHaveLength(1);
  });

  it("the table is sign-in's alone, and a firm that leaves takes its provider and the secret with it", async () => {
    const { alder, birch } = await twoFirms();
    expect((await now.db.asAppOfFirm('SELECT * FROM "ssoProvider"', [], alder.firmId)).ok).toBe(false);
    await startRun(now.db.ownerPool as never, { firmId: alder.firmId, stage: "content", askedBy: "test", exportGivenAt: "2026-12-22T10:00:00Z" });
    const r = await runStage(now.db.ownerPool as never, alder.firmId, "content");
    expect(r.done).toContain("auth:ssoProvider");
    expect(r.left).toEqual([]);
    expect((await now.pool.query('SELECT "organizationId" AS firm FROM "ssoProvider"')).rows).toEqual([{ firm: birch.firmId }]);
  });

  it("the person who set a firm's provider up is not its owner: deleted with another firm, they take nothing of this firm's", async () => {
    const { w, alder, birch } = await twoFirms();
    await invite(w, birch, "bea@birch.example", "reviewer");
    const bea = await signIn(w, "bea@birch.example", { sub: "b", email: "bea@birch.example" });
    await invite(w, birch, "new@birch.example", "viewer");
    // Alder's owner once worked at Birch too: they set its provider up, sent that invitation, and left.
    await now.pool.query('UPDATE "ssoProvider" SET "userId" = $1 WHERE "organizationId" = $2', [alder.owner.userId, birch.firmId]);
    await now.pool.query('UPDATE "invitation" SET "inviterId" = $1 WHERE "organizationId" = $2 AND status = \'pending\'', [alder.owner.userId, birch.firmId]);
    // What Alder's deletion does with a person who belongs to no other firm.
    await now.db.ownerPool.query('DELETE FROM "user" WHERE id = $1', [alder.owner.userId]);
    expect((await now.pool.query('SELECT "userId", "organizationId" AS firm FROM "ssoProvider" WHERE "organizationId" = $1', [birch.firmId])).rows).toEqual([{ userId: null, firm: birch.firmId }]);
    expect((await resolveCaller(w.a.auth, bea.headers, w.a.store)).ok).toBe(true);
    expect((await signIn(w, "bea@birch.example", { sub: "b", email: "bea@birch.example" })).error).toBeNull();
    // The invitation they sent still brings its person in, and Birch's own owner still runs the sign-in.
    expect((await signIn(w, "new@birch.example", { sub: "n", email: "new@birch.example" })).error).toBeNull();
    expect((await birch.ask("/sso/delete-provider", {})).status).toBe(200);
  });

  it("and a firm that is itself leaving does not stop them being deleted with the other", async () => {
    const { alder, birch } = await twoFirms();
    await now.pool.query('UPDATE "ssoProvider" SET "userId" = $1 WHERE "organizationId" = $2', [alder.owner.userId, birch.firmId]);
    await startRun(now.db.ownerPool as never, { firmId: birch.firmId, stage: "content", askedBy: "test", exportGivenAt: "2026-12-22T10:00:00Z" });
    await now.db.ownerPool.query('DELETE FROM "user" WHERE id = $1', [alder.owner.userId]);
    expect((await now.pool.query('SELECT "userId" FROM "ssoProvider" WHERE "organizationId" = $1', [birch.firmId])).rows).toEqual([{ userId: null }]);
  });

  it("a firm that leaves takes the people it removed earlier, and cannot set a provider up again", async () => {
    const { w, alder, birch } = await twoFirms();
    for (const [f, d] of [[alder, "alder"], [birch, "birch"]] as const) {
      await invite(w, f, `pat@${d}.example`, "viewer");
      const pat = await signIn(w, `pat@${d}.example`, { sub: "p", email: `pat@${d}.example` });
      expect(pat.error).toBeNull();
      await w.addKey(pat.headers);
      expect((await w.call(f.owner.headers, "/organization/remove-member", { memberIdOrEmail: `pat@${d}.example` }, await w.touch(f.owner.headers, f.key, "people"))).status).toBe(200);
    }
    const owner = now.db.ownerPool as never;
    await startRun(owner, { firmId: alder.firmId, stage: "content", askedBy: "test", exportGivenAt: "2026-12-22T10:00:00Z" });
    await expect(now.pool.query('INSERT INTO "ssoProvider" (id, issuer, "userId", "providerId", "organizationId", domain) VALUES ($1, $1, $2, $3, $4, $5)', ["x", alder.owner.userId, `${alder.providerId}`, alder.firmId, "x.example"])).rejects.toThrow(/FIRM_LEAVING/);
    expect((await runStage(owner, alder.firmId, "content")).left).toEqual([]);
    const left = async (t: string) => (await now.pool.query(`SELECT u.email FROM "${t}" x JOIN "user" u ON u.id = x."userId" WHERE u.email LIKE 'pat@%'`)).rows;
    expect(await left("account")).toEqual([{ email: "pat@birch.example" }]);
    expect(await left("session")).toEqual([{ email: "pat@birch.example" }]);
    expect(await left("passkey")).toEqual([{ email: "pat@birch.example" }]);
  });
});

// ----- SAML -----
const samlSetup = (domain: string) => ({ domain, samlConfig: { entryPoint: `https://login.${domain}/saml`, cert, idpMetadata: { entityID: `https://login.${domain}/idp` } } });
/** What a provider posts back: a signed assertion for this request. */
function assertion(o: { f: Firm; domain: string; email: string; inResponseTo?: string; audience?: string; by?: string; until?: number }) {
  const at = `${BASE}/api/auth/sso/saml2/sp/acs/${o.f.providerId}`;
  const t = (ms: number) => new Date(Date.now() + ms).toISOString();
  const id = `_${crypto.randomUUID()}`;
  const idp = `https://login.${o.domain}/idp`;
  const re = o.inResponseTo ? ` InResponseTo="${o.inResponseTo}"` : "";
  const xml = `<samlp:Response xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol" xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion" ID="_r${id}" Version="2.0" IssueInstant="${t(0)}" Destination="${at}"${re}><saml:Issuer>${idp}</saml:Issuer><samlp:Status><samlp:StatusCode Value="urn:oasis:names:tc:SAML:2.0:status:Success"/></samlp:Status><saml:Assertion xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion" ID="${id}" Version="2.0" IssueInstant="${t(0)}"><saml:Issuer>${idp}</saml:Issuer><saml:Subject><saml:NameID Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress">${o.email}</saml:NameID><saml:SubjectConfirmation Method="urn:oasis:names:tc:SAML:2.0:cm:bearer"><saml:SubjectConfirmationData NotOnOrAfter="${t(o.until ?? 300_000)}" Recipient="${at}"${re}/></saml:SubjectConfirmation></saml:Subject><saml:Conditions NotBefore="${t(-900_000)}" NotOnOrAfter="${t(o.until ?? 300_000)}"><saml:AudienceRestriction><saml:Audience>${o.audience ?? `${BASE}/api/auth/sso/saml2/sp/metadata?providerId=${o.f.providerId}`}</saml:Audience></saml:AudienceRestriction></saml:Conditions><saml:AuthnStatement AuthnInstant="${t(0)}" SessionIndex="s"><saml:AuthnContext><saml:AuthnContextClassRef>urn:oasis:names:tc:SAML:2.0:ac:classes:Password</saml:AuthnContextClassRef></saml:AuthnContext></saml:AuthnStatement></saml:Assertion></samlp:Response>`;
  const s = new SignedXml({ privateKey: o.by ?? key, publicCert: cert, signatureAlgorithm: "http://www.w3.org/2001/04/xmldsig-more#rsa-sha256", canonicalizationAlgorithm: "http://www.w3.org/2001/10/xml-exc-c14n#" });
  s.addReference({ xpath: "//*[local-name(.)='Assertion']", digestAlgorithm: "http://www.w3.org/2001/04/xmlenc#sha256", transforms: ["http://www.w3.org/2000/09/xmldsig#enveloped-signature", "http://www.w3.org/2001/10/xml-exc-c14n#"] });
  s.computeSignature(xml, { location: { reference: "//*[local-name(.)='Assertion']/*[local-name(.)='Issuer']", action: "after" } });
  return s.getSignedXml();
}
const post = async (w: SsoWorld, f: Firm, xml: string, state?: { relay: string; cookies: Headers }) => {
  const res = await w.a.auth.handler(new Request(`${BASE}/api/auth/sso/saml2/sp/acs/${f.providerId}`, { method: "POST", redirect: "manual", headers: { "content-type": "application/x-www-form-urlencoded", ...(state ? { cookie: state.cookies.get("cookie")! } : {}) }, body: new URLSearchParams({ SAMLResponse: Buffer.from(xml).toString("base64"), ...(state ? { RelayState: state.relay } : {}) }) }));
  const where = res.headers.get("location") ? new URL(res.headers.get("location")!, BASE) : null;
  return { status: res.status, error: where?.searchParams.get("error") ?? (res.status >= 400 ? `status ${res.status}` : null), headers: jar(res) };
};
/** The answer is posted by the provider's page, so a browser sends along only cookies that say SameSite=None and Secure. */
const carried = (r: Response) => new Headers({ cookie: r.headers.getSetCookie().filter((c) => /;\s*samesite=none/i.test(c) && /;\s*secure/i.test(c)).map((c) => c.split(";")[0]).join("; ") });
async function samlFirms() {
  const { inflateRawSync } = await import("node:zlib");
  const w = await ssoWorld();
  const [alder, birch] = [await w.firm("Alder"), await w.firm("Birch")];
  await proven(alder, "alder.example", samlSetup("alder.example"));
  await proven(birch, "birch.example", samlSetup("birch.example"));
  await invite(w, alder, "pat@alder.example", "preparer");
  await invite(w, birch, "bea@birch.example", "preparer");
  /** Starts a sign-in and reads the request's ID, as the provider would. */
  const begin = async (email: string, here: Headers | null = null) => {
    const r = await w.call(here, "/sign-in/sso", { email });
    const u = new URL(((await r.json()) as { url: string }).url);
    const asked = inflateRawSync(Buffer.from(u.searchParams.get("SAMLRequest")!, "base64")).toString();
    return { inResponseTo: /\bID="([^"]+)"/.exec(asked)![1]!, state: { relay: u.searchParams.get("RelayState")!, cookies: carried(r) } };
  };
  return { w, alder, birch, begin };
}

// The founder's pick, 26 December 2026: the owner may switch passwords off for the firm's own people.
describe("passwords switched off by the firm's owner", () => {
  const up = async (w: SsoWorld, email: string) => jar(await w.a.auth.api.signUpEmail({ body: { email, password: PASSWORD, name: "Made Up" }, asResponse: true }));
  const withPassword = async (w: SsoWorld, email: string, password = PASSWORD) => { const r = await w.call(null, "/sign-in/email", { email, password }); return { status: r.status, code: r.ok ? null : ((await r.json()) as { code?: string }).code, cookies: r.headers.getSetCookie().filter((c) => /session_token=[^;]/.test(c)).length }; };
  const joined = async (w: SsoWorld, f: Firm, email: string, role: string) => { const who = await up(w, email); const r = await w.call(who, "/organization/accept-invitation", { invitationId: await invite(w, f, email, role) }); if (!r.ok) throw new Error(await r.text()); return who; };
  const sessions = async (email: string) => Number((await now.pool.query('SELECT count(*) AS n FROM "session" s JOIN "user" u ON u.id = s."userId" WHERE u.email = $1', [email])).rows[0]!.n);
  const said = async (r: Response) => [r.status, ((await r.json()) as { code?: string }).code];
  const says = async (f: Firm, w: SsoWorld) => (await w.call(f.owner.headers, "/sso/passwords", {})).json();

  it("only once somebody has signed in through the firm, so a sign-in that never worked locks nobody out", async () => {
    const { w, alder } = await twoFirms();
    expect(await says(alder, w)).toEqual({ off: false, tried: false, keep: [] });
    expect(await said(await alder.ask("/sso/passwords-off", {}))).toEqual([409, "TRY_IT_FIRST"]);
    await invite(w, alder, "pat@alder.example", "preparer");
    expect((await signIn(w, "pat@alder.example", { sub: "p1", email: "pat@alder.example" })).error).toBeNull();
    expect((await alder.ask("/sso/passwords-off", {})).status).toBe(200);
    // Pressed twice, it is still one switch.
    expect((await alder.ask("/sso/passwords-off", {})).status).toBe(200);
    expect(await says(alder, w)).toEqual({ off: true, tried: true, keep: [] });
    const birch = await w.firm("Cedar");
    expect(await said(await birch.ask("/sso/passwords-off", {}))).toEqual([404, "NOT_SET_UP"]);
    expect(await says(birch, w)).toEqual({ off: false, tried: false, keep: [] });
  });

  it("a member with the firm's email needs the firm's sign-in or a passkey; a wrong password learns nothing, and nobody is signed in", async () => {
    const { w, alder, birch } = await twoFirms();
    const mo = await joined(w, alder, "mo@alder.example", "preparer");
    const key = await w.addKey(mo);
    expect((await withPassword(w, "mo@alder.example")).status).toBe(200);
    expect((await signIn(w, "mo@alder.example", { sub: "m1", email: "mo@alder.example" }, { here: mo })).error).toBeNull();
    await alder.ask("/sso/passwords-off", {});
    const before = await sessions("mo@alder.example");
    expect(await withPassword(w, "mo@alder.example")).toEqual({ status: 403, code: "USE_YOUR_FIRMS_SIGN_IN", cookies: 0 });
    expect(await withPassword(w, "MO@alder.example")).toMatchObject({ status: 403, cookies: 0 });
    expect(await withPassword(w, "mo@alder.example", "not the password at all")).toMatchObject({ status: 401, code: "INVALID_EMAIL_OR_PASSWORD" });
    expect(await sessions("mo@alder.example")).toBe(before);
    // The two ways that stay.
    expect((await signIn(w, "mo@alder.example", { sub: "m1", email: "mo@alder.example" })).error).toBeNull();
    const began = await w.call(null, "/passkey/generate-authenticate-options");
    const { challenge } = (await began.json()) as { challenge: string };
    expect((await w.call(null, "/passkey/verify-authentication", { response: await key.answer(challenge) }, { cookie: jar(began).get("cookie")! })).status).toBe(200);
    // Another firm's people are not touched.
    await joined(w, birch, "bo@birch.example", "preparer");
    expect((await withPassword(w, "bo@birch.example")).status).toBe(200);
  });

  it("the owner keeps the password as the way back, and so do people the firm's sign-in can't know: a client, and someone invited who hasn't joined yet", async () => {
    const { w, alder } = await twoFirms();
    await joined(w, alder, "client@shop.example", "client");
    const mo = await joined(w, alder, "mo@alder.example", "admin,reviewer");
    await signIn(w, "mo@alder.example", { sub: "m1", email: "mo@alder.example" }, { here: mo });
    // The owner's own address is at the firm too.
    await now.pool.query('UPDATE "user" SET email = $1 WHERE id = $2', ["owner@alder.example", alder.owner.userId]);
    // And the owner has come in through the firm, like Mo: being the owner is the only thing that keeps their password.
    expect((await signIn(w, "owner@alder.example", { sub: "o1", email: "owner@alder.example" }, { here: alder.owner.headers })).error).toBeNull();
    await alder.ask("/sso/passwords-off", {});
    expect((await withPassword(w, "owner@alder.example")).status).toBe(200);
    expect((await withPassword(w, "client@shop.example")).status).toBe(200);
    expect((await withPassword(w, "mo@alder.example")).code).toBe("USE_YOUR_FIRMS_SIGN_IN");
    // Their account is not handed to the firm's sign-in before they join, so the password must still open it (ACCOUNT_THERE).
    await up(w, "ny@alder.example");
    expect((await withPassword(w, "ny@alder.example")).status).toBe(200);
    // Joined, but not yet in through the firm: the password still opens it, or nothing would. After that, the firm's own.
    const inv = await invite(w, alder, "ny@alder.example", "viewer");
    const ny = jar(await w.call(null, "/sign-in/email", { email: "ny@alder.example", password: PASSWORD }));
    expect((await w.call(ny, "/organization/accept-invitation", { invitationId: inv })).status).toBe(200);
    const again = await w.call(null, "/sign-in/email", { email: "ny@alder.example", password: PASSWORD });
    expect(again.status).toBe(200);
    expect((await says(alder, w) as { keep: string[] }).keep).toEqual(["client@shop.example", "ny@alder.example"]);
    expect((await signIn(w, "ny@alder.example", { sub: "ny1", email: "ny@alder.example" }, { here: jar(again) })).error).toBeNull();
    expect((await withPassword(w, "ny@alder.example")).code).toBe("USE_YOUR_FIRMS_SIGN_IN");
    expect((await says(alder, w) as { keep: string[] }).keep).toEqual(["client@shop.example"]);
  });

  it("nobody is locked out: a person of two firms and a client with the firm's own kind of address keep the password, and the owner sees their names before switching", async () => {
    const { w, alder, birch } = await twoFirms();
    await invite(w, alder, "pat@alder.example", "preparer");
    await signIn(w, "pat@alder.example", { sub: "p1", email: "pat@alder.example" });
    // In Birch too, so Alder's sign-in refuses them; without a passkey the password is their only way in to either firm.
    const both = await joined(w, alder, "both@alder.example", "preparer");
    expect((await w.call(both, "/organization/accept-invitation", { invitationId: await invite(w, birch, "both@alder.example", "viewer") })).status).toBe(200);
    // The only owner of a firm of their own.
    const solo = await joined(w, alder, "solo@alder.example", "preparer");
    await w.a.firm(solo, "Solo Alone");
    // A client whose address is at the firm's domain, whom the firm's provider may not know.
    await joined(w, alder, "client@alder.example", "client");
    expect(await says(alder, w)).toEqual({ off: false, tried: true, keep: ["both@alder.example", "client@alder.example", "solo@alder.example"] });
    expect((await alder.ask("/sso/passwords-off", {})).status).toBe(200);
    for (const email of ["both@alder.example", "solo@alder.example", "client@alder.example"]) expect((await withPassword(w, email)).status, email).toBe(200);
    expect((await signIn(w, "both@alder.example", { sub: "b", email: "both@alder.example" }, { here: both })).error).toBe("IN_ANOTHER_FIRM");
    // Another firm's owner sees none of these names.
    expect(JSON.stringify(await says(birch, w))).not.toContain("solo@");
  });

  it("the owner sees every one of them in a firm of more than a hundred people, and nobody who came in through the firm", async () => {
    const { w, alder } = await twoFirms();
    await now.pool.query(`INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") SELECT 'many-' || n, 'Made Up', 'p' || lpad(n::text, 3, '0') || '@alder.example', false, now(), now() FROM generate_series(1, 230) n`);
    await now.pool.query(`INSERT INTO "member" (id, "organizationId", "userId", role, "createdAt") SELECT 'mm-' || n, $1, 'many-' || n, 'viewer', now() FROM generate_series(1, 230) n`, [alder.firmId]);
    await now.pool.query(`INSERT INTO "account" (id, "accountId", "providerId", "userId", "updatedAt") SELECT 'ma-' || n, 'n' || n, $1, 'many-' || n, now() FROM generate_series(1, 115) n`, [alder.providerId]);
    expect((await says(alder, w) as { keep: string[] }).keep).toEqual(Array.from({ length: 115 }, (_, i) => `p${i + 116}@alder.example`));
  });

  it("switched on again, or the firm's sign-in removed, the password works at once", async () => {
    const { w, alder } = await twoFirms();
    const mo = await joined(w, alder, "mo@alder.example", "preparer");
    await signIn(w, "mo@alder.example", { sub: "m1", email: "mo@alder.example" }, { here: mo });
    await alder.ask("/sso/passwords-off", {});
    expect((await withPassword(w, "mo@alder.example")).status).toBe(403);
    expect((await alder.ask("/sso/passwords-on", {})).status).toBe(200);
    expect((await withPassword(w, "mo@alder.example")).status).toBe(200);
    await alder.ask("/sso/passwords-off", {});
    expect((await alder.ask("/sso/delete-provider", {})).status).toBe(200);
    expect((await withPassword(w, "mo@alder.example")).status).toBe(200);
    // A provider set up later starts with passwords on.
    await proven(alder, "alder.example");
    expect(await says(alder, w)).toMatchObject({ off: false });
  });
});

describe("the same with SAML", () => {
  it("an invited person comes in to that firm, once for each answer", async () => {
    const { w, alder, begin } = await samlFirms();
    const b = await begin("pat@alder.example");
    const xml = assertion({ f: alder, domain: "alder.example", email: "pat@alder.example", inResponseTo: b.inResponseTo });
    const r = await post(w, alder, xml, b.state);
    expect([r.status, r.error]).toEqual([302, null]);
    expect(await resolveCaller(w.a.auth, r.headers, w.a.store)).toMatchObject({ ok: true, caller: { firmId: alder.firmId, roles: ["preparer"] } });
    expect((await post(w, alder, xml, b.state)).error).not.toBeNull();
  });

  it("a member who joined with a password: only the browser signed in to that account links it", async () => {
    const { w, alder, begin } = await samlFirms();
    const mo = jar(await w.a.auth.api.signUpEmail({ body: { email: "mo@alder.example", password: PASSWORD, name: "Made Up" }, asResponse: true }));
    expect((await w.call(mo, "/organization/accept-invitation", { invitationId: await invite(w, alder, "mo@alder.example", "preparer") })).status).toBe(200);
    const come = async (here: Headers | null) => { const b = await begin("mo@alder.example", here); return (await post(w, alder, assertion({ f: alder, domain: "alder.example", email: "mo@alder.example", inResponseTo: b.inResponseTo }), b.state)).error; };
    expect(await come(null)).toBe("SIGN_IN_FIRST");
    expect(await come(mo)).toBeNull();
  });

  it("refuses an answer nobody asked for, one changed after signing, one out of date, one for another audience, and one unsigned", async () => {
    const { w, alder, begin } = await samlFirms();
    const base = { f: alder, domain: "alder.example", email: "pat@alder.example" };
    expect((await post(w, alder, assertion(base))).error, "not asked for").not.toBeNull();
    expect((await post(w, alder, assertion(base), (await begin("pat@alder.example")).state)).error, "asked for, but the answer doesn't say so").not.toBeNull();
    const cases: Array<[string, (id: string) => string]> = [
      ["changed", (id) => assertion({ ...base, email: "pax@alder.example", inResponseTo: id }).replace("pax@", "pat@")],
      ["out of date", (id) => assertion({ ...base, inResponseTo: id, until: -600_000 })],
      ["another audience", (id) => assertion({ ...base, inResponseTo: id, audience: "https://somebody.example" })],
      ["unsigned", (id) => assertion({ ...base, inResponseTo: id }).replace(/<Signature[\s\S]*<\/Signature>/, "")],
    ];
    for (const [what, make] of cases) {
      const b = await begin("pat@alder.example");
      expect((await post(w, alder, make(b.inResponseTo), b.state)).error, what).not.toBeNull();
    }
    expect(await users("pat@alder.example")).toBe(0);
  });

  it("an answer brought by another browser signs nobody in, so a stranger's page can't put you in their account", async () => {
    const { w, alder, begin } = await samlFirms();
    const b = await begin("pat@alder.example");
    const xml = assertion({ f: alder, domain: "alder.example", email: "pat@alder.example", inResponseTo: b.inResponseTo });
    const other = await begin("pat@alder.example");
    for (const cookies of [new Headers({ cookie: "" }), other.state.cookies]) {
      const r = await post(w, alder, xml, { relay: b.state.relay, cookies });
      expect(r.error).toBe("OTHER_BROWSER");
      expect((await resolveCaller(w.a.auth, r.headers, w.a.store)).ok).toBe(false);
    }
    expect((await post(w, alder, xml)).error).toBe("OTHER_BROWSER");
    expect((await post(w, alder, xml, b.state)).error).toBeNull();
  });

  it("the same address given to a new person opens nothing of the old one's", async () => {
    const { w, alder, begin } = await samlFirms();
    const come = async () => { const b = await begin("pat@alder.example"); return post(w, alder, assertion({ f: alder, domain: "alder.example", email: "pat@alder.example", inResponseTo: b.inResponseTo }), b.state); };
    const old = await come();
    await w.addKey(old.headers);
    const before = await resolveCaller(w.a.auth, old.headers, w.a.store);
    await w.call(alder.owner.headers, "/organization/remove-member", { memberIdOrEmail: "pat@alder.example" }, await w.touch(alder.owner.headers, alder.key, "people"));
    await invite(w, alder, "pat@alder.example", "reviewer");
    const next = await come();
    expect(next.error).toBeNull();
    const after = await resolveCaller(w.a.auth, next.headers, w.a.store);
    expect(before.ok && after.ok && before.caller.userId !== after.caller.userId).toBe(true);
    expect((await resolveCaller(w.a.auth, old.headers, w.a.store)).ok).toBe(false);
    expect(before.ok && (await now.pool.query('SELECT id FROM "passkey" WHERE "userId" = $1', [before.caller.userId])).rows).toEqual([]);
  });

  it("one firm's provider cannot answer for the other firm, nor name its people", async () => {
    const { w, alder, birch, begin } = await samlFirms();
    const b = await begin("pat@alder.example");
    expect((await post(w, alder, assertion({ f: alder, domain: "alder.example", email: "bea@birch.example", inResponseTo: b.inResponseTo }), b.state)).error).toBe("NOT_YOUR_DOMAIN");
    const c = await begin("pat@alder.example");
    expect((await post(w, birch, assertion({ f: birch, domain: "alder.example", email: "bea@birch.example", inResponseTo: c.inResponseTo }), c.state)).error).not.toBeNull();
    expect(await users("bea@birch.example")).toBe(0);
  });
});

// Assumed by Claude:
// - One made-up signing key serves both SAML firms, which is harder on us than real life: the walls hold without the keys differing.
// - Every name here is under .example, which can never be a real firm's domain.

describe("a firm's client secret is sealed in the database", () => {
  const kept = async (f: Firm) => String((await now.pool.query('SELECT "oidcConfig" AS c FROM "ssoProvider" WHERE "organizationId" = $1', [f.firmId])).rows[0]!.c);
  const put = (f: Firm, c: string) => now.pool.query('UPDATE "ssoProvider" SET "oidcConfig" = $1 WHERE "organizationId" = $2', [c, f.firmId]);
  const TYPED = "made-up-client-secret";
  /** The same database under another sign-in secret, as after a change of it. */
  const under = (w: SsoWorld, secret: string, secretBefore?: string): SsoWorld => {
    const auth = createAuth({ database: now.pool as never, secret, secretBefore, baseURL: BASE, firmOwners: [FIRM_OWNER], knownApp: (id) => id === APP_ID });
    return { ...w, a: { ...w.a, auth }, call: (who, path, body, extra = {}) => auth.handler(new Request(`${BASE}/api/auth${path}`, { method: "POST", headers: new Headers({ origin: BASE, "content-type": "application/json", "cf-connecting-ip": "198.51.100.7", ...(who?.get("cookie") ? { cookie: who.get("cookie")! } : {}), ...extra }), body: JSON.stringify(body) })) };
  };
  /** What the provider was sent when it was asked for the token. */
  const sent = () => {
    const seen: string[] = [];
    const was = globalThis.fetch;
    globalThis.fetch = (async (i: RequestInfo | URL, init?: RequestInit) => {
      const at = String(i instanceof Request ? i.url : i);
      if (at.endsWith("/token")) seen.push(`${at} ${Buffer.from((new Headers(init?.headers).get("authorization") ?? "").replace("Basic ", ""), "base64").toString()}`);
      return was(i as RequestInfo, init);
    }) as typeof fetch;
    return { seen, stop: () => { globalThis.fetch = was; } };
  };
  const pat = { sub: "p1", email: "pat@alder.example" };

  it("no row holds it as typed, and the firm's own provider still gets it", async () => {
    const { w, alder } = await twoFirms();
    await invite(w, alder, pat.email, "preparer");
    expect(await kept(alder)).not.toContain(TYPED);
    expect(await kept(alder)).toMatch(/"sealed":"v1\.[0-9a-f]{12}\./);
    const out = sent();
    try { expect((await signIn(w, pat.email, pat)).error).toBeNull(); } finally { out.stop(); }
    expect(out.seen).toEqual([`https://login.alder.example/token ledger-desk-at-alder.example:${TYPED}`]);
  });

  it("with the token address changed in the table, or another firm's seal put in, the secret goes nowhere", async () => {
    const { w, alder, birch } = await twoFirms();
    await invite(w, alder, pat.email, "preparer");
    const mine = await kept(alder);
    const theirs = JSON.parse(await kept(birch)) as { sealed: string };
    for (const c of [mine.replace("https://login.alder.example/token", "https://login.elsewhere.example/token"), JSON.stringify({ ...JSON.parse(mine), sealed: theirs.sealed })]) {
      expect(c).not.toBe(mine);
      await put(alder, c);
      const out = sent();
      try { expect((await signIn(w, pat.email, pat)).error).toBe("SET_UP_AGAIN"); } finally { out.stop(); }
      expect(out.seen).toEqual([]);
      // Nor is the row written again without its secret.
      expect(await kept(alder)).toBe(c);
    }
    await put(alder, mine);
    expect((await signIn(w, pat.email, pat)).error).toBeNull();
  });

  it("changed while the person is at the provider, it isn't sent to the new address either", async () => {
    const { w, alder } = await twoFirms();
    await invite(w, alder, pat.email, "preparer");
    const mine = await kept(alder);
    const out = sent();
    try { await signIn(w, pat.email, pat, { meanwhile: async () => void (await put(alder, mine.replace("https://login.alder.example/token", "https://login.elsewhere.example/token"))) }); } finally { out.stop(); }
    expect(out.seen.join()).not.toContain(TYPED);
  });

  it("a row from before the seal works, and the next sign-in at that firm seals it", async () => {
    const { w, alder } = await twoFirms();
    await invite(w, alder, pat.email, "preparer");
    const { sealed: _s, ...rest } = JSON.parse(await kept(alder)) as Record<string, unknown>;
    await put(alder, JSON.stringify({ ...rest, clientSecret: TYPED }));
    // Two people at the same moment: both get in, and one sealed row is left.
    await invite(w, alder, "kim@alder.example", "viewer");
    const both = await Promise.all([signIn(w, pat.email, pat), signIn(w, "kim@alder.example", { sub: "k1", email: "kim@alder.example" })]);
    expect(both.map((r) => r.error)).toEqual([null, null]);
    expect(await kept(alder)).not.toContain(TYPED);
    expect((await signIn(w, pat.email, pat)).error).toBeNull();
  });

  it("after a change of sign-in's secret the one before still opens it, once; without it the page says what to do", async () => {
    const { w, alder } = await twoFirms();
    await invite(w, alder, pat.email, "preparer");
    const NEXT = `${SECRET}-the-next-one`;
    const first = await kept(alder);
    expect((await signIn(under(w, NEXT), pat.email, pat)).error).toBe("SET_UP_AGAIN");
    expect(await kept(alder)).toBe(first);
    expect((await signIn(under(w, NEXT, SECRET), pat.email, pat)).error).toBeNull();
    expect(await kept(alder)).not.toBe(first);
    // Sealed again with the new one, so the old one can go.
    expect((await signIn(under(w, NEXT), pat.email, pat)).error).toBeNull();
  });
});
