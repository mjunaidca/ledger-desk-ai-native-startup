// Step 32: the model behind the second check, inside the Worker: through our gateway only, chosen by the register, counted
// in the firm's budget before the answer is used. No key, no call: a stand-in for the binding. Written before the code.
import { describe, expect, it, vi } from "vitest";
import { MODEL_REGISTRY } from "../src/platform/models";
import { checkThroughGateway, type SpendDesk } from "../src/search/check-model";
import type { UsageIn } from "../src/usage/usage";

const LINES = ["Fuel is paid.", "Boots are paid."];
const JOB = { correlationId: "job-1", jobKind: "mcp_call" as const, clientId: "client-1" };

function setUp(over: { reply?: object; status?: number; may?: Awaited<ReturnType<SpendDesk["mayStart"]>>; registry?: typeof MODEL_REGISTRY; recordFails?: boolean } = {}) {
  const sent: Request[] = [];
  const kept: UsageIn[] = [];
  const order: string[] = [];
  const reply = over.reply ?? { id: "msg_1", stop_reason: "end_turn", content: [{ type: "thinking", thinking: "" }, { type: "text", text: '{"answers":[2]}' }], usage: { input_tokens: 300, output_tokens: 100 } };
  const ai = { fetch: async (input: RequestInfo | URL, init?: RequestInit) => { sent.push(new Request(input, init)); order.push("call"); return Response.json(reply, { status: over.status ?? 200 }); } };
  const spend: SpendDesk = {
    mayStart: async () => { order.push("may"); return over.may ?? { ok: true }; },
    recordUsage: async (_f, u) => { order.push("count"); if (over.recordFails) throw new Error("coordinator"); kept.push(u); return { allowed: true, month: "2026-12" }; },
  };
  const check = checkThroughGateway({ ai: ai as never, gateway: "g", key: "k", spend, registry: over.registry ?? MODEL_REGISTRY, now: () => new Date("2026-12-22T12:00:00Z") });
  return { sent, kept, order, ask: () => check("firm-a", JOB)("what about boots?", LINES) };
}

describe("the second check's model", () => {
  it("asks whether the firm may spend, calls Haiku through the gateway, counts the cost, then answers", async () => {
    const s = setUp();
    expect(await s.ask()).toEqual([false, true]);
    expect(s.order).toEqual(["may", "call", "count"]);
    expect(s.sent[0]!.url).toContain("/g/anthropic/v1/messages");
    expect(s.sent[0]!.headers.get("cf-aig-collect-log-payload")).toBe("false");
    expect(await s.sent[0]!.json()).toMatchObject({ model: "claude-haiku-5-5" });
    // 300 tokens at $0.10 and 100 at $0.50 per million: 80 millionths of a dollar.
    expect(s.kept[0]!.calls).toEqual([expect.objectContaining({ callId: "search:msg_1", worker: "search", workerVersion: 1, correlationId: "job-1", jobKind: "mcp_call", clientId: "client-1", costMicros: "80", activity: "check_answer", dataClass: "personal" })]);
  });
  it("neither the firm nor the client is named to the model or the gateway", async () => {
    const s = setUp();
    await s.ask();
    expect(JSON.stringify([...s.sent[0]!.headers]) + (await s.sent[0]!.text())).not.toMatch(/firm-a|client-1/);
  });
  it.each([["stopped" as const], ["over_budget" as const]])("a firm that is %s: nothing is sent", async (reason) => {
    const s = setUp({ may: { ok: false, reason } });
    await expect(s.ask()).rejects.toThrow();
    expect(s.sent).toEqual([]);
  });
  it("no model has passed this job's test: nothing is sent", async () => {
    const s = setUp({ registry: MODEL_REGISTRY.map((m) => ({ ...m, passed: [] })) });
    await expect(s.ask()).rejects.toThrow(/passed this job/);
    expect(s.sent).toEqual([]);
  });
  it("an answer cut short is an error, and what it cost is still counted", async () => {
    const s = setUp({ reply: { id: "msg_2", stop_reason: "max_tokens", content: [{ type: "text", text: '{"answers":[2]}' }], usage: { input_tokens: 300, output_tokens: 3000 } } });
    await expect(s.ask()).rejects.toThrow();
    expect(s.kept).toHaveLength(1);
  });
  it("a model that is down is an error", async () => {
    await expect(setUp({ status: 529 }).ask()).rejects.toThrow(/529/);
  });
  it("a cost that could not be counted does not lose the answer", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(await setUp({ recordFails: true }).ask()).toEqual([false, true]);
    // The line that says so names the kind of error.
    expect(warn.mock.calls.flat().join(" ")).toMatch(/"event":"usage_not_counted".*"error":"Error"/);
    warn.mockRestore();
  });
});
