// Sign-in for Ledger Desk (step 20): Better Auth with its organization plugin and passkeys, in our
// own Worker, its tables in our own database. A firm is a Better Auth organization; its people are
// members with roles from src/auth/roles.ts (step 24, founder's decision, 18 December 2026: roles are a list, one or
// several per member, kept by Better Auth as one text value with commas). Approvals and signatures use the same
// sign-in: the approval page asks for the signed-in reviewer and a fresh passkey touch.
// Docs read 14 December 2026: better-auth.com/docs/plugins/organization and /docs/plugins/passkey,
// with better-auth 1.7.30 and @better-auth/passkey 1.7.30 installed.
import { cimd } from "@better-auth/cimd";
import { tryGetCurrentAuthEndpointContext } from "@better-auth/core/context";
import { mcp } from "@better-auth/mcp";
import { passkey } from "@better-auth/passkey";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt, organization } from "better-auth/plugins";
import { createAccessControl } from "better-auth/plugins/access";
import { clientDocumentFetch } from "./client-document";
import { type ConnectRule, mayConnect, NOT_LET_IN } from "./connect-rule";
import { FIRM_CLAIM, FIRM_SHOWN, SCOPE, YES_CLAIM } from "./connector";
import { connectedApps, knownApp, type StopNotices } from "./known-apps";
import { inviteOnly } from "./invite-only";
import { type Asked, passkeyGuard } from "./passkey-guard";
import { reviewerCheck } from "./reviewer-check";
import { signInLimit } from "./sign-in-limit";
import { firmSignOn } from "./sso";
import { sandboxVisits } from "../sandbox/enter";
import { FIRM_ROLES, type FirmRole, rolesOf } from "./roles";

/**
 * Better Auth's own permission statements, used only for its own organization routes (who may
 * invite, change a role or remove someone). Our tools and processes are checked against CAN in
 * src/auth/roles.ts, one table, in our own code.
 */
const ac = createAccessControl({
  organization: ["update", "delete"],
  member: ["create", "update", "delete"],
  invitation: ["create", "cancel"],
} as const);
const runsTheFirm = { organization: ["update"], member: ["create", "update", "delete"], invitation: ["create", "cancel"] } as const;
const ROLES: Record<FirmRole, ReturnType<typeof ac.newRole>> = {
  owner: ac.newRole({ ...runsTheFirm, organization: ["update", "delete"] }),
  admin: ac.newRole(runsTheFirm),
  reviewer: ac.newRole({}),
  preparer: ac.newRole({}),
  viewer: ac.newRole({}),
  client: ac.newRole({}),
};

/** What happens to the door's own list of members when the firm's members change. */
export interface MembershipCopy {
  /** Called after any change to a firm's members. In Postgres a trigger copies them in the same transaction; this is for the memory store in tests. */
  changed(firmId: string): Promise<void>;
}

export interface AuthOptions {
  /** Better Auth's database: a pg Pool over Hyperdrive in the Worker, the memory adapter in tests. */
  database: Parameters<typeof betterAuth>[0]["database"];
  /** Signs sessions. A Worker secret, never in a file. */
  secret: string;
  /** The one before it, only while it is being changed: it still opens what was sealed with it (src/auth/seal-provider.ts). */
  secretBefore?: string;
  /** Where the product is served, such as https://ledger-desk-dev.example.workers.dev. The passkey's site comes from it. */
  baseURL: string;
  /** Sends an invitation. The product logs the link to the inviter until email is set up; tests collect it. */
  /** Step 24 (founder's decision, 18 December 2026): roles are a list. */
  sendInvitation?(i: { email: string; invitationId: string; firmName: string; roles: FirmRole[] }): Promise<void>;
  membership?: MembershipCopy;
  /** Emails that may open an account and a firm with no invitation (step 24, F-23). None when left out. */
  firmOwners?: readonly string[];
  /** Step 40: anyone may open an account and one firm. Closed when left out. */
  openSignUp?: { on: boolean };
  /** Which AI apps may connect; Claude and ChatGPT when left out (step 24, F-21). Tests name their made-up one. */
  knownApp?(id: unknown): boolean;
  /** Step 39: whom the firm's owner lets connect an AI app. Asked at sign-in here, and on every call in src/auth/connector.ts. */
  connectRule?(firmId: string): Promise<ConnectRule>;
  /** Called for each of a person's firms when they disconnect their AI apps. */
  stopNotices?: StopNotices;
  /** Step 33: keeps who pressed before a role changes or a person is removed. */
  asked?: Asked;
  /** Reads the public document an AI app names itself with (step 21). Tests give their own. */
  clientDocument?(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

const activeFirm = (session: unknown) => (session as { activeOrganizationId?: string | null } | undefined)?.activeOrganizationId ?? undefined;

/**
 * The firm a connection is made for. When the person presses Allow, it must be the firm their screen named: a
 * person in two firms may have moved to the other one in another tab since (Codex review, 15 December 2026).
 * Both are compared on the one session read that also goes into the connection, so nothing can slip between.
 */
function firmToConnect(session: unknown): string | undefined {
  const firm = activeFirm(session);
  const at = tryGetCurrentAuthEndpointContext();
  if (at?.path === "/oauth2/authorize") return firm;
  if (!firm || at?.headers?.get(FIRM_SHOWN) !== firm) throw new APIError("CONFLICT", { code: "FIRM_CHANGED", message: "The firm on the screen is not the firm you are working in now. Nothing was connected." });
  return firm;
}

let built = 0;
/** How many times this copy of the Worker has built Better Auth (step 26: once, not on every request; test/app.test.ts). */
export const authsBuilt = () => built;

export function createAuth(o: AuthOptions) {
  built += 1;
  const changed = async (firmId: string | undefined) => {
    if (firmId) await o.membership?.changed(firmId);
  };
  return betterAuth({
    secret: o.secret,
    baseURL: o.baseURL,
    database: o.database,
    emailAndPassword: { enabled: true, minPasswordLength: 12 },
    // A session cached in a cookie could outlive a removed membership; every request reads the database.
    session: { cookieCache: { enabled: false } },
    // Step 24 (F-18): on always. Better Auth turns it on by itself only where NODE_ENV says production, which a
    // Worker does not. Kept in the database, because each copy of the Worker has its own memory. Cloudflare sets
    // cf-connecting-ip itself, so a caller cannot choose it; any other address header is ignored.
    rateLimit: { enabled: true, storage: "database" },
    advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
    hooks: {
      // Step 21 (the founder's answer, 15 December 2026): a connection stays until the person disconnects it or
      // leaves it unused for 30 days, so an AI app that asks only for `ledger` still gets a refresh token. ChatGPT
      // asks only for the scopes in our resource metadata, and Better Auth rightly keeps `offline_access` out of it.
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== "/oauth2/authorize" || typeof ctx.query?.scope !== "string") return;
        const asked = ctx.query.scope.split(" ").filter(Boolean);
        if (!asked.includes(SCOPE) || asked.includes("offline_access")) return;
        return { context: { ...ctx, query: { ...ctx.query, scope: [...asked, "offline_access"].join(" ") } } };
      }),
    },
    plugins: [
      organization({
        ac,
        roles: ROLES,
        creatorRole: "owner",
        requireEmailVerificationOnInvitation: false,
        sendInvitationEmail: async (data) => {
          await o.sendInvitation?.({ email: data.email, invitationId: data.id, firmName: data.organization.name, roles: rolesOf(data.role) });
        },
        organizationHooks: {
          afterCreateOrganization: async ({ organization: org }) => changed(org.id),
          afterAddMember: async ({ organization: org }) => changed(org.id),
          afterAcceptInvitation: async ({ organization: org }) => changed(org.id),
          afterUpdateMemberRole: async ({ organization: org }) => changed(org.id),
          afterRemoveMember: async ({ organization: org }) => changed(org.id),
        },
      }),
      // The docs describe a passkey "step-up", but it ships only in 1.8 beta (checked 14 December 2026).
      // The approval page builds its own step-up on these same passkey records (src/auth/step-up.ts).
      passkey({ rpName: "Ledger Desk" }),
      signInLimit(),
      // Step 47: a firm's own identity provider, for that firm's people only. The passkey guard below asks for the touch.
      ...firmSignOn(o.baseURL, o.secret, o.secretBefore),
      // Step 47: the sandbox firm's door, shut unless its nightly reset made one (src/sandbox/).
      sandboxVisits(),
      // Step 24 (F-17, F-23): no open sign-up, and the owner confirms each reviewer before they decide anything.
      inviteOnly(o.firmOwners ?? [], o.openSignUp),
      reviewerCheck(o.baseURL, changed),
      // Step 24 (F-21): only the AI apps we know, and a way to end every connection.
      connectedApps(o.knownApp ?? knownApp, o.stopNotices),
      // Step 24 (F-01, F-19): who is in the firm changes only with a passkey touch; and once a person has a passkey, adding or deleting one needs a touch of it.
      passkeyGuard(o.baseURL, o.asked),
      // Step 21: AI apps sign a person in here and get a token for /mcp only. Read 15 December 2026:
      // better-auth.com/docs/plugins/mcp, claude.com/docs/connectors/building/authentication and
      // developers.openai.com/plugins/build/auth. Both apps name themselves with a public document, so open
      // registration stays off and nobody may create an app's record through our own routes.
      jwt({ disableSettingJwtHeader: true }),
      mcp({
        loginPage: "/sign-in",
        consentPage: "/connect/allow",
        resource: `${o.baseURL}/mcp`,
        scopes: [SCOPE, "offline_access"],
        grantTypes: ["authorization_code", "refresh_token"],
        clientPrivileges: () => false,
        resourcePrivileges: () => false,
        accessTokenExpiresIn: 900,
        // A connection is to one firm: the one the person is working in when they press Allow.
        postLogin: {
          page: "/connect/firm",
          shouldRedirect: ({ session }) => !activeFirm(session),
          consentReferenceId: async ({ session, user }) => {
            const firm = firmToConnect(session);
            if (!firm || !o.connectRule) return firm;
            const adapter = (await tryGetCurrentAuthEndpointContext())?.context.adapter;
            const member = await adapter?.findOne<{ role: string }>({ model: "member", where: [{ field: "userId", value: user.id }, { field: "organizationId", value: firm }] });
            if (!mayConnect(await o.connectRule(firm), rolesOf(member?.role))) throw new APIError("FORBIDDEN", { code: "NOT_LET_IN", message: NOT_LET_IN });
            return firm;
          },
        },
        // Better Auth does not say here which app asks, so the token names every yes of this person in this firm;
        // the connector then looks for this app's own among them (step 24, F-25).
        customAccessTokenClaims: async ({ referenceId, user }) => {
          const adapter = (await tryGetCurrentAuthEndpointContext())?.context.adapter;
          const yeses = adapter && user && referenceId ? await adapter.findMany<{ id: string }>({ model: "oauthConsent", where: [{ field: "userId", value: user.id }, { field: "referenceId", value: referenceId }] }) : [];
          return { [FIRM_CLAIM]: referenceId, [YES_CLAIM]: yeses.map((y) => y.id) };
        },
      }),
      cimd({ fetchClientMetadataResource: o.clientDocument ?? clientDocumentFetch((i, init) => fetch(i, init)), metadataProfile: "mcp-2026-07-28" }),
    ],
  });
}

export type LedgerAuth = ReturnType<typeof createAuth>;
export { FIRM_ROLES };
