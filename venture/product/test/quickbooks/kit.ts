// What the QuickBooks tests share: our fake QuickBooks, and connections kept in memory the way the database keeps them.
import { type BooksSeed } from "../../src/dsor/adapters";
import { quickbooksOnlineAdapter } from "../../src/dsor/adapters/quickbooks-online";
import { SANDBOX, type QuickbooksDeps } from "../../src/dsor/adapters/quickbooks/api";
import { companyKey, type ConnectionTurns, type Kept, PROVIDER } from "../../src/dsor/adapters/quickbooks/connection";
import { type ConnectionStore, connectionKey, type SealedConnection, sealConnection } from "../../src/dsor/connections";
import type { CompanyClaims } from "../../src/dsor/one-firm";
import type { BooksRef, LedgerPort } from "../../src/dsor/types";
import { FakeQuickbooks } from "./fake-quickbooks";

export const APP = { clientId: "made-up-app", clientSecret: "made-up-app-word", redirectUri: "https://ledger-desk.test/connect/quickbooks/back" };
export const TEST_KEY = () => connectionKey(btoa(String.fromCharCode(...new Uint8Array(32).map((_, i) => i + 7))));

/** One row per firm, client and system, and one holder per company. Turns are a queue for each client. */
export function memoryTurns(): ConnectionTurns & { rows: Map<string, SealedConnection>; claims: CompanyClaims; failSaves: boolean } {
  const rows = new Map<string, SealedConnection>();
  const queues = new Map<string, Promise<unknown>>();
  const holders = new Map<string, { firmId: string; clientId: string }>();
  const id = (f: string, c: string, p: string) => `${f}/${c}/${p}`;
  const self = {
    rows, failSaves: false,
    store: {
      find: async (f, c, p) => rows.get(id(f, c, p)) ?? null,
      save: async (r) => { if (self.failSaves) throw new Error("made-up database failure"); rows.set(id(r.firmId, r.clientId, r.provider), r); },
      remove: async (f, c, p) => void rows.delete(id(f, c, p)),
    } as ConnectionStore,
    claims: {
      take: async (firmId, clientId, company) => {
        const h = holders.get(company);
        if (!h) holders.set(company, { firmId, clientId });
        return !h || (h.firmId === firmId && h.clientId === clientId) ? "ours" : h.firmId === firmId ? "other_client" : "other_firm";
      },
      giveBack: async (firmId, clientId, provider, except) => {
        for (const [company, h] of holders) if (h.firmId === firmId && h.clientId === clientId && company.startsWith(`${provider}:`) && company !== except) holders.delete(company);
      },
    } as CompanyClaims,
    inTurn<T>(b: BooksRef, work: (s: ConnectionStore, c: CompanyClaims) => Promise<T>): Promise<T> {
      const k = `${b.firmId}/${b.clientId}`;
      const run = () => work(self.store, self.claims);
      const next = (queues.get(k) ?? Promise.resolve()).then(run, run);
      queues.set(k, next.catch(() => undefined));
      return next;
    },
  };
  return self;
}

export interface QuickbooksWorld { qb: FakeQuickbooks; port: LedgerPort; deps: QuickbooksDeps; turns: ReturnType<typeof memoryTurns>; realmOf(b: BooksRef): string; clock: { ms: number } }

/** Each client's books become one made-up QuickBooks company, connected for that client alone. */
export async function quickbooksWorld(seeds: BooksSeed[]): Promise<QuickbooksWorld> {
  const clock = { ms: Date.parse("2026-12-05T09:00:00Z") };
  const qb = new FakeQuickbooks(() => clock.ms);
  const turns = memoryTurns();
  const key = await TEST_KEY();
  const realms = new Map<string, string>();
  const deps: QuickbooksDeps = { turns, key, app: APP, fetch: qb.fetch, now: () => clock.ms, baseUrl: SANDBOX, sleep: async (ms) => void (clock.ms += ms), nextCall: new Map() };
  for (const [i, seed] of seeds.entries()) {
    const realmId = `90000${i + 1}`;
    const c = qb.addCompany(seed, realmId);
    realms.set(`${seed.books.firmId}/${seed.books.clientId}`, realmId);
    const kept: Kept = { v: 1, company: { realmId, name: c.name, createdAt: c.createdAt }, tokens: qb.grant(realmId) };
    await turns.claims.take(seed.books.firmId, seed.books.clientId, await companyKey(SANDBOX, realmId), "test");
    await turns.store.save(await sealConnection(key, seed.books.firmId, seed.books.clientId, PROVIDER, JSON.stringify(kept)), "test");
  }
  return { qb, port: quickbooksOnlineAdapter(deps), deps, turns, clock, realmOf: (b) => realms.get(`${b.firmId}/${b.clientId}`)! };
}

// Assumed by Claude: None.
