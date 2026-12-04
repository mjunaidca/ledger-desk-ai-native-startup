// The agent loop: a model call, the tool it asks for, and the stops we write ourselves.
import type Anthropic from "@anthropic-ai/sdk";
import { lookupCategories, lookupCategoriesTool } from "./tool.ts";

import { PRICES, type Price } from "./prices.ts";

// The default model. Step 6 runs the same worker on other models by passing options to runWorker.
// It stays Haiku so step 2's recorded fixture (test/fixtures/metro-flour.json, a Haiku run) still matches; src/run.ts passes Sonnet 5.5, the founder's step 6 choice.
export const MODEL = "claude-haiku-5-5";
export const PRICE: Price = PRICES[MODEL]!;

// Our caps, not the model's: a confused model can't stop itself, so code must.
export const MAX_TURNS = 5;
export const MAX_COST_USD = 0.05;

// The instructions. The "no fit" rule is here because a wrong number is the owner's biggest fear.
export const SYSTEM = `You help a small business owner categorize bank lines.
Always call lookupCategories for "sunrise-bakery" first. Suggest exactly one category from that list, with its code, and say why in one or two sentences.
Start your answer with the line "Category: <code> <name>", then give the reason on the next line.
If no category clearly fits, say "No category fits" and suggest 6090 Uncategorized - Ask the Owner. Never invent a category.`;

export type StopReason = "answered" | "turn_cap" | "cost_cap" | "model_stopped";

// One model call, as it goes into trace.json.
export type TraceCall = {
  turn: number;
  input: Anthropic.MessageParam[]; // exactly what this call sent
  output: Anthropic.ContentBlock[]; // the model's full reply
  modelStopReason: string | null; // why the model's turn ended: "tool_use", "end_turn", ...
  toolCalls: { id: string; name: string; input: unknown; result: string }[];
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  ms: number;
};

export type RunResult = {
  model: string;
  task: string;
  answer: string;
  stopReason: StopReason; // why the whole run ended
  turns: number;
  totalCostUsd: number;
  calls: TraceCall[];
};

// The model call is passed in, so the real run uses the API and tests use saved answers (no key).
export type CallModel = (params: Anthropic.MessageCreateParamsNonStreaming) => Promise<Anthropic.Message>;

export function costOf(usage: Anthropic.Usage, price: Price = PRICE): number {
  return (usage.input_tokens * price.inputPerMillion + usage.output_tokens * price.outputPerMillion) / 1_000_000;
}

export type WorkerOptions = { model?: string };

export async function runWorker(task: string, callModel: CallModel, options: WorkerOptions = {}): Promise<RunResult> {
  const model = options.model ?? MODEL;
  const price = PRICES[model];
  if (!price) throw new Error(`No price for ${model} in src/prices.ts: add it before running, so every call has a cost.`);
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: task }];
  const calls: TraceCall[] = [];
  let totalCostUsd = 0;
  let answer = "";
  let stopReason: StopReason = "turn_cap"; // if the loop runs out of turns, this is why

  for (let turn = 1; turn <= MAX_TURNS; turn++) {
    const sent = structuredClone(messages); // a copy, so the trace shows what this call saw
    const started = Date.now();
    const response = await callModel({
      model,
      max_tokens: 2000,
      system: SYSTEM,
      tools: [lookupCategoriesTool],
      messages,
    });
    const costUsd = costOf(response.usage, price);
    totalCostUsd += costUsd;

    // Run every tool the model asked for. Our code runs it; the model only asks.
    const toolCalls: TraceCall["toolCalls"] = [];
    for (const block of response.content) {
      if (block.type === "tool_use") {
        toolCalls.push({ id: block.id, name: block.name, input: block.input, result: runTool(block.name, block.input) });
      }
    }

    calls.push({
      turn,
      input: sent,
      output: response.content,
      modelStopReason: response.stop_reason,
      toolCalls,
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
      costUsd,
      ms: Date.now() - started,
    });

    // Stop 1: the model answered.
    if (response.stop_reason === "end_turn") {
      answer = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n");
      stopReason = "answered";
      break;
    }
    // Stop 2: the model stopped for any other reason (cut off, refused). Never carry on silently.
    if (response.stop_reason !== "tool_use") {
      stopReason = "model_stopped";
      break;
    }
    // Stop 3: the run's cost passed our cap. Checked after each call, before spending more.
    if (totalCostUsd > MAX_COST_USD) {
      stopReason = "cost_cap";
      break;
    }
    // Keep going: send back the model's turn unchanged, then the tool results.
    messages.push({ role: "assistant", content: response.content });
    messages.push({
      role: "user",
      content: toolCalls.map((t) => ({ type: "tool_result" as const, tool_use_id: t.id, content: t.result })),
    });
    // Stop 4 is the for-loop itself: after MAX_TURNS calls it ends with stopReason "turn_cap".
  }

  return { model, task, answer, stopReason, turns: calls.length, totalCostUsd, calls };
}

function runTool(name: string, input: unknown): string {
  if (name === lookupCategoriesTool.name) return lookupCategories(input);
  return JSON.stringify({ error: `Unknown tool: ${name}` }); // the model asked for a tool we don't have
}
