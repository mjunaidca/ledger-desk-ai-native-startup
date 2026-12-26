// Delivering the outbox. A change writes its announcement in the same transaction (case-file.ts), so
// neither can exist without the other. What is left is to deliver it at least once and show it once.
//
// - After a change, a message on the queue says only "this firm has something waiting". The message
//   carries no news itself: what to announce is always read from the firm's own rows.
// - The consumer delivers each waiting row, then marks it as sent. A crash between the two delivers
//   it again, and the receiver knows the row's ID.
// - If the message is lost, or every try failed, the row is still unsent and the scheduled run nudges again.
//
// Today the receiver is the firm's notice list in its coordinator. Who is told, and through which
// channel, comes with sign-in (step 20); only `deliver` below changes then.
import { recordsOver } from "../db/records-connection";
import { postgresCaseFile } from "../ssor/postgres-case-file";
import type { Announcement, CaseFile } from "./contract";
import { logJob } from "../usage/usage";
import { errorKind } from "../privacy/clean";

export interface OutboxWaiting {
  kind: "outbox-waiting";
  firmId: string;
}
export interface DeliveryDeps {
  waiting(): Promise<Announcement[]>;
  deliver(row: Announcement): Promise<void>;
  markSent(outboxId: string): Promise<boolean>;
}

/** Some rows still wait. The name and code reach the queue's log line, which leaves this message out (errorKind in privacy/clean.ts). */
class StillWaiting extends Error {
  constructor(name: "NotDelivered" | "NotMarkedSent", cause: unknown, message: string) {
    super(message);
    this.name = name;
    const e = cause as { code?: unknown; name?: unknown } | null | undefined;
    this.code = e?.code ?? e?.name;
  }
  readonly code: unknown;
}

export async function deliverWaiting(deps: DeliveryDeps): Promise<void> {
  const rows = await deps.waiting();
  let failed = 0;
  let first: { name: "NotDelivered" | "NotMarkedSent"; cause: unknown } | undefined;
  for (const row of rows) {
    let name: "NotDelivered" | "NotMarkedSent" = "NotDelivered";
    try {
      await deps.deliver(row);
      name = "NotMarkedSent";
      await deps.markSent(row.id);
    } catch (cause) {
      failed += 1;
      first ??= { name, cause };
    }
  }
  if (first) throw new StillWaiting(first.name, first.cause, `${failed} of ${rows.length} announcements could not be delivered and marked as sent. They still wait.`);
}

/** The same delivery with this Worker's own bindings. */
export async function deliverWaitingIn(env: Pick<Env, "COORDINATOR" | "RECORDS_DB">, firmId: string): Promise<void> {
  const co = env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:${firmId}`));
  const sql = env.RECORDS_DB ? recordsOver(env.RECORDS_DB.connectionString) : undefined;
  const caseFile: Pick<CaseFile, "waitingToSend" | "markSent"> = sql
    ? postgresCaseFile(sql)
    : {
        waitingToSend: (...a) => co.standIn("waitingToSend", a) as ReturnType<CaseFile["waitingToSend"]>,
        markSent: (...a) => co.standIn("markSent", a) as ReturnType<CaseFile["markSent"]>,
      };
  try {
    await deliverWaiting({ waiting: () => caseFile.waitingToSend(firmId), deliver: (row) => co.notify(firmId, row), markSent: (id) => caseFile.markSent(firmId, id) });
  } finally {
    await sql?.close();
  }
}

/** Says that a firm has something waiting. It never fails the work it follows: that work is done, and the row waits. */
export async function nudgeOutbox(env: Pick<Env, "MONTH_EVENTS">, firmId: string, job?: string): Promise<void> {
  try {
    if (!env.MONTH_EVENTS) throw new Error("MONTH_EVENTS is not bound.");
    await env.MONTH_EVENTS.send({ kind: "outbox-waiting", firmId });
  } catch (e) {
    // Step 25: with the ID of the job that wrote the announcement (a month's), when there is one.
    // Step 28's follow-up (25 December 2026): the kind of each error is kept, name and code only, never its message.
    const say = `An announcement could not be queued (${errorKind(e)}). It waits for the next scheduled run.`;
    if (job) logJob(job, { event: "announcement_waiting", firm: firmId, say }, "warn");
    else console.warn(say);
  }
}

/** The scheduled run's share: finds the firms with something unsent. */
export async function nudgeWaitingFirms(deps: { firmIds(): Promise<string[]>; waiting(firmId: string): Promise<number>; send(firmId: string): Promise<void> }): Promise<void> {
  const firms = await deps.firmIds();
  let failed = 0;
  const kinds = new Set<string>();
  for (const firmId of firms) {
    try {
      if ((await deps.waiting(firmId)) > 0) await deps.send(firmId);
    } catch (e) {
      failed += 1;
      kinds.add(errorKind(e));
    }
  }
  if (failed > 0) throw new Error(`The outbox of ${failed} of ${firms.length} firms could not be checked. The next run tries again. Kinds of error: ${[...kinds].join(", ")}.`);
}

// Assumed by Claude (step 25): a nudge after a month's step carries the month's job ID; the scheduled run's nudge is
// the firm's, not one job's, and has none.
