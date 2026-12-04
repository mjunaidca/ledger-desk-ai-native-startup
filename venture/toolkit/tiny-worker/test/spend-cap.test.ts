// The eval's spend cap, tested with plain numbers and a fake model: no key, no network, no cost.
import type Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";
import { MAX_COST_USD, MAX_TURNS, runWorker } from "../src/worker.ts";
import { PRICES } from "../src/prices.ts";
import {
  ASSUMED_MAX_INPUT_TOKENS_PER_CALL,
  MAX_OUTPUT_TOKENS_PER_CALL,
  mayStartCase,
  worstCaseCallUsd,
  worstCaseCaseUsd,
} from "../eval/spend-cap.ts";
import { replay } from "./fakes.ts";

const CAP = 1; // the npm scripts set EVAL_MAX_USD=1

describe("the eval spend cap", () => {
  it("uses the same max_tokens the worker really sends", async () => {
    const answer = {
      id: "msg_fake",
      type: "message",
      role: "assistant",
      model: "claude-haiku-5-5",
      content: [{ type: "text", text: "Category: 5000 Test\nReason." }],
      stop_reason: "end_turn",
      stop_sequence: null,
      usage: { input_tokens: 10, output_tokens: 10 },
    } as unknown as Anthropic.Message;
    const fake = replay([answer]);
    await runWorker("a bank line", fake.callModel);
    expect(fake.sent[0]!.max_tokens).toBe(MAX_OUTPUT_TOKENS_PER_CALL);
  });

  it("works out the worst case per case from the worker's limits and the model's price", () => {
    for (const model of Object.keys(PRICES)) {
      const p = PRICES[model]!;
      const perCall = (ASSUMED_MAX_INPUT_TOKENS_PER_CALL * p.inputPerMillion + MAX_OUTPUT_TOKENS_PER_CALL * p.outputPerMillion) / 1e6;
      expect(worstCaseCallUsd(model)).toBeCloseTo(perCall, 10);
      expect(worstCaseCaseUsd(model)).toBeCloseTo(Math.min(MAX_TURNS * perCall, MAX_COST_USD + perCall), 10);
    }
    // Sonnet: $0.06 per call, so min(5 x 0.06, 0.05 + 0.06) = $0.11, more than the old flat $0.02 reserve.
    expect(worstCaseCaseUsd("claude-sonnet-5-5")).toBeCloseTo(0.11, 10);
  });

  it("refuses a case when its worst case would cross the cap", () => {
    const worst = worstCaseCaseUsd("claude-sonnet-5-5"); // $0.11
    // $0.80 spent + $0.10 held for running cases + $0.11 = $1.01 > $1: refused.
    expect(mayStartCase(0.8, 0.1, worst, CAP)).toBe(false);
    // The old flat $0.02 reserve would have let the same case start: $0.92 <= $1.
    expect(0.8 + 0.1 + 0.02 <= CAP).toBe(true);
  });

  it("lets a case start when its worst case fits", () => {
    const worst = worstCaseCaseUsd("claude-sonnet-5-5");
    expect(mayStartCase(0, 0, worst, CAP)).toBe(true);
    expect(mayStartCase(0.5, 0.3, worst, CAP)).toBe(true); // 0.5 + 0.3 + 0.11 = 0.91
  });

  it("refuses a model with no price", () => {
    expect(() => worstCaseCaseUsd("no-such-model")).toThrow(/No price/);
  });
});
