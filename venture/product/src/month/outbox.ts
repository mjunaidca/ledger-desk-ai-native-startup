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

export interface OutboxWaiting {
  kind: "outbox-waiting";
  firmId: string;
}
export interface DeliveryDeps {
  waiting(): Promise<Announcement[]>;
  deliver(row: Announcement): Promise<void>;
  markSent(outboxId: string): Promise<boolean>;
}

export async function deliverWaiting(deps: DeliveryDeps): Promise<void> {
  const rows = await deps.waiting();
  let failed = 0;
  for (const row of rows) {
    try {
      await deps.deliver(row);
      await deps.markSent(row.id);
    } catch {
      failed += 1;
    }
  }
  if (failed > 0) throw new Error(`${failed} of ${rows.length} announcements could not be delivered. They still wait.`);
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
export async function nudgeOutbox(env: Pick<Env, "MONTH_EVENTS">, firmId: string): Promise<void> {
  try {
    if (!env.MONTH_EVENTS) throw new Error("MONTH_EVENTS is not bound.");
    await env.MONTH_EVENTS.send({ kind: "outbox-waiting", firmId });
  } catch {
    console.warn("An announcement could not be queued. It waits for the next scheduled run.");
  }
}

/** The scheduled run's share: finds the firms with something unsent. */
export async function nudgeWaitingFirms(deps: { firmIds(): Promise<string[]>; waiting(firmId: string): Promise<number>; send(firmId: string): Promise<void> }): Promise<void> {
  const firms = await deps.firmIds();
  let failed = 0;
  for (const firmId of firms) {
    try {
      if ((await deps.waiting(firmId)) > 0) await deps.send(firmId);
    } catch {
      failed += 1;
    }
  }
  if (failed > 0) throw new Error(`The outbox of ${failed} of ${firms.length} firms could not be checked. The next run tries again.`);
}
