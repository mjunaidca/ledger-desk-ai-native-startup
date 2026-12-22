// Step 30: each client's own connection, in Postgres. The wall: the Worker's role, in firm A, reads and writes only
// firm A's connections. Made-up secrets only.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { connectionFor, connectionKey, postgresConnections, sealConnection } from "../../src/dsor/connections";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { freshLedger } from "./harness.mjs";

const read = (p: string) => readFileSync(decodeURIComponent(new URL(`../../${p}`, import.meta.url).pathname), "utf8");
const KEY = btoa(String.fromCharCode(...new Uint8Array(32).map((_, i) => 32 - i)));
const open: Array<Awaited<ReturnType<typeof freshLedger>>> = [];
afterEach(async () => { for (const d of open.splice(0)) await d.close(); });
const firm = (firmId: string) => ({ firmId, exceptionLimit: "1000.00", members: [{ userId: `u-${firmId}`, roles: ["owner" as const], kind: "human" as const }], clients: [{ clientId: "c1", adapter: "fake" as const, knownVendors: [] }], assignments: [] });

describe("each client's own connection, in Postgres", () => {
  it("firm A's worker reads only firm A's row, and can't write one in firm B's name", async () => {
    const d = await freshLedger();
    open.push(d);
    const q = (t: string, p?: unknown[]) => d.ownerPool.query(t, p).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
    await setUpDatabase(q, read, {}, { worker: `t_cw_${process.pid}`, auth: `t_ca_${process.pid}` });
    const records = postgresStore(d.records);
    await records.seed(firm("firm-a"));
    await records.seed(firm("firm-b"));
    const key = await connectionKey(KEY);
    const store = postgresConnections((f, fn) => d.records.tx(f, fn));
    await store.save(await sealConnection(key, "firm-a", "c1", "quickbooks", "made-up-token-a1"), "u-firm-a");
    await store.save(await sealConnection(key, "firm-b", "c1", "quickbooks", "made-up-token-b1"), "u-firm-b");
    expect(await connectionFor(store, key, { firmId: "firm-a", clientId: "c1" }, "quickbooks")).toEqual({ ok: true, secret: "made-up-token-a1" });
    expect(await connectionFor(store, key, { firmId: "firm-b", clientId: "c1" }, "quickbooks")).toEqual({ ok: true, secret: "made-up-token-b1" });
    // In firm A's transaction, firm B's row is not there, and a row in firm B's name is refused.
    expect(await d.records.tx("firm-a", (x) => x("SELECT count(*)::int AS n FROM door_client_connections"))).toEqual([{ n: 1 }]);
    const sealed = await sealConnection(key, "firm-b", "c1", "xero", "made-up");
    await expect(d.records.tx("firm-a", (x) => x("INSERT INTO door_client_connections (firm_id, client_id, provider, sealed, iv, made_by) VALUES ('firm-b', 'c1', 'xero', $1, $2, 'u')", [sealed.sealed, sealed.iv]))).rejects.toThrow(/row-level security/);
    await expect(d.records.tx("firm-a", (x) => x("UPDATE door_client_connections SET made_by = 'x'"))).rejects.toThrow(/permission denied/);
  });
});

// Assumed by Claude:
// - records.tx is the Worker's own transaction (the app's role, the firm set), as in the other native tests.
