// Step 32: the search as the Worker runs it: the records behind the walls, and the embeddings model through our gateway.
import { activityLog } from "../controls/records";
import type { RecordsConnection } from "../db/records-connection";
import { embeddingsThroughGateway } from "../platform/gateway";
import type { AiBinding } from "@earendil-works/pi-ai/api/cloudflare-ai-binding";
import { MODEL_REGISTRY } from "../platform/models";
import { inSpan } from "../trace/span";
import type { JobKind } from "../usage/usage";
import { checkThroughGateway, type SpendDesk } from "./check-model";
import { countedEmbedder } from "./embed-spend";
import { searchDocuments, type SearchResult } from "./search";

/** The private log of the founder's final pick (22 December 2026): how searches go over time, so drift shows. Numbers only. */
export const logLine = (r: SearchResult) => JSON.stringify({ event: "search", outcome: r.outcome, shown: r.passages.length, nearMisses: r.nearMisses, nearest: r.nearest === null ? null : Math.round(r.nearest * 100) / 100 });

export type Search = (firmId: string, clientId: string, question: string, job: { correlationId: string; jobKind: JobKind }, by: string) => Promise<SearchResult>;

/** Undefined where there is no database, no model, no gateway or no key: the tool then says it can't search. The question comes cleaned (src/tools/search.ts). */
export function searchIn(env: Pick<Env, "AI" | "AI_GATEWAY" | "MONTH_MODEL" | "ANTHROPIC_API_KEY">, records: Pick<RecordsConnection, "ledger" | "tx"> | undefined, spend: (firmId: string) => SpendDesk): Search | undefined {
  const { AI: ai, AI_GATEWAY: gateway, ANTHROPIC_API_KEY: key } = env;
  // As for every other call to Claude: only where MONTH_MODEL is "live".
  if (!records || !ai || !gateway || !key || env.MONTH_MODEL !== "live") return undefined;
  return async (firmId, clientId, question, job, by) => {
    // Step 33: who searched which client's documents, kept first. The question itself is not kept. No record, no search.
    await activityLog(records).note(firmId, { who: by, what: "searched", clientId });
    const desk = spend(firmId);
    const now = () => new Date();
    // Made for each search, so the model call carries this job's ID (step 35).
    const counted = countedEmbedder(embeddingsThroughGateway(env, job.correlationId)!, { spend: desk, firmId, job: { ...job, clientId }, now });
    const answers = checkThroughGateway({ ai: ai as unknown as AiBinding, gateway, key, spend: desk, registry: MODEL_REGISTRY, now })(firmId, { ...job, clientId });
    const r = await inSpan({ correlation: job.correlationId, part: "search", name: "search", attributes: { firm: firmId } }, async (span) => {
      const found = await searchDocuments({ sql: records.ledger, embedder: counted, answers }, { firmId, clientId }, question);
      span.set({ outcome: found.outcome, shown: found.passages.length });
      return found;
    });
    console.log(logLine(r));
    return r;
  };
}

// Assumed by Claude:
// - The log keeps no question and no document name, so it shows that searches drift, not which question went wrong. Worker logs run out within days.
