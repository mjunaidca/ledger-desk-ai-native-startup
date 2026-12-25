// Step 45: the edge cases on a model that isn't Claude. Our worker runs as it is: Pi's own Cloudflare provider writes the request,
// the router picks the model from a register this run stands in, and no product code changes. Only the way out differs: the
// request goes through the founder's Cloudflare login on this computer (vitest.live.config.ts), which gives a whole answer
// back, and this file hands it to Pi as the stream Pi reads.
import { cloudflareWorkersAIProvider } from "@earendil-works/pi-ai/providers/cloudflare-workers-ai";
import type { ModelRow } from "../../src/platform/types";

/** US dollars a million tokens: https://developers.cloudflare.com/workers-ai/platform/pricing/, read 25 December 2026. */
export const OTHER_PRICES: Record<string, { input: number; output: number; cacheRead: number; cacheWrite: number }> = {
  // Cloudflare names no price for writing to the cache, so that is counted as ordinary input.
  "@cf/zai-org/glm-5.3": { input: 1.4, output: 4.4, cacheRead: 0.26, cacheWrite: 1.4 },
};
export const isOther = (model: string) => model in OTHER_PRICES;

export interface WholeAnswer {
  choices?: Array<{ message?: { content?: string | null; reasoning_content?: string | null; tool_calls?: Array<{ id?: string; function?: { name?: string; arguments?: unknown } }> }; finish_reason?: string | null }>;
  usage?: { prompt_tokens?: number; completion_tokens?: number; prompt_tokens_details?: { cached_tokens?: number } };
}

/** The request as Pi wrote it, asked for in one piece and with a limit on the answer. */
export function wholeRequest(body: string, mostOut: number): string {
  const { stream: _stream, stream_options: _options, max_completion_tokens, max_tokens, ...asked } = JSON.parse(body) as { stream?: boolean; stream_options?: unknown; max_completion_tokens?: number; max_tokens?: number };
  return JSON.stringify({ ...asked, max_tokens: Math.min(max_completion_tokens ?? max_tokens ?? mostOut, mostOut) });
}

/** What the answer used. An answer without a count can't be priced, so it is refused, never taken as free. */
export function usedBy(a: WholeAnswer): { input: number; output: number; cacheRead: number; cacheWrite: number } {
  const { prompt_tokens: all, completion_tokens: output, prompt_tokens_details } = a.usage ?? {};
  if (typeof all !== "number" || typeof output !== "number") throw new Error("the answer carries no token count, so its cost is not known");
  const cacheRead = prompt_tokens_details?.cached_tokens ?? 0;
  return { input: all - cacheRead, output, cacheRead, cacheWrite: 0 };
}

/** The whole answer as the events of a stream, in the order the words came. */
export function asStream(model: string, a: WholeAnswer): Response {
  const choice = a.choices?.[0];
  if (!choice?.message) throw new Error("the answer holds no message");
  const { content, reasoning_content, tool_calls } = choice.message;
  const part = (delta: unknown, finish_reason: string | null = null) => ({ id: "whole", object: "chat.completion.chunk", created: 0, model, choices: [{ index: 0, delta, finish_reason }] });
  const events = [
    part({ role: "assistant" }),
    ...(reasoning_content ? [part({ reasoning_content })] : []),
    ...(content ? [part({ content })] : []),
    ...(tool_calls ?? []).map((c, index) => part({ tool_calls: [{ index, id: c.id ?? `call_${index}`, type: "function", function: { name: c.function?.name ?? "", arguments: typeof c.function?.arguments === "string" ? c.function.arguments : JSON.stringify(c.function?.arguments ?? {}) } }] })),
    part({}, choice.finish_reason ?? (tool_calls?.length ? "tool_calls" : "stop")),
    { id: "whole", object: "chat.completion.chunk", created: 0, model, choices: [], usage: a.usage },
  ];
  return new Response(`${events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join("")}data: [DONE]\n\n`, { headers: { "content-type": "text/event-stream" } });
}

/** Lets this one conversation use the other model, before its first request. The register row lives in this run only. */
export function useOther(worker: unknown, model: string): void {
  const o = worker as { faux: { provider: unknown }; registryRows: readonly ModelRow[]; ctx: DurableObjectState };
  const real = cloudflareWorkersAIProvider();
  // Pi won't send without a key and an account. The login on this computer has both, and they are never put in here.
  const auth = { apiKey: { name: "this computer's login", resolve: async () => ({ auth: { apiKey: "not-a-key" }, env: { CLOUDFLARE_ACCOUNT_ID: "this-login" }, source: "this run" }) } };
  // The harness takes its recorded provider from here when it opens. This run has no recorded answers.
  o.faux = { provider: { id: real.id, name: real.name, auth, getModels: () => real.getModels(), stream: real.stream.bind(real), streamSimple: real.streamSimple.bind(real) } };
  o.registryRows = [{ id: model, host: "cloudflare", status: "active", contextLimit: 1_000_000, priceIn: OTHER_PRICES[model]!.input, priceOut: OTHER_PRICES[model]!.output, dataClasses: ["public", "customer-financial", "personal"], passed: ["chat"] }];
  // Without this the run would be sent to Claude by name.
  o.ctx.storage.kv.delete("live-model-named");
}

// Assumed by Claude:
// - The model writes the same answer whether it is asked for in one piece or as a stream.
// - Made-up cases are nobody's data, so this run may ask the model without our gateway, as in step 29's trial.
