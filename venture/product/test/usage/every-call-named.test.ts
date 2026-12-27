// Step 36's gap: 46 of December's 58 model calls on production carried no worker's name. Fourteen are older than the name;
// 32 were the search's, repaired earlier on 27 December 2026. This holds it for every call: the weekly learning's calls,
// which nobody had seen because none was made on production, lacked it too. Made-up answers; no model is called.
import { env } from "cloudflare:test";
import { afterEach, describe, expect, it, vi } from "vitest";
import { learningModel } from "../../src/learning/model";
import { sorterIn } from "../../src/operations/model";
import { MODEL_REGISTRY } from "../../src/platform/models";
import { checkThroughGateway } from "../../src/search/check-model";
import { countedEmbedder } from "../../src/search/embed-spend";
import type { CallIn, UsageBatch, UsageIn } from "../../src/usage/usage";
import { loaded } from "../month-kit";

afterEach(() => void vi.restoreAllMocks());
const now = () => new Date("2026-12-27T23:00:00Z");
/** A firm's coordinator that keeps what it is told. */
function desk() {
  const kept: CallIn[] = [];
  return { kept, mayStart: async () => ({ ok: true as const }), recordUsage: async (_f: string, u: UsageIn) => { kept.push(...u.calls); return { allowed: true, month: "2026-12" }; } };
}
const answering = (text: string) => ({ fetch: async () => Response.json({ id: "msg_1", stop_reason: "end_turn", content: [{ type: "text", text }], usage: { input_tokens: 10, output_tokens: 5 } }) }) as never;
const named = (worker: string) => ({ worker, workerVersion: 1 });

describe("every model call's row says whose cost it is", () => {
  it.each(["dream", "judge_lesson"] as const)("the weekly learning: %s", async (activity) => {
    const spend = desk();
    const budget = { reserve: async () => true, settle: async () => undefined } as never;
    await learningModel({ ai: answering("[]"), gateway: "g", key: "test-only", spend, budget, registry: MODEL_REGISTRY, now })(activity, { firmId: "f", clientId: "c", correlationId: "dream-1" }, { system: "s", user: "u" });
    expect(spend.kept).toHaveLength(1);
    expect(spend.kept[0]).toMatchObject(named("learning"));
  });
  it("the search: its embeddings and its second check", async () => {
    const spend = desk();
    await countedEmbedder({ model: "@cf/baai/bge-m3", threshold: 0.5, embed: async () => [[1]] } as never, { spend, firmId: "f", job: { correlationId: "j", jobKind: "mcp_call", clientId: "c" }, now }).embed(["a"]);
    await checkThroughGateway({ ai: answering("[]"), gateway: "g", key: "test-only", spend, registry: MODEL_REGISTRY, now })("f", { correlationId: "j", jobKind: "mcp_call", clientId: "c" })("q", [{ id: "1", text: "a" }] as never).catch(() => undefined);
    expect(spend.kept).toHaveLength(2);
    for (const c of spend.kept) expect(c).toMatchObject(named("search"));
  });
  it("the support worker", async () => {
    const spend = desk();
    const ask = sorterIn({ AI: answering("x"), AI_GATEWAY: "g", ANTHROPIC_API_KEY: "test-only", MONTH_MODEL: "live" } as never, { spend, firmId: "f", registry: MODEL_REGISTRY, now: () => now().getTime() } as never)!;
    await ask("item/1", { system: "s", user: "u" });
    expect(spend.kept).toHaveLength(1);
    expect(spend.kept[0]).toMatchObject({ worker: "support_sort" });
    expect(spend.kept[0]!.workerVersion).toBeGreaterThan(0);
  });
  it("a call that still comes without a name is kept and charged, and the log says so the same day", async () => {
    const l = await loaded();
    const said: string[] = [];
    vi.spyOn(console, "warn").mockImplementation((...a: unknown[]) => void said.push(a.map(String).join(" ")));
    const call = { callId: "no-name", correlationId: "j", jobKind: "mcp_call", clientId: null, model: "m", provider: "p", tokensIn: 1, tokensOut: 1, cacheRead: 0, cacheWrite: 0, costMicros: "1000", currency: "USD", calledAt: now().toISOString() };
    const co = l.co as unknown as { recordUsage(f: string, u: unknown): Promise<unknown>; usageRows(): Promise<UsageBatch> };
    await co.recordUsage(l.world.firm.firmId, { jobs: [], entries: [], calls: [call, { ...call, callId: "named", worker: "search", workerVersion: 1 }] });
    expect((await co.usageRows()).calls.map((c) => c.callId)).toEqual(["no-name", "named"]);
    expect(said.filter((s) => s.includes("usage_without_worker"))).toHaveLength(1);
    expect(said.join()).toContain('"calls":1');
    expect(env).toBeDefined();
  });
});

// Assumed by Claude: a call without a name is still kept, because losing the cost would be worse than not knowing whose it is.
