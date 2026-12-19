// Step 24 (founder's decision, 18 December 2026): roles are a list. One membership may hold several roles, such as
// owner and reviewer. Our own door_members keeps them as text[]; Better Auth keeps them as one text value with
// commas, and the trigger auth_copy_member is the only SQL that reads that text. A database made before this is
// upgraded by one part (src/db/dev-setup.ts PARTS, "roles as a list (step 24)") and must end up the same as a fresh
// one. Written before the change, and seen failing first. Everything is made up.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { addSampleClient } from "../../src/sample/add";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
type Q = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;
const open: Db[] = [];
afterEach(async () => {
  for (const d of open.splice(0)) await d.close();
});
const read = (path: string) => readFileSync(decodeURIComponent(new URL(`../../${path}`, import.meta.url).pathname), "utf8");
const BEFORE = readFileSync(decodeURIComponent(new URL("./fixtures/before-roles-list.sql", import.meta.url).pathname), "utf8");
const FIRM = "org-roles-a";
const NOW = new Date().toISOString();
const PART = "roles as a list (step 24)";

let n = 0;
async function db(): Promise<{ d: Db; q: Q; setUp: () => Promise<string[]> }> {
  const d = await freshLedger();
  open.push(d);
  const q: Q = (text, params) => d.ownerPool.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  const names = { worker: `t_rw_${process.pid}_${++n}`, auth: `t_ra_${process.pid}_${n}` };
  const setUp = () => setUpDatabase(q, read, {}, names);
  await setUp();
  return { d, q, setUp };
}

/** A made-up person in Better Auth's tables, a member of the firm with the role text Better Auth would keep. */
async function person(q: Q, id: string, role: string) {
  await q(`INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") VALUES ($1, $1, $2, false, $3, $3)`, [id, `${id}@example.test`, NOW]);
  await q(`INSERT INTO member (id, "organizationId", "userId", role, "createdAt") VALUES ($1, $2, $3, $4, $5)`, [`m-${id}`, FIRM, id, role, NOW]);
}
const firm = (q: Q) => q(`INSERT INTO organization (id, name, slug, "createdAt") VALUES ($1, 'Sample Roles Firm', 'sample-roles', $2)`, [FIRM, NOW]);
const rolesIn = async (q: Q) => Object.fromEntries((await q("SELECT user_id, roles FROM door_members WHERE firm_id = $1 ORDER BY user_id", [FIRM])).map((r) => [r.user_id, r.roles]));

describe("door_members keeps roles as a list, with the rules in the database itself", () => {
  async function withFirm() {
    const w = await db();
    await w.q("INSERT INTO door_firms (firm_id, exception_limit) VALUES ($1, '1000.00')", [FIRM]);
    const add = (user: string, roles: unknown, kind = "human") => w.q("INSERT INTO door_members (firm_id, user_id, roles, kind, position) VALUES ($1, $2, $3::text[], $4, 1)", [FIRM, user, roles, kind]).then(() => "added", (e: Error) => e.message);
    return { ...w, add };
  }

  it("takes one role or several", async () => {
    const { add, q } = await withFirm();
    expect(await add("u-owner-rev", ["owner", "reviewer"])).toBe("added");
    expect(await add("u-prep", ["preparer"])).toBe("added");
    expect(await add("u-client", ["client"])).toBe("added");
    expect(await rolesIn(q)).toEqual({ "u-client": ["client"], "u-owner-rev": ["owner", "reviewer"], "u-prep": ["preparer"] });
  });

  it("refuses a client combined with another role, a role it does not know, an empty list and an empty role", async () => {
    const { add, q } = await withFirm();
    expect(await add("u-1", ["client", "reviewer"])).toMatch(/door_members_client_alone/);
    expect(await add("u-2", ["owner", "root"])).toMatch(/door_members_roles/);
    expect(await add("u-3", [])).toMatch(/door_members_roles/);
    expect(await add("u-4", [""])).toMatch(/door_members_roles/);
    expect(await add("u-5", [null])).toMatch(/door_members_roles/);
    expect(await add("u-6", null)).toMatch(/null value/);
    expect(await rolesIn(q)).toEqual({});
  });

  it("the AI is a preparer and nothing else", async () => {
    const { add } = await withFirm();
    expect(await add("ai-1", ["preparer"], "ai")).toBe("added");
    expect(await add("ai-2", ["preparer", "reviewer"], "ai")).toMatch(/door_members_ai_preparer/);
    expect(await add("ai-3", ["reviewer"], "ai")).toMatch(/door_members_ai_preparer/);
  });
});

describe("the trigger copies Better Auth's roles text into door_members as a list", () => {
  it("'owner,reviewer' becomes {owner,reviewer}; spaces, order and repeats do not matter", async () => {
    const { q } = await db();
    await firm(q);
    await person(q, "u-a", "owner,reviewer");
    await person(q, "u-b", " reviewer , owner ");
    await person(q, "u-c", "reviewer,reviewer");
    await person(q, "u-d", "preparer");
    expect(await rolesIn(q)).toEqual({ "u-a": ["owner", "reviewer"], "u-b": ["owner", "reviewer"], "u-c": ["reviewer"], "u-d": ["preparer"] });
  });

  it("a changed role is copied on update", async () => {
    const { q } = await db();
    await firm(q);
    await person(q, "u-a", "preparer");
    await q(`UPDATE member SET role = 'reviewer,preparer' WHERE id = 'm-u-a'`);
    expect(await rolesIn(q)).toEqual({ "u-a": ["reviewer", "preparer"] });
  });

  it("a value door_members refuses is refused in sign-in too: the member is not added", async () => {
    const { q } = await db();
    await firm(q);
    for (const [user, role] of [["u-x", "client,reviewer"], ["u-y", "owner,root"], ["u-z", ""], ["u-w", "owner,,reviewer"]]) {
      await expect(person(q, user!, role!), role).rejects.toThrow(/door_members_/);
    }
    expect(await q(`SELECT id FROM member WHERE "organizationId" = $1`, [FIRM])).toEqual([]);
    expect(await rolesIn(q)).toEqual({});
  });

  it("the door reads the list through the one reader", async () => {
    const { d, q } = await db();
    await firm(q);
    await person(q, "u-a", "owner,reviewer");
    expect(await postgresStore(d.records).member(FIRM, "u-a")).toEqual({ roles: ["owner", "reviewer"], kind: "human" });
  });
});

describe("what reads door_members reads the list", () => {
  it("an owner who is also a reviewer adds both samples, and reviews them as a reviewer does", async () => {
    const { d, q } = await db();
    await firm(q);
    await person(q, "u-owner", "owner,reviewer");
    await person(q, "u-rev", "reviewer");
    await person(q, "u-prep", "preparer");
    const at = new Date("2026-12-15T06:30:00Z");
    expect(await addSampleClient(d.records, FIRM, "u-owner", at)).toMatchObject({ ok: true, added: true });
    expect(await addSampleClient(d.records, FIRM, "u-owner", at, "second")).toMatchObject({ ok: true, added: true });
    // A preparer alone may not add a sample: neither an owner nor an admin.
    expect(await addSampleClient(d.records, FIRM, "u-prep", at, "second")).toMatchObject({ ok: false });
    const store = postgresStore(d.records);
    expect(await store.reviewersFor(FIRM, "mock_sample_2")).toEqual(["u-owner", "u-rev"]);
  });
});

/** What a database's members and the functions that read them look like, to compare two databases. */
async function shape(q: Q) {
  const columns = await q("SELECT column_name, ordinal_position, data_type, udt_name, is_nullable FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'door_members' ORDER BY ordinal_position");
  const checks = await q("SELECT conname, pg_get_constraintdef(oid) AS def FROM pg_constraint WHERE conrelid = 'public.door_members'::regclass ORDER BY conname");
  const wall = await q("SELECT relrowsecurity, relforcerowsecurity, relacl::text AS acl FROM pg_class WHERE oid = 'public.door_members'::regclass");
  const policies = await q("SELECT polname, pg_get_expr(polqual, polrelid) AS qual, pg_get_expr(polwithcheck, polrelid) AS checked FROM pg_policy WHERE polrelid = 'public.door_members'::regclass ORDER BY polname");
  const functions = await q(`SELECT p.proname, pg_get_functiondef(p.oid) AS def, p.proowner::regrole::text AS owner, p.proacl::text AS acl
    FROM pg_proc p WHERE p.proname IN ('auth_copy_member', 'add_sample_client_inner', 'add_sample_client_named', 'add_sample_client') ORDER BY p.proname, pg_get_function_identity_arguments(p.oid)`);
  const triggers = await q("SELECT tgname, pg_get_triggerdef(oid) AS def FROM pg_trigger WHERE tgrelid = 'public.member'::regclass AND NOT tgisinternal ORDER BY tgname");
  return { columns, checks, wall, policies, functions, triggers };
}

describe("a database made before roles were a list", () => {
  async function old() {
    const w = await db();
    await w.q(BEFORE);
    await firm(w.q);
    await person(w.q, "u-owner", "owner");
    await person(w.q, "u-rev", "reviewer");
    await person(w.q, "u-prep", "preparer");
    await w.q("INSERT INTO door_members (firm_id, user_id, role, kind, position) VALUES ($1, 'ai-1', 'preparer', 'ai', 9)", [FIRM]);
    return w;
  }

  it("is what the fixture says: one role in a text column", async () => {
    const { q } = await old();
    expect(Object.fromEntries((await q("SELECT user_id, role FROM door_members WHERE firm_id = $1", [FIRM])).map((r) => [r.user_id, r.role]))).toEqual({ "ai-1": "preparer", "u-owner": "owner", "u-prep": "preparer", "u-rev": "reviewer" });
  });

  it("is upgraded by the new part alone, keeps every member's role, and then has the same shape as a fresh one", async () => {
    const { q, setUp } = await old();
    const parts = (await setUp()).filter((l) => !l.startsWith("login "));
    // Step 25 added a part after this one, so "the last part" became "the only part added".
    expect(parts.filter((l) => !l.endsWith(": already there"))).toEqual([`${PART}: added`]);
    expect(await rolesIn(q)).toEqual({ "ai-1": ["preparer"], "u-owner": ["owner"], "u-prep": ["preparer"], "u-rev": ["reviewer"] });

    const fresh = await db();
    expect(await shape(q)).toEqual(await shape(fresh.q));
    // A third run changes nothing.
    expect((await setUp()).filter((l) => !l.startsWith("login ")).every((l) => l.endsWith("already there"))).toBe(true);
  });

  it("after the upgrade the trigger and the sample button read the list", async () => {
    const { d, q, setUp } = await old();
    await setUp();
    await q(`UPDATE member SET role = 'owner,reviewer' WHERE id = 'm-u-owner'`);
    expect((await rolesIn(q))["u-owner"]).toEqual(["owner", "reviewer"]);
    expect(await addSampleClient(d.records, FIRM, "u-owner", new Date("2026-12-15T06:30:00Z"))).toMatchObject({ ok: true, added: true });
    // The owner who is also a reviewer is assigned to the sample once; the AI preparer too.
    expect((await q("SELECT user_id FROM door_assignments WHERE firm_id = $1 ORDER BY user_id", [FIRM])).map((r) => r.user_id)).toEqual(["ai-mock_sample", "u-owner", "u-prep", "u-rev"]);
  });
});

// Assumed by Claude (step 25):
// - Later steps add parts after this one, so the test checks this part was the only one added, not the last.
