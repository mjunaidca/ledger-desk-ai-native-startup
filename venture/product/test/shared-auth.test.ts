// Step 26 (19 December 2026, the founder's "Fix now; stay Free, park 4"): Better Auth is built once per copy of the
// Worker, not on every request. Written before src/auth/shared-auth.ts. Runs in the Workers runtime, because what
// matters is how AsyncLocalStorage behaves there.
//
// The guard: a kept Better Auth never holds a connection. Each query goes to the connection of the request it runs
// in, two requests at once never swap, and outside a request it refuses rather than borrow one.
import { describe, expect, it } from "vitest";
import { keptOne, requestPool, requestScope } from "../src/auth/shared-auth";

/** A made-up pool that notes which request each connection was asked for. */
const fakePool = (name: string, log: string[]) => ({
  connect: async () => {
    log.push(name);
    return { query: async () => ({ rows: [] }), release: () => undefined };
  },
});
const tick = () => new Promise((r) => setTimeout(r, 1));

describe("the kept sign-in's connection is always the current request's own", () => {
  it("each request's queries go to its own pool, even with two requests running at once", async () => {
    const scope = requestScope<{ pool: ReturnType<typeof fakePool> }>("Sign-in's database");
    const shared = requestPool(scope, (s) => s.pool);
    const log: string[] = [];
    const request = (name: string) =>
      scope.run({ pool: fakePool(name, log) }, async () => {
        for (let i = 0; i < 3; i++) {
          await shared.connect();
          await tick(); // the other request runs in between
        }
      });
    await Promise.all([request("A"), request("B")]);
    expect(log.filter((n) => n === "A")).toHaveLength(3);
    expect(log.filter((n) => n === "B")).toHaveLength(3);
    // They really did run at once: the log is not all of A and then all of B.
    expect(log.join("")).not.toBe("AAABBB");
  });
  it("work a request leaves for later still uses that request's pool", async () => {
    const scope = requestScope<{ pool: ReturnType<typeof fakePool> }>("Sign-in's database");
    const shared = requestPool(scope, (s) => s.pool);
    const log: string[] = [];
    let later: Promise<unknown> = Promise.resolve();
    await scope.run({ pool: fakePool("A", log) }, async () => {
      later = tick().then(() => shared.connect());
    });
    await scope.run({ pool: fakePool("B", log) }, async () => shared.connect());
    await later;
    expect(log.sort()).toEqual(["A", "B"]);
  });
  it("outside any request it refuses, and borrows no other request's connection", async () => {
    const scope = requestScope<{ pool: ReturnType<typeof fakePool> }>("Sign-in's database");
    const shared = requestPool(scope, (s) => s.pool);
    const log: string[] = [];
    await scope.run({ pool: fakePool("A", log) }, async () => shared.connect());
    await expect(shared.connect()).rejects.toThrow("Sign-in's database was used outside a request. Nothing was done.");
    expect(log).toEqual(["A"]);
  });
  it("ending the kept pool ends no request's own", async () => {
    const scope = requestScope<{ pool: { connect(): Promise<unknown>; end(): Promise<void> } }>("Sign-in's database");
    let ended = 0;
    const shared = requestPool(scope, (s) => s.pool);
    await scope.run({ pool: { connect: async () => ({}), end: async () => void ended++ } }, async () => shared.end());
    expect(ended).toBe(0);
  });
});

describe("one kept sign-in per copy of the Worker", () => {
  const made = (ready: Promise<unknown> = Promise.resolve()) => ({ ready });
  it("many requests with the same settings build it once", async () => {
    const kept = keptOne<{ ready: Promise<unknown> }>({ ready: (v) => v.ready, waitMs: 50 });
    const first = await kept.get("settings-1", () => made());
    for (let i = 0; i < 5; i++) expect(await kept.get("settings-1", () => made())).toBe(first);
    expect(kept.builds()).toBe(1);
  });
  it("other settings (a new owner list, say) build a new one", async () => {
    const kept = keptOne<{ ready: Promise<unknown> }>({ ready: (v) => v.ready, waitMs: 50 });
    const a = await kept.get("owners: a", () => made());
    const b = await kept.get("owners: a, b", () => made());
    expect(b).not.toBe(a);
    expect(kept.builds()).toBe(2);
  });
  it("one whose setup failed is not kept: the next request builds again", async () => {
    const kept = keptOne<{ ready: Promise<unknown> }>({ ready: (v) => v.ready, waitMs: 50 });
    const broken = made(Promise.reject(new Error("no database")));
    broken.ready.catch(() => undefined);
    await kept.get("settings-1", () => broken);
    await tick();
    const next = await kept.get("settings-1", () => made());
    expect(next).not.toBe(broken);
    expect(kept.builds()).toBe(2);
  });
  it("one whose setup never finishes (its request was cancelled) is replaced after the wait, not waited on for ever", async () => {
    const kept = keptOne<{ ready: Promise<unknown> }>({ ready: (v) => v.ready, waitMs: 20 });
    const stuck = made(new Promise(() => undefined));
    expect(await kept.get("settings-1", () => stuck)).toBe(stuck);
    const next = await kept.get("settings-1", () => made());
    expect(next).not.toBe(stuck);
    expect(kept.builds()).toBe(2);
  });
});
