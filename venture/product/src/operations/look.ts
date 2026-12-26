// Step 46: what our own firm's object does each time it wakes. First the cases whose time has come, then, once in each
// half hour, a look for new work by each worker, then the daily line. A look that fails is tried at the next one, and
// the daily line says since when it has failed.
import { recordsOver } from "../db/records-connection";
import { MODEL_REGISTRY } from "../platform/models";
import { cleaner, REFUSE_ALL } from "../privacy/clean";
import { filterFrom, hasFilter } from "../privacy/filter";
import type { SpendDesk } from "../search/check-model";
import type { OperationsDesk } from "./desk";
import { LATE_MONTHS, lookAtMonths, monthsFrom } from "./late-months";
import { sorterIn } from "./model";
import { registered } from "./register";
import { lookAtSupport, SUPPORT } from "./support";
import { messagesIn, markedRead } from "../support/contact";

export interface Ours { firmId: string; now(): number; spend: SpendDesk }
type Look = (env: Env, desk: OperationsDesk, o: Ours) => Promise<void>;

const LOOKS: Record<string, Look> = {
  [SUPPORT.worker]: async (env, desk, o) => {
    if (!env.EVIDENCE) throw new Error("There is no store to read messages from.");
    const ask = sorterIn(env, { ...o, registry: MODEL_REGISTRY });
    await lookAtSupport({ now: o.now, read: messagesIn(env.EVIDENCE), clean: hasFilter(env) ? cleaner(filterFrom(env)) : REFUSE_ALL, ...(ask ? { ask } : {}) }, desk);
  },
  [LATE_MONTHS.worker]: async (env, desk, o) => {
    if (!env.RECORDS_DB) throw new Error("There is no database to look at.");
    const records = recordsOver(env.RECORDS_DB.connectionString);
    try {
      await lookAtMonths(monthsFrom(records, o.now), desk);
    } finally {
      await records.close();
    }
  },
};

export async function runDesk(env: Env, desk: OperationsDesk, o: Ours, looks: Record<string, Look> = LOOKS): Promise<void> {
  await desk.tick();
  const mine = [...new Set(registered(env).map((r) => r.operation.worker))].filter((w) => Object.hasOwn(looks, w));
  if (mine.length && desk.beginLook())
    // Side by side, so that a pile of support messages never holds up a late month, or the other way round.
    await Promise.all(mine.map(async (worker) => {
      try {
        await looks[worker]!(env, desk, o);
        desk.looked(worker);
      } catch (e) {
        console.error(JSON.stringify({ event: "operations_look_failed", worker, error: e instanceof Error ? e.name : "unknown" }));
      }
    }));
  if (!mine.length) return;
  const line = await desk.daily(await markedRead(env.EVIDENCE, o.now()));
  // "yes": Telegram took it. "refused": it is tried again. "unknown": it may have arrived, and is not sent again.
  if (line) console.log(JSON.stringify({ event: "operations_daily_line", sent: line }));
}

// Assumed by Claude: half an hour, because severity 1 must reach the founder within the hour and a late month is late after 30 minutes.
