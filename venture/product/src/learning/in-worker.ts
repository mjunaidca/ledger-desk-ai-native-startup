// Step 43: the learning parts as the Worker runs them.
import type { LessonsApiDeps } from "../api/lessons";
import type { RecordsConnection } from "../db/records-connection";
import { recordsOver } from "../db/records-connection";
import type { MonthKey } from "../month/contract";
import { createOnce } from "../month/start";
import { embeddingsThroughGateway } from "../platform/gateway";
import { MODEL_REGISTRY } from "../platform/models";
import { cleaner, REFUSE_ALL } from "../privacy/clean";
import { filterFrom, hasFilter } from "../privacy/filter";
import type { SpendDesk } from "../search/check-model";
import { countedEmbedder } from "../search/embed-spend";
import { postgresCaseFile } from "../ssor/postgres-case-file";
import { toolsIn } from "./tools-in-use";
import { approveLesson, revokeLesson } from "./approve";
import { learningOn } from "./budget";
import { mayDream } from "./model";
import { dreamIdFor, learnTonight } from "./nightly";
import { firmReleases, lessonLines } from "./page";
import { type Kept, readToday as todayOver } from "./read-today";
import { checkRelease, makeRelease, promote, readToday, reportCritical, rollBack, settleTonight, startCanary } from "./releases";
import { addCase } from "./signoff";
import { type Suggester, suggesterOver } from "./suggest";

/** What today's filter said about a lesson a short while ago, for as long as this Worker lives. */
const kept: Kept = new Map();

/** Undefined where there is no database, model or privacy filter: then a line is asked about without a suggestion. */
export function suggesterIn(env: Pick<Env, "AI" | "AI_GATEWAY" | "PRIVACY_FILTER" | "PRIVACY_FILTER_CONTAINER" | "PRIVACY_FILTER_URL" | "COUNT_FILINGS">, records: Pick<RecordsConnection, "ledger"> | undefined, spend: (firmId: string) => SpendDesk): Suggester | undefined {
  const job = `lessons-${crypto.randomUUID()}`;
  const model = embeddingsThroughGateway(env, job);
  if (!records || !model || !hasFilter(env)) return undefined;
  return suggesterOver({
    sql: records.ledger,
    clean: cleaner(filterFrom(env)),
    today: todayOver(cleaner(filterFrom(env)), kept),
    tools: toolsIn(env),
    embedder: ({ firmId, clientId }) => countedEmbedder(model, { spend: spend(firmId), firmId, job: { correlationId: job, jobKind: "dream", clientId }, now: () => new Date() }),
  });
}

/** What the reviewer's page does (src/api/lessons.ts). Approving needs the embeddings model and the filter, and a test case or a release's check needs the filter; without them each is refused, and taking back still works. */
export function lessonsFor(env: Pick<Env, "AI" | "AI_GATEWAY" | "PRIVACY_FILTER" | "PRIVACY_FILTER_CONTAINER" | "PRIVACY_FILTER_URL" | "COUNT_FILINGS">, sql: RecordsConnection, spend: (firmId: string) => SpendDesk): Pick<LessonsApiDeps, "lessons" | "releases" | "mask" | "approve" | "revoke" | "addCase" | "release" | "start" | "promote" | "back" | "critical"> {
  const today = (firmId: string, no: number) => {
    if (!hasFilter(env)) throw new Error("RELEASE_NOT_CHECKED: there is no privacy filter here");
    return readToday({ sql, clean: cleaner(filterFrom(env)) }, firmId, no);
  };
  return {
    // With no filter nothing can be read, so no lesson's words are shown.
    lessons: (books, until) => lessonLines(sql, books, todayOver(hasFilter(env) ? cleaner(filterFrom(env)) : REFUSE_ALL, kept), until),
    releases: (firmId) => firmReleases(sql, firmId),
    approve: async (books, o) => {
      const job = `lessons-${crypto.randomUUID()}`;
      const model = embeddingsThroughGateway(env, job);
      if (!model) throw new Error("There is no embeddings model here, so no lesson can be kept.");
      if (!hasFilter(env)) throw new Error("There is no privacy filter here, so a lesson can't be tried again before it is approved.");
      return approveLesson({ sql, clean: cleaner(filterFrom(env)), embedder: countedEmbedder(model, { spend: spend(books.firmId), firmId: books.firmId, job: { correlationId: job, jobKind: "dream", clientId: books.clientId }, now: () => new Date() }) }, books, o);
    },
    revoke: (books, o) => revokeLesson({ sql }, books, o),
    mask: async (text) => {
      if (!hasFilter(env)) throw new Error("There is no privacy filter here, so no test case can be kept.");
      const c = await cleaner(filterFrom(env))("names_too", text);
      return c.ok ? c.text : null;
    },
    addCase: (books, o) => addCase(sql.ledger, books, o),
    release: async (firmId, yes) => {
      if (!hasFilter(env)) throw new Error("There is no privacy filter here, so no release can be checked.");
      const no = await makeRelease(sql, firmId, yes, toolsIn(env));
      const { passed, hidden } = await checkRelease({ sql, clean: cleaner(filterFrom(env)) }, firmId, no);
      return { no, passed, hidden };
    },
    start: async (firmId, o) => {
      await today(firmId, o.no);
      return startCanary(sql, firmId, o);
    },
    promote: async (firmId, o) => {
      await today(firmId, o.no);
      return promote(sql, firmId, o);
    },
    back: (firmId, o) => rollBack(sql, firmId, o),
    critical: (books, o) => reportCritical(sql, books, o),
  };
}

export async function runLearning(env: Env): Promise<void> {
  const url = env.RECORDS_DB?.connectionString;
  if (!url || !hasFilter(env)) return;
  const sql = recordsOver(url);
  const workflow = env.DREAM;
  try {
    await learnTonight({
      firmIds: () => sql.firmIds(),
      isOn: (firmId) => learningOn(sql, firmId),
      notKept: async (firmId) => {
        // Every month that ended, however long ago, also before learning was switched on; those of each client that have a row are then left out.
        const ended = (await postgresCaseFile(sql).monthsToCheck(firmId, "2000-01-01T00:00:00Z")).filter(({ matter: m }) => m.state === "finished" || m.state === "rejected" || m.state === "expired").map(({ matter: m }) => m);
        const out: Array<{ clientId: string; month: string }> = [];
        for (const clientId of new Set(ended.map((m) => m.clientId))) {
          const kept = new Set((await sql.ledger.tx({ firmId, clientId }, (q) => q("SELECT month FROM experience"))).map((r) => String(r.month)));
          out.push(...ended.filter((m) => m.clientId === clientId && !kept.has(m.month)).map((m) => ({ clientId, month: m.month })));
        }
        return out;
      },
      keep: (key: MonthKey) => env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:${key.firmId}`)).keepExperience(key),
      settle: (firmId) => settleTonight({ sql, clean: cleaner(filterFrom(env)) }, firmId),
      ...(workflow && mayDream(MODEL_REGISTRY) ? { startDream: async (firmId, week) => void (await createOnce(workflow, dreamIdFor({ firmId, week }), { firmId, week })) } : {}),
    }, new Date());
  } finally {
    await sql.close();
  }
}

// Assumed by Claude:
// - None.
