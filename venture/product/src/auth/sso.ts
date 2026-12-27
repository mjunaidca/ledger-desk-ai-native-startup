// Step 47: single sign-on per firm, through Better Auth's SSO plugin (@better-auth/sso 1.7.30; docs read 24 December
// 2026: better-auth.com/docs/plugins/sso and its OIDC, SAML, SAML security and provisioning pages).
//
// The rule everything here serves: one firm's identity provider can only ever let people into that firm.
// - A firm has one provider. Its ID is made from the firm's own ID, and the firm is the one its owner is working in,
//   never one named in the request. Setting it up, proving the domain and removing it each need the owner's passkey.
// - It signs nobody in until the firm has proved, with a DNS record, that the email domain is theirs. Only that exact
//   domain counts, and two firms can never both hold it (src/auth/sso.sql).
// - A provider says who somebody is. It never says what they may do: a person comes in only when they are already a
//   member of that firm, or hold an invitation to it, and their roles are the ones the firm gave them there.
// - A person who also belongs to another firm is refused, and a person signing in this way can join no other firm.
//   Otherwise the first firm's IT team could sign in as them and be inside the second firm. The database refuses it
//   too (src/auth/sso.sql), so two requests at the same moment cannot get round it. The tie outlasts the provider and
//   the account link: once a firm's provider has opened an account, that account is that firm's for good ("ssoTie").
// - A provider vouches for an address, not for who held it before. So an account that is already here is linked to a provider
//   only when this browser is signed in to that very account as well (Codex's finding, 26 December 2026): the first time,
//   and again after the firm changes its provider. Whoever can't sign in to it is removed and invited again by the owner.
// - Somebody removed from the firm and invited back gets a new account. The old one is closed for good, because we cannot
//   tell whether the address, or the number their provider gives, still means the same person.
// - A SAML answer counts only in the browser that asked for it, so nobody can be signed in to a stranger's account.
// - The owner may switch passwords off (founder's pick, 26 December 2026). Then a member who has come in through the firm
//   signs in that way or with a passkey. Everybody else keeps theirs, or they would have no way in: owners, clients, people
//   of two firms, and members until their first time through the firm. The owner is shown who they are.
// - It opens no approval: approving and signing still need the reviewer's own passkey, confirmed by the owner.
import { getCurrentAdapter, runWithTransaction, tryGetCurrentAuthEndpointContext } from "@better-auth/core/context";
import { sso, type SSOOptions, type SSOUserResolution } from "@better-auth/sso";
import type { BetterAuthPlugin } from "better-auth";
import type { DBFieldAttribute } from "better-auth/db";
import { APIError, createAuthEndpoint, createAuthMiddleware, getSessionFromCtx } from "better-auth/api";
import { z } from "zod";
import { isOwnPath } from "./own-path";
import { providerSeal, readOf } from "./seal-provider";
import { REFUSED } from "./sso-refusals";
import { publicHost } from "../net/public-host";
import { hasRole, rolesOf } from "./roles";
import type { AuthRecords } from "./step-up";

type Adapter = Awaited<AuthRecords["$context"]>["adapter"];
type Reader = Pick<Adapter, "findOne" | "findMany">;
type Keeper = Reader & Pick<Adapter, "deleteMany" | "update">;
type Row = Record<string, unknown>;

const PREFIX = "sso-";
export const providerIdOf = (firmId: string): string => `${PREFIX}${firmId}`;
/** The one firm a provider belongs to, read from its ID; null when the ID is not one of ours. */
export const firmOfProvider = (providerId: unknown): string | null => (typeof providerId === "string" && providerId.startsWith(PREFIX) && providerId.length > PREFIX.length ? providerId.slice(PREFIX.length) : null);

const DOMAIN = /^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/;
/** Mail services anyone can have an address at. No firm can prove one by DNS; this only says so sooner. */
const EVERYONES = new Set(["gmail.com", "googlemail.com", "outlook.com", "hotmail.com", "live.com", "msn.com", "yahoo.com", "ymail.com", "icloud.com", "me.com", "mac.com", "aol.com", "proton.me", "protonmail.com", "gmx.com", "gmx.net", "mail.com", "zoho.com", "yandex.com", "fastmail.com"]);
const clean = (v: unknown) => (typeof v === "string" ? v.trim().toLowerCase() : "");
/** The part after the one @, or "" when the address is not a plain one. */
export const domainOf = (email: unknown): string => { const p = clean(email).split("@"); return p.length === 2 && p[0] ? p[1]! : ""; };

const https = z.string().max(500).refine((v) => { try { const u = new URL(v); return u.protocol === "https:" && !u.username && !u.password && publicHost(u.hostname); } catch { return false; } }, "an https address on the public internet");
const domain = z.string().max(253).refine((v) => DOMAIN.test(v), "one email domain in small letters, such as firm.example");
const words = (max: number) => z.string().min(1).max(max);
/** What an owner may set. Anything else in the request, another firm's ID included, is refused. */
const Setup = z.union([
  z.strictObject({
    domain,
    issuer: https,
    oidcConfig: z.strictObject({ clientId: words(300), clientSecret: words(2000), authorizationEndpoint: https, tokenEndpoint: https, jwksEndpoint: https, tokenEndpointAuthentication: z.enum(["client_secret_basic", "client_secret_post"]).optional() }),
  }),
  z.strictObject({
    domain,
    samlConfig: z.strictObject({ entryPoint: https, cert: words(10_000), idpMetadata: z.strictObject({ entityID: words(500) }) }),
  }),
]);
/** Long enough for the way back to an AI app that is being connected. */
const ownPath = z.string().max(4000).refine(isOwnPath, "a page of ours");
const SignIn = z.strictObject({ email: z.string().max(320), callbackURL: ownPath.optional() });

/** Which SAML sign-in this browser asked for last. */
const ASKED_HERE = "ledger-saml-asked";
/** Which session of ours this browser had when it asked. Signed by us, and looked up again when the answer comes. */
const WAS_HERE = "ledger-was-here";
const OWNERS = new Set(["/sso/register", "/sso/delete-provider", "/sso/request-domain-verification", "/sso/verify-domain", "/sso/passwords", "/sso/passwords-off", "/sso/passwords-on"]);
/** Not offered. Changing a provider in place is removing it and setting it up again; single logout is not built. */
const SHUT = ["/sso/update-provider", "/sso/saml2/sp/slo", "/sso/saml2/logout"];

export const SET_UP_AGAIN = "Your firm's sign-in has to be set up again by the firm's owner. Until then, use your passkey, or your password if your firm still allows it.";
export const NO_SSO = "Single sign-on is not set up for that email. Sign in with your password or passkey, or ask your firm.";
export const ONE_FIRM_ONLY = "You sign in through your firm's own sign-in, so this account belongs to that firm alone. Use another email for another firm.";
export const USE_YOUR_FIRMS = "Your firm has switched passwords off. Use \"Sign in with your firm\", or your passkey. If neither works, ask your firm's owner.";
const OURS = z.object({ providerId: words(300) });
const reject = (code: keyof typeof REFUSED): SSOUserResolution => ({ action: "reject", code, message: REFUSED[code] });

/** More than any firm has people. Better Auth gives the first 100 rows when nothing is said, and no sign of the rest. */
const EVERY = 10_000;
const all = (db: Reader, model: string, where: Record<string, string>) => db.findMany<Row>({ model, limit: EVERY, where: Object.entries(where).map(([field, value]) => ({ field, value })) });
/** The invitation this email holds to this firm, if it can still be used. */
const waiting = async (db: Reader, firmId: string, email: string) => (await all(db, "invitation", { organizationId: firmId, status: "pending" })).find((i) => clean(i.email) === email && new Date(i.expiresAt as string | Date).getTime() > Date.now() && rolesOf(i.role).length > 0 && !hasRole(rolesOf(i.role), "owner"));

/**
 * Who a proven answer from a firm's provider signs in, decided from our own records in the same transaction that makes
 * the session. Exported for its tests; the plugin calls it on every sign-in.
 */
export async function whoComesIn(db: Keeper, input: { providerId: string; accountKey: { accountId: string }; providerUser: { email: string } }, signedInAs: string | null): Promise<SSOUserResolution> {
  const firmId = firmOfProvider(input.providerId);
  const email = clean(input.providerUser.email);
  const provider = (await all(db, "ssoProvider", { providerId: input.providerId }))[0];
  if (!firmId || !provider || provider.organizationId !== firmId || provider.domainVerified !== true || !domainOf(email) || domainOf(email) !== provider.domain) return reject("NOT_YOUR_DOMAIN");
  const tied = (await all(db, "account", { providerId: input.providerId, accountId: input.accountKey.accountId }))[0];
  const user = tied ? (await all(db, "user", { id: String(tied.userId) }))[0] : (await all(db, "user", { email }))[0];
  if (!user) return (await waiting(db, firmId, email)) ? { action: "continue" } : reject("NOT_IN_FIRM");
  const firms = await all(db, "member", { userId: String(user.id) });
  if (firms.some((m) => m.organizationId !== firmId)) return reject("IN_ANOTHER_FIRM");
  const here = firms.length > 0;
  if (!here && (await all(db, "ssoTie", { userId: String(user.id), organizationId: firmId })).length > 0) {
    // Removed from the firm since. Only a new invitation lets this email in, and to a new account.
    if (!(await waiting(db, firmId, email))) return reject("NOT_IN_FIRM");
    await closeOld(db, String(user.id));
    return (await all(db, "user", { email })).length > 0 ? reject("ACCOUNT_THERE") : { action: "continue" };
  }
  if (!tied) {
    // We send no email, so whoever opened this account only typed the address. Until its holder has joined the firm
    // with it, the firm's sign-in must not hand it over: they would share it with whoever knows its password.
    if (!here) return reject("ACCOUNT_THERE");
    // The same address given to a new person at the firm must not open the old person's account.
    if ((await all(db, "account", { userId: String(user.id), providerId: input.providerId })).length > 0) return reject("OTHER_PERSON");
    // Nor may the first answer from a provider, which a firm that changed its provider gets for everyone: the address may
    // have passed to somebody else while its old holder is still listed here.
    if (signedInAs !== user.id) return reject("SIGN_IN_FIRST");
  }
  return { action: "link", userId: String(user.id), profile: "preserve" };
}

/** The person this browser was signed in as when it left for the provider, if that session is still open. */
async function signedInHere(db: Reader): Promise<string | null> {
  const ctx = tryGetCurrentAuthEndpointContext();
  const id = await ctx?.getSignedCookie?.(WAS_HERE, ctx.context.secret);
  const session = id ? (await all(db, "session", { id }))[0] : undefined;
  return session && new Date(session.expiresAt as string | Date).getTime() > Date.now() ? String(session.userId) : null;
}

/**
 * Did this person's firm switch their password off? Only for a member who has come in through that firm's provider, which
 * shows the other way works for them, and never for an owner. Asked at each sign-in, after the password was found right,
 * so a stranger learns nothing from it.
 */
async function passwordIsOff(db: Reader, userId: string): Promise<boolean> {
  const link = (await all(db, "account", { userId })).find((a) => firmOfProvider(a.providerId));
  if (!link || (await all(db, "ssoOnly", { providerId: String(link.providerId) })).length === 0) return false;
  const here = (await all(db, "member", { userId, organizationId: firmOfProvider(link.providerId)! }))[0];
  return here !== undefined && !hasRole(rolesOf(here.role), "owner");
}

/** The members who keep their password when the firm switches passwords off, by email; the owners, who know, are left out. */
async function keepPassword(db: Reader, providerId: string): Promise<string[]> {
  const linked = new Set((await all(db, "account", { providerId })).map((a) => String(a.userId)));
  const members = (await all(db, "member", { organizationId: firmOfProvider(providerId) ?? "" })).filter((m) => !linked.has(String(m.userId)) && !hasRole(rolesOf(m.role), "owner"));
  if (members.length === 0) return [];
  const people = await db.findMany<Row>({ model: "user", limit: EVERY, where: [{ field: "id", operator: "in", value: members.map((m) => String(m.userId)) }] });
  return people.map((p) => String(p.email)).sort();
}

/** Closes a former member's account: every way in to it goes, and its email is free again. Its name stays on what they did. */
async function closeOld(db: Keeper, userId: string): Promise<void> {
  for (const model of ["session", "passkey", "account", "oauthConsent", "oauthAccessToken", "oauthRefreshToken"]) await db.deleteMany({ model, where: [{ field: "userId", value: userId }] });
  await db.update({ model: "user", where: [{ field: "id", value: userId }], update: { email: `former-${userId.toLowerCase()}-${crypto.randomUUID()}@removed.invalid`, emailVerified: false } });
}

/** Uses up the invitation and adds the person with the roles it gave, both or neither. Again on each sign-in, so a try that failed here is put right by the next. */
async function takePlace(userId: string, providerId: string): Promise<void> {
  const ctx = (await tryGetCurrentAuthEndpointContext())?.context;
  const firmId = firmOfProvider(providerId);
  if (!ctx || !firmId) throw new APIError("FORBIDDEN", { code: "NOT_IN_FIRM", message: REFUSED.NOT_IN_FIRM });
  await runWithTransaction(ctx.adapter, async () => {
    const db = await getCurrentAdapter(ctx.adapter);
    if ((await all(db, "member", { userId, organizationId: firmId })).length > 0) return;
    const user = (await all(db, "user", { id: userId }))[0];
    const inv = await waiting(db, firmId, clean(user?.email));
    const used = inv ? await db.updateMany({ model: "invitation", where: [{ field: "id", value: String(inv.id) }, { field: "status", value: "pending" }], update: { status: "accepted" } }) : 0;
    // Another try of theirs used it at the same moment and made the place.
    if (inv && used === 0 && (await all(db, "member", { userId, organizationId: firmId })).length > 0) return;
    if (!inv || used !== 1) throw new APIError("FORBIDDEN", { code: "NOT_IN_FIRM", message: REFUSED.NOT_IN_FIRM });
    await db.create({ model: "member", data: { organizationId: firmId, userId, role: rolesOf(inv.role).join(","), createdAt: new Date() } });
  });
}

function guard(baseURL: string) {
  const no = (code: string, message: string, status: "FORBIDDEN" | "BAD_REQUEST" | "NOT_FOUND" | "CONFLICT" = "FORBIDDEN") => new APIError(status, { code, message });
  /** The firm whose provider has ever opened this person's account, if one has. The database writes it (src/auth/sso.sql). */
  const tiedFirm = async (db: Reader, userId: string) => ((await all(db, "ssoTie", { userId }))[0]?.organizationId as string | undefined) ?? null;
  return {
    id: "firm-sso",
    schema: { ssoTie: { fields: { userId: { type: "string", required: true, unique: true, references: { model: "user", field: "id", onDelete: "cascade" } }, organizationId: { type: "string", required: true } } }, ssoOnly: { fields: { providerId: { type: "string", required: true, unique: true } } } },
    init: () => ({
      options: {
        databaseHooks: {
          session: {
            create: {
              before: async (session: { userId: string }, ctx: { path?: string; context: { adapter: Reader } } | null) => {
                if (ctx?.path === "/sign-in/email" && (await passwordIsOff(ctx.context.adapter, session.userId))) throw no("USE_YOUR_FIRMS_SIGN_IN", USE_YOUR_FIRMS);
              },
            },
          },
        },
      },
    }),
    // The provider is always the owner's own: the hook below puts it there, after asking who asks.
    endpoints: {
      firmPasswords: createAuthEndpoint("/sso/passwords", { method: "POST", body: OURS }, async (ctx) => {
        const { providerId } = ctx.body;
        return ctx.json({ off: (await all(ctx.context.adapter, "ssoOnly", { providerId })).length > 0, tried: (await all(ctx.context.adapter, "account", { providerId })).length > 0, keep: await keepPassword(ctx.context.adapter, providerId) });
      }),
      firmPasswordsOff: createAuthEndpoint("/sso/passwords-off", { method: "POST", body: OURS }, async (ctx) => {
        const { providerId } = ctx.body;
        const db = ctx.context.adapter;
        if ((await all(db, "ssoProvider", { providerId }))[0]?.domainVerified !== true) throw no("NOT_SET_UP", "Set up your firm's sign-in and prove its domain first. Nothing was changed.", "NOT_FOUND");
        // A provider that never let anyone in may not work at all.
        if ((await all(db, "account", { providerId })).length === 0) throw no("TRY_IT_FIRST", "Nobody has signed in through your firm yet. Have one person do it, then switch passwords off. Nothing was changed.", "CONFLICT");
        if ((await all(db, "ssoOnly", { providerId })).length === 0) {
          // Pressed twice at the same moment, the second finds the first one's row.
          await db.create({ model: "ssoOnly", data: { providerId } }).catch(async (e: unknown) => { if ((await all(db, "ssoOnly", { providerId })).length === 0) throw e; });
        }
        return ctx.json({ off: true });
      }),
      firmPasswordsOn: createAuthEndpoint("/sso/passwords-on", { method: "POST", body: OURS }, async (ctx) => {
        await ctx.context.adapter.deleteMany({ model: "ssoOnly", where: [{ field: "providerId", value: ctx.body.providerId }] });
        return ctx.json({ off: false });
      }),
    },
    // Better Auth allows three sign-ins in ten seconds from one address. A whole office shares one, and this only sends them to their own provider.
    rateLimit: [{ pathMatcher: (path: string) => path === "/sign-in/sso", window: 10, max: 30 }],
    hooks: {
      before: [
        {
          matcher: (ctx) => SHUT.some((p) => (ctx.path ?? "").startsWith(p)),
          handler: createAuthMiddleware(async () => { throw no("NOT_OFFERED", "Not offered. To change your firm's sign-in, remove it and set it up again.", "NOT_FOUND"); }),
        },
        {
          // The link is their firm's to end, by removing the provider or the person.
          matcher: (ctx) => ctx.path === "/unlink-account",
          handler: createAuthMiddleware(async (ctx) => { if (firmOfProvider((ctx.body as { providerId?: unknown } | undefined)?.providerId) !== null) throw no("NOT_OFFERED", "Your firm set this sign-in up, so it can't be unlinked here. Ask the firm's owner."); }),
        },
        {
          // The answer comes from the provider's own page, so our session cookies do not travel with it; the one set when
          // this browser asked does. Without it, a stranger's page could sign somebody in to the stranger's account.
          matcher: (ctx) => /^\/sso\/saml2\/(callback|sp\/acs)/.test(ctx.path ?? ""),
          handler: createAuthMiddleware(async (ctx) => {
            const relay = (ctx.body as { RelayState?: unknown } | undefined)?.RelayState;
            const asked = ctx.getCookie(ASKED_HERE);
            if (typeof relay !== "string" || !relay || relay !== asked) throw ctx.redirect("/sign-in?error=OTHER_BROWSER");
          }),
        },
        {
          matcher: (ctx) => OWNERS.has(ctx.path ?? ""),
          handler: createAuthMiddleware(async (ctx) => {
            const session = await getSessionFromCtx(ctx, { disableCookieCache: true });
            if (!session) throw new APIError("UNAUTHORIZED", { code: "UNAUTHORIZED", message: "Sign in first." });
            const firmId = (session.session as { activeOrganizationId?: string | null }).activeOrganizationId;
            const me = firmId ? (await all(ctx.context.adapter, "member", { organizationId: firmId, userId: session.user.id }))[0] : null;
            if (!firmId || !hasRole(rolesOf(me?.role), "owner")) throw no("OWNER_ONLY", "Only the firm's owner sets up how the firm signs in.");
            const providerId = providerIdOf(firmId);
            if (ctx.path !== "/sso/register") {
              if (!z.strictObject({}).safeParse(ctx.body ?? {}).success) throw no("BAD_SETUP", "This names nothing: it is always the firm you are working in.", "BAD_REQUEST");
              if (ctx.path === "/sso/verify-domain") {
                const mine = (await all(ctx.context.adapter, "ssoProvider", { providerId }))[0];
                const others = mine ? await ctx.context.adapter.findMany<Row>({ model: "ssoProvider", where: [{ field: "domain", value: String(mine.domain) }, { field: "domainVerified", value: true }] }) : [];
                if (others.some((p) => p.providerId !== providerId)) throw no("DOMAIN_TAKEN", "Another firm here has already proved this domain. Nothing was changed. Write to us on the support page.", "CONFLICT");
              }
              return { context: { body: { providerId } } };
            }
            const asked = Setup.safeParse(ctx.body);
            if (!asked.success) throw no("BAD_SETUP", `The sign-in was not set up. Check: ${[...new Set(asked.error.issues.map((i) => i.path.join(".") || "what was sent"))].slice(0, 5).join(", ")}.`, "BAD_REQUEST");
            if (EVERYONES.has(asked.data.domain)) throw no("NOT_YOUR_DOMAIN", "Anyone can have an address there. Use your firm's own email domain.", "BAD_REQUEST");
            if ((await all(ctx.context.adapter, "ssoProvider", { providerId })).length) throw no("ALREADY_SET_UP", "Your firm already has a sign-in set up. Remove it first.", "CONFLICT");
            // What the owner does not choose. Our SAML name is this provider's own, so an answer meant for another firm is not for us.
            const name = `${baseURL}/api/auth/sso/saml2/sp/metadata?providerId=${providerId}`;
            const fixed = "oidcConfig" in asked.data
              ? { oidcConfig: { skipDiscovery: true, pkce: true, scopes: ["openid", "email", "profile"] } }
              : { issuer: name, samlConfig: { audience: name, wantAssertionsSigned: true } };
            return { context: { body: { ...fixed, providerId, organizationId: firmId } } };
          }),
        },
        {
          matcher: (ctx) => ctx.path === "/sign-in/sso",
          handler: createAuthMiddleware(async (ctx) => {
            const asked = SignIn.safeParse(ctx.body);
            if (!asked.success) throw no("BAD_REQUEST", asked.error.issues.some((i) => i.path[0] === "email") ? "Type your work email." : "This sign-in link is not one of ours. Open the sign-in page again.", "BAD_REQUEST");
            const at = domainOf(asked.data.email);
            // Looked for here, not by the plugin, which would find a stranger's unproven entry for the same domain first.
            const provider = at ? (await ctx.context.adapter.findMany<Row>({ model: "ssoProvider", where: [{ field: "domain", value: at }, { field: "domainVerified", value: true }] }))[0] : undefined;
            if (!provider) throw no("NO_SSO", NO_SSO, "NOT_FOUND");
            const kept = readOf(provider.oidcConfig);
            if (kept.shut) {
              console.error(JSON.stringify({ event: "firm_sign_in_does_not_open", provider: provider.providerId }));
              throw no("SET_UP_AGAIN", SET_UP_AGAIN, "CONFLICT");
            }
            // The same settings, sealed with today's key. By the row's own ID, so a provider set up again meanwhile is not touched.
            if (kept.sealAgain) await ctx.context.adapter.update({ model: "ssoProvider", where: [{ field: "id", value: String(provider.id) }], update: { oidcConfig: provider.oidcConfig } }).catch(() => console.error(JSON.stringify({ event: "firm_sign_in_not_sealed_again", provider: provider.providerId })));
            return { context: { body: { providerId: String(provider.providerId), callbackURL: asked.data.callbackURL ?? "/", errorCallbackURL: "/sign-in" } } };
          }),
        },
        {
          // Joining or opening another firm. The database refuses it as well; this gives the reason.
          matcher: (ctx) => ctx.path === "/organization/accept-invitation" || ctx.path === "/organization/create",
          handler: createAuthMiddleware(async (ctx) => {
            const session = await getSessionFromCtx(ctx, { disableCookieCache: true });
            const tied = session ? await tiedFirm(ctx.context.adapter, session.user.id) : null;
            if (!tied) return;
            const id = (ctx.body as { invitationId?: unknown } | undefined)?.invitationId;
            const inv = ctx.path === "/organization/accept-invitation" && typeof id === "string" ? (await all(ctx.context.adapter, "invitation", { id }))[0] : null;
            if (inv?.organizationId !== tied) throw no("ONE_FIRM_ONLY", ONE_FIRM_ONLY);
          }),
        },
      ],
      after: [
        {
          // The secret was just typed by this owner; there is no reason to send it back.
          matcher: (ctx) => ctx.path === "/sso/register",
          handler: createAuthMiddleware(async (ctx) => {
            const made = ctx.context.returned as { oidcConfig?: Record<string, unknown> } | undefined;
            if (!made?.oidcConfig) return;
            const { clientSecret: _secret, ...oidcConfig } = made.oidcConfig;
            return ctx.json({ ...made, oidcConfig });
          }),
        },
        {
          matcher: (ctx) => ctx.path === "/sign-in/sso",
          handler: createAuthMiddleware(async (ctx) => {
            const url = (ctx.context.returned as { url?: unknown } | undefined)?.url;
            const to = typeof url === "string" ? new URL(url).searchParams : null;
            // "none": a SAML answer is posted here from the provider's own site, and the browser brings nothing else along.
            const back = { path: "/api/auth/sso", httpOnly: true, secure: true, sameSite: "none" as const };
            const session = to ? await getSessionFromCtx(ctx, { disableCookieCache: true }) : null;
            if (session) await ctx.setSignedCookie(WAS_HERE, session.session.id, ctx.context.secret, { ...back, maxAge: 600 });
            else ctx.setCookie(WAS_HERE, "", { ...back, maxAge: 0 });
            if (to?.has("SAMLRequest")) ctx.setCookie(ASKED_HERE, to.get("RelayState") ?? "", { path: "/api/auth/sso/saml2", httpOnly: true, secure: true, sameSite: "none", maxAge: 600 });
          }),
        },
        {
          // They belong to one firm, so they start in it.
          matcher: (ctx) => /^\/sso\/(callback|saml2\/sp\/acs)/.test(ctx.path ?? ""),
          handler: createAuthMiddleware(async (ctx) => {
            const made = ctx.context.newSession;
            if (!made) return;
            const firms = await all(ctx.context.adapter, "member", { userId: made.user.id });
            if (firms.length === 1) await ctx.context.internalAdapter.updateSession(made.session.token, { activeOrganizationId: String(firms[0]!.organizationId) });
          }),
        },
      ],
    },
  } satisfies BetterAuthPlugin;
}

const OPTIONS = {
  // The plugin's own way of adding people gives a role we do not know ("member") and needs no invitation.
  organizationProvisioning: { disabled: true },
  domainVerification: { enabled: true, tokenPrefix: "ledger-desk" },
  resolveUser: async (input, { database }) => whoComesIn(database as unknown as Keeper, input, await signedInHere(database as unknown as Reader)),
  provisionUser: ({ user, provider }) => takePlace(user.id, provider.providerId),
  provisionUserOnEveryLogin: true,
  // An answer counts only when it answers a question we asked, is signed with a current method, and says until when.
  saml: { enableInResponseToValidation: true, allowIdpInitiated: false, requireTimestamps: true, algorithms: { onDeprecated: "reject" } },
} satisfies SSOOptions;

/** The guard first, then the plugin it guards, whose providers are sealed on the way in and opened on the way out. */
export function firmSignOn(baseURL: string, secret: string, secretBefore?: string) {
  const plugin = sso(OPTIONS);
  const { close, open } = providerSeal(secret, secretBefore);
  const field: DBFieldAttribute | undefined = plugin.schema?.ssoProvider?.fields.oidcConfig;
  // A new version of the plugin that keeps the secret elsewhere must not start, or it would be kept in the clear.
  if (!field) throw new Error("The sign-in plugin no longer keeps a firm's settings in oidcConfig, so they can't be sealed.");
  field.transform = { input: async (v) => (await close(v)) as string, output: async (v) => (await open(v)) as string };
  return [guard(baseURL), plugin] as const;
}

// Assumed by Claude:
// - Closed until the founder decides otherwise: a person new to the firm needs the owner's invitation, also when the
//   firm's provider knows them. Passkeys stay open beside single sign-on, and passwords until the owner switches them off.
// - Switching passwords off ends no open session: one made with a password lasts up to seven days, as every session does.
// - A member who also belongs to a second firm can't use the firm's sign-in at all, so they keep their password. A member who
//   doesn't want to lose it can open a firm of their own first; the owner sees them in the list of people who keep it.
// - One provider and one email domain a firm. A firm with two domains is a gap, listed in venture/docs/enterprise/gap-analysis.md.
// - Being signed in to an account shows that it is yours. Somebody at a computer where the old holder is still signed in
//   could link it, but they are in that account already.
// - Removing someone at the firm's provider stops their next sign-in, not a session already open (up to seven days);
//   the owner removes the member here to end it at once.
// - The client secret is sealed by us before it is kept (src/auth/seal-provider.ts), in sign-in's own table, readable by its role only.
