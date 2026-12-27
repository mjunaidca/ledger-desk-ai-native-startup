// Step 32: the model behind the second check (check.ts), inside the Worker. The register chooses it, it is called through
// our gateway only, the firm's coordinator says first whether the firm may spend, and the cost is counted in the firm's budget.
import { type AiBinding, CLOUDFLARE_GATEWAY_BINDING_AUTH_SENTINEL } from "@earendil-works/pi-ai/api/cloudflare-ai-binding";
import { gatewayFetch, GATEWAY_ROOT } from "../platform/gateway";
import { type AccountFault, AccountRefused } from "../platform/refusal";
import { route } from "../platform/router";
import type { ModelRow } from "../platform/types";
import { costMicros, type JobKind, logJob, type UsageIn } from "../usage/usage";
import { type AnswerCheck, askFor, readAnswer } from "./check";
import { errorKind } from "../privacy/clean";

/** The two things asked of the firm's coordinator. */
export interface SpendDesk {
  mayStart(): Promise<{ ok: true } | { ok: false; reason: "stopped" | "over_budget" }>;
  recordUsage(firmId: string, u: UsageIn): Promise<{ allowed: boolean; month: string }>;
}
/** The job this search belongs to, so its cost stands beside the job's other costs. */
export interface SearchJob { correlationId: string; jobKind: JobKind; clientId: string }

/** Room for the thinking Haiku 5.5 does before it answers: with 200 its answer was cut short (22 December 2026). */
const MOST_OUT = 3000;

/** Whose cost a search is, as every worker names its own. Raise the version when what the search sends changes. */
export const SEARCH = { worker: "search", workerVersion: 1 } as const;

export function checkThroughGateway(o: { ai: AiBinding; gateway: string; key: string; spend: SpendDesk; registry: readonly ModelRow[]; now(): Date }) {
  return (firmId: string, job: SearchJob): AnswerCheck => async (question, lines) => {
    const { system, user } = askFor(question, lines);
    // A client's words may still hold a name after masking, so they count as personal.
    const chosen = route({ activity: "check_answer", dataClass: "personal", tokens: Math.ceil((system.length + user.length) / 2) + MOST_OUT }, o.registry);
    if (chosen.kind !== "route") throw new Error(`The second check has no model: ${chosen.reason}.`);
    const may = await o.spend.mayStart();
    if (!may.ok) throw new Error(`The second check was not run: the firm is ${may.reason === "stopped" ? "stopped" : "over its budget"}.`);
    const model = chosen.models[0]!;
    let fault: AccountFault | undefined;
    const res = await gatewayFetch(o.ai, () => ({ job: job.correlationId, worker: "search" }), (f) => { fault = f; })(`${GATEWAY_ROOT}${o.gateway}/anthropic/v1/messages`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": o.key, "anthropic-version": "2023-06-01", "cf-aig-authorization": `Bearer ${CLOUDFLARE_GATEWAY_BINDING_AUTH_SENTINEL}` },
      body: JSON.stringify({ model, max_tokens: MOST_OUT, system, messages: [{ role: "user", content: user }] }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) {
      const said = `The second check's model answered ${res.status}.`;
      throw fault ? new AccountRefused(fault, said) : new Error(said);
    }
    const out = (await res.json()) as { id: string; stop_reason: string; content: Array<{ type: string; text?: string }>; usage: { input_tokens: number; output_tokens: number; cache_read_input_tokens?: number; cache_creation_input_tokens?: number } };
    const t = { input: out.usage.input_tokens, output: out.usage.output_tokens, cacheRead: out.usage.cache_read_input_tokens ?? 0, cacheWrite: out.usage.cache_creation_input_tokens ?? 0 };
    try {
      await o.spend.recordUsage(firmId, {
        jobs: [], entries: [],
        calls: [{ callId: `search:${out.id}`, ...job, ...SEARCH, model, provider: "anthropic", tokensIn: t.input, tokensOut: t.output, cacheRead: t.cacheRead, cacheWrite: t.cacheWrite, costMicros: costMicros(model, t).toString(), currency: "USD", calledAt: o.now().toISOString(), activity: "check_answer", dataClass: "personal" }],
      });
    } catch (e) {
      logJob(job.correlationId, { event: "usage_not_counted", firm: firmId, calls: 1, error: errorKind(e), say: "The firm's coordinator did not take the second check's cost." }, "warn");
    }
    if (out.stop_reason !== "end_turn") throw new Error(`The second check stopped early (${out.stop_reason}).`);
    return readAnswer(out.content.find((c) => c.type === "text")?.text ?? "", lines.length);
  };
}

// Assumed by Claude:
// - A search's worker is called "search", version 1. It is no worker a firm can pause; the name only says whose cost it is.
