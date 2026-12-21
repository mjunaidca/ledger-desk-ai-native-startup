// Step 29, instruction 6: company keys in Postgres. The walls are the database's own, so each test asks as the Worker's
// role would, with our code left out where the question is what the database refuses. Everything is made up.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { recordsOver, WORKER_ROLE_SQL } from "../../src/db/records-connection";
import type { Caller } from "../../src/dsor/types";
import { apiKeys, hashKey } from "../../src/platform/api-keys";
import { postgresKeyStore, recordsStore } from "../../src/platform/postgres-api-keys";
import { firmSeed } from "../kit";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
const closers: Array<() => Promise<void>> = [];
afterEach(async () => {
  for (const c of closers.splice(0)) await c();
  for (const d of open.splice(0)) await d.close();
});
const read = (path: string) => readFileSync(decodeURIComponent(new URL(`../../${path}`, import.meta.url).pathname), "utf8");
const owner = (firmId: string): Caller => ({ userId: `owner-${firmId}`, firmId, roles: ["owner"], kind: "human" });
const ID = "11111111-1111-4111-8111-111111111111";

async function firms() {
  const d = await freshLedger();
  open.push(d);
  const q = (text: string, params?: unknown[]) => d.ownerPool.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  await setUpDatabase(q, read, {}, { worker: `t_kw_${process.pid}`, auth: `t_ka_${process.pid}` });
  const store = postgresStore(d.records);
  for (const [firmId, clientId] of [["firm-a", "client-a"], ["firm-b", "client-b"]] as const) {
    const kit = firmSeed(firmId);
    await store.seed({ ...kit, members: [{ userId: owner(firmId).userId, roles: ["owner"], kind: "human" }, { userId: `rev-${firmId}`, roles: ["reviewer"], kind: "human" }], clients: [{ ...kit.clients[0]!, clientId }], assignments: [] });
  }
  // The Worker's own connection, not a stand-in: on staging it refused what the test's looser one let through (21 December 2026).
  const login = `t_kl_${process.pid}`;
  await q(`DROP ROLE IF EXISTS ${login}`);
  for (const s of WORKER_ROLE_SQL) await q(s.replaceAll("ledger_worker", login).replace("$PASSWORD", "'test-only-not-a-real-password'"));
  const real = recordsOver(d.connectionStringFor(login));
  closers.push(async () => { await real.close(); });
  const keys = apiKeys(postgresKeyStore(real, async () => 1), () => Date.now(), 60);
  const make = async (firmId: string, clientId: string) => {
    const r = await keys.create(owner(firmId), { name: "script", scope: "viewer", clientIds: [clientId] });
    if (!r.ok) throw new Error(r.reason);
    return r;
  };
  return { d, keys, make };
}

describe("company keys in the database", () => {
  it("a key finds its own firm and clients, and stops the moment it is cancelled", async () => {
    const { keys, make } = await firms();
    const a = await make("firm-a", "client-a");
    expect(await keys.check(a.key, { clientId: "client-a", tool: "month_status" })).toMatchObject({ ok: true, firmId: "firm-a", clientIds: ["client-a"] });
    expect(await keys.check(a.key, { clientId: "client-b", tool: "month_status" })).toMatchObject({ ok: false, status: 403 });
    expect(await keys.revoke(owner("firm-b"), a.id)).toBe(false);
    expect(await keys.revoke(owner("firm-a"), a.id)).toBe(true);
    expect(await keys.revoke(owner("firm-a"), a.id)).toBe(false);
    expect(await keys.check(a.key, { clientId: "client-a", tool: "month_status" })).toMatchObject({ ok: false, status: 401 });
  });
  it("a key's clients are fixed when it is made: our own database user cannot add one later", async () => {
    const { d, make } = await firms();
    const a = await make("firm-a", "client-a");
    expect(JSON.stringify(await d.asAppOfFirm("INSERT INTO door_api_key_clients (firm_id, key_id, client_id) VALUES ('firm-a', $1, 'client-c')", [a.id], "firm-a"))).toContain("KEY_FIXED");
  });
  it("an owner sees only their own firm's keys, and never a hash", async () => {
    const { d, keys, make } = await firms();
    await make("firm-a", "client-a");
    const b = await make("firm-b", "client-b");
    const list = await keys.list(owner("firm-b"));
    expect(list.map((k) => k.id)).toEqual([b.id]);
    expect(JSON.stringify(list)).not.toContain(await hashKey(b.key));
    // Asked with no firm in the question at all: the database's own wall answers (found missing by breaking it on purpose).
    for (const t of ["door_api_keys", "door_api_key_clients"]) expect((await d.asAppOfFirm(`SELECT DISTINCT firm_id FROM ${t}`, [], "firm-b")).rows, t).toEqual([{ firm_id: "firm-b" }]);
    const raw = await d.asAppOfFirm("SELECT key_hash FROM door_api_keys", [], "firm-b");
    expect(raw).toMatchObject({ ok: false });
    expect(raw.error).toMatch(/permission denied/);
  });
  it("a client of another firm is refused by the database, and no half-made key stays", async () => {
    const { d, keys } = await firms();
    expect(await keys.create(owner("firm-a"), { name: "x", scope: "viewer", clientIds: ["client-a", "client-b"] })).toMatchObject({ ok: false });
    expect(await d.asOwner("SELECT count(*)::int AS n FROM door_api_keys")).toEqual([{ n: 0 }]);
  });
  it("the database refuses a key made by someone who is not an owner, or for another firm", async () => {
    const { d } = await firms();
    const add = (firm: string, by: string, as: string) => d.asAppOfFirm("INSERT INTO door_api_keys (firm_id, key_id, name, key_hash, scope, made_by) VALUES ($1, $2, 'x', repeat('a', 64), 'viewer', $3)", [firm, ID, by], as);
    expect((await add("firm-a", "rev-firm-a", "firm-a")).error).toMatch(/KEY_NOT_ALLOWED/);
    expect((await add("firm-a", "owner-firm-a", "firm-b")).ok).toBe(false);
    expect((await add("firm-a", "owner-firm-a", "firm-a")).ok).toBe(true);
  });
  it("the records answer for a key as for a person, in its own firm only and only until it is cancelled", async () => {
    const { d, keys, make } = await firms();
    const a = await make("firm-a", "client-a");
    const records = recordsStore(d.records);
    const who = `key:${a.id}`;
    const seen = async (firmId: string) => [(await records.member(firmId, who))?.roles ?? null, await records.assigned(firmId, who, "client-a"), await records.clientsOf(firmId, who)];
    expect(await seen("firm-a")).toEqual([["viewer"], true, ["client-a"]]);
    expect(await seen("firm-b")).toEqual([null, false, []]);
    expect(await records.assigned("firm-a", who, "client-b")).toBe(false);
    await keys.revoke(owner("firm-a"), a.id);
    // A month a key started, or an entry it reported, is checked again at each step: after this it stops.
    expect(await seen("firm-a")).toEqual([null, false, []]);
    expect(await records.member("firm-a", "key:not-an-id")).toBeNull();
  });
  it("a key cannot be a reviewer, be changed or be deleted", async () => {
    const { d, make } = await firms();
    await make("firm-a", "client-a");
    expect((await d.asAppOfFirm("INSERT INTO door_api_keys (firm_id, key_id, name, key_hash, scope, made_by) VALUES ('firm-a', $1, 'x', repeat('b', 64), 'reviewer', 'owner-firm-a')", [ID], "firm-a")).ok).toBe(false);
    for (const t of ["door_api_keys", "door_api_key_clients", "door_api_key_ends"]) {
      expect((await d.asAppOfFirm(`UPDATE ${t} SET firm_id = firm_id`, [], "firm-a")).ok, t).toBe(false);
      expect((await d.asAppOfFirm(`DELETE FROM ${t}`, [], "firm-a")).ok, t).toBe(false);
      await expect(d.ownerPool.query(`TRUNCATE ${t} CASCADE`)).rejects.toThrow("IMMUTABLE");
    }
  });
});

// Assumed by Claude: the count of calls a minute is the coordinator's, so it is a stand-in here.
