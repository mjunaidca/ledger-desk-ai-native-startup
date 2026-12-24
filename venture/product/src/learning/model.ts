// Step 43: the dream's and the judge's model, inside the Worker. As for the search's second check (src/search/check-model.ts):
// the register chooses it, only a model that passed that job's test may do it, every call goes through our gateway, the
// firm's coordinator says first whether the firm may spend, and the cost is counted in the firm's budget.
import { type AiBinding, CLOUDFLARE_GATEWAY_BINDING_AUTH_SENTINEL } from "@earendil-works/pi-ai/api/cloudflare-ai-binding";
import { gatewayFetch, GATEWAY_ROOT } from "../platform/gateway";
import { route } from "../platform/router";
import type { Activity, ModelRow } from "../platform/types";
import type { SpendDesk } from "../search/check-model";
import { costMicros, logJob } from "../usage/usage";
import type { Answer, Ask } from "./words";

const MOST_OUT = 8000;
type LearningActivity = Extract<Activity, "dream" | "judge_lesson">;

/** The model for one of the two jobs, or nothing. `not`: a judge is never the lesson's author. */
export function modelFor(activity: LearningActivity, registry: readonly ModelRow[], tokens: number, not?: string): string | undefined {
  const r = route({ activity, dataClass: "personal", tokens }, registry.filter((m) => m.id !== not));
  return r.kind === "route" ? r.models[0] : undefined;
}
/** Whether both jobs have a model, and not the same one. Until then no dream is started. */
export function mayDream(registry: readonly ModelRow[]): boolean {
  const author = modelFor("dream", registry, MOST_OUT);
  return Boolean(author && modelFor("judge_lesson", registry, MOST_OUT, author));
}

export function learningModel(o: { ai: AiBinding; gateway: string; key: string; spend: SpendDesk; registry: readonly ModelRow[]; now(): Date }) {
  return async (activity: LearningActivity, job: { firmId: string; clientId: string; correlationId: string }, ask: Ask, not?: string): Promise<Answer> => {
    const model = modelFor(activity, o.registry, Math.ceil((ask.system.length + ask.user.length) / 2) + MOST_OUT, not);
    if (!model) throw new Error(`No model has passed the test for this work (${activity}).`);
    const may = await o.spend.mayStart();
    if (!may.ok) throw new Error(`No model was asked: the firm is ${may.reason === "stopped" ? "stopped" : "over its budget"}.`);
    const res = await gatewayFetch(o.ai, () => ({ job: job.correlationId, worker: "learning" }))(`${GATEWAY_ROOT}${o.gateway}/anthropic/v1/messages`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": o.key, "anthropic-version": "2023-06-01", "cf-aig-authorization": `Bearer ${CLOUDFLARE_GATEWAY_BINDING_AUTH_SENTINEL}` },
      body: JSON.stringify({ model, max_tokens: MOST_OUT, system: ask.system, messages: [{ role: "user", content: ask.user }] }),
      signal: AbortSignal.timeout(120_000),
    });
    if (!res.ok) throw new Error(`The learning model answered ${res.status}.`);
    const out = (await res.json()) as { id: string; stop_reason: string; content: Array<{ type: string; text?: string }>; usage: { input_tokens: number; output_tokens: number; cache_read_input_tokens?: number; cache_creation_input_tokens?: number } };
    const t = { input: out.usage.input_tokens, output: out.usage.output_tokens, cacheRead: out.usage.cache_read_input_tokens ?? 0, cacheWrite: out.usage.cache_creation_input_tokens ?? 0 };
    const micros = costMicros(model, t);
    try {
      await o.spend.recordUsage(job.firmId, {
        jobs: [], entries: [],
        calls: [{ callId: `learn:${out.id}`, correlationId: job.correlationId, jobKind: "dream", clientId: job.clientId, model, provider: "anthropic", tokensIn: t.input, tokensOut: t.output, cacheRead: t.cacheRead, cacheWrite: t.cacheWrite, costMicros: micros.toString(), currency: "USD", calledAt: o.now().toISOString(), activity, dataClass: "personal" }],
      });
    } catch {
      logJob(job.correlationId, { event: "usage_not_counted", firm: job.firmId, calls: 1, say: "The firm's coordinator did not take the learning model's cost." }, "warn");
    }
    if (out.stop_reason !== "end_turn") throw new Error(`The learning model stopped early (${out.stop_reason}).`);
    return { model, text: out.content.find((c) => c.type === "text")?.text ?? "", costMicros: micros };
  };
}

// Assumed by Claude:
// - Masked words may still hold a name, so they count as personal data, as in the search.
