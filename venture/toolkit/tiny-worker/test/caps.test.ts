// The caps we write, tested with a fake model: no key, no network, no cost.
import { describe, expect, it } from "vitest";
import { MAX_COST_USD, MAX_TURNS, runWorker } from "../src/worker.ts";
import { alwaysAsksForTool } from "./fakes.ts";

const TASK = "Suggest a category for the bank line 'METRO FLOUR SUPPLY 4,250.00 DR' and say why.";

describe("the caps we write", () => {
  it(`stops at the turn cap (${MAX_TURNS} calls) when the model keeps asking for the tool`, async () => {
    const fake = alwaysAsksForTool();
    const result = await runWorker(TASK, fake.callModel);
    expect(result.stopReason).toBe("turn_cap");
    expect(fake.calls()).toBe(MAX_TURNS);
    expect(result.calls).toHaveLength(MAX_TURNS);
  });

  it(`stops at the cost cap ($${MAX_COST_USD}) when calls are expensive`, async () => {
    // 60,000 output tokens at $0.50 per million is about $0.03 per call: under the cap after one call, over it after two.
    const fake = alwaysAsksForTool({ input: 1_000, output: 60_000 });
    const result = await runWorker(TASK, fake.callModel);
    expect(result.stopReason).toBe("cost_cap");
    expect(fake.calls()).toBe(2);
    expect(result.totalCostUsd).toBeGreaterThan(MAX_COST_USD);
  });
});
