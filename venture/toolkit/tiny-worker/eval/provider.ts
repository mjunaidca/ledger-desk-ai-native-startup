// The tiny worker as a Promptfoo custom provider: Promptfoo sends the prompt, we run our own loop,
// and hand back the answer with its tokens, cost, tool calls and a hash of the worker code.
import Anthropic from "@anthropic-ai/sdk";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { costOf, runWorker, type CallModel } from "../src/worker.ts";
import { PRICES } from "../src/prices.ts";
import { mayStartCase, worstCaseCaseUsd } from "./spend-cap.ts";

// A hard stop for the worker's spend in one eval run, on top of the Console workspace cap ($5).
// The judge's cost is NOT under this cap; the Console workspace cap covers it.
// No default: a missing, non-number or non-positive cap stops the eval before any call. The npm scripts set it.
const MAX_RUN_USD = Number(process.env.EVAL_MAX_USD ?? "");
if (!process.env.EVAL_MAX_USD?.trim() || !Number.isFinite(MAX_RUN_USD) || MAX_RUN_USD <= 0) {
  throw new Error(`EVAL_MAX_USD must be a positive number of dollars; got "${process.env.EVAL_MAX_USD}"`);
}
// Each case reserves its worst-case cost for its model before it starts (eval/spend-cap.ts: turn cap, cost cap,
// 2,000 output tokens per call and a conservative input-token assumption), so no case, alone or running alongside
// others, can take the run past the cap. The real cost replaces the reservation when the case ends.
let spentUsd = 0; // real cost of finished calls
let reservedUsd = 0; // held for cases still running

// The freeze record: one hash of the worker's code (loop, tool, prices), computed once when the eval loads.
const WORKER_FILES = ["../src/worker.ts", "../src/tool.ts", "../src/prices.ts"];
const hash = createHash("sha256");
for (const f of WORKER_FILES) hash.update(readFileSync(new URL(f, import.meta.url)));
export const WORKER_CODE_SHA256 = hash.digest("hex");

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment; never written anywhere

type Options = { id?: string; config?: { model?: string } };

export default class TinyWorkerProvider {
  private readonly model: string;
  private readonly providerId: string;
  private readonly worstCaseUsd: number;

  constructor(options: Options) {
    if (!options.config?.model) throw new Error("Set config.model for each provider in promptfooconfig.yaml");
    if (!PRICES[options.config.model]) throw new Error(`No price for ${options.config.model} in src/prices.ts`);
    this.model = options.config.model;
    this.providerId = options.id ?? `tiny-worker:${this.model}`;
    this.worstCaseUsd = worstCaseCaseUsd(this.model);
  }

  id() {
    return this.providerId;
  }

  async callApi(prompt: string) {
    const reserve = this.worstCaseUsd;
    if (!mayStartCase(spentUsd, reservedUsd, reserve, MAX_RUN_USD)) {
      return { error: `Run stopped: worker spend $${spentUsd.toFixed(4)} + reserved $${reservedUsd.toFixed(4)} + this case's worst case $${reserve.toFixed(4)} would pass the cap $${MAX_RUN_USD}` };
    }
    reservedUsd += reserve;
    // Count every call's real cost as it happens, so calls made before a thrown error are still counted.
    let caseCostUsd = 0;
    const price = PRICES[this.model]!;
    const callModel: CallModel = async (params) => {
      const message = await client.messages.create(params);
      caseCostUsd += costOf(message.usage, price);
      return message;
    };
    try {
      const result = await runWorker(prompt, callModel, { model: this.model });
      const inputTokens = result.calls.reduce((n, c) => n + c.inputTokens, 0);
      const outputTokens = result.calls.reduce((n, c) => n + c.outputTokens, 0);
      return {
        output: result.answer,
        tokenUsage: { prompt: inputTokens, completion: outputTokens, total: inputTokens + outputTokens },
        cost: result.totalCostUsd,
        metadata: {
          model: this.model,
          turns: result.turns,
          stopReason: result.stopReason,
          toolCalls: result.calls.flatMap((c) => c.toolCalls.map((t) => ({ name: t.name, input: t.input }))),
          workerCodeSha256: WORKER_CODE_SHA256,
        },
      };
    } catch (err) {
      return { error: `Worker failed after spending $${caseCostUsd.toFixed(5)}: ${(err as Error).message}`, cost: caseCostUsd, metadata: { model: this.model, workerCodeSha256: WORKER_CODE_SHA256 } };
    } finally {
      reservedUsd -= reserve;
      spentUsd += caseCostUsd;
    }
  }
}
