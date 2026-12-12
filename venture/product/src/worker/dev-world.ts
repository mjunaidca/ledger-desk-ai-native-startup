// A development stand-in, NOT the product's storage: our own records (the door's store) and one
// made-up client's books, kept in the conversation object's storage so they survive a restart.
// The real ones are Neon tables with database guards, and an adapter chosen from the client's
// settings; they replace this file when Neon is connected.
import { fakeAdapter } from "../dsor/adapters";
import { type DoorStore, memoryStore } from "../dsor/store";
import type { LedgerPort } from "../dsor/types";
import type { DevWorld } from "./contract";

export interface DevState {
  world: DevWorld;
  store: DoorStore;
  books: LedgerPort & { posted(): import("../dsor/types").PostedEntry[] };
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

export function openDevWorld(world: DevWorld, io: { load(key: string): unknown; save(key: string, value: unknown): void; afterPost(): Promise<void> }): DevState {
  const store = memoryStore(io.load("store"));
  const books = fakeAdapter([world.books], io.load("books"));
  return {
    world,
    store: saving(store, () => io.save("store", store.dump())),
    books: saving(books, () => io.save("books", books.dump()), async (method) => {
      if (method === "postEntry") await io.afterPost();
    }),
  };
}
