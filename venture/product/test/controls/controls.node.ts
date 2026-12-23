// Step 33: the activity log, the monthly access list and the clean-up of expired data, on a throwaway Postgres with
// every part a deploy adds. Made-up firms and people only.
//
// The founder's three fears (23 December 2026): b, the log misses something that matters; d, the clean-up deletes
// something it should not; e, we tell a buyer something that is not true. b and d are tested here.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { recordsOver, WORKER_ROLE_SQL } from "../../src/db/records-connection";
import { accessReviews, activityLog, cleanUp, notedFile } from "../../src/controls/records";
import { freshLedger } from "../native/harness.mjs";

type Row = Record<string, unknown>;
const read = (p: string) => readFileSync(decodeURIComponent(new URL(`../../${p}`, import.meta.url).pathname), "utf8");
const closers: Array<() => Promise<unknown>> = [];
afterEach(async () => { for (const c of closers.splice(0)) await c().catch(() => undefined); });

/** Two firms, each with an owner, an admin and a preparer; u-both is the preparer of both. */
async function world() {
  const d = await freshLedger();
  const q = (t: string, p?: unknown[]): Promise<Row[]> => d.ownerPool.query(t, p).then((r: { rows: Row[] }) => r.rows);
  await setUpDatabase(q, read, {}, { worker: `t_cw_${process.pid}`, auth: `t_ca_${process.pid}` });
  const login = `t_cl_${process.pid}`;
  await q(`DROP ROLE IF EXISTS ${login}`);
  for (const s of WORKER_ROLE_SQL) await q(s.replaceAll("ledger_worker", login).replace("$PASSWORD", "'test-only-not-a-real-password'"));
  const records = recordsOver(d.connectionStringFor(login));
  closers.push(() => records.close(), () => d.close());
  /** One statement as sign-in's own role, as Better Auth runs it. */
  const signIn = async (text: string, params: unknown[] = []) => {
    const c = await d.ownerPool.connect();
    try {
      await c.query("BEGIN");
      await c.query("SET LOCAL ROLE ledger_auth");
      const r = await c.query(text, params);
      await c.query("COMMIT");
      return r.rows as Row[];
    } catch (e) {
      await c.query("ROLLBACK");
      throw e;
    } finally {
      c.release();
    }
  };
  for (const u of ["own-a", "adm-a", "own-b", "u-both"]) await signIn(`INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") VALUES ($1, $1, $1 || '@example.test', true, now(), now())`, [u]);
  for (const f of ["firm-a", "firm-b"]) await signIn(`INSERT INTO "organization" (id, name, slug, "createdAt") VALUES ($1, $1, $1, now())`, [f]);
  for (const [u, f, r] of [["own-a", "firm-a", "owner"], ["adm-a", "firm-a", "admin"], ["u-both", "firm-a", "preparer"], ["own-b", "firm-b", "owner"], ["u-both", "firm-b", "preparer"]]) {
    await signIn(`INSERT INTO "member" (id, "organizationId", "userId", role, "createdAt") VALUES ($1, $2, $3, $4, now())`, [`m-${u}-${f}`, f, u, r]);
  }
  await q("INSERT INTO door_clients (firm_id, client_id, settings) VALUES ('firm-a', 'client-1', '{\"adapter\":\"fake\"}'), ('firm-b', 'client-1', '{\"adapter\":\"fake\"}')");
  await q("INSERT INTO door_assignments (firm_id, user_id, client_id) VALUES ('firm-a', 'u-both', 'client-1')");
  const log = activityLog(records);
  const seen = async (firm: string, who: string, everything = true) => {
    const r = await log.page(firm, who, { everything });
    if (!r) throw new Error("not the owner");
    return r.rows;
  };
  return { d, q, signIn, records, log, seen, reviews: accessReviews(records) };
}
const whats = (rows: Array<{ what: string }>) => rows.map((r) => r.what);

describe("the activity log misses nothing that sign-in's own tables show", () => {
  it("each way a person's access can change leaves a row, in the same transaction, whoever's code did it", async () => {
    const { signIn, seen } = await world();
    const s = `INSERT INTO "session" (id, "expiresAt", token, "createdAt", "updatedAt", "userId", "activeOrganizationId") VALUES ($1, now() + interval '1 day', $1, now(), now(), $2, $3)`;
    await signIn(s, ["s1", "u-both", null]);
    await signIn(`UPDATE "session" SET "activeOrganizationId" = 'firm-a' WHERE id = 's1'`);
    await signIn(`UPDATE "member" SET role = 'reviewer,preparer' WHERE id = 'm-u-both-firm-a'`);
    await signIn(`INSERT INTO "invitation" (id, "organizationId", email, role, status, "expiresAt", "createdAt", "inviterId") VALUES ('inv-1', 'firm-a', 'someone@example.test', 'viewer', 'pending', now() + interval '1 day', now(), 'own-a')`);
    await signIn(`UPDATE "invitation" SET status = 'canceled' WHERE id = 'inv-1'`);
    await signIn(`INSERT INTO "passkey" (id, "publicKey", "userId", "credentialID", counter, "deviceType", "backedUp", "createdAt") VALUES ('pk-1', 'k', 'u-both', 'c', 0, 'singleDevice', false, now())`);
    await signIn(`INSERT INTO "reviewerCheck" (id, "memberId", "userId", "confirmedBy", "confirmedAt") VALUES ('rc-1', 'm-u-both-firm-a', 'u-both', 'own-a', now())`);
    await signIn(`UPDATE "reviewerCheck" SET "confirmedAt" = now() + interval '1 second' WHERE id = 'rc-1'`);
    await signIn(`INSERT INTO "account" (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt") VALUES ('acc-1', 'u-both', 'credential', 'u-both', 'x', now(), now())`);
    await signIn(`UPDATE "account" SET password = 'y' WHERE id = 'acc-1'`);
    await signIn(`INSERT INTO "oauthClient" (id, "clientId", "redirectUris", "createdAt", "updatedAt") VALUES ('app-1', 'app-1', '[]', now(), now())`);
    await signIn(`INSERT INTO "oauthConsent" (id, "clientId", "userId", "referenceId", scopes, "createdAt", "updatedAt") VALUES ('yes-1', 'app-1', 'u-both', 'firm-a', '[]', now(), now())`);
    await signIn(`DELETE FROM "oauthConsent" WHERE id = 'yes-1'`);
    await signIn(`DELETE FROM "passkey" WHERE id = 'pk-1'`);
    await signIn(`DELETE FROM "member" WHERE id = 'm-u-both-firm-a'`);
    const rows = await seen("firm-a", "own-a");
    expect(whats(rows).reverse()).toEqual([
      "joined", "joined", "joined", "entered", "roles_changed", "invited", "invitation_cancelled", "passkey_added", "reviewer_confirmed", "reviewer_confirmed",
      "password_changed", "app_connected", "app_disconnected", "passkey_removed", "left",
    ]);
    expect(rows.find((r) => r.what === "roles_changed")).toMatchObject({ about: "u-both", detail: "preparer -> reviewer,preparer" });
    expect(rows.filter((r) => r.what === "reviewer_confirmed").every((r) => r.who === "own-a")).toBe(true);
    // No email address and no password reach the log.
    expect(JSON.stringify(rows)).not.toMatch(/example\.test|"x"|"y"/);
  });

  it("a session that is only refreshed is not a new sign-in, and moving to another firm is told to that firm alone", async () => {
    const { signIn, seen } = await world();
    await signIn(`INSERT INTO "session" (id, "expiresAt", token, "createdAt", "updatedAt", "userId", "activeOrganizationId") VALUES ('s1', now(), 's1', now(), now(), 'u-both', 'firm-a')`);
    await signIn(`UPDATE "session" SET "updatedAt" = now(), "expiresAt" = now() + interval '7 days' WHERE id = 's1'`);
    await signIn(`UPDATE "session" SET "activeOrganizationId" = 'firm-b' WHERE id = 's1'`);
    expect(whats(await seen("firm-a", "own-a")).filter((w) => w === "entered")).toHaveLength(1);
    expect(whats(await seen("firm-b", "own-b")).filter((w) => w === "entered")).toHaveLength(1);
  });

  it("if the log cannot be written, the change does not happen", async () => {
    const { q, signIn } = await world();
    await q("REVOKE INSERT ON activity_log FROM activity_keeper");
    await expect(signIn(`UPDATE "member" SET role = 'admin' WHERE id = 'm-u-both-firm-a'`)).rejects.toThrow(/permission denied/);
    expect(await q("SELECT roles FROM door_members WHERE firm_id = 'firm-a' AND user_id = 'u-both'")).toEqual([{ roles: ["preparer"] }]);
  });

  it("who pressed is kept before a change of people, and sign-in can write only that", async () => {
    const { signIn, seen } = await world();
    await signIn("SELECT activity_asked('firm-a', 'adm-a', 'ask_change_role', 'm-u-both-firm-a')");
    // Better Auth also takes the person's email address: the log keeps who it was, never the address.
    await signIn("SELECT activity_asked('firm-a', 'adm-a', 'ask_remove_member', 'u-both@example.test')");
    expect((await seen("firm-a", "own-a"))[0]).toMatchObject({ who: "adm-a", what: "ask_remove_member", about: "u-both" });
    await expect(signIn("SELECT activity_asked('firm-a', 'adm-a', 'searched', 'x')")).rejects.toThrow(/ACTIVITY_KIND/);
    await expect(signIn("INSERT INTO activity_log (firm_id, who, what) VALUES ('firm-a', 'own-a', 'left')")).rejects.toThrow(/permission denied/);
    expect((await seen("firm-a", "own-a"))[1]).toMatchObject({ who: "adm-a", what: "ask_change_role", about: "u-both" });
  });

  it("a file opened in a chat or an AI app is kept before its bytes are handed over, or not handed over", async () => {
    const { log, seen, q } = await world();
    const sha = "b".repeat(64);
    const file = notedFile("firm-a", log.note, async (_c, name) => (name.startsWith("b") ? new Uint8Array([1]) : null));
    expect(await file("client-1", sha, "u-both")).toHaveLength(1);
    expect((await seen("firm-a", "own-a"))[0]).toMatchObject({ who: "u-both", what: "opened_document", clientId: "client-1", about: sha });
    const before = (await seen("firm-a", "own-a")).length;
    expect(await file("client-1", `${sha}.txt`, null)).toHaveLength(1);
    expect(await file("client-1", "c".repeat(64), "u-both")).toBeNull();
    expect(await seen("firm-a", "own-a")).toHaveLength(before);
    await q("REVOKE INSERT ON activity_log FROM activity_keeper");
    await expect(file("client-1", sha, "u-both")).rejects.toThrow(/permission denied/);
  });

  it("the app notes looks at documents, and cannot write a sign-in or a role change", async () => {
    const { log, seen, records } = await world();
    await log.note("firm-a", { who: "u-both", what: "searched", clientId: "client-1" });
    await log.note("firm-a", { who: "u-both", what: "opened_document", clientId: "client-1", about: "a".repeat(64) });
    await expect(records.tx("firm-a", (q) => q("SELECT activity_note('u-both', 'roles_changed', NULL, NULL)"))).rejects.toThrow(/ACTIVITY_KIND/);
    // A person of another firm only is nobody here.
    await expect(log.note("firm-a", { who: "own-b", what: "searched", clientId: "client-1" })).rejects.toThrow(/ACTIVITY_WHO/);
    expect(whats(await seen("firm-a", "own-a")).slice(0, 2)).toEqual(["opened_document", "searched"]);
  });
});

describe("the activity log is only ever added to, and only the firm's owner reads it", () => {
  it("nobody changes or deletes a row, not even the database's owner", async () => {
    const { q, d } = await world();
    for (const text of ["UPDATE activity_log SET who = 'x'", "DELETE FROM activity_log", "TRUNCATE activity_log"]) await expect(q(text), text).rejects.toThrow(/IMMUTABLE/);
    for (const text of ["SELECT * FROM activity_log", "UPDATE activity_log SET who = 'x'", "DELETE FROM activity_log", "INSERT INTO activity_log (firm_id, who, what) VALUES ('firm-a', 'own-a', 'left')"]) {
      expect((await d.asAppOfFirm(text, [], "firm-a")).error, text).toMatch(/permission denied/);
    }
  });

  it("an admin, a preparer, another firm's owner and nobody at all get nothing", async () => {
    const { log, reviews } = await world();
    await reviews.make("firm-a");
    for (const who of ["adm-a", "u-both", "own-b", ""]) {
      expect(await log.page("firm-a", who, { everything: true }), who).toBeNull();
      expect(await reviews.latest("firm-a", who), who).toBeNull();
    }
  });

  it("firm A's owner sees no row of firm B, and firm B's sees none of firm A", async () => {
    const { log, seen, q } = await world();
    await log.note("firm-a", { who: "u-both", what: "searched", clientId: "only-in-a" });
    await log.note("firm-b", { who: "u-both", what: "searched", clientId: "only-in-b" });
    for (const [n, f] of [[1, "firm-a"], [2, "firm-b"]] as const) await q("INSERT INTO door_decisions (decision_id, n, firm_id, client_id, body) VALUES ($1, $2, $3, 'client-1', $4)", [`dec-${f}`, n, f, JSON.stringify({ operation: "approve_batch", callerId: `by-${f}`, outcome: "ALLOW" })]);
    const a = await seen("firm-a", "own-a");
    const b = await seen("firm-b", "own-b");
    expect(a.filter((r) => r.clientId?.startsWith("only-in")).map((r) => r.clientId)).toEqual(["only-in-a"]);
    expect(b.filter((r) => r.clientId?.startsWith("only-in")).map((r) => r.clientId)).toEqual(["only-in-b"]);
    expect([a, b].map((x) => x.filter((r) => r.source === "door").map((r) => r.who))).toEqual([["by-firm-a"], ["by-firm-b"]]);
  });

  it("the door's decisions are read from the door's own records and never copied, refusals too", async () => {
    const { q, seen } = await world();
    await q("INSERT INTO door_decisions (decision_id, n, firm_id, client_id, body) VALUES ('dec-1', 1, 'firm-a', 'client-1', $1)", [JSON.stringify({ operation: "approve_batch", callerId: "u-both", outcome: "DENY", code: "AUTHORIZATION_DENIED" })]);
    const [top] = await seen("firm-a", "own-a");
    expect(top).toMatchObject({ source: "door", who: "u-both", what: "approve_batch", detail: "refused: AUTHORIZATION_DENIED", clientId: "client-1" });
    expect(await q("SELECT 1 FROM activity_log WHERE what = 'approve_batch'")).toEqual([]);
  });

  it("the AI's own steps are left out until asked for, and older pages follow with no row lost or repeated", async () => {
    const { q, log } = await world();
    await q("INSERT INTO door_members (firm_id, user_id, roles, kind, position) VALUES ('firm-a', 'ai:client-1', ARRAY['preparer'], 'ai', 99)");
    // Many rows at the same instant: a page must not lose one of them at its edge.
    await q("INSERT INTO door_decisions (decision_id, n, firm_id, client_id, body, written_at) SELECT 'dec-' || g, g, 'firm-a', 'client-1', jsonb_build_object('operation', 'read', 'callerId', CASE WHEN g % 2 = 0 THEN 'ai:client-1' ELSE 'u-both' END, 'outcome', 'ALLOW'), '2026-12-01T00:00:00Z' FROM generate_series(1, 130) g");
    const all: string[] = [];
    let before: string | undefined;
    do {
      const p = await log.page("firm-a", "own-a", { everything: true, ...(before ? { before } : {}) });
      all.push(...p!.rows.map((r) => r.id));
      before = p!.older;
    } while (before);
    expect(all).toHaveLength(130 + 3);
    expect(new Set(all).size).toBe(all.length);
    const people = await log.page("firm-a", "own-a", { everything: false });
    expect(people!.rows.some((r) => r.who === "ai:client-1")).toBe(false);
  });
});

describe("the monthly access list", () => {
  it("each firm's owner sees their own firm's list and never the other's, and a key says which clients it reaches", async () => {
    const { q, reviews } = await world();
    for (const f of ["a", "b"]) {
      // One statement, so one transaction: a key's clients are set as it is made.
      await q("DO $$ DECLARE k uuid := gen_random_uuid(); BEGIN INSERT INTO door_api_keys (firm_id, key_id, name, scope, key_hash, made_by) VALUES ('firm-F', k, 'key-of-F', 'viewer', repeat('F', 64), 'own-F'); INSERT INTO door_api_key_clients (firm_id, key_id, client_id) VALUES ('firm-F', k, 'client-1'); END $$".replaceAll("F'", `${f}'`));
      await reviews.make(`firm-${f}`);
    }
    for (const f of ["a", "b"]) {
      const r = (await reviews.latest(`firm-${f}`, `own-${f}`))!;
      expect(r.people.map((p) => p.userId)).toEqual(f === "a" ? ["adm-a", "own-a", "u-both"] : ["own-b", "u-both"]);
      expect(r.keys).toEqual([{ name: `key-of-${f}`, scope: "viewer", madeBy: `own-${f}`, clients: ["client-1"] }]);
    }
  });

  it("an old list can't be confirmed late: a young confirmation would outlive its list and stop the clean-up", async () => {
    const { q, reviews, records } = await world();
    await q("INSERT INTO access_reviews (firm_id, month, made_at, people, keys) VALUES ('firm-a', '2019-10', now() - interval '7 years 3 months', '[]', '[]'), ('firm-a', '2026-01', now() - interval '40 days', '[]', '[]')");
    expect(await reviews.confirm("firm-a", "own-a", "2026-01")).toBe("no_list");
    expect(await reviews.confirm("firm-a", "own-a", "2019-10")).toBe("no_list");
    // A list confirmed on its last day goes after its confirmation, in one run, with nothing left behind.
    await q("INSERT INTO access_reviews (firm_id, month, made_at, people, keys) VALUES ('firm-a', '2019-11', now() - interval '7 years 2 months 1 day', '[]', '[]')");
    await q("INSERT INTO access_review_confirmations (firm_id, month, confirmed_by, confirmed_at) VALUES ('firm-a', '2019-11', 'own-a', now() - interval '7 years 2 months 1 day' + interval '35 days')");
    expect(await cleanUp(records)).toMatchObject({ access_reviews: 2, access_review_confirmations: 1 });
  });

  it("names each person, their roles, their clients and when they last worked in the firm; one list a month", async () => {
    const { signIn, reviews } = await world();
    await signIn(`INSERT INTO "session" (id, "expiresAt", token, "createdAt", "updatedAt", "userId", "activeOrganizationId") VALUES ('s1', now(), 's1', now(), now(), 'u-both', 'firm-a')`);
    expect(await reviews.make("firm-a")).toBe(true);
    expect(await reviews.make("firm-a")).toBe(false);
    const r = (await reviews.latest("firm-a", "own-a"))!;
    expect(r.people.map((p) => p.userId)).toEqual(["adm-a", "own-a", "u-both"]);
    expect(r.people.find((p) => p.userId === "u-both")).toMatchObject({ roles: ["preparer"], clients: ["client-1"], lastSeen: expect.stringMatching(/^20/) });
    expect(r.people.find((p) => p.userId === "adm-a")).toMatchObject({ clients: [], lastSeen: null });
    expect(r.confirmed).toBeNull();
  });

  it("the owner confirms the list they saw, once; nobody else can, and the list never changes", async () => {
    const { q, signIn, reviews, seen } = await world();
    await reviews.make("firm-a");
    const { month } = (await reviews.latest("firm-a", "own-a"))!;
    for (const who of ["adm-a", "u-both", "own-b"]) expect(await reviews.confirm("firm-a", who, month), who).toBe("not_owner");
    // Someone who joined after the list was made is not in it, and the confirmation does not cover them.
    await signIn(`INSERT INTO "member" (id, "organizationId", "userId", role, "createdAt") VALUES ('m-late', 'firm-a', 'own-b', 'viewer', now())`);
    expect(await reviews.confirm("firm-a", "own-a", "1999-01")).toBe("no_list");
    expect(await reviews.confirm("firm-a", "own-a", month)).toBe("confirmed");
    expect(await reviews.confirm("firm-a", "own-a", month)).toBe("already");
    const r = (await reviews.latest("firm-a", "own-a"))!;
    expect(r.confirmed).toMatchObject({ by: "own-a" });
    expect(r.people.map((p) => p.userId)).not.toContain("own-b");
    expect(whats(await seen("firm-a", "own-a")).filter((w) => w === "access_confirmed")).toHaveLength(1);
    for (const text of ["UPDATE access_reviews SET people = '[]'", "DELETE FROM access_reviews", "DELETE FROM access_review_confirmations"]) await expect(q(text), text).rejects.toThrow(/IMMUTABLE/);
  });
});

describe("the clean-up deletes what has expired and nothing else", () => {
  /** Every row of every table, as text, by table. */
  async function everything(q: (t: string) => Promise<Row[]>) {
    const out: Record<string, string[]> = {};
    for (const { t } of await q("SELECT c.relname AS t FROM pg_class c JOIN pg_namespace s ON s.oid = c.relnamespace WHERE s.nspname = 'public' AND c.relkind = 'r' ORDER BY 1")) out[String(t)] = (await q(`SELECT to_jsonb(x)::text AS j FROM public."${String(t)}" x`)).map((r) => String(r.j)).sort();
    return out;
  }

  it("one row just inside and one just outside each limit: only the outside ones go", async () => {
    const { q, signIn, records, log } = await world();
    await log.note("firm-a", { who: "u-both", what: "searched", clientId: "client-1" });
    const ms = (days: number) => `((extract(epoch FROM now()) - ${days} * 86400) * 1000)::bigint`;
    await q("ALTER TABLE activity_log DISABLE TRIGGER USER");
    await q("INSERT INTO activity_log (firm_id, who, what, about, at) VALUES ('firm-a', 'own-a', 'joined', 'KEEP', now() - interval '6 years 364 days'), ('firm-a', 'own-a', 'joined', 'GO', now() - interval '7 years 1 day')");
    await q("ALTER TABLE activity_log ENABLE TRIGGER USER");
    await q(`INSERT INTO channel_codes (code_hash, channel, address, expires_at) VALUES (repeat('a', 64), 'telegram', 'KEEP', ${ms(0.5)}), (repeat('b', 64), 'telegram', 'GO', ${ms(1.1)})`);
    await q("INSERT INTO channel_messages (channel, message_id, at) VALUES ('telegram', 'KEEP', now() - interval '29 days'), ('telegram', 'GO', now() - interval '31 days')");
    await q(`INSERT INTO channel_misses (firm_id, user_id, at) VALUES ('firm-a', 'KEEP', ${ms(29)}), ('firm-a', 'GO', ${ms(31)})`);
    for (const [name, ago] of [["KEEP", "6 days"], ["GO", "8 days"]]) {
      await signIn(`INSERT INTO "verification" (id, identifier, value, "expiresAt", "createdAt", "updatedAt") VALUES ($1, $1, $1, now() - $2::interval, now(), now())`, [name, ago]);
      await signIn(`INSERT INTO "session" (id, "expiresAt", token, "createdAt", "updatedAt", "userId") VALUES ($1, now() - $2::interval, $1, now(), now(), 'own-a')`, [name, ago]);
    }
    for (const [name, days] of [["KEEP", 0.5], ["GO", 1.1]]) await signIn(`INSERT INTO "rateLimit" (id, key, count, "lastRequest") VALUES ($1, $1, 1, ${ms(Number(days))})`, [name]);
    for (const [name, ago] of [["KEEP", "29 days"], ["GO", "31 days"]]) await signIn(`INSERT INTO "invitation" (id, "organizationId", email, role, status, "expiresAt", "createdAt", "inviterId") VALUES ($1, 'firm-a', 'x@example.test', 'viewer', 'pending', now() - $2::interval, now(), 'own-a')`, [name, ago]);
    // An AI app's connection may outlive the session it was made in: that session stays, or the connection could break.
    await signIn(`INSERT INTO "session" (id, "expiresAt", token, "createdAt", "updatedAt", "userId") VALUES ('KEEP-app', now() - interval '20 days', 'KEEP-app', now(), now(), 'own-a')`);
    await signIn(`INSERT INTO "oauthClient" (id, "clientId", "redirectUris", "createdAt", "updatedAt") VALUES ('app-1', 'app-1', '[]', now(), now())`);
    await signIn(`INSERT INTO "oauthRefreshToken" (id, token, "clientId", "sessionId", "userId", "expiresAt", "createdAt", scopes) VALUES ('KEEP', 'KEEP', 'app-1', 'KEEP-app', 'own-a', now() + interval '10 days', now(), '[]')`);

    // A refresh token takes its access tokens with it when it goes, so it waits until none is left.
    await signIn(`INSERT INTO "oauthRefreshToken" (id, token, "clientId", "userId", "expiresAt", "createdAt", scopes) VALUES ('KEEP-parent', 'KEEP-parent', 'app-1', 'own-a', now() - interval '31 days', now(), '[]'), ('GO-parent', 'GO-parent', 'app-1', 'own-a', now() - interval '31 days', now(), '[]')`);
    await signIn(`INSERT INTO "oauthAccessToken" (id, token, "clientId", "userId", "refreshId", "expiresAt", "createdAt", scopes) VALUES ('KEEP-child', 'KEEP-child', 'app-1', 'own-a', 'KEEP-parent', now() - interval '6 days', now(), '[]'), ('GO-child', 'GO-child', 'app-1', 'own-a', 'GO-parent', now() - interval '8 days', now(), '[]')`);

    const before = await everything(q);
    const counts = await cleanUp(records);
    const after = await everything(q);
    const gone = Object.entries(before).flatMap(([t, rows]) => rows.filter((r) => !after[t]!.includes(r)).map((r) => ({ t, go: r.includes("GO") })));
    expect(gone.map((g) => g.t).sort()).toEqual(["activity_log", "channel_codes", "channel_messages", "channel_misses", "invitation", "oauthAccessToken", "oauthRefreshToken", "rateLimit", "session", "verification"]);
    expect(gone.every((g) => g.go)).toBe(true);
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(gone.length);
    // Nothing is added but the record of the run, which holds counts only.
    const added = Object.entries(after).flatMap(([t, rows]) => rows.filter((r) => !before[t]!.includes(r)).map(() => t));
    expect(added).toEqual(["retention_runs"]);
    // Running it again deletes nothing more.
    expect(Object.values(await cleanUp(records)).every((n) => n === 0)).toBe(true);
  });

  it("the role that deletes cannot reach a row that has not expired, even if its own code were wrong", async () => {
    const { q, d, log } = await world();
    await log.note("firm-a", { who: "u-both", what: "searched", clientId: "client-1" });
    await q("INSERT INTO channel_messages (channel, message_id) VALUES ('telegram', 'today')");
    const c = await d.ownerPool.connect();
    try {
      await c.query("BEGIN");
      await c.query("SET LOCAL ROLE retention_cleaner");
      for (const t of ["activity_log", "channel_messages"]) expect((await c.query(`DELETE FROM ${t}`)).rowCount, t).toBe(0);
    } finally {
      await c.query("ROLLBACK");
      c.release();
    }
  });
});
