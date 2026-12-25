// The schedule: each client has its own day of the month, set by its firm. A run finds every client
// whose day has come and whose month has not started, and puts one message for each on the queue.
// The queue's consumer (events.ts) starts each month, so one client's failure is tried again alone.
//
// A run remembers nothing: it asks each firm what is due now. So a missed run is made up for by the
// next one, two runs at once do no harm, and a firm that was stopped is picked up after it resumes.
// All dates are UTC. A run at noon UTC falls on the same date across the United States.
import { recordsOver } from "../db/records-connection";
import { postgresCaseFile } from "../ssor/postgres-case-file";
import type { MonthKey } from "./contract";
import { nudgeWaitingFirms } from "./outbox";
import { errorKind } from "../privacy/clean";

/** The most messages the queue takes in one call. */
const MOST_AT_ONCE = 100;

export interface MonthDue extends MonthKey {
  kind: "month-due";
}
export interface ScheduleDeps {
  at: Date;
  firmIds(): Promise<string[]>;
  /** The firm's clients whose day has come and whose month has not started. */
  due(firmId: string, at: Date): Promise<string[]>;
  /** The firm's months that were asked for and have not started, whatever month they are for. */
  waitingToStart?(firmId: string): Promise<Array<{ clientId: string; month: string }>>;
  send(messages: MonthDue[]): Promise<void>;
}

/** The month to close on this date: the calendar month before it. */
export function monthBefore(at: Date): string {
  return new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth() - 1, 1)).toISOString().slice(0, 7);
}

export async function queueDueMonths(deps: ScheduleDeps): Promise<{ queued: number }> {
  const month = monthBefore(deps.at);
  const firms = await deps.firmIds();
  let queued = 0;
  let failed = 0;
  // Step 28's follow-up (25 December 2026): the kind of each error is kept, name and code only, never its message.
  const kinds = new Set<string>();
  for (const firmId of firms) {
    try {
      const asked = new Set<string>();
      const ask = async (months: Array<{ clientId: string; month: string }>) => {
        const fresh = months.filter((m) => !asked.has(`${m.clientId}|${m.month}`));
        for (let i = 0; i < fresh.length; i += MOST_AT_ONCE) {
          const messages = fresh.slice(i, i + MOST_AT_ONCE).map((m): MonthDue => ({ kind: "month-due", firmId, clientId: m.clientId, month: m.month }));
          await deps.send(messages);
          queued += messages.length;
        }
        for (const m of fresh) asked.add(`${m.clientId}|${m.month}`);
      };
      await ask((await deps.due(firmId, deps.at)).map((clientId) => ({ clientId, month })));
      // An event can ask for any month, and it may have come while the firm was stopped or out of budget.
      await ask((await deps.waitingToStart?.(firmId)) ?? []);
    } catch (e) {
      // The other firms go on. This one is still due at the next run.
      failed += 1;
      kinds.add(errorKind(e));
    }
  }
  if (failed > 0) throw new Error(`The schedule could not finish ${failed} of ${firms.length} firms. They are still due at the next run. Kinds of error: ${[...kinds].join(", ")}.`);
  return { queued };
}

/** The same run with this Worker's own bindings. */
export async function runSchedule(env: Env, at: Date): Promise<void> {
  const url = env.RECORDS_DB?.connectionString;
  if (!url) {
    console.warn("No database is bound, so there is no list of firms and the schedule started nothing.");
    return;
  }
  const queue = env.MONTH_EVENTS;
  if (!queue) throw new Error("MONTH_EVENTS is not bound, so the schedule cannot start any month.");
  const sql = recordsOver(url);
  try {
    const firmIds = () => sql.firmIds();
    const caseFile = postgresCaseFile(sql);
    // Each half does its own work whatever happens to the other, and the run fails if either did.
    const halves = await Promise.allSettled([
      queueDueMonths({
        at,
        firmIds,
        due: (firmId, when) => env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:${firmId}`)).dueClients(when.getTime()),
        waitingToStart: async (firmId) => (await caseFile.monthsToCheck(firmId, at.toISOString())).filter((m) => m.matter.state === "starting").map(({ matter }) => ({ clientId: matter.clientId, month: matter.month })),
        send: async (messages) => void (await queue.sendBatch(messages.map((body) => ({ body })))),
      }),
      nudgeWaitingFirms({
        firmIds,
        // A firm with a close.ready address is looked at every time: its receiver may have been down longer than the queue tries.
        waiting: async (firmId) => (await caseFile.waitingToSend(firmId)).length || (await env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:${firmId}`)).readyList(firmId)).length,
        send: async (firmId) => void (await queue.send({ kind: "outbox-waiting", firmId })),
      }),
    ]);
    const why = halves.flatMap((h) => (h.status === "rejected" ? [String((h.reason as Error)?.message ?? h.reason)] : []));
    if (why.length) throw new Error(why.join(" "));
  } finally {
    await sql.close();
  }
}
