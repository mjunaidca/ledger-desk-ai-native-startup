// The Pi worker as a Promptfoo provider: each question goes to a fresh conversation on the local
// `wrangler dev` (LIVE_RUNS=on in .dev.vars), on the model named in promptfooconfig.yaml.
// The worker runs exactly as it would for a customer; this file only asks and measures.
import { costUsd, PRICES_PER_MTOK } from "../src/prices";

const BASE = process.env.WORKER_URL ?? "http://localhost:8787";

// A stop for the run's spend, on top of the Anthropic workspace cap (the only hard limit). No default.
// It is an estimate, not a guarantee: the worst case below assumes each model call stays under 6,000 input and
// 1,000 output tokens, which the worker does not enforce. A request that fails without reporting its usage
// is charged its full worst case, never released, because the model may have run before the failure.
const MAX_RUN_USD = Number(process.env.EVAL_MAX_USD ?? "");
if (!process.env.EVAL_MAX_USD?.trim() || !Number.isFinite(MAX_RUN_USD) || MAX_RUN_USD <= 0) {
  throw new Error(`EVAL_MAX_USD must be a positive number of dollars; got "${process.env.EVAL_MAX_USD}"`);
}
// Worst case for one question: Pi's turn limit (4 model calls), each with up to 6,000 input and 1,000 output tokens.
const worstCase = (model: string) => 4 * costUsd(model, { input: 6_000, output: 1_000 });
let spentUsd = 0;
let reservedUsd = 0;

type Options = { id?: string; label?: string; config?: { model?: string; foundation?: string } };

export default class LedgerDeskProvider {
  private readonly model: string;
  private readonly foundation: string;
  private readonly providerId: string;

  constructor(options: Options) {
    const model = options.config?.model;
    if (!model || !PRICES_PER_MTOK[model]) throw new Error(`config.model must be a priced model in src/prices.ts; got ${model}`);
    this.model = model;
    this.foundation = options.config?.foundation ?? "pi";
    this.providerId = options.id ?? `ledger-desk:${this.foundation}:${model}`;
  }

  id() {
    return this.providerId;
  }

  async callApi(prompt: string) {
    const reserve = worstCase(this.model);
    if (spentUsd + reservedUsd + reserve > MAX_RUN_USD) {
      return { error: `Run stopped: spent $${spentUsd.toFixed(4)} + reserved $${reservedUsd.toFixed(4)} + worst case $${reserve.toFixed(4)} would pass the cap $${MAX_RUN_USD}` };
    }
    reservedUsd += reserve;
    let settled = false;
    try {
      const conversation = `eval-${crypto.randomUUID()}`;
      const url = `${BASE}/live/ask?foundation=${this.foundation}&conversation=${conversation}&model=${this.model}`;
      const res = await fetch(url, { method: "POST", body: JSON.stringify({ text: prompt, requestId: "q1" }) });
      if (!res.ok) return { error: `worker answered ${res.status}: ${await res.text()}` };
      const body = (await res.json()) as {
        reply: { status: string; answer: string; reason?: string };
        ms: number;
        usage: { model: string; calls: number; input: number; output: number; cacheRead: number; cacheWrite?: number };
        record: { toolRuns: Array<{ category: string; month: string }> };
      };
      const cost = costUsd(this.model, body.usage);
      spentUsd += cost;
      settled = true;
      if (body.reply.status !== "done") return { error: `unanswered: ${body.reply.reason}`, cost };
      return {
        output: body.reply.answer,
        cost,
        tokenUsage: { prompt: body.usage.input, completion: body.usage.output, total: body.usage.input + body.usage.output },
        latencyMs: body.ms,
        metadata: { toolRuns: body.record.toolRuns, modelCalls: body.usage.calls, cacheRead: body.usage.cacheRead, cacheWrite: body.usage.cacheWrite ?? 0, model: body.usage.model },
      };
    } finally {
      reservedUsd -= reserve;
      if (!settled) spentUsd += reserve;
    }
  }
}
