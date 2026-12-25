// Step 45: one refresh at a time, and one firm per company, held by the database, from Workers with their own connections. OUR OWN FAKE of
// QuickBooks. Made-up tokens only.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { SANDBOX } from "../../src/dsor/adapters/quickbooks/api";
import { connectionNow, disconnect, keepConnection, postgresTurns, PROVIDER } from "../../src/dsor/adapters/quickbooks/connection";
import { quickbooksOnlineAdapter } from "../../src/dsor/adapters/quickbooks-online";
import { sealConnection } from "../../src/dsor/connections";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { booksSeed, MONTH, routineEntry } from "../kit";
import { FakeQuickbooks } from "../quickbooks/fake-quickbooks";
import { APP, TEST_KEY } from "../quickbooks/kit";
import { freshLedger } from "./harness.mjs";

const read = (p: string) => readFileSync(decodeURIComponent(new URL(`../../${p}`, import.meta.url).pathname), "utf8");
const open: Array<Awaited<ReturnType<typeof freshLedger>>> = [];
afterEach(async () => { for (const d of open.splice(0)) await d.close(); });
const firm = (firmId: string) => ({ firmId, exceptionLimit: "1000.00", members: [{ userId: `u-${firmId}`, roles: ["owner" as const], kind: "human" as const }], clients: ["c1", "c2"].map((clientId) => ({ clientId, adapter: "quickbooks-online" as const, knownVendors: [] })), assignments: [] });

async function ready() {
  const d = await freshLedger();
  open.push(d);
  const q = (t: string, p?: unknown[]) => d.ownerPool.query(t, p).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  await setUpDatabase(q, read, {}, { worker: `t_qw_${process.pid}`, auth: `t_qa_${process.pid}` });
  const records = postgresStore(d.records);
  await records.seed(firm("firm-a"));
  await records.seed(firm("firm-b"));
  const clock = { ms: Date.parse("2026-12-05T09:00:00Z") };
  const qb = new FakeQuickbooks(() => clock.ms);
  const key = await TEST_KEY();
  const turns = postgresTurns((f, fn) => d.records.tx(f, fn));
  const deps = { turns, key, app: APP, fetch: qb.fetch, now: () => clock.ms, baseUrl: SANDBOX, sleep: async () => undefined, nextCall: new Map<string, number>() };
  const connect = async (firmId: string, clientId: string, realmId: string) => {
    const c = qb.companies.get(realmId) ?? qb.addCompany(booksSeed({ firmId, clientId }), realmId);
    return { v: 1 as const, company: { realmId, name: c.name, createdAt: c.createdAt }, tokens: qb.grant(realmId) };
  };
  return { d, clock, qb, key, turns, deps, connect };
}

describe("a client's QuickBooks connection in Postgres", () => {
  it("eight calls find the token run out at the same moment: Intuit is asked once, and all eight work", async () => {
    const w = await ready();
    await w.turns.store.save(await sealConnection(w.key, "firm-a", "c1", PROVIDER, JSON.stringify(await w.connect("firm-a", "c1", "11"))), "u-firm-a");
    w.clock.ms += 3_600_000;
    const got = await Promise.all(Array.from({ length: 8 }, () => connectionNow(w.deps, { firmId: "firm-a", clientId: "c1" })));
    expect(w.qb.refreshes).toBe(1);
    expect(new Set(got.map((g) => g.tokens.accessToken)).size).toBe(1);
  });

  it("two firms with a client of the same name each post into their own company, over the real records", async () => {
    const w = await ready();
    for (const [f, realm] of [["firm-a", "11"], ["firm-b", "22"]] as const) await w.turns.store.save(await sealConnection(w.key, f, "c1", PROVIDER, JSON.stringify(await w.connect(f, "c1", realm))), "u");
    const port = quickbooksOnlineAdapter(w.deps);
    await Promise.all(["firm-a", "firm-b"].map((firmId) => port.postEntry({ firmId, clientId: "c1" }, routineEntry(), "k")));
    expect([w.qb.entries("11").length, w.qb.entries("22").length]).toEqual([1, 1]);
    expect(w.qb.calls.every((c) => c.realmId === c.tokenOf)).toBe(true);
    await expect(port.trialBalance({ firmId: "firm-a", clientId: "c2" }, MONTH)).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("two clients given one company at the same moment: one gets it", async () => {
    const w = await ready();
    const kept = await w.connect("firm-a", "c1", "11");
    const r = await Promise.all(["c1", "c2"].map((clientId) => keepConnection(w.deps, { firmId: "firm-a", clientId, userId: "u-firm-a" }, kept)));
    expect(r.map((x) => x.ok).sort()).toEqual([false, true]);
    expect(r.find((x) => !x.ok)).toMatchObject({ why: expect.stringContaining("another client of this firm") });
  });

  it("two firms given one company at the same moment: one gets it, ten times out of ten, and only its connection is kept", async () => {
    const w = await ready();
    for (let i = 0; i < 10; i++) {
      const kept = await w.connect("firm-a", "c1", String(100 + i));
      const firms = i % 2 ? ["firm-a", "firm-b"] : ["firm-b", "firm-a"];
      const r = await Promise.all(firms.map((firmId) => keepConnection(w.deps, { firmId, clientId: "c1", userId: `u-${firmId}` }, kept)));
      expect(r.map((x) => x.ok).sort()).toEqual([false, true]);
      expect(r.find((x) => !x.ok)).toMatchObject({ why: expect.stringContaining("another accounting firm") });
      expect((await w.d.ownerPool.query("SELECT count(*)::int AS n FROM door_client_connections")).rows).toEqual([{ n: 1 }]);
      await disconnect(w.deps, { firmId: firms[r.findIndex((x) => x.ok)]!, clientId: "c1" });
    }
  });

  it("a client that changes firms: refused, then the old firm disconnects, then connected", async () => {
    const w = await ready();
    const kept = await w.connect("firm-a", "c1", "11");
    const to = (firmId: string) => keepConnection(w.deps, { firmId, clientId: "c1", userId: `u-${firmId}` }, kept);
    expect(await to("firm-a")).toEqual({ ok: true });
    expect(await to("firm-b")).toMatchObject({ ok: false });
    expect(await disconnect(w.deps, { firmId: "firm-a", clientId: "c1" })).toEqual({ endedAtIntuit: true });
    expect(await to("firm-b")).toEqual({ ok: true });
    expect(await to("firm-a")).toMatchObject({ ok: false });
  });

  it("access removed inside QuickBooks frees the company in the database too", async () => {
    const w = await ready();
    const kept = await w.connect("firm-a", "c1", "11");
    await keepConnection(w.deps, { firmId: "firm-a", clientId: "c1", userId: "u-firm-a" }, { ...kept, tokens: { ...kept.tokens, refreshToken: "made-up-ended" } });
    w.clock.ms += 3_600_000;
    await expect(connectionNow(w.deps, { firmId: "firm-a", clientId: "c1" })).rejects.toMatchObject({ code: "ACCESS_REVOKED" });
    expect(await keepConnection(w.deps, { firmId: "firm-b", clientId: "c1", userId: "u-firm-b" }, kept)).toEqual({ ok: true });
  });

  it("a firm can't free or take over another firm's company", async () => {
    const w = await ready();
    await keepConnection(w.deps, { firmId: "firm-a", clientId: "c1", userId: "u-firm-a" }, await w.connect("firm-a", "c1", "11"));
    await disconnect(w.deps, { firmId: "firm-b", clientId: "c1" });
    expect(await w.d.records.tx("firm-b", (x) => x("SELECT * FROM door_company_claims"))).toEqual([]);
    await expect(w.d.records.tx("firm-a", (x) => x("UPDATE door_company_claims SET client_id = 'c2'"))).rejects.toThrow(/permission denied/);
    expect((await w.d.ownerPool.query("SELECT firm_id FROM door_company_claims")).rows).toEqual([{ firm_id: "firm-a" }]);
  });
});

// Assumed by Claude:
// - The test's pool gives each transaction its own connection, so the calls stand for separate Workers.
