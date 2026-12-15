// Sign-in for Ledger Desk (step 20): Better Auth with its organization plugin and passkeys, in our
// own Worker, its tables in our own database. A firm is a Better Auth organization; its people are
// members with one role each from src/auth/roles.ts. Approvals and signatures use the same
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
import { FIRM_CLAIM, FIRM_SHOWN, SCOPE } from "./connector";
import { FIRM_ROLES, type FirmRole } from "./roles";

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
  /** Where the product is served, such as https://ledger-desk-dev.example.workers.dev. The passkey's site comes from it. */
  baseURL: string;
  /** Sends an invitation. The product logs the link to the inviter until email is set up; tests collect it. */
  sendInvitation?(i: { email: string; invitationId: string; firmName: string; role: string }): Promise<void>;
  membership?: MembershipCopy;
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

export function createAuth(o: AuthOptions) {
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
          await o.sendInvitation?.({ email: data.email, invitationId: data.id, firmName: data.organization.name, role: String(data.role) });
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
          consentReferenceId: ({ session }) => firmToConnect(session),
        },
        customAccessTokenClaims: ({ referenceId }) => ({ [FIRM_CLAIM]: referenceId }),
      }),
      cimd({ fetchClientMetadataResource: o.clientDocument ?? clientDocumentFetch((i, init) => fetch(i, init)), metadataProfile: "mcp-2026-07-28" }),
    ],
  });
}

export type LedgerAuth = ReturnType<typeof createAuth>;
export { FIRM_ROLES };
