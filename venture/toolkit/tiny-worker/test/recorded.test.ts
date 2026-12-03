// Tests run from the model answers saved in the real run: no key, no network, no cost.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import type Anthropic from "@anthropic-ai/sdk";
import { runWorker } from "../src/worker.ts";
import { replay } from "./fakes.ts";

const TASK = "Suggest a category for the bank line 'METRO FLOUR SUPPLY 4,250.00 DR' and say why.";
const recorded: Anthropic.Message[] = JSON.parse(
  readFileSync(new URL("./fixtures/metro-flour.json", import.meta.url), "utf8"),
);

describe("recorded run: METRO FLOUR", () => {
  it("calls lookupCategories exactly once, for sunrise-bakery", async () => {
    const result = await runWorker(TASK, replay(recorded).callModel);
    const toolCalls = result.calls.flatMap((c) => c.toolCalls);
    expect(toolCalls).toHaveLength(1);
    expect(toolCalls[0]?.name).toBe("lookupCategories");
    expect(toolCalls[0]?.input).toEqual({ business: "sunrise-bakery" });
  });

  it("sends the tool's result back to the model", async () => {
    const fake = replay(recorded);
    await runWorker(TASK, fake.callModel);
    const second = JSON.stringify(fake.sent[1]?.messages);
    expect(second).toContain("tool_result");
    expect(second).toContain("Flour and Dry Ingredients");
  });

  it("stops because the model answered, with a category from the list", async () => {
    const result = await runWorker(TASK, replay(recorded).callModel);
    expect(result.stopReason).toBe("answered");
    expect(result.answer).toMatch(/5010|6090/);
  });
});
