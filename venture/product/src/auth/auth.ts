// Sign-in for Ledger Desk (step 20): Better Auth with its organization plugin and passkeys, in our
// own Worker, its tables in our own database. A firm is a Better Auth organization; its people are
// members with one role each from src/auth/roles.ts. Approvals and signatures use the same
// sign-in: the approval page asks for the signed-in reviewer and a fresh passkey touch.
// Docs read 14 December 2026: better-auth.com/docs/plugins/organization and /docs/plugins/passkey,
// with better-auth 1.7.30 and @better-auth/passkey 1.7.30 installed.
import { passkey } from "@better-auth/passkey";
import { betterAuth } from "better-auth";
import { organization } from "better-auth/plugins";
import { createAccessControl } from "better-auth/plugins/access";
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
    ],
  });
}

export type LedgerAuth = ReturnType<typeof createAuth>;
export { FIRM_ROLES };
