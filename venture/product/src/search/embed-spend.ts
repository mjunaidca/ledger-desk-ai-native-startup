// Step 32 (Codex, round 1): the embeddings model costs money too. Before each call the firm's coordinator says whether the
// firm may spend, and the cost is counted before the call is made, so a call that then fails is still counted.
import { costMicros, logJob, type CallIn } from "../usage/usage";
import { SEARCH, type SpendDesk } from "./check-model";
import type { Embedder } from "./embed";
import { errorKind } from "../privacy/clean";

export interface EmbedJob { correlationId: string; jobKind: CallIn["jobKind"]; clientId: string }

export function countedEmbedder(inner: Embedder, o: { spend: SpendDesk; firmId: string; job: EmbedJob; now(): Date }): Embedder {
  return {
    model: inner.model,
    threshold: inner.threshold,
    async embed(texts) {
      const may = await o.spend.mayStart();
      if (!may.ok) throw new Error(`The embeddings model was not asked: the firm is ${may.reason === "stopped" ? "stopped" : "over its budget"}.`);
      const tokensIn = Math.ceil(texts.reduce((n, t) => n + t.length, 0) / 2);
      const t = { input: tokensIn, output: 0, cacheRead: 0, cacheWrite: 0 };
      try {
        await o.spend.recordUsage(o.firmId, {
          jobs: [], entries: [],
          calls: [{ callId: `embed:${crypto.randomUUID()}`, ...o.job, ...SEARCH, model: inner.model, provider: "cloudflare", tokensIn, tokensOut: 0, cacheRead: 0, cacheWrite: 0, costMicros: costMicros(inner.model, t).toString(), currency: "USD", calledAt: o.now().toISOString(), activity: "embed", dataClass: "personal" }],
        });
      } catch (e) {
        logJob(o.job.correlationId, { event: "usage_not_counted", firm: o.firmId, calls: 1, error: errorKind(e), say: "The firm's coordinator did not take the embeddings model's cost." }, "warn");
      }
      return inner.embed(texts);
    },
  };
}

// Assumed by Claude:
// - One token for every two characters: more than the model is likely to count for English, so the budget is never told too little.
