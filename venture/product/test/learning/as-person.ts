// Step 44: what a person does in these tests goes the real way. Made-up sign-ins: each has a session and a passkey, sign-in's own
// role writes the sign-off, and the product's function gets its ID. `by` is whose session it is.
import type { RecordsConnection } from "../../src/db/records-connection";
import type { BooksRef } from "../../src/dsor/types";
import * as approving from "../../src/learning/approve";
import * as releases from "../../src/learning/releases";
import * as signoff from "../../src/learning/signoff";

type Owner = { query(t: string, p?: unknown[]): Promise<unknown>; connect(): Promise<{ query(t: string, p?: unknown[]): Promise<{ rows: Array<Record<string, unknown>> }>; release(): void }> };
/** Which database a connection belongs to, so a test names only the person. */
const owners = new WeakMap<object, Owner>();
export const signsFor = (sql: object, owner: Owner) => void owners.set(sql, owner);

const TOUCHED = new Set(["approve", "try", "promote"]);
export async function signIn(sql: object, firmId: string, by: string): Promise<string> {
  const owner = owners.get(sql)!;
  const session = `s-${by}-${firmId}`;
  await owner.query(`INSERT INTO "user" (id, name, email, "emailVerified") VALUES ($1, 'Made Up', $1 || '@ledger.test', true) ON CONFLICT DO NOTHING`, [by]);
  await owner.query(`INSERT INTO "session" (id, "expiresAt", token, "updatedAt", "userId", "activeOrganizationId") VALUES ($1, now() + interval '1 day', $1, now(), $2, $3) ON CONFLICT DO NOTHING`, [session, by, firmId]);
  await owner.query(`INSERT INTO "passkey" (id, "publicKey", "userId", "credentialID", counter, "deviceType", "backedUp") VALUES ('p-' || $1, 'none', $1, 'c-' || $1, 0, 'singleDevice', false) ON CONFLICT DO NOTHING`, [by]);
  return session;
}
/** The yes itself, as sign-in's role writes it. `credential`: null for no touch. */
export async function sign(sql: object, firmId: string, by: string, act: signoff.Act, credential?: string | null): Promise<string> {
  const sessionId = await signIn(sql, firmId, by);
  const touched = credential === undefined ? (TOUCHED.has(act.act) ? `c-${by}` : null) : credential;
  const c = await owners.get(sql)!.connect();
  try {
    await c.query("BEGIN; SET LOCAL ROLE ledger_auth");
    const id = await signoff.signOff((t, p) => c.query(t, p), { sessionId, firmId, act, ...(touched ? { credential: touched } : {}) });
    await c.query("COMMIT");
    return id;
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}

type Sql = RecordsConnection;
export const approveLesson = async (d: approving.ApproveDeps, books: BooksRef, o: { candidateId: string; by: string }) =>
  approving.approveLesson(d, books, { candidateId: o.candidateId, yes: await sign(d.sql, books.firmId, o.by, { act: "approve", clientId: books.clientId, candidateId: o.candidateId }) });
export const revokeLesson = async (d: { sql: Sql }, books: BooksRef, o: { memoryId: string; by: string }) =>
  approving.revokeLesson(d, books, { memoryId: o.memoryId, yes: await sign(d.sql, books.firmId, o.by, { act: "revoke", clientId: books.clientId, memoryId: o.memoryId }) });
export const addCaseBy = async (sql: Sql, books: BooksRef, by: string, c: signoff.NewCase) =>
  signoff.addCase(sql.ledger, books, { case: c, yes: await sign(sql, books.firmId, by, { act: "case", clientId: books.clientId, case: c }) });
export const makeRelease = async (sql: Sql, firmId: string, by: string) => releases.makeRelease(sql, firmId, await sign(sql, firmId, by, { act: "make" }));
export const startCanary = async (sql: Sql, firmId: string, o: { no: number; over: number; by: string }) =>
  releases.startCanary(sql, firmId, { no: o.no, over: o.over, yes: await sign(sql, firmId, o.by, { act: "try", no: o.no, over: o.over }) });
export const promote = async (sql: Sql, firmId: string, o: { no: number; by: string }) => releases.promote(sql, firmId, { no: o.no, yes: await sign(sql, firmId, o.by, { act: "promote", no: o.no }) });
export const rollBack = async (sql: Sql, firmId: string, o: { no: number; by: string }) => releases.rollBack(sql, firmId, { no: o.no, yes: await sign(sql, firmId, o.by, { act: "back", no: o.no }) });
export const reportCritical = async (sql: Sql, books: BooksRef, o: { month: string; by: string }) =>
  releases.reportCritical(sql, books, { month: o.month, yes: await sign(sql, books.firmId, o.by, { act: "critical", clientId: books.clientId, month: o.month }) });

// Assumed by Claude:
// - None.
