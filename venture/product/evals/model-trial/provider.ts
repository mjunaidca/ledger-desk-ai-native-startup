// One model of the trial as a Promptfoo provider. Every model runs step 6's worker (its code is frozen and hashed), on
// the same cases. A hard cap on the whole run's spend stops it: TRIAL_MAX_USD.
import Anthropic from "@anthropic-ai/sdk";
import { type CallModel, costOf, runWorker } from "../../../toolkit/tiny-worker/src/worker.ts";
import { PRICES } from "../../../toolkit/tiny-worker/src/prices.ts";
import { mayStartCase, worstCaseCaseUsd } from "../../../toolkit/tiny-worker/eval/spend-cap.ts";
import { type ChatAnswer, fromChat, toChat } from "./open-model.ts";

// Dollars for a million tokens, read 21 December 2026: https://developers.cloudflare.com/workers-ai/platform/pricing/
PRICES["@cf/zai-org/glm-4.7-flash"] = { inputPerMillion: 0.06, outputPerMillion: 0.4 };
PRICES["@cf/openai/gpt-oss-20b"] = { inputPerMillion: 0.2, outputPerMillion: 0.3 };

const CAP = Number(process.env.TRIAL_MAX_USD);
if (!(CAP > 0)) throw new Error("Set TRIAL_MAX_USD, the most this run may spend in dollars. Nothing was run.");
let spent = 0;
let held = 0;

let proxy: Promise<{ env: { AI: { run(model: string, input: unknown, options?: unknown): Promise<unknown> } }; dispose(): Promise<void> }> | undefined;
const cloudflare = () =>
  (proxy ??= import("wrangler").then((w) => w.getPlatformProxy({ configPath: new URL("wrangler.jsonc", import.meta.url).pathname, persist: false })) as never);
// TRIAL_DRY=1 calls no model and spends nothing: every answer is "Rent", to try the cases, the checks and the report.
const dry = (n: number): ChatAnswer => ({ usage: { prompt_tokens: 900, completion_tokens: 60 }, choices: [{ message: n === 1 ? { tool_calls: [{ id: "c", function: { name: "lookupCategories", arguments: '{"business":"sunrise-bakery"}' } }] } : { content: "Category: 6010 Rent\nA dry run." } }] });
let claude: Anthropic | undefined;

export default class TrialModel {
  constructor(private readonly o: { id?: string; label?: string; config: { model: string } }) {}
  id() {
    return this.o.label ?? this.o.config.model;
  }
  async callApi(prompt: string) {
    const { model } = this.o.config;
    // Step 6's cap: the most this case can cost is held before it starts, so cases running side by side cannot pass it.
    const most = worstCaseCaseUsd(model);
    if (!mayStartCase(spent, held, most, CAP)) return { error: `Stopped before this case: it could pass the run's $${CAP}. Spent so far $${spent.toFixed(4)}.` };
    held += most;
    const started = Date.now();
    let cost = 0;
    let turn = 0;
    const call: CallModel = async (params) => {
      turn += 1;
      const answer = process.env.TRIAL_DRY ? fromChat(model, dry(turn)) : model.startsWith("@cf/")
        ? fromChat(model, (await (await cloudflare()).env.AI.run(model, toChat(params), process.env.TRIAL_GATEWAY ? { gateway: { id: process.env.TRIAL_GATEWAY, skipCache: true }, extraHeaders: { "cf-aig-collect-log-payload": "false" } } : undefined)) as ChatAnswer)
        : await (claude ??= new Anthropic()).messages.create(params);
      const c = costOf(answer.usage, PRICES[model]!);
      cost += c;
      spent += c;
      return answer;
    };
    try {
      const r = await runWorker(prompt, call, { model });
      const sum = (k: "inputTokens" | "outputTokens") => r.calls.reduce((n, c) => n + c[k], 0);
      return {
        output: r.answer,
        cost,
        tokenUsage: { prompt: sum("inputTokens"), completion: sum("outputTokens"), total: sum("inputTokens") + sum("outputTokens") },
        metadata: { model, ms: Date.now() - started, stopReason: r.stopReason, toolCalls: r.calls.flatMap((c) => c.toolCalls.map((t) => ({ name: t.name, input: t.input }))) },
      };
    } catch (e) {
      // A failure of the model or the network is not an answer: it is an error, and the report counts it as not done.
      return { error: (e as Error).message, cost, metadata: { model, ms: Date.now() - started } };
    } finally {
      held -= most;
    }
  }
}
process.on("beforeExit", () => void proxy?.then((p) => p.dispose()));
// Assumed by Claude: these made-up lines are nobody's data, so the trial may ask the models without our gateway. Step 6's
// assumption holds that one call reads at most 20,000 tokens (a case here reads about 1,000).
