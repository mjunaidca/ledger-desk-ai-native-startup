// Step 32 (Codex, round 1): turning words into numbers costs money too, so the firm's stop switch and budget come first.
import { expect, it, vi } from "vitest";
import type { SpendDesk } from "../src/search/check-model";
import { countedEmbedder } from "../src/search/embed-spend";
import type { UsageIn } from "../src/usage/usage";

function setUp(over: { may?: Awaited<ReturnType<SpendDesk["mayStart"]>>; recordFails?: boolean } = {}) {
  const order: string[] = [];
  const kept: UsageIn[] = [];
  const spend: SpendDesk = {
    mayStart: async () => { order.push("may"); return over.may ?? { ok: true }; },
    recordUsage: async (_f, u) => { order.push("count"); if (over.recordFails) throw new Error("coordinator"); kept.push(u); return { allowed: true, month: "2026-12" }; },
  };
  const inner = { model: "@cf/baai/bge-m3", threshold: 0.45, embed: async (t: string[]) => { order.push("call"); return t.map(() => [1]); } };
  const e = countedEmbedder(inner, { spend, firmId: "firm-a", job: { correlationId: "doc-1", jobKind: "document_ingest", clientId: "client-1" }, now: () => new Date("2026-12-22T09:00:00Z") });
  return { order, kept, e };
}
it("asks whether the firm may spend, counts the cost, then calls", async () => {
  const s = setUp();
  expect(await s.e.embed(["a".repeat(200_000)])).toEqual([[1]]);
  expect(s.order).toEqual(["may", "count", "call"]);
  // 100,000 tokens at $0.012 per million: 1,200 millionths of a dollar.
  expect(s.kept[0]!.calls).toEqual([expect.objectContaining({ correlationId: "doc-1", worker: "search", workerVersion: 1, jobKind: "document_ingest", clientId: "client-1", model: "@cf/baai/bge-m3", tokensIn: 100_000, costMicros: "1200", activity: "embed" })]);
});
it("the smallest question still costs something", async () => {
  const s = setUp();
  await s.e.embed(["fuel?"]);
  expect(s.kept[0]!.calls[0]!.costMicros).toBe("1");
});
it.each(["stopped" as const, "over_budget" as const])("a firm that is %s: nothing is sent", async (reason) => {
  const s = setUp({ may: { ok: false, reason } });
  await expect(s.e.embed(["fuel?"])).rejects.toThrow();
  expect(s.order).toEqual(["may"]);
});
it("a cost that could not be counted does not stop the work", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  expect(await setUp({ recordFails: true }).e.embed(["fuel?"])).toEqual([[1]]);
  // The line that says so names the kind of error.
  expect(warn.mock.calls.flat().join(" ")).toMatch(/"event":"usage_not_counted".*"error":"Error"/);
  warn.mockRestore();
});
