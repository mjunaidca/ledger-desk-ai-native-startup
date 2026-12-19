// Step 26 (19 December 2026, the founder's "Fix now; stay Free, park 4"): Better Auth is built once per copy of the
// Worker and kept, not built again on every request. Measured in Node against a local Postgres that day, rebuilding it
// (its schemas, router and plugins, and the OAuth plugin's seed lookup) was about half of an everyday call's CPU, and
// the Workers Free plan allows 10 ms a request.
//
// What makes keeping it safe: a Worker request may not use another request's connection, and one request must never
// send its queries down another's. So the kept Better Auth holds no connection. Its database is `requestPool`, which
// hands each connection request to the pool of the request it runs in (AsyncLocalStorage), and refuses outside a
// request rather than borrow one. Each request still opens and ends its own pool (src/app.ts).
import { AsyncLocalStorage } from "node:async_hooks";

export interface RequestScope<S> {
  /** Runs `fn` as one request, with `store` as that request's own. Work it leaves for later keeps the same store. */
  run<T>(store: S, fn: () => Promise<T>): Promise<T>;
  /** The current request's store. Outside a request it throws: there is no other request's to fall back on. */
  current(): S;
}

export function requestScope<S>(what: string): RequestScope<S> {
  const als = new AsyncLocalStorage<S>();
  return {
    run: (store, fn) => als.run(store, fn),
    current: () => {
      const store = als.getStore();
      if (store === undefined) throw new Error(`${what} was used outside a request. Nothing was done.`);
      return store;
    },
  };
}

/**
 * A pool for the kept Better Auth, which takes a pg Pool (anything with `connect`, src/db/auth-connection.ts). Each
 * `connect` is the current request's own pool's; `end` ends nothing, because each request ends its own.
 */
export function requestPool<S>(scope: RequestScope<S>, poolOf: (store: S) => { connect(): Promise<unknown> }) {
  return {
    connect: async () => poolOf(scope.current()).connect(),
    end: async () => undefined,
  };
}

type Entry<T> = { key: string; value: T; state: "pending" | "ready" | "failed"; settled: Promise<void> };
const stateOf = <T>(e: Entry<T>): Entry<T>["state"] => e.state;

/**
 * One kept value per copy of the Worker. It is built again when its settings (the key) change, when its setup failed,
 * and when its setup has not finished within `waitMs`: on Workers, a promise whose request was cancelled never
 * settles, and no request should wait on it for ever. A new one is set up inside the request that builds it.
 */
export function keptOne<T>(o: { ready: (value: T) => Promise<unknown>; waitMs: number }) {
  let kept: Entry<T> | undefined;
  let builds = 0;

  const within = async (p: Promise<void>): Promise<boolean> => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const late = new Promise<boolean>((r) => { timer = setTimeout(() => r(false), o.waitMs); });
    try {
      return await Promise.race([p.then(() => true), late]);
    } finally {
      clearTimeout(timer);
    }
  };

  const make = (key: string, build: () => T): Entry<T> => {
    builds += 1;
    const value = build();
    const entry: Entry<T> = { key, value, state: "pending", settled: Promise.resolve() };
    entry.settled = Promise.resolve(o.ready(value)).then(
      () => { entry.state = "ready"; },
      () => {
        entry.state = "failed";
        if (kept === entry) kept = undefined;
      },
    );
    kept = entry;
    return entry;
  };

  return {
    async get(key: string, build: () => T): Promise<T> {
      const have = kept;
      if (have && have.key === key) {
        if (have.state === "ready") return have.value;
        // Read again after the wait: the setup may have finished, or failed, meanwhile.
        if (have.state === "pending" && (await within(have.settled)) && stateOf(have) === "ready") return have.value;
        if (kept === have) kept = undefined;
      }
      const made = make(key, build);
      // Its setup's own I/O happens here, in this request, which is still running.
      await within(made.settled);
      return made.value;
    },
    /** How many have been built in this copy of the Worker (for the tests and the logs). */
    builds: () => builds,
  };
}

// Assumed by Claude:
// - Better Auth's own in-memory caches hold no person's or firm's data across requests: checked in the installed
//   packages on 19 December 2026 (OAuth resources and `cachedTrustedClients`, neither configured here; the
//   organization plugin's role cache is per request).
// - A setup that has not finished in `waitMs` is replaced; if it finishes later, the replacement is kept anyway.
