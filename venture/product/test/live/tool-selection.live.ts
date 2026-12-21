// Does a model pick the right tool from the connector's own list? (step 21) Twenty requests from
// evals/tool-selection.jsonl. The model gets exactly what an AI app gets from /mcp: the server's instructions
// and tools/list. Only the first choice is scored; no tool runs. It spends money, so `npm test` never runs it.
//   LEDGER_LIVE_KEY=... npx vitest run --config vitest.live.config.ts test/live/tool-selection.live.ts --reporter=verbose
// (step 28: without --reporter=verbose a passing test's printed lines, LIVETOOLRECORD included, are not shown)
import { env } from "cloudflare:test";
import { expect, it } from "vitest";
import { answerMcp, type Connection } from "../../src/mcp/server";
import { costUsd } from "../../src/prices";
import { NOW, PREPARER, RULES, world } from "../kit";
import { fingerprintOf } from "../tool-selection-kit";

const E = env as unknown as { ANTHROPIC_API_KEY: string; LIVE_MODEL: string; LIVE_MAX_USD: string; TOOL_REQUESTS: string };
const NOW_REAL = () => new Date().toISOString().slice(0, 10);
const cases = E.TOOL_REQUESTS.trim().split("\n").map((l) => JSON.parse(l) as { id: string; say: string; right: string[]; kind: string });

it(`${cases.length} requests on ${E.LIVE_MODEL}`, async () => {
  const w = await world();
  const connection = { person: PREPARER, store: w.store, door: w.door, now: () => NOW, rulebookVersion: RULES.version, origin: "https://ledger.test", log: () => undefined } as unknown as Connection;
  const ask = async (method: string, params: object) => {
    const res = await answerMcp(new Request("https://ledger.test/mcp", { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-11-25" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) }), connection);
    const text = await res.text();
    return (JSON.parse(text.startsWith("{") ? text : text.split("\n").find((l) => l.startsWith("data: {"))!.slice(6)) as { result: any }).result;
  };
  const { instructions } = await ask("initialize", { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "eval", version: "1" } });
  const tools = (await ask("tools/list", {})).tools.map((t: any) => ({ name: t.name, description: t.description, input_schema: t.inputSchema }));
  let right = 0;
  let usd = 0;
  const choices: Array<{ id: string; asked: string; got: string }> = [];
  for (const c of cases) {
    if (usd >= Number(E.LIVE_MAX_USD)) throw new Error("stopped: the spending cap was reached");
    const res = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "content-type": "application/json", "x-api-key": E.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" }, body: JSON.stringify({ model: E.LIVE_MODEL, max_tokens: 1500, system: instructions, tools, messages: [{ role: "user", content: c.say }] }) });
    if (!res.ok) throw new Error(`the model's API answered ${res.status}`);
    const out = (await res.json()) as any;
    usd += costUsd(E.LIVE_MODEL, { input: out.usage.input_tokens, output: out.usage.output_tokens, cacheRead: out.usage.cache_read_input_tokens ?? 0, cacheWrite: out.usage.cache_creation_input_tokens ?? 0 } as never) ?? 0;
    const call = out.content.find((b: any) => b.type === "tool_use");
    const ok = c.right.includes(call?.name ?? "none");
    right += Number(ok);
    choices.push({ id: c.id, asked: c.say, got: call?.name ?? "none" });
    console.log(`LIVETOOL ${JSON.stringify({ id: c.id, ok, got: call?.name ?? "none", right: c.right, input: call?.input, said: out.content.find((b: any) => b.type === "text")?.text?.slice(0, 220) })}`);
  }
  console.log(`LIVETOOLSCORE ${right} of ${cases.length}, ${usd.toFixed(4)} USD, ${E.LIVE_MODEL}`);
  // Step 28 (A2): one line that scripts/record-tool-selection.mjs turns into evals/tool-selection.recorded.json.
  const toolsFingerprint = await fingerprintOf({ instructions, tools: tools.map((t: any) => ({ name: t.name, description: t.description, input_schema: t.input_schema })) });
  console.log(`LIVETOOLRECORD ${JSON.stringify({ recordedAt: NOW_REAL(), model: E.LIVE_MODEL, toolsFingerprint, costUsd: usd.toFixed(4), choices })}`);
  expect(cases.length).toBe(20);
});

// Assumed by Claude:
// - The requests are made up by Claude as the domain expert, and what counts as right was written before the first run.
// - One run on one model. An AI app adds its own instructions and other tools, so its choice can differ.
