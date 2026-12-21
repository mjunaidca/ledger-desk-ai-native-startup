// Step 29's trial: the change of format between Claude's messages and an open model's chat, with made-up answers. If this
// is wrong the open model loses, or looks free, for our reason and not its own.
import { describe, expect, it } from "vitest";
import { fromChat, toChat } from "../../evals/model-trial/open-model";
import { runWorker } from "../../../toolkit/tiny-worker/src/worker";
import { PRICES } from "../../../toolkit/tiny-worker/src/prices";

const usage = { prompt_tokens: 100, completion_tokens: 20 };
describe("an open model in step 6's worker", () => {
  it("looks up the chart, gets it back under its own call's ID, and answers", async () => {
    PRICES["open"] = { inputPerMillion: 1, outputPerMillion: 1 };
    const sent: ReturnType<typeof toChat>[] = [];
    const r = await runWorker("Suggest a category", async (p) => {
      sent.push(toChat(p));
      return fromChat("open", sent.length === 1
        ? { choices: [{ message: { content: null, tool_calls: [{ id: "c1", function: { name: "lookupCategories", arguments: '{"business":"sunrise-bakery"}' } }] }, finish_reason: "tool_calls" }], usage }
        : { choices: [{ message: { content: "Category: 6010 Rent\nIt says rent." }, finish_reason: "stop" }], usage });
    }, { model: "open" });
    expect(r).toMatchObject({ stopReason: "answered", answer: "Category: 6010 Rent\nIt says rent.", totalCostUsd: 0.00024 });
    expect(r.calls[0]!.toolCalls[0]).toMatchObject({ name: "lookupCategories", input: { business: "sunrise-bakery" } });
    expect(sent[1]!.messages.map((m) => m.role)).toEqual(["system", "user", "assistant", "tool"]);
    expect(sent[1]!.messages[3]).toMatchObject({ tool_call_id: "c1", content: expect.stringContaining("6010") });
  });
  it("an answer with no token count is an error, never a free one", () => {
    expect(() => fromChat("open", { response: "Category: 6010 Rent" })).toThrow("no token count");
  });
  it("arguments that are not JSON, and an answer cut off, are not made to look right", () => {
    expect(fromChat("open", { tool_calls: [{ name: "lookupCategories", arguments: "{oops" }], usage }).content[0]).toMatchObject({ input: { notJson: "{oops" } });
    expect(fromChat("open", { choices: [{ message: { content: "Cat" }, finish_reason: "length" }], usage }).stop_reason).toBe("max_tokens");
  });
});
