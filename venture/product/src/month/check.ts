// The check that the case file and the Workflows agree. Once a day it looks at every client's month,
// active or not, and records each mismatch for a person. It repairs nothing: what went wrong is not
// known here, and a wrong repair could post twice or lose an approval.
//
// - A month may be between two steps at the moment of looking, so nothing younger than an hour counts,
//   and a month that moved during the look is left for the next check.
// - An engine that cannot be reached has said nothing. That is a check that failed, never a mismatch.
// - The same mismatch is recorded once. Its record and its announcement are one write (the outbox).
import { recordsOver } from "../db/records-connection";
import type { CaseFile, Matter, MatterState, MismatchKind, NewMismatch } from "./contract";
import { errorKind } from "../privacy/clean";

/** When the check runs, in UTC. Also in cloudflare.config.ts; src/index.ts tells the two schedules apart by it. */
export const CHECK_CRON = "0 3 * * *";
const MOST_AT_ONCE = 100;
/** How long something must have stood before it counts. */
export const SETTLED_MS = 60 * 60 * 1000;
/** Months that ended are looked at for this long. */
export const LOOK_BACK_MS = 35 * 24 * 60 * 60 * 1000;

const UNDER_WAY: ReadonlySet<MatterState> = new Set(["started", "waiting_answer", "waiting_approval", "waiting_signature"]);
const ALIVE: ReadonlySet<string> = new Set(["queued", "running", "waiting", "paused", "waitingForPause"]);
const ENDED: ReadonlySet<string> = new Set(["complete", "errored", "terminated"]);

export interface WaitingEntry {
  id: string;
  /** Whether an open link asks about it. */
  asked: boolean;
  /** When a check first saw it waiting with no link, in epoch milliseconds. */
  seenSince: number;
}
export interface MonthLook {
  matter: Matter;
  /** When the month last changed its state. */
  movedAt: string;
  /** What Cloudflare calls the Workflow's status, or "missing". */
  workflow: string;
  waitingEntries: WaitingEntry[];
}

/** Compares one month's two sides. No outside calls, so every case can be tested. */
export function mismatchesOf({ matter, movedAt, workflow, waitingEntries }: MonthLook, nowMs: number): NewMismatch[] {
  const found: NewMismatch[] = [];
  const add = (what: MismatchKind, detail: string) => found.push({ clientId: matter.clientId, month: matter.month, what, detail, key: [matter.id, what, detail, movedAt].join("|") });
  if (workflow !== "missing" && !ALIVE.has(workflow) && !ENDED.has(workflow)) throw new Error("The engine did not say how this Workflow stands.");

  if (nowMs - Date.parse(movedAt) >= SETTLED_MS) {
    if (matter.state === "starting") add("never_started", workflow);
    else if (UNDER_WAY.has(matter.state)) {
      if (workflow === "missing") add("workflow_missing", matter.state);
      else if (ENDED.has(workflow)) add("workflow_ended", `${matter.state}, ${workflow}`);
    } else if (ALIVE.has(workflow)) add("workflow_still_running", `${matter.state}, ${workflow}`);
  }
  for (const e of waitingEntries) {
    if (e.asked || nowMs - e.seenSince < SETTLED_MS) continue;
    if (matter.state === "waiting_approval" || matter.state === "waiting_signature") add("entry_not_asked", e.id);
    // A month that was rejected or ran out leaves its entries undecided by design. A finished one must not.
    else if (matter.state === "finished") add("entry_left_behind", e.id);
  }
  return found;
}

export interface CheckDeps {
  now(): Date;
  months(): ReturnType<CaseFile["monthsToCheck"]>;
  /** The month as it stands right now. */
  current(matter: Matter): Promise<Matter | null>;
  /** The Workflow's status, or "missing". Throws when the engine cannot be reached. */
  workflow(id: string): Promise<string>;
  waitingEntries(matter: Matter): Promise<WaitingEntry[]>;
  lostEvents(): ReturnType<CaseFile["lostEvents"]>;
  /** Months whose day has passed and that have no case file at all, so no look at the months can find them. */
  neverOpened?(): Promise<Array<{ clientId: string; month: string }>>;
  /** False when it was on record already. */
  record(m: NewMismatch): Promise<boolean>;
}

export async function checkFirm(deps: CheckDeps): Promise<{ recorded: number }> {
  let recorded = 0;
  const keep = async (found: NewMismatch[]) => {
    for (const m of found) if (await deps.record(m)) recorded += 1;
  };
  const months = await deps.months();
  let failed = 0;
  // Step 28's follow-up (25 December 2026): the kind of each error is kept, name and code only, never its message.
  const kinds = new Set<string>();
  for (const { matter, movedAt } of months) {
    try {
      const workflow = await deps.workflow(matter.workflowId);
      const waitingEntries = await deps.waitingEntries(matter);
      const found = mismatchesOf({ matter, movedAt, workflow, waitingEntries }, deps.now().getTime());
      if (found.length && (await deps.current(matter))?.state === matter.state) await keep(found);
    } catch (e) {
      failed += 1;
      kinds.add(errorKind(e));
    }
  }
  await keep((await deps.lostEvents()).map(({ eventId, clientId, month }) => ({ clientId, month, what: "event_not_recorded", detail: eventId, key: `event|${eventId}` })));
  await keep(((await deps.neverOpened?.()) ?? []).map(({ clientId, month }) => ({ clientId, month, what: "never_opened", detail: "", key: `never_opened|${clientId}|${month}` })));
  // The queue logs only this error's name (events.ts), so what kinds they were is logged here.
  if (failed > 0) console.warn(JSON.stringify({ event: "months_not_checked", failed, months: months.length, error: [...kinds].join("; ") }));
  if (failed > 0) throw new Error(`The check could not finish ${failed} of ${months.length} months. Nothing is recorded about them. Kinds of error: ${[...kinds].join(", ")}.`);
  return { recorded };
}

/** Cloudflare says that a Workflow does not exist only in the error's text, as it does for one that exists already. */
export async function statusOf(workflow: Pick<Workflow, "get"> | undefined, id: string): Promise<string> {
  if (!workflow) throw new Error("MONTHLY_CLOSE is not bound, so no Workflow can be looked at.");
  try {
    return (await (await workflow.get(id)).status()).status;
  } catch (e) {
    if (e instanceof Error && e.message.includes("instance.not_found")) return "missing";
    throw e;
  }
}

export interface CheckMonths {
  kind: "check-months";
  firmId: string;
}
/** One message for each firm, so that a firm whose check fails is tried again alone. */
export async function queueChecks(deps: { firmIds(): Promise<string[]>; send(messages: CheckMonths[]): Promise<void> }): Promise<void> {
  const firms = await deps.firmIds();
  let lost = 0;
  const kinds = new Set<string>();
  for (let i = 0; i < firms.length; i += MOST_AT_ONCE) {
    const messages = firms.slice(i, i + MOST_AT_ONCE).map((firmId): CheckMonths => ({ kind: "check-months", firmId }));
    try {
      await deps.send(messages);
    } catch (e) {
      lost += messages.length;
      kinds.add(errorKind(e));
    }
  }
  if (lost > 0) throw new Error(`The check of ${lost} of ${firms.length} firms could not be queued. They are checked at the next run. Kinds of error: ${[...kinds].join(", ")}.`);
}

/** The same run with this Worker's own bindings. */
export async function runCheck(env: Pick<Env, "RECORDS_DB" | "MONTH_EVENTS">): Promise<void> {
  const url = env.RECORDS_DB?.connectionString;
  if (!url) {
    console.warn("No database is bound, so there is no list of firms and the schedule checked nothing.");
    return;
  }
  const queue = env.MONTH_EVENTS;
  if (!queue) throw new Error("MONTH_EVENTS is not bound, so no firm can be checked.");
  const sql = recordsOver(url);
  try {
    await queueChecks({ firmIds: () => sql.firmIds(), send: async (messages) => void (await queue.sendBatch(messages.map((body) => ({ body })))) });
  } finally {
    await sql.close();
  }
}
