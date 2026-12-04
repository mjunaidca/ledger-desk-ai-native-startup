// The eval's spend cap, as plain functions so a test can check them without a key or the network.
// The provider (eval/provider.ts) reserves a case's worst-case cost before the case starts and settles the real cost after.
import { MAX_COST_USD, MAX_TURNS } from "../src/worker.ts";
import { PRICES } from "../src/prices.ts";

// The worker sends max_tokens: 2000 on every call (src/worker.ts). It is a literal there, so it is repeated here;
// test/spend-cap.test.ts fails if the two ever differ. (Exporting it from worker.ts would change the frozen worker hash.)
export const MAX_OUTPUT_TOKENS_PER_CALL = 2000;

// Input tokens are NOT bounded by the worker: each call re-sends the whole conversation so far, and the API has no
// input cap. So this is a conservative assumption, not a limit. Rough sizes: system prompt + tool definition + one
// bank line is well under 1,000 tokens; each earlier turn adds at most 2,000 output tokens plus a tool result of a few
// hundred (src/tool.ts is about 2 KB). By the 5th call that is about 11,000 tokens; we assume 20,000 per call.
// A much longer task than a golden bank line could exceed this: raise the constant before running one.
export const ASSUMED_MAX_INPUT_TOKENS_PER_CALL = 20_000;

/** The most one call can cost on this model, under the assumption above. */
export function worstCaseCallUsd(model: string): number {
  const price = PRICES[model];
  if (!price) throw new Error(`No price for ${model} in src/prices.ts`);
  return (ASSUMED_MAX_INPUT_TOKENS_PER_CALL * price.inputPerMillion + MAX_OUTPUT_TOKENS_PER_CALL * price.outputPerMillion) / 1_000_000;
}

/**
 * The most one case (one runWorker) can cost on this model. Two limits in the worker apply, and the smaller wins:
 * - the turn cap: at most MAX_TURNS calls;
 * - the cost cap: it is checked after each call, so the run continues only while spend is at most MAX_COST_USD,
 *   and the last call can overshoot by up to one call.
 */
export function worstCaseCaseUsd(model: string): number {
  const perCall = worstCaseCallUsd(model);
  return Math.min(MAX_TURNS * perCall, MAX_COST_USD + perCall);
}

/** A case may start only if everything spent, everything held for running cases, and this case's worst case fit under the cap. */
export function mayStartCase(spentUsd: number, reservedUsd: number, worstCaseUsd: number, capUsd: number): boolean {
  return spentUsd + reservedUsd + worstCaseUsd <= capUsd;
}
