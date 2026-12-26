// Made-up firms, people and sessions for the step 20 sign-in tests. Better Auth runs for real, with
// its memory adapter instead of Postgres; the door's store is the memory store. In Postgres a trigger
// copies the firm's members into the door's records (test/native/membership-copy.node.ts); here the
// organization hooks do the same copy, so the tests below see what the database would.
import { memoryAdapter } from "better-auth/adapters/memory";
import { type AuthOptions, createAuth, type LedgerAuth } from "../../src/auth/auth";
import { type DoorStore, type FirmSeed, memoryStore } from "../../src/dsor/store";
import { type FirmRole, rolesOf } from "../../src/auth/roles";
import { APP_ID, clientDocument } from "../mcp/connect";

export const SECRET = "test-only-auth-secret-not-a-real-one-0123456789";
export const BASE = "https://ledger.test";
/** The one made-up person who may open a firm with no invitation. */
export const FIRM_OWNER = "first-owner@example.test";
export const PASSWORD = "made-up-password-123";

type Row = Record<string, unknown>;

export interface AuthWorld {
  auth: LedgerAuth;
  /** The records behind it, for a test that needs the sign-in with other settings. */
  database: AuthOptions["database"];
  store: DoorStore & { dump(): unknown; markLeaving(firmId: string): void };
  /** Better Auth's member rows, read fresh. */
  members(): Promise<Row[]>;
  invitations: Array<{ email: string; invitationId: string; roles: FirmRole[] }>;
  /** Signs a made-up person up and returns their session headers and user ID. */
  person(name: string): Promise<{ headers: Headers; userId: string; email: string }>;
  /** Signs in again, for a fresh session. */
  signIn(email: string): Promise<Headers>;
  /** Makes a firm with this person as its owner; it becomes their active firm. */
  firm(owner: Headers, name: string): Promise<string>;
  /** Adds a person to a firm in a role, the way an accepted invitation does. */
  join(owner: Headers, firmId: string, who: { headers: Headers; email: string }, role: FirmRole): Promise<void>;
  /** Assigns a person to a client of the firm (the firm's own setting; its route is stage 6). */
  assign(firmId: string, userId: string, clientId: string): Promise<void>;
}

const cookieOf = (res: Response) => (res.headers.get("set-cookie") ?? "").split(";")[0] ?? "";

/**
 * The Postgres run sets this: Better Auth over a real database, the door's records in Postgres,
 * and the database's own trigger doing the membership copy (test/native/auth-postgres.node.ts).
 */
export interface AuthBackend {
  database: AuthOptions["database"];
  store: DoorStore & { dump(): unknown; markLeaving(firmId: string): void };
  /** The firm's own setting that assigns a person to a client, done as the owner. */
  assign(firmId: string, userId: string, clientId: string): Promise<void>;
  /** Reads Better Auth's member rows, for tests that need a member's ID. */
  members(): Promise<Row[]>;
}
const backend = (): (() => Promise<AuthBackend>) | undefined => (globalThis as { __authTestBackend?: () => Promise<AuthBackend> }).__authTestBackend;

export async function authWorld(o: { openSignUp?: { on: boolean } } = {}): Promise<AuthWorld> {
  const make = backend();
  if (make) return overBackend(await make(), o);
  const db: Record<string, Row[]> = { user: [], session: [], account: [], verification: [], organization: [], member: [], invitation: [], passkey: [], rateLimit: [], reviewerCheck: [], ssoProvider: [], ssoTie: [], ssoOnly: [], jwks: [], oauthClient: [], oauthAccessToken: [], oauthRefreshToken: [], oauthConsent: [], oauthResource: [], oauthClientResource: [], oauthClientAssertion: [] };
  const store = memoryStore();
  const invitations: AuthWorld["invitations"] = [];
  const extra = new Map<string, Pick<FirmSeed, "clients" | "assignments">>();
  const copy = async (firmId: string) => {
    // As the database's trigger does (src/auth/postgres.sql): roles are a list (step 24), read through the one reader.
    // A value it cannot read becomes no role, and the memory store refuses it, as door_members' checks do.
    const members = db.member!.filter((m) => m.organizationId === firmId).map((m) => ({ userId: String(m.userId), roles: rolesOf(m.role), kind: "human" as const }));
    const kept = extra.get(firmId) ?? { clients: [{ clientId: "client-1", adapter: "fake" as const, knownVendors: [] }, { clientId: "client-2", adapter: "fake" as const, knownVendors: [] }], assignments: [] };
    // An assignment of someone no longer in the firm goes with them, as the database's foreign key requires.
    const assignments = kept.assignments.filter((a) => members.some((m) => m.userId === a.userId));
    extra.set(firmId, { ...kept, assignments });
    await store.seed({ firmId, exceptionLimit: "1000.00", members, clients: kept.clients, assignments });
  };
  const database = memoryAdapter(db);
  const auth = createAuth({
    database,
    knownApp: (id) => id === APP_ID,
    secret: SECRET,
    baseURL: BASE,
    firmOwners: [FIRM_OWNER], ...o,
    membership: { changed: copy },
    clientDocument,
    sendInvitation: async (i) => void invitations.push({ email: i.email, invitationId: i.invitationId, roles: i.roles }),
  });
  let n = 0;
  const signIn = async (email: string) => {
    const res = await auth.api.signInEmail({ body: { email, password: PASSWORD }, asResponse: true });
    if (!res.ok) throw new Error(`sign-in failed for ${email}`);
    return new Headers({ cookie: cookieOf(res) });
  };
  return {
    auth, database, store, invitations, signIn,
    members: async () => db.member!,
    async person(name) {
      const email = `${name.toLowerCase()}-${n++}@example.test`;
      const res = await auth.api.signUpEmail({ body: { email, password: PASSWORD, name }, asResponse: true });
      if (!res.ok) throw new Error(`sign-up failed for ${name}`);
      const headers = new Headers({ cookie: cookieOf(res) });
      const s = await auth.api.getSession({ headers });
      return { headers, userId: String(s?.user.id), email };
    },
    async firm(owner, name) {
      const org = await auth.api.createOrganization({ headers: owner, body: { name, slug: `${name.toLowerCase().replace(/\W+/g, "-")}-${n++}` } });
      if (!org) throw new Error("no firm made");
      return org.id;
    },
    async join(owner, firmId, who, role) {
      await auth.api.setActiveOrganization({ headers: owner, body: { organizationId: firmId } });
      const inv = await auth.api.createInvitation({ headers: owner, body: { email: who.email, role: role as never, organizationId: firmId } });
      await auth.api.acceptInvitation({ headers: who.headers, body: { invitationId: String((inv as { id: string }).id) } });
      await auth.api.setActiveOrganization({ headers: who.headers, body: { organizationId: firmId } });
    },
    async assign(firmId, userId, clientId) {
      const kept = extra.get(firmId);
      if (!kept) throw new Error("no such firm");
      kept.assignments.push({ userId, clientId });
      await copy(firmId);
    },
  };
}

const cookie = (res: Response) => (res.headers.get("set-cookie") ?? "").split(";")[0] ?? "";

async function overBackend(b: AuthBackend, o: { openSignUp?: { on: boolean } } = {}): Promise<AuthWorld> {
  const invitations: AuthWorld["invitations"] = [];
  const auth = createAuth({ database: b.database, knownApp: (id) => id === APP_ID, secret: SECRET, baseURL: BASE, firmOwners: [FIRM_OWNER], ...o, clientDocument, sendInvitation: async (i) => void invitations.push({ email: i.email, invitationId: i.invitationId, roles: i.roles }) });
  let n = 0;
  const signIn = async (email: string) => {
    const res = await auth.api.signInEmail({ body: { email, password: PASSWORD }, asResponse: true });
    if (!res.ok) throw new Error(`sign-in failed for ${email}`);
    return new Headers({ cookie: cookie(res) });
  };
  return {
    auth, database: b.database, store: b.store, invitations, signIn, members: b.members,
    async person(name) {
      const email = `${name.toLowerCase()}-${n++}-${Math.random().toString(36).slice(2, 8)}@example.test`;
      const res = await auth.api.signUpEmail({ body: { email, password: PASSWORD, name }, asResponse: true });
      if (!res.ok) throw new Error(`sign-up failed for ${name}`);
      const headers = new Headers({ cookie: cookie(res) });
      const s = await auth.api.getSession({ headers });
      return { headers, userId: String(s?.user.id), email };
    },
    async firm(owner, name) {
      const org = await auth.api.createOrganization({ headers: owner, body: { name, slug: `${name.toLowerCase().replace(/\W+/g, "-")}-${n++}-${Math.random().toString(36).slice(2, 8)}` } });
      if (!org) throw new Error("no firm made");
      return org.id;
    },
    async join(owner, firmId, who, role) {
      await auth.api.setActiveOrganization({ headers: owner, body: { organizationId: firmId } });
      const inv = await auth.api.createInvitation({ headers: owner, body: { email: who.email, role: role as never, organizationId: firmId } });
      await auth.api.acceptInvitation({ headers: who.headers, body: { invitationId: String((inv as { id: string }).id) } });
      await auth.api.setActiveOrganization({ headers: who.headers, body: { organizationId: firmId } });
    },
    assign: b.assign,
  };
}
