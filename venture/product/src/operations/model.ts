// Step 46: the model behind the support worker. As for the other small jobs (src/learning/model.ts): the register chooses
// it, only a model that passed this job's test may do it, the call goes through our gateway, our own firm's coordinator
// says first whether it may spend, and the cost is counted in our own firm's budget.
import { type AiBinding, CLOUDFLARE_GATEWAY_BINDING_AUTH_SENTINEL } from "@earendil-works/pi-ai/api/cloudflare-ai-binding";
import { gatewayFetch, GATEWAY_ROOT } from "../platform/gateway";
import { route } from "../platform/router";
import type { ModelRow } from "../platform/types";
import type { SpendDesk } from "../search/check-model";
import { costMicros, logJob } from "../usage/usage";
import { NotAsked } from "./contract";
import { SUPPORT, type SortAsk } from "./support";

/** The most one answer may be, here and in the paid test (evals/support-sort). */
export const MOST_OUT = 3000;
interface Out { id: string; stop_reason: string; content: Array<{ type: string; text?: string }>; usage: { input_tokens: number; output_tokens: number; cache_read_input_tokens?: number; cache_creation_input_tokens?: number } }

/** Undefined where no model may do this, so that nothing is ever sent to one that was not tested. */
export function sorterIn(env: Pick<Env, "AI" | "AI_GATEWAY" | "MONTH_MODEL" | "ANTHROPIC_API_KEY">, o: { firmId: string; spend: SpendDesk; registry: readonly ModelRow[]; now(): number }): ((item: string, ask: SortAsk) => Promise<string>) | undefined {
  const { AI: ai, AI_GATEWAY: gateway, ANTHROPIC_API_KEY: key } = env;
  const chosen = route({ activity: "sort_support", dataClass: "personal", tokens: SUPPORT.contextTokens }, o.registry);
  if (!ai || !gateway || !key || env.MONTH_MODEL !== "live" || chosen.kind !== "route") return undefined;
  const model = chosen.models[0]!;
  return async (item, ask) => {
    const may = await o.spend.mayStart().catch(() => { throw new NotAsked("No model was asked: our own firm's budget could not be read."); });
    if (!may.ok) throw new NotAsked(`No model was asked: our own firm is ${may.reason === "stopped" ? "stopped" : "over its budget"}.`);
    const correlationId = `support-${item.replaceAll("/", "-")}`;
    const res = await gatewayFetch(ai as unknown as AiBinding, () => ({ job: correlationId, worker: SUPPORT.worker }))(`${GATEWAY_ROOT}${gateway}/anthropic/v1/messages`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "cf-aig-authorization": `Bearer ${CLOUDFLARE_GATEWAY_BINDING_AUTH_SENTINEL}` },
      body: JSON.stringify({ model, max_tokens: MOST_OUT, system: ask.system, messages: [{ role: "user", content: ask.user }] }),
      signal: AbortSignal.timeout(60_000),
    });
    // A refusal, and "busy" (503, 529), come before any answer is made. After any other failure nobody knows.
    if (!res.ok) throw new (res.status < 500 || res.status === 503 || res.status === 529 ? NotAsked : Error)(`The support worker's model answered ${res.status}.`);
    const out = (await res.json()) as Out;
    const t = { input: out.usage.input_tokens, output: out.usage.output_tokens, cacheRead: out.usage.cache_read_input_tokens ?? 0, cacheWrite: out.usage.cache_creation_input_tokens ?? 0 };
    try {
      await o.spend.recordUsage(o.firmId, {
        jobs: [], entries: [],
        calls: [{ callId: `support:${out.id}`, correlationId, jobKind: "chat_turn", clientId: null, model, provider: "anthropic", tokensIn: t.input, tokensOut: t.output, cacheRead: t.cacheRead, cacheWrite: t.cacheWrite, costMicros: costMicros(model, t).toString(), currency: "USD", calledAt: new Date(o.now()).toISOString(), worker: SUPPORT.worker, workerVersion: SUPPORT.version, activity: "sort_support", dataClass: "personal" }],
      });
    } catch {
      logJob(correlationId, { event: "usage_not_counted", firm: o.firmId, calls: 1, say: "Our own firm's coordinator did not take the support worker's cost." }, "warn");
    }
    if (out.stop_reason !== "end_turn") throw new Error(`The support worker's model stopped early (${out.stop_reason}).`);
    return out.content.find((c) => c.type === "text")?.text ?? "";
  };
}

// Assumed by Claude: the cost is written as a chat turn with the activity "sort_support", because a new kind of job would need a change to the database.
