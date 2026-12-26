// Step 30: a client's own connection to an outside system, used by a worker on that client's behalf. It is found from
// the assignment the worker was given (its firm and client, set by the coordinator, never by input or the model), and
// its secret opens only for that same firm, client and system: the seal binds all three (AES-GCM's extra data).
// Nothing uses one yet: step 45's QuickBooks adapter is the first. The rule and its tests come first.
import type { Assignment } from "../platform/types";

export interface SealedConnection { firmId: string; clientId: string; provider: string; sealed: Uint8Array; iv: Uint8Array }
export interface ConnectionStore {
  /** The row for this firm, client and system, read inside the firm's wall. */
  find(firmId: string, clientId: string, provider: string): Promise<SealedConnection | null>;
  save(row: SealedConnection, madeBy: string): Promise<void>;
  remove(firmId: string, clientId: string, provider: string): Promise<void>;
}

const bound = (firmId: string, clientId: string, provider: string) => new TextEncoder().encode(`ledger-desk/connection/v1|${firmId}|${clientId}|${provider}`);

/** The key, from the Worker's secret CONNECTIONS_KEY (32 bytes, base64). Never from a file or the database. */
export async function connectionKey(secret: string | undefined): Promise<CryptoKey> {
  if (!secret) throw new Error("CONNECTIONS_KEY is not set, so no client's connection can be opened or saved.");
  const raw = Uint8Array.from(atob(secret), (c) => c.charCodeAt(0));
  if (raw.length !== 32) throw new Error("CONNECTIONS_KEY must be 32 bytes, in base64.");
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function sealConnection(key: CryptoKey, firmId: string, clientId: string, provider: string, secret: string): Promise<SealedConnection> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: bound(firmId, clientId, provider) }, key, new TextEncoder().encode(secret)));
  return { firmId, clientId, provider, sealed, iv };
}

export type Opened = { ok: true; secret: string } | { ok: false; reason: "not_assigned" | "no_connection" | "does_not_open" };

/**
 * The secret a worker may use for its assignment's client, or why not. The firm and client are the assignment's;
 * the row found must say the same, and the seal must open for that same firm, client and system.
 */
export async function connectionFor(store: ConnectionStore, key: CryptoKey, a: Pick<Assignment, "firmId" | "clientId">, provider: string): Promise<Opened> {
  if (!a.clientId) return { ok: false, reason: "not_assigned" };
  const row = await store.find(a.firmId, a.clientId, provider);
  if (!row) return { ok: false, reason: "no_connection" };
  if (row.firmId !== a.firmId || row.clientId !== a.clientId || row.provider !== provider) return { ok: false, reason: "does_not_open" };
  try {
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: row.iv, additionalData: bound(a.firmId, a.clientId, provider) }, key, row.sealed);
    return { ok: true, secret: new TextDecoder().decode(plain) };
  } catch {
    return { ok: false, reason: "does_not_open" };
  }
}

/** The store in Postgres, inside the firm's wall (the firm from the assignment, set per transaction). */
export function postgresConnections(tx: <T>(firmId: string, fn: (q: (t: string, p?: unknown[]) => Promise<Array<Record<string, unknown>>>) => Promise<T>) => Promise<T>): ConnectionStore {
  const bytes = (v: unknown) => (v instanceof Uint8Array ? v : new Uint8Array(v as ArrayBuffer));
  return {
    find: (firmId, clientId, provider) => tx(firmId, async (q) => {
      const r = (await q("SELECT firm_id, client_id, provider, sealed, iv FROM door_client_connections WHERE client_id = $1 AND provider = $2", [clientId, provider]))[0];
      return r ? { firmId: String(r.firm_id), clientId: String(r.client_id), provider: String(r.provider), sealed: bytes(r.sealed), iv: bytes(r.iv) } : null;
    }),
    save: (row, madeBy) => tx(row.firmId, async (q) => {
      await q("DELETE FROM door_client_connections WHERE client_id = $1 AND provider = $2", [row.clientId, row.provider]);
      await q("INSERT INTO door_client_connections (firm_id, client_id, provider, sealed, iv, made_by) VALUES ($1, $2, $3, $4, $5, $6)", [row.firmId, row.clientId, row.provider, row.sealed, row.iv, madeBy]);
    }),
    remove: (firmId, clientId, provider) => tx(firmId, async (q) => void (await q("DELETE FROM door_client_connections WHERE client_id = $1 AND provider = $2", [clientId, provider]))),
  };
}

// Assumed by Claude:
// - One key for every firm's seals, held as a Worker secret. A key per firm would limit what one leaked key opens; the
//   seal's bound firm and client already stop a copied secret opening elsewhere. Step 45 decides when a real one exists.
