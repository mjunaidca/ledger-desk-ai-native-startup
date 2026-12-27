// Step 43: the dream's and the judge's model, inside the Worker. As for the search's second check (src/search/check-model.ts):
// the register chooses it, only a model that passed that job's test may do it, every call goes through our gateway, the
// firm's coordinator says first whether the firm may spend, and the cost is counted in the firm's budget.
import { type AiBinding, CLOUDFLARE_GATEWAY_BINDING_AUTH_SENTINEL } from "@earendil-works/pi-ai/api/cloudflare-ai-binding";
import { gatewayFetch, GATEWAY_ROOT } from "../platform/gateway";
import { route } from "../platform/router";
import type { Activity, ModelRow } from "../platform/types";
import type { SpendDesk } from "../search/check-model";
import { costMicros, logJob } from "../usage/usage";
import type { LearningBudget } from "./budget";
import { converse, sizeOf, type Turn } from "./converse";
import type { Answer, Ask } from "./words";

const MOST_OUT = 8000;
/** The most one question to a tool can add to the next turn: the model's own turn, and a short answer. */
const EACH_QUESTION = MOST_OUT + 2000;
/** Whose cost a learning call is, as every worker names its own. Raise the version when what is sent changes. */
export const LEARNING = { worker: "learning", workerVersion: 1 } as const;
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

/** The firm's learning budget for the month can't take this call. */
export class OverLearningBudget extends Error {
  constructor() { super("No model was asked: the firm's learning budget for this month can't take this call."); }
}

export function learningModel(o: { ai: AiBinding; gateway: string; key: string; spend: SpendDesk; budget: LearningBudget; registry: readonly ModelRow[]; now(): Date }) {
  return async (activity: LearningActivity, job: { firmId: string; clientId: string; correlationId: string }, ask: Ask, not?: string): Promise<Answer> => {
    const tokens = Math.ceil((ask.system.length + ask.user.length) / 2) + MOST_OUT;
    // A history too long to leave room for the questions is read without the tool, as before it existed.
    const room = ask.tool && modelFor(activity, o.registry, tokens + ask.tool.most * EACH_QUESTION, not);
    const model = room || modelFor(activity, o.registry, tokens, not);
    if (!model) throw new Error(`No model has passed the test for this work (${activity}).`);
    let spent = 0n;
    const said = await converse(room ? ask : { system: ask.system, user: ask.user }, async (request) => {
      const may = await o.spend.mayStart();
      if (!may.ok) throw new Error(`No model was asked: the firm is ${may.reason === "stopped" ? "stopped" : "over its budget"}.`);
      // Step 44: the most this call can cost comes out of the firm's learning budget before the model is asked.
      const callId = `learn-${crypto.randomUUID()}`;
      const most = costMicros(model, { input: sizeOf(request), output: MOST_OUT, cacheRead: 0, cacheWrite: 0 });
      if (!(await o.budget.reserve(job.firmId, callId, most))) throw new OverLearningBudget();
      const res = await gatewayFetch(o.ai, () => ({ job: job.correlationId, worker: LEARNING.worker }))(`${GATEWAY_ROOT}${o.gateway}/anthropic/v1/messages`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-api-key": o.key, "anthropic-version": "2023-06-01", "cf-aig-authorization": `Bearer ${CLOUDFLARE_GATEWAY_BINDING_AUTH_SENTINEL}` },
        body: JSON.stringify({ model, max_tokens: MOST_OUT, ...request }),
        signal: AbortSignal.timeout(120_000),
      });
      if (!res.ok) throw new Error(`The learning model answered ${res.status}.`);
      const out = (await res.json()) as Turn & { id: string; usage: { input_tokens: number; output_tokens: number; cache_read_input_tokens?: number; cache_creation_input_tokens?: number } };
      const t = { input: out.usage.input_tokens, output: out.usage.output_tokens, cacheRead: out.usage.cache_read_input_tokens ?? 0, cacheWrite: out.usage.cache_creation_input_tokens ?? 0 };
      const micros = costMicros(model, t);
      spent += micros;
      // If this fails the call stays counted at its most, which is never too little.
      await o.budget.settle(job.firmId, callId, micros).catch(() => logJob(job.correlationId, { event: "learning_not_settled", firm: job.firmId, say: "The learning budget keeps this call at what it reserved." }, "warn"));
      try {
        await o.spend.recordUsage(job.firmId, {
          jobs: [], entries: [],
          calls: [{ callId: `learn:${out.id}`, correlationId: job.correlationId, jobKind: "dream", clientId: job.clientId, ...LEARNING, model, provider: "anthropic", tokensIn: t.input, tokensOut: t.output, cacheRead: t.cacheRead, cacheWrite: t.cacheWrite, costMicros: micros.toString(), currency: "USD", calledAt: o.now().toISOString(), activity, dataClass: "personal" }],
        });
      } catch {
        logJob(job.correlationId, { event: "usage_not_counted", firm: job.firmId, calls: 1, say: "The firm's coordinator did not take the learning model's cost." }, "warn");
      }
      return out;
    });
    // How often the tool is asked decides whether it stays (docs/typed-tools/count-filings.md). Counts only, never what was asked.
    if (room) logJob(job.correlationId, { event: "learning_tool", firm: job.firmId, tool: ask.tool!.name, asks: said.toolAsks ?? 0, notMine: said.notMine ?? 0 });
    return { model, text: said.text, costMicros: spent, ...(said.toolAsks !== undefined && { toolAsks: said.toolAsks }) };
  };
}

// Assumed by Claude:
// - Masked words may still hold a name, so they count as personal data, as in the search.
// - Each turn of a conversation is held, settled and counted as a call of its own. If the budget runs out between two turns, that
//   week's dream gives nothing for this client and what its earlier turns cost stays counted.
// - The usage records also show a skipped tool: such a dream has one "dream" call for its client that week, and not more.
