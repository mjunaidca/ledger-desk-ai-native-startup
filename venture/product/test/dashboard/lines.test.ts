// The status board's extra lines (25 December 2026): never more than three at once, a line is used by one client at a time,
// a failed read gives its line back, and one client that could not be read is said on its own row while the others show.
import { describe, expect, it } from "vitest";
import { buildDashboard, type Reads } from "../../src/dashboard/build";
import { notReached } from "../../src/db/records-connection";
import { StoreUnavailable } from "../../src/dsor/store";
import { MOST_LINES, sharedLines } from "../../src/mcp/lines";
import type { ToolResult } from "../../src/tools/index";

const wait = (ms = 2) => new Promise((r) => setTimeout(r, ms));
function counted() {
  let opened = 0;
  const share = sharedLines("line 1", () => { opened += 1; return `line ${opened + 1}`; });
  return { share, opened: () => opened };
}

describe("sharing lines", () => {
  it("runs at most three at once, each line with one client, and every client is done", async () => {
    const { share, opened } = counted();
    const busy = new Set<string>();
    let most = 0;
    const done = await Promise.all(Array.from({ length: 10 }, (_, i) => share(async (line) => {
      expect(busy.has(line)).toBe(false);
      busy.add(line);
      most = Math.max(most, busy.size);
      await wait();
      busy.delete(line);
      return i;
    })));
    expect(done).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect([MOST_LINES, most, opened()]).toEqual([3, 3, 2]);
  });
  it("opens no second line for one client after another", async () => {
    const { share, opened } = counted();
    for (let i = 0; i < 4; i++) await share(() => wait(0));
    expect(opened()).toBe(0);
  });
  it("gives the line back when the work fails, so those waiting still run", async () => {
    const { share } = counted();
    const all = await Promise.allSettled(Array.from({ length: 8 }, (_, i) => share(async () => { await wait(); if (i < 3) throw new StoreUnavailable(); return i; })));
    expect(all.map((r) => r.status)).toEqual([...Array(3).fill("rejected"), ...Array(5).fill("fulfilled")]);
  });
  it("puts a lost extra line aside, does its work again over another, and opens no line in its place", async () => {
    let opened = 0;
    const tried: string[] = [];
    const share = sharedLines("own", () => `extra ${++opened}`, (e) => e instanceof StoreUnavailable);
    const all = await Promise.all(Array.from({ length: 8 }, (_, i) => share(async (line) => { tried.push(line); if (line === "extra 1") throw new StoreUnavailable(); await wait(); return i; })));
    expect(all).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect([opened, tried.filter((l) => l === "extra 1").length]).toEqual([2, 1]);
  });
  it("when the request's own line is lost too, the work fails and is not tried for ever", async () => {
    let tries = 0;
    const share = sharedLines("own", () => "extra", (e) => e instanceof StoreUnavailable);
    const all = await Promise.allSettled([1, 2, 3, 4].map(() => share(async () => { tries += 1; throw new StoreUnavailable(); })));
    expect(all.map((r) => r.status)).toEqual(Array(4).fill("rejected"));
    expect(tries).toBe(6);
  });
  it("with nothing to open, clients take turns on the one line", async () => {
    let now = 0, most = 0;
    const share = sharedLines("only", undefined);
    await Promise.all([1, 2, 3].map(() => share(async () => { most = Math.max(most, ++now); await wait(); now -= 1; })));
    expect(most).toBe(1);
  });
});

describe("a full pool is the database not reached", () => {
  it("knows Hyperdrive's words for it, and still not a refused statement", () => {
    expect(notReached(new Error("Failed to acquire a connection from the pool."))).toBe(true);
    expect(notReached(Object.assign(new Error("permission denied for table door_decisions"), { code: "42501" }))).toBe(false);
  });
});

describe("one of three reads fails", () => {
  const counts = { questions: 0, waiting: 1, breaks: 0, untouched: 0, toSign: 0, unsure: 0 };
  const good = (clientId: string) => ({ text: "", facts: [], month: { view: "month", clientId, month: "2026-11", stage: "entries wait", counts, entries: [], questions: [], breaks: [], untouched: [], links: 0, totalsOnly: false, roles: ["reviewer"] } }) as unknown as ToolResult;
  const reads = (over: Partial<Reads>): Reads => ({ month: async (c) => good(c), figure: async () => { throw new Error("not asked"); }, job: async () => null, now: () => new Date(0), ...over });
  const board = (r: Reads, part: "status_board" | "action_list" = "status_board") => buildDashboard([{ part, show: part === "status_board" ? "month_progress" : "open_items", month: "2026-11", clients: null, on: ["a", "b", "c"], more: 0 } as never], r);
  const fails = (on: string, e: Error) => async (c: string) => { if (c === on) throw e; return good(c); };

  it("says so on that client's row, first, and shows the other two", async () => {
    const rows = ((await board(reads({ month: fails("b", new StoreUnavailable()) }))).parts[0] as any).rows;
    expect(rows.map((r: any) => [r.clientId, r.counts?.waiting ?? null, Boolean(r.problem)])).toEqual([["b", null, true], ["a", 1, false], ["c", 1, false]]);
    expect(rows[0].problem).toContain("could not be reached");
  });
  it("a job that could not be read is a problem, never 'not started'", async () => {
    const rows = ((await board(reads({ job: async (c) => { if (c === "c") throw new StoreUnavailable(); return null; } }))).parts[0] as any).rows;
    expect(rows[0]).toMatchObject({ clientId: "c", stage: null, counts: null });
    expect(rows[0].problem).toContain("could not be reached");
  });
  it("the list of open items leaves it out of the total and says so", async () => {
    const part = (await board(reads({ month: fails("b", new StoreUnavailable()) }), "action_list")).parts[0] as any;
    expect(part).toMatchObject({ total: 2, whole: false });
    expect(part.notes.join(" ")).toContain("b could not be read");
  });
  it("any other failure is not hidden", async () => {
    await expect(board(reads({ month: fails("b", new Error("a bug")) }))).rejects.toThrow("a bug");
  });
});

// Assumed by Claude: None.
