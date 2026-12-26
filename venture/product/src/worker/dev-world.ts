// A development stand-in, NOT the product's storage: our own records (the door's store) and one
// made-up client's books, kept in the conversation object's storage so they survive a restart.
// The records move to Neon tables with database guards when a database is bound. The books are opened by
// the adapter each client's settings name; "fake" is one of them, and exists only here and in tests.
import { type BooksSeed, chooseAdapter, type ExportFile, fakeAdapter, nativeLedgerAdapter, spreadsheetExportAdapter } from "../dsor/adapters";
import type { RecordsConnection } from "../db/records-connection";
import type { DoorDeps } from "../dsor/door";
import { recordsStore } from "../platform/postgres-api-keys";
import { type DoorStore, memoryStore, StoreUnavailable } from "../dsor/store";
import { AdapterError, type AdapterName, type LedgerPort, type PostedEntry, type Proposal } from "../dsor/types";
import type { MonthKey, SharedAnswer } from "../month/contract";
import type { DevWorld } from "./contract";

export interface StandIn {
  store: DoorStore;
  /** True when the door's records are in Postgres, not in this conversation's own storage. */
  recordsInDatabase: boolean;
  /** The made-up books, also when a client's own are elsewhere. */
  books: LedgerPort & { posted(): PostedEntry[] };
  /** Opens a client's books by the name in its settings. */
  adapterFor: DoorDeps["adapterFor"];
}
export interface DevState extends StandIn {
  world: DevWorld;
}
export interface StandInStorage {
  load(key: string): unknown;
  save(key: string, value: unknown): void;
  /** Test-only: runs when a post is asked for, before the books are touched. */
  beforePost?(): Promise<void>;
  /** Test-only: runs once a post has landed and is saved, before the door is told. */
  afterPost(): Promise<void>;
}

/** Wraps an object so its whole state is saved after every call, before the caller carries on. */
function saving<T extends object>(target: T, save: () => void, after?: (method: string) => Promise<void>): T {
  return new Proxy(target, {
    get(t, prop, receiver) {
      const value = Reflect.get(t, prop, receiver);
      if (typeof value !== "function" || prop === "dump") return value;
      return (...args: unknown[]) => {
        const out = (value as (...a: unknown[]) => unknown).apply(t, args);
        if (!(out instanceof Promise)) return out;
        return out.then(
          async (v) => {
            save();
            await after?.(String(prop));
            return v;
          },
          (e) => {
            save();
            throw e;
          },
        );
      };
    },
  });
}

/** The firm's records and its clients' made-up books, saved through `io`. */
export function openStandIn(seeds: BooksSeed[], io: StandInStorage, records?: RecordsConnection, exports: ExportFile[] = []): StandIn {
  const store = memoryStore(io.load("store"));
  const books = saving(fakeAdapter(seeds, io.load("books")), () => io.save("books", books.dump()), async (method) => {
    if (method === "postEntry") await io.afterPost();
  });
  const { beforePost } = io;
  const made: StandIn["books"] = !beforePost ? books : new Proxy(books, {
    get: (t, prop, receiver) => (prop === "postEntry" ? async (...a: Parameters<LedgerPort["postEntry"]>) => (await beforePost(), t.postEntry(...a)) : Reflect.get(t, prop, receiver)),
  });
  return {
    // With a database connection the records live there, under its guards; nothing of them is kept here.
    store: records ? recordsStore(records) : saving(store, () => io.save("store", store.dump())),
    recordsInDatabase: !!records,
    books: made,
    adapterFor: chooseAdapter({ fake: () => made, "spreadsheet-export": () => spreadsheetExportAdapter(exports), ...ownLedger(records) }),
  };
}

/** Our own ledger is in the same database as the records, so it is there when they are. */
export const ownLedger = (records?: RecordsConnection) => (records ? { "native-postgres": () => nativeLedgerAdapter(records.ledger) } : {});

export function openDevWorld(world: DevWorld, io: StandInStorage, records?: RecordsConnection): DevState {
  return { world, ...openStandIn([world.books], io, records, world.exports) };
}

type Shared = (key: MonthKey, part: "store" | "books", op: string, args: unknown[]) => Promise<SharedAnswer>;

/**
 * The same records and books, kept by the firm's coordinator, as the month's worker sees them: what
 * the worker drafts is what the month's Workflow sends for approval. There is no call to post.
 */
export function sharedDevWorld(world: DevWorld, key: MonthKey, shared: Shared, records?: RecordsConnection): DevState {
  const over = (part: "store" | "books") => async (op: string, args: unknown[]) => {
    const a = await shared(key, part, op, args);
    if (a.ok) return a.value;
    if (a.name === "StoreUnavailable") throw new StoreUnavailable();
    if (a.name === "AdapterError") throw new AdapterError(a.code as AdapterError["code"], a.message);
    throw new Error(a.message);
  };
  const store = over("store");
  const books = over("books");
  const facade = (call: typeof store, own: Record<string, unknown>) => new Proxy({}, { get: (_t, prop) => (prop === "then" ? undefined : (String(prop) in own ? own[String(prop)] : (...args: unknown[]) => call(String(prop), args))) });
  // The coordinator opens the books by the client's settings too, so a name given here cannot pick others.
  // Nothing is posted or settled from here, so a post that is not found is never taken for one that failed.
  // Every other name asked for becomes a call, so what these books don't have is said here (step 45).
  const port = (name: AdapterName, canPost: boolean) => facade(books, { name, canPost, landsWithinMs: Number.POSITIVE_INFINITY, whichBooks: undefined, missProvesNothing: false, posted: () => [] }) as DevState["books"];
  return {
    world,
    recordsInDatabase: !!records,
    // The proposal is made here and given its ID there, because a function cannot be part of the one atomic step.
    store: records ? recordsStore(records) : (facade(store, { claimProposal: (scope: unknown, hash: unknown, make: (id: string) => Proposal) => store("claimProposal", [scope, hash, make("")]) }) as DoorStore),
    books: port("fake", true),
    adapterFor: chooseAdapter({ fake: () => port("fake", true), "spreadsheet-export": () => port("spreadsheet-export", false), ...ownLedger(records) }),
  };
}
