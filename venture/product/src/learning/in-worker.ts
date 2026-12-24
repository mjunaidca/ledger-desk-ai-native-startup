// Step 43: the learning parts as the Worker runs them.
import type { RecordsConnection } from "../db/records-connection";
import { recordsOver } from "../db/records-connection";
import type { MonthKey } from "../month/contract";
import { createOnce } from "../month/start";
import { embeddingsThroughGateway } from "../platform/gateway";
import { MODEL_REGISTRY } from "../platform/models";
import { cleaner } from "../privacy/clean";
import { filterFrom, hasFilter } from "../privacy/filter";
import type { SpendDesk } from "../search/check-model";
import { countedEmbedder } from "../search/embed-spend";
import { postgresCaseFile } from "../ssor/postgres-case-file";
import { mayDream } from "./model";
import { dreamIdFor, learnTonight } from "./nightly";
import { type Suggester, suggesterOver } from "./suggest";

/** Undefined where there is no database, model or privacy filter: then a line is asked about without a suggestion. */
export function suggesterIn(env: Pick<Env, "AI" | "AI_GATEWAY" | "PRIVACY_FILTER" | "PRIVACY_FILTER_CONTAINER" | "PRIVACY_FILTER_URL">, records: Pick<RecordsConnection, "ledger"> | undefined, spend: (firmId: string) => SpendDesk): Suggester | undefined {
  const job = `lessons-${crypto.randomUUID()}`;
  const model = embeddingsThroughGateway(env, job);
  if (!records || !model || !hasFilter(env)) return undefined;
  return suggesterOver({
    sql: records.ledger,
    clean: cleaner(filterFrom(env)),
    embedder: ({ firmId, clientId }) => countedEmbedder(model, { spend: spend(firmId), firmId, job: { correlationId: job, jobKind: "dream", clientId }, now: () => new Date() }),
  });
}

export async function runLearning(env: Env): Promise<void> {
  const url = env.RECORDS_DB?.connectionString;
  if (!url || !hasFilter(env)) return;
  const sql = recordsOver(url);
  const workflow = env.DREAM;
  try {
    await learnTonight({
      firmIds: () => sql.firmIds(),
      notKept: async (firmId) => {
        // Every month that ended, however long ago; those of each client that have a row are then left out.
        const ended = (await postgresCaseFile(sql).monthsToCheck(firmId, "2000-01-01T00:00:00Z")).filter(({ matter: m }) => m.state === "finished" || m.state === "rejected" || m.state === "expired").map(({ matter: m }) => m);
        const out: Array<{ clientId: string; month: string }> = [];
        for (const clientId of new Set(ended.map((m) => m.clientId))) {
          const kept = new Set((await sql.ledger.tx({ firmId, clientId }, (q) => q("SELECT month FROM experience"))).map((r) => String(r.month)));
          out.push(...ended.filter((m) => m.clientId === clientId && !kept.has(m.month)).map((m) => ({ clientId, month: m.month })));
        }
        return out;
      },
      keep: (key: MonthKey) => env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:${key.firmId}`)).keepExperience(key),
      ...(workflow && mayDream(MODEL_REGISTRY) ? { startDream: async (firmId, week) => void (await createOnce(workflow, dreamIdFor({ firmId, week }), { firmId, week })) } : {}),
    }, new Date());
  } finally {
    await sql.close();
  }
}

// Assumed by Claude:
// - None.
