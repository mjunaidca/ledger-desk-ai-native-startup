// Step 45: the way out to a model that isn't Claude (other-model.ts), with no model asked.
import { describe, expect, it } from "vitest";
import { asStream, isOther, usedBy, wholeRequest } from "./other-model";

const GLM = "@cf/zai-org/glm-5.3";
const answer = { choices: [{ finish_reason: "tool_calls", message: { content: "I read it.", reasoning_content: "Rent.", tool_calls: [{ id: "a1", function: { name: "open_document", arguments: '{"sha256":"x"}' } }, { function: { name: "month_entries", arguments: { month: "2026-11" } } }] } }], usage: { prompt_tokens: 1000, completion_tokens: 50, prompt_tokens_details: { cached_tokens: 400 } } };

describe("a run on a model that isn't Claude", () => {
  it("knows which models those are", () => expect([isOther(GLM), isOther("claude-sonnet-5-5"), isOther("@cf/unknown/model")]).toEqual([true, false, false]));

  it("sends what Pi wrote, in one piece and never with a longer answer than the run allows", () => {
    const asked = { model: GLM, messages: [{ role: "user", content: "hello" }], tools: [{ type: "function" }], reasoning_effort: "high", stream: true, stream_options: { include_usage: true } };
    const { stream: _s, stream_options: _o, ...kept } = asked;
    expect(JSON.parse(wholeRequest(JSON.stringify(asked), 32_000))).toEqual({ ...kept, max_tokens: 32_000 });
    expect(JSON.parse(wholeRequest(JSON.stringify({ ...asked, max_completion_tokens: 128_000 }), 32_000))).toEqual({ ...kept, max_tokens: 32_000 });
    expect(JSON.parse(wholeRequest(JSON.stringify({ ...asked, max_tokens: 500 }), 32_000)).max_tokens).toBe(500);
  });

  it("counts cached words apart, and refuses an answer that doesn't say what it used", () => {
    expect(usedBy(answer)).toEqual({ input: 600, output: 50, cacheRead: 400, cacheWrite: 0 });
    expect(() => usedBy({ choices: answer.choices })).toThrow("its cost is not known");
  });

  it("hands Pi every word and every tool call, then the count", async () => {
    const events = (await asStream(GLM, answer).text()).trim().split("\n\n").map((e) => e.slice(6));
    expect(events.at(-1)).toBe("[DONE]");
    const parts = events.slice(0, -1).map((e) => JSON.parse(e) as { choices: Array<{ delta: { content?: string; reasoning_content?: string; tool_calls?: Array<{ index: number; id: string; function: { name: string; arguments: string } }> }; finish_reason: string | null }>; usage?: unknown });
    const deltas = parts.flatMap((p) => p.choices.map((c) => c.delta));
    expect(deltas.map((d) => d.reasoning_content ?? "").join("")).toBe("Rent.");
    expect(deltas.map((d) => d.content ?? "").join("")).toBe("I read it.");
    expect(deltas.flatMap((d) => d.tool_calls ?? []).map((c) => [c.index, c.id, c.function.name, c.function.arguments])).toEqual([[0, "a1", "open_document", '{"sha256":"x"}'], [1, "call_1", "month_entries", '{"month":"2026-11"}']]);
    expect(parts.flatMap((p) => p.choices.map((c) => c.finish_reason)).filter(Boolean)).toEqual(["tool_calls"]);
    expect(parts.at(-1)!.usage).toEqual(answer.usage);
  });

  it("an answer with no message is an error, not an empty answer", () => expect(() => asStream(GLM, { choices: [], usage: answer.usage })).toThrow("holds no message"));
});
