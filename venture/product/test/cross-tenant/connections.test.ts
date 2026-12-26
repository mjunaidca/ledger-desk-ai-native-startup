// Step 30, the cross-tenant suite: each client's own connection (src/dsor/connections.ts). A worker for firm A, client
// one, gets only that client's secret: never firm B's, never client two's, and never a secret copied from one row
// into another. Made-up secrets only.
import { describe, expect, it } from "vitest";
import { type ConnectionStore, connectionFor, connectionKey, type SealedConnection, sealConnection } from "../../src/dsor/connections";

const KEY = btoa(String.fromCharCode(...new Uint8Array(32).map((_, i) => i + 1)));
function store(rows: SealedConnection[]): ConnectionStore {
  return {
    // As the wall does: a firm's transaction sees only its own rows.
    find: async (firmId, clientId, provider) => rows.find((r) => r.firmId === firmId && r.clientId === clientId && r.provider === provider) ?? null,
    save: async (row) => void rows.push(row),
    remove: async () => undefined,
  };
}

describe("each client's own connection", () => {
  it("a worker for firm A's client one opens client one's secret, and nothing else", async () => {
    const key = await connectionKey(KEY);
    const rows = [
      await sealConnection(key, "firm-a", "c1", "quickbooks", "made-up-token-a1"),
      await sealConnection(key, "firm-a", "c2", "quickbooks", "made-up-token-a2"),
      await sealConnection(key, "firm-b", "c1", "quickbooks", "made-up-token-b1"),
    ];
    const s = store(rows);
    expect(await connectionFor(s, key, { firmId: "firm-a", clientId: "c1" }, "quickbooks")).toEqual({ ok: true, secret: "made-up-token-a1" });
    expect(await connectionFor(s, key, { firmId: "firm-b", clientId: "c1" }, "quickbooks")).toEqual({ ok: true, secret: "made-up-token-b1" });
    expect(await connectionFor(s, key, { firmId: "firm-a", clientId: null }, "quickbooks")).toEqual({ ok: false, reason: "not_assigned" });
    expect(await connectionFor(s, key, { firmId: "firm-a", clientId: "c3" }, "quickbooks")).toEqual({ ok: false, reason: "no_connection" });
    expect(await connectionFor(s, key, { firmId: "firm-a", clientId: "c1" }, "xero")).toEqual({ ok: false, reason: "no_connection" });
  });

  it("firm B's sealed secret, copied into firm A's row, does not open", async () => {
    const key = await connectionKey(KEY);
    const b = await sealConnection(key, "firm-b", "c1", "quickbooks", "made-up-token-b1");
    const copied = { ...b, firmId: "firm-a" };
    expect(await connectionFor(store([copied]), key, { firmId: "firm-a", clientId: "c1" }, "quickbooks")).toEqual({ ok: false, reason: "does_not_open" });
    // Nor client two's into client one's, in the same firm.
    const two = await sealConnection(key, "firm-a", "c2", "quickbooks", "made-up-token-a2");
    expect(await connectionFor(store([{ ...two, clientId: "c1" }]), key, { firmId: "firm-a", clientId: "c1" }, "quickbooks")).toEqual({ ok: false, reason: "does_not_open" });
  });

  it("a store that hands back another firm's row is not believed", async () => {
    const key = await connectionKey(KEY);
    const b = await sealConnection(key, "firm-b", "c1", "quickbooks", "made-up-token-b1");
    const leaky: ConnectionStore = { find: async () => b, save: async () => undefined, remove: async () => undefined };
    expect(await connectionFor(leaky, key, { firmId: "firm-a", clientId: "c1" }, "quickbooks")).toEqual({ ok: false, reason: "does_not_open" });
  });

  it("with no key set, nothing opens, and it says why", async () => {
    await expect(connectionKey(undefined)).rejects.toThrow("CONNECTIONS_KEY is not set");
    await expect(connectionKey(btoa("short"))).rejects.toThrow("32 bytes");
  });
});

// Assumed by Claude:
// - The database's own wall for these rows is tested in test/native/connections.node.ts.
