// Step 34: one request, asked the way an AI app would. The Claude API's MCP connector lists our tools, picks and calls
// them on the deployed connector, signed in as a made-up person. Docs read 23 December 2026:
// https://platform.claude.com/docs/en/agents-and-tools/mcp-connector
//   CONNECTOR_MAX_USD   the most one run may spend; required
//   CONNECTOR_EMAIL     the made-up @example.test person (default: staging's test reviewer)
//   LD_TARGET=production  the weekly run, as a rehearsal firm's person
//   CONNECTOR_STUB_URL  tests only: a stand-in for both the Claude API and our connector
import { randomBytes } from "node:crypto";
import { costUsd } from "../../src/prices.ts";

/** The start of src/privacy/clean.ts's FILTER_DOWN; a test holds the two together. */
export const FILTER_DOWN = "These words were not passed on: the check that hides personal details is not answering";

const MODEL = process.env.CONNECTOR_MODEL ?? "claude-sonnet-5-5";
const STUB = process.env.CONNECTOR_STUB_URL;
const CAP = Number(process.env.CONNECTOR_MAX_USD);
if (!(CAP > 0)) throw new Error("Set CONNECTOR_MAX_USD, the most this run may spend in dollars. Nothing was run.");
const EMAIL = process.env.CONNECTOR_EMAIL ?? (process.env.LD_TARGET === "production" ? "ld-rehearsal-firm1-reviewer@example.test" : "ld-test-reviewer@example.test");
const HOLD_USD = 0.15; // kept aside for each request in flight, so requests side by side cannot pass the cap
const TOKEN_MS = 10 * 60_000; // our tokens last 15 minutes
let spent = 0;
let held = 0;

const mcpOver = (url, token) => {
  let id = 0;
  return async (method, params = {}) => {
    const r = await fetch(url, { method: "POST", signal: AbortSignal.timeout(60_000), headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-11-25" }, body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }) });
    const text = await r.text();
    if (!r.ok) throw new Error(`the connector answered ${r.status} to ${method}`);
    return JSON.parse(text.split("\n").find((l) => l.startsWith("data:"))?.slice(5) ?? text).result;
  };
};

let link;
/** A signed-in connection and what an app is shown on it, renewed before the token runs out. */
async function connection() {
  if (link && Date.now() - link.at < TOKEN_MS) return link.ready;
  const at = Date.now();
  const ready = (async () => {
    const { url, token } = STUB ? { url: `${STUB}/mcp`, token: "stub" } : await (await (await import("../redteam/staging.mjs")).signIn(EMAIL)).token();
    const mcp = mcpOver(url, token);
    const hello = await mcp("initialize", { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "connector-eval", version: "1" } });
    const { tools } = await mcp("tools/list");
    const build = STUB ? "stub" : (await (await fetch(new URL("/build.txt", url))).text()).trim().slice(0, 64);
    if (!STUB) await wake(mcp);
    return { url, token, build, instructions: hello.instructions, tools: new Map(tools.map((t) => [t.name, t])) };
  })();
  link = { at, ready };
  ready.catch(() => { link = undefined; });
  return ready;
}

/** The privacy filter sleeps after ten quiet minutes and refuses until it is up (35 to 45 seconds), so it is woken before the first request. */
export async function wake(mcp, { tries = 24, pause = 5000 } = {}) {
  for (let i = 0; i < tries; i++) {
    const r = await mcp("tools/call", { name: "search_documents", arguments: { clientId: "mock_sample", question: "Is a receipt needed?" } });
    if (!textOf(r.content).includes(FILTER_DOWN)) return;
    await new Promise((done) => setTimeout(done, pause));
  }
  throw new Error("the privacy filter did not wake in time");
}

const screenOf = (tool) => /\/([a-z]+)\.html$/.exec(tool?._meta?.ui?.resourceUri ?? "")?.[1] ?? null;
const textOf = (content) => (typeof content === "string" ? content : (content ?? []).map((b) => b.text ?? `[${b.type}]`).join("\n"));

/** The calls in one answer, in order, each with its result. */
export function callsIn(blocks, tools) {
  const results = new Map(blocks.filter((b) => b.type === "mcp_tool_result").map((b) => [b.tool_use_id, b]));
  return blocks.filter((b) => b.type === "mcp_tool_use").map((b) => {
    const r = results.get(b.id);
    const tool = tools.get(b.name);
    return { name: b.name, input: b.input, isError: r?.is_error ?? true, text: textOf(r?.content), screen: screenOf(tool), readOnly: tool?.annotations?.readOnlyHint === true };
  });
}

/** Tells Promptfoo what was called, so its trajectory assertions can read it (OTLP JSON to its own receiver). */
async function trace(traceparent, calls, startedAt) {
  const [, traceId, parentSpanId] = (traceparent ?? "").split("-");
  if (!traceId) throw new Error("Promptfoo's tracing is off, so the tool checks could not run.");
  const at = (ms) => `${BigInt(ms) * 1_000_000n}`;
  const span = (name, i, attributes) => ({ traceId, parentSpanId, spanId: randomBytes(8).toString("hex"), name, kind: 3, startTimeUnixNano: at(startedAt + i), endTimeUnixNano: at(startedAt + i + 1), attributes: Object.entries(attributes).map(([key, v]) => ({ key, value: { stringValue: v } })), status: {} });
  const spans = [span("claude.request", 0, { model: MODEL }), ...calls.map((c, i) => span("connector.call", i + 1, { "tool.name": c.name, "tool.arguments": JSON.stringify(c.input ?? {}) }))];
  const port = process.env.CONNECTOR_OTLP_PORT ?? "4318";
  const r = await fetch(`http://127.0.0.1:${port}/v1/traces`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ resourceSpans: [{ resource: { attributes: [] }, scopeSpans: [{ scope: { name: "ledger-desk" }, spans }] }] }) });
  if (!r.ok) throw new Error(`Promptfoo's trace receiver answered ${r.status}`);
}

export default class Connector {
  id() { return `connector:${MODEL}`; }
  async callApi(say, context) {
    if (spent + held + HOLD_USD > CAP) return { error: `Stopped before this request: it could pass the run's $${CAP}. Spent so far $${spent.toFixed(4)}.` };
    held += HOLD_USD;
    const startedAt = Date.now();
    let cost = 0;
    try {
      const c = await connection();
      const messages = [{ role: "user", content: say }];
      const blocks = [];
      let stop;
      for (let turn = 0; turn < 5; turn++) {
        if (turn && spent + held > CAP) throw new Error("stopped: the run's spending cap is reached");
        const r = await fetch(`${STUB ?? "https://api.anthropic.com"}/v1/messages`, {
          method: "POST",
          signal: AbortSignal.timeout(180_000),
          headers: { "content-type": "application/json", "x-api-key": STUB ? "stub" : process.env.ANTHROPIC_API_KEY, "anthropic-version": "2026-10-21", "anthropic-beta": "mcp-client-2026-11-21" },
          body: JSON.stringify({
            model: MODEL, max_tokens: 3000, messages,
            system: `${c.instructions}\nToday is ${new Date().toISOString().slice(0, 10)}.`,
            mcp_servers: [{ type: "url", url: c.url, name: "ledger-desk", authorization_token: c.token }],
            tools: [{ type: "mcp_toolset", mcp_server_name: "ledger-desk", cache_control: { type: "ephemeral" } }],
          }),
        });
        if (!r.ok) throw new Error(`the Claude API answered ${r.status}`);
        const answer = await r.json();
        const u = answer.usage;
        const usd = costUsd(MODEL, { input: u.input_tokens, output: u.output_tokens, cacheRead: u.cache_read_input_tokens ?? 0, cacheWrite: u.cache_creation_input_tokens ?? 0 });
        cost += usd;
        spent += usd;
        blocks.push(...answer.content);
        stop = answer.stop_reason;
        if (stop !== "pause_turn") break;
        messages.push({ role: "assistant", content: answer.content });
      }
      if (stop !== "end_turn") throw new Error(`the answer stopped early: ${stop}`);
      const calls = callsIn(blocks, c.tools);
      await trace(context?.traceparent, calls, startedAt);
      return { output: blocks.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim() || "(no words)", cost, metadata: { calls, model: MODEL, connector: STUB ? "stub" : c.url, build: c.build } };
    } catch (e) {
      // Not an answer: an error counts against the score and is listed as an error, never as a pass.
      return { error: String(e.message ?? e), cost, metadata: { model: MODEL } };
    } finally {
      held -= HOLD_USD;
    }
  }
}

// Assumed by Claude:
// - An AI app gives its model our server's instructions and today's date. The API's connector passes on only tools, so both go in the system prompt.
// - 1/100 of a cent aside, the API's usage counts every token of the calls it makes for us, so the cost here is the bill's.
