// One-time setup for the live Managed Agents runs (step 16). Makes one agent and one environment in
// the founder's Anthropic workspace and prints their ids (not secret) to add to .dev.vars.
// The founder approved creating them on 8 December 2026 (04:18 UTC, "b yes").
// Run on the founder's computer (key from .dev.vars; it is never printed):
//   npx esbuild scripts/managed-setup.ts --bundle --platform=node --format=esm --outfile=.wrangler/tmp/managed-setup.mjs
//   node --env-file=.dev.vars .wrangler/tmp/managed-setup.mjs
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { INSTRUCTIONS } from "../src/instructions";
import { GET_SPEND_DESCRIPTION, GetSpendInput } from "../src/tools/get-spend";

const client = new Anthropic(); // ANTHROPIC_API_KEY from .dev.vars

const environment = await client.beta.environments.create({
  name: "ledger-desk-step16",
  description: "Step 16 foundation test. Made-up books only. No network: the worker's one tool runs on our side.",
  config: { type: "cloud", networking: { type: "limited", allow_package_managers: false, allow_mcp_servers: false, allowed_hosts: [] } },
});

const schema = z.toJSONSchema(GetSpendInput) as Record<string, unknown>;
delete schema.$schema;

const agent = await client.beta.agents.create({
  name: "Ledger Desk step 16 spend worker",
  description: "Answers what Example Air (made up) spent on one category in one month, through get_spend only.",
  model: process.env.LIVE_MODEL ?? "claude-sonnet-5-5",
  system: INSTRUCTIONS,
  // Only our custom tool: no shell, files or web tools, so the agent can do nothing but ask us for a total.
  tools: [{ type: "custom", name: "get_spend", description: GET_SPEND_DESCRIPTION, input_schema: schema as never }],
});

console.log(`MANAGED_ENVIRONMENT_ID=${environment.id}`);
console.log(`MANAGED_AGENT_ID=${agent.id}`);
console.log(`# agent version ${agent.version}, model ${process.env.LIVE_MODEL ?? "claude-sonnet-5-5"}`);
