// Step 29: a firm's own software calls us with a company key (docs/platform-policy.md section 5). The key is shown once
// and kept only as a hash. Which firm, clients and scope a call has comes from the key's row, never from the call.
import { type Action, CAN, type FirmRole, hasRole, may } from "../auth/roles";
import type { Caller } from "../dsor/types";

/** What a key may be. It never approves, signs, invites or runs the firm. */
export const KEY_SCOPES = ["viewer", "preparer"] as const satisfies readonly FirmRole[];
export type KeyScope = (typeof KEY_SCOPES)[number];

export interface KeyRow {
  id: string;
  firmId: string;
  name: string;
  hash: string;
  scope: KeyScope;
  clientIds: string[];
  /** The owner who made it. */
  madeBy: string;
  revoked: boolean;
}
/** What the owner's page shows: never the hash. */
export type KeyShown = Pick<KeyRow, "id" | "name" | "scope" | "clientIds"> & { cancelled: boolean };
export interface KeyStore {
  /** False when a client named is not the firm's: then nothing is kept. */
  add(row: KeyRow): Promise<boolean>;
  list(firmId: string): Promise<KeyShown[]>;
  byHash(hash: string): Promise<KeyRow | null>;
  /** Only within the firm. False when that firm has no such live key. */
  revoke(firmId: string, id: string, by: string): Promise<boolean>;
  /** Counts one call in this minute and returns how many there are now. */
  count(firmId: string, id: string, minute: number): Promise<number>;
}
/** The key behind one call, read from its row. */
export interface KeyUse {
  keyId: string;
  firmId: string;
  name: string;
  scope: KeyScope;
  clientIds: string[];
}
export type KeyCheck = ({ ok: true } & KeyUse) | { ok: false; status: 401 | 403 | 429; reason: string };

const KEY = /^ldk_[0-9a-f]{64}$/;
const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
export async function hashKey(key: string): Promise<string> {
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key))));
}

export type ApiKeys = ReturnType<typeof apiKeys>;
export function apiKeys(store: KeyStore, now: () => number, perMinute: number) {
  return {
    async create(by: Caller, ask: { name: string; scope: FirmRole; clientIds: string[] }): Promise<{ ok: true; id: string; key: string } | { ok: false; reason: string }> {
      if (by.kind !== "human" || !hasRole(by.roles, "owner")) return { ok: false, reason: "Only the firm's owner makes a key." };
      const scope = KEY_SCOPES.find((s) => s === ask.scope);
      if (!scope) return { ok: false, reason: "A key may read (viewer) or prepare (preparer), and nothing more." };
      const name = ask.name.trim();
      if (!name || name.length > 80) return { ok: false, reason: "Give the key a name of up to 80 letters." };
      if (!ask.clientIds.length) return { ok: false, reason: "Name at least one client the key is for." };
      const id = crypto.randomUUID();
      const key = `ldk_${hex(crypto.getRandomValues(new Uint8Array(32)))}`;
      const kept = await store.add({ id, firmId: by.firmId, name, hash: await hashKey(key), scope, clientIds: [...new Set(ask.clientIds)], madeBy: by.userId, revoked: false });
      return kept ? { ok: true, id, key } : { ok: false, reason: "One of these clients is not your firm's. No key was made." };
    },
    /** For the approval page, which names the key an entry came through. */
    names: async (firmId: string) => (await store.list(firmId)).map((k) => ({ id: k.id, name: k.name })),
    async list(by: Caller): Promise<KeyShown[]> {
      return by.kind === "human" && hasRole(by.roles, "owner") ? store.list(by.firmId) : [];
    },
    async revoke(by: Caller, id: string): Promise<boolean> {
      return by.kind === "human" && hasRole(by.roles, "owner") && store.revoke(by.firmId, id, by.userId);
    },
    /** Read again on every call, so a cancelled key stops at once. `about` is what the call names. */
    async check(key: string, about: { firmId?: string; clientId?: string; tool: string }): Promise<KeyCheck> {
      const row = KEY.test(key) ? await store.byHash(await hashKey(key)) : null;
      if (!row || row.revoked) return { ok: false, status: 401, reason: "This key is not known, or was cancelled." };
      if ((await store.count(row.firmId, row.id, Math.floor(now() / 60_000))) > perMinute) return { ok: false, status: 429, reason: "Too many calls this minute. Wait and try again." };
      if (about.firmId !== undefined && about.firmId !== row.firmId) return { ok: false, status: 403, reason: "This key is not for that firm." };
      if (about.clientId !== undefined && !row.clientIds.includes(about.clientId)) return { ok: false, status: 403, reason: "This key is not for that client." };
      if (!Object.hasOwn(CAN, about.tool) || !may([row.scope], about.tool as Action)) return { ok: false, status: 403, reason: "This key may not do that." };
      return { ok: true, keyId: row.id, firmId: row.firmId, name: row.name, scope: row.scope, clientIds: [...row.clientIds] };
    },
  };
}

export function memoryApiKeys(now: () => number, perMinute: number) {
  const rows: KeyRow[] = [];
  const counts = new Map<string, number>();
  return {
    ...apiKeys({
      add: async (r) => rows.push(r) > 0,
      list: async (firmId) => rows.filter((r) => r.firmId === firmId).map((r) => ({ id: r.id, name: r.name, scope: r.scope, clientIds: r.clientIds, cancelled: r.revoked })),
      byHash: async (h) => rows.find((r) => r.hash === h) ?? null,
      revoke: async (firmId, id) => {
        const r = rows.find((x) => x.firmId === firmId && x.id === id && !x.revoked);
        if (r) r.revoked = true;
        return Boolean(r);
      },
      count: async (_firmId, id, minute) => {
        const n = (counts.get(`${id}:${minute}`) ?? 0) + 1;
        counts.set(`${id}:${minute}`, n);
        return n;
      },
    }, now, perMinute),
    rows: () => rows,
  };
}

// Assumed by Claude:
// - A key is 256 random bits, so a plain SHA-256 is enough to keep it; a slow hash is for passwords people choose.
// - The rate is counted by calendar minute, before the other checks, so a wrong call also counts.
