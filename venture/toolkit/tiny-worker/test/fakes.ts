// Fake model calls for tests: they replay or invent answers, so no key and no network are needed.
import type Anthropic from "@anthropic-ai/sdk";
import type { CallModel } from "../src/worker.ts";

// Replays saved answers in order, and records what the loop sent each time.
export function replay(answers: Anthropic.Message[]) {
  const sent: Anthropic.MessageCreateParamsNonStreaming[] = [];
  const callModel: CallModel = async (params) => {
    sent.push(structuredClone(params));
    const next = answers[sent.length - 1];
    if (!next) throw new Error(`Fixture ran out of answers at call ${sent.length}`);
    return next;
  };
  return { callModel, sent };
}

// A model that asks for the tool every single time: the loop can only stop because of our caps.
export function alwaysAsksForTool(tokensPerCall = { input: 500, output: 50 }) {
  let calls = 0;
  const callModel: CallModel = async () => {
    calls++;
    return {
      id: `msg_fake_${calls}`,
      type: "message",
      role: "assistant",
      model: "claude-haiku-5-5",
      content: [{ type: "tool_use", id: `toolu_fake_${calls}`, name: "lookupCategories", input: { business: "sunrise-bakery" } }],
      stop_reason: "tool_use",
      stop_sequence: null,
      usage: { input_tokens: tokensPerCall.input, output_tokens: tokensPerCall.output },
    } as unknown as Anthropic.Message;
  };
  return { callModel, calls: () => calls };
}
