// Step 43: one firm's dream for one week, as a Workflow. For each client: a dream, then the gate for each waiting candidate, then the ways of working its case files hold. A step
// keeps only IDs and counts, because Cloudflare keeps what a step returns. It ends with candidates and reports; what enters
// memory is a reviewer's decision, made elsewhere.
import { WorkflowEntrypoint, type WorkflowEvent, type WorkflowStep } from "cloudflare:workers";
import { NonRetryableError } from "cloudflare:workflows";
import type { AiBinding } from "@earendil-works/pi-ai/api/cloudflare-ai-binding";
import { recordsOver } from "../db/records-connection";
import { MODEL_REGISTRY } from "../platform/models";
import { cleaner } from "../privacy/clean";
import { filterFrom, hasFilter } from "../privacy/filter";
import { countsFilings, toolsIn } from "./tools-in-use";
import { learningBudget, mayDreamNow, somethingNew } from "./budget";
import { runDream } from "./dream";
import { runGate } from "./gate";
import { learningModel, OverLearningBudget } from "./model";
import { dreamIdFor, type DreamWeek } from "./nightly";
import { proposeProcedures } from "./procedures";
import { learnThisWeek, waitingForGate } from "./week";

const TRIES = { retries: { limit: 2, delay: "1 minute", backoff: "exponential" }, timeout: "10 minutes" } as const;

export class Dream extends WorkflowEntrypoint<Env, DreamWeek> {
  async run(event: Readonly<WorkflowEvent<DreamWeek>>, step: WorkflowStep): Promise<void> {
    const { firmId, week } = event.payload;
    const correlationId = dreamIdFor(event.payload);
    if (event.instanceId !== correlationId) throw new NonRetryableError("This Workflow's ID is not its firm's and week's.");
    const { AI: ai, AI_GATEWAY: gateway, ANTHROPIC_API_KEY: key, RECORDS_DB: db } = this.env;
    if (!db || !ai || !gateway || !key || this.env.MONTH_MODEL !== "live" || !hasFilter(this.env)) throw new NonRetryableError("The records, the gateway, the model or the privacy filter is not set up.");
    const co = this.env.COORDINATOR.get(this.env.COORDINATOR.idFromName(`firm:${firmId}`));
    const withRecords = async <T>(use: (sql: ReturnType<typeof recordsOver>) => Promise<T>): Promise<T> => {
      const sql = recordsOver(db.connectionString);
      try { return await use(sql); } finally { await sql.close(); }
    };
    // Each call opens its own connection: a reservation must be kept even when the step around it fails.
    const budget = { reserve: (f: string, id: string, m: bigint) => withRecords((sql) => learningBudget(sql).reserve(f, id, m)), settle: (f: string, id: string, m: bigint) => withRecords((sql) => learningBudget(sql).settle(f, id, m)) };
    const model = learningModel({ ai: ai as unknown as AiBinding, gateway, key, budget, spend: { mayStart: () => co.mayStart(), recordUsage: (f, u) => co.recordUsage(f, u) }, registry: MODEL_REGISTRY, now: () => new Date() });
    // A budget that is spent is not a passing fault, so the step is not tried again.
    const ask: typeof model = (...a) => model(...a).catch((e: unknown) => { throw e instanceof OverLearningBudget ? new NonRetryableError(e.message) : e; });
    const may = await step.do("may learn", TRIES, () => withRecords((sql) => mayDreamNow(sql, firmId)));
    if (may !== "yes") console.log(JSON.stringify({ event: "learning_stopped", firm: firmId, week, why: may }));
    // With nothing passing no new dream starts, but a candidate still waiting for the gate gets its answer.
    if (may === "no settings" || may === "budget spent") return;
    const clients = await step.do("clients", TRIES, () => withRecords(async (sql) => (await sql.tx<Array<{ client_id: unknown }>>(firmId, (q) => q("SELECT client_id FROM door_clients WHERE firm_id = $1 ORDER BY client_id", [firmId]) as never)).map((r) => String(r.client_id))));
    const clean = cleaner(filterFrom(this.env));
    await learnThisWeek({
      dream: async (clientId) => {
        const books = { firmId, clientId };
        if (may !== "yes" || !(await step.do(`anything new ${clientId}`, TRIES, () => withRecords((sql) => somethingNew(sql, books))))) return undefined;
        return step.do(`dream ${clientId}`, TRIES, () => withRecords((sql) => runDream({ sql, countTool: countsFilings(toolsIn(this.env)), ask: (p) => ask("dream", { ...books, correlationId }, p) }, books, { dreamId: `week-${week}`, now: new Date() })));
      },
      waiting: (clientId) => step.do(`waiting ${clientId}`, TRIES, () => withRecords((sql) => waitingForGate({ sql }, { firmId, clientId }))),
      gate: (clientId, id) => {
        const books = { firmId, clientId };
        return step.do(`gate ${id}`, TRIES, () => withRecords(async (sql) => {
          const author = (await sql.learning.tx<Array<{ proposer_model: unknown }>>("lesson_gate", books, (q) => q("SELECT proposer_model FROM lesson_candidates WHERE candidate_id = $1::uuid", [id]) as never))[0]?.proposer_model;
          const r = await runGate({ sql, clean, judge: (p) => ask("judge_lesson", { ...books, correlationId }, p, String(author)) }, books, id, `week-${week}`);
          return { result: r.result, targets: r.targets, broken: r.broken.length };
        }));
      },
      procedures: (clientId) => step.do(`procedures ${clientId}`, TRIES, () => withRecords((sql) => proposeProcedures({ sql }, { firmId, clientId }))),
      failed: (what, error) => console.warn(JSON.stringify({ event: `${what}_failed`, firm: firmId, week, error })),
    }, clients);
  }
}

// Assumed by Claude:
// - None.
