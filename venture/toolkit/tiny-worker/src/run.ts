// One real run: calls the Claude API with the key from .env, then saves the trace and the model's answers.
import Anthropic from "@anthropic-ai/sdk";
import { mkdirSync, writeFileSync } from "node:fs";
import { runWorker } from "./worker.ts";

const TASK = "Suggest a category for the bank line 'METRO FLOUR SUPPLY 4,250.00 DR' and say why.";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment; the key is never written anywhere
const recorded: Anthropic.Message[] = []; // every model answer, saved so tests can replay them with no key

const result = await runWorker(TASK, async (params) => {
  const message = await client.messages.create(params);
  recorded.push(message);
  return message;
}, { model: "claude-sonnet-5-5" }); // the founder's step 6 choice (venture/docs/decision-log.md, 4 Dec 2026)

writeFileSync("trace.json", JSON.stringify(result, null, 2) + "\n");
mkdirSync("test/fixtures", { recursive: true });
writeFileSync("test/fixtures/metro-flour.json", JSON.stringify(recorded, null, 2) + "\n");

console.log(`Stop reason: ${result.stopReason} after ${result.turns} call(s)`);
console.log(`Total cost: $${result.totalCostUsd.toFixed(6)}`);
console.log(`Answer:\n${result.answer}`);
