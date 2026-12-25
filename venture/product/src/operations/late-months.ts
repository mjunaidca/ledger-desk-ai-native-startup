// Step 46: our worker that watches every firm's months and tells the founder about one that is stuck. Which of the
// runbook's cases it is follows from the month's state, so it is decided by rule and no model is asked.
// It learns a job number, a state and which of our own sentences the reason begins with. It never gets a firm's or
// client's name, an amount or a person's words. It restarts nothing and ends nothing.
import { z } from "zod";
import type { RecordsConnection } from "../db/records-connection";
import { LATE_MS } from "../health/health";
import type { CaseFile } from "../month/contract";
import { ASKED_SAY, NOT_PREPARED_SAY } from "../month/prepare";
import { postgresCaseFile } from "../ssor/postgres-case-file";
import { monthJobId } from "../usage/usage";
import { NoCase, type Operation, type Registered } from "./contract";
import type { OperationsDesk } from "./desk";

export const LATE_MONTHS: Operation = {
  worker: "late_months",
  version: 1,
  job: "months that are late or stopped",
  contextTokens: 0,
  alone: ["note_firms_own_stop"],
  asks: {},
  cases: {
    entry_outcome_unknown: { to: "founder", minutes: 30, then: "assistant" },
    month_late: { to: "founder", minutes: 60, then: "assistant" },
    month_not_prepared: { to: "founder", minutes: 60, then: "assistant" },
    month_stopped: { to: "founder", minutes: 60, then: "assistant" },
  },
  // Months tend to come late in bunches, and then this one must not wait on the page behind them.
  urgent: ["entry_outcome_unknown"],
  otherwise: { to: "founder", minutes: 60, then: "assistant" },
};
const WHY = ["stop_switch", "paused", "budget"] as const;
export const lateMonths: Registered = {
  operation: LATE_MONTHS,
  acts: { note_firms_own_stop: { details: z.strictObject({ why: z.enum(WHY) }), run: async () => {} } },
};

/** How the reasons begin that src/month/work.ts writes when the firm itself stopped the work. A test holds the two together. */
export const OWN_STOPS: Record<(typeof WHY)[number], string> = {
  stop_switch: "The firm's stop switch is on.",
  paused: "The worker's month work is paused.",
  budget: "The firm's budget for the month is used up.",
};
/** A stopped month is news for this long. One with an unknown outcome is news until it is settled. */
export const NEWS_MS = 3 * 24 * 60 * 60_000;

export interface Signal {
  /** The job number the runbook works with, the state, and when the month came to it: a month that stops again is new work. */
  item: string;
  state: "late" | "unknown" | "stopped";
  why: (typeof WHY)[number] | "not_prepared" | "other";
}
export function answerFor(s: Signal): string {
  const over = (name: string) => JSON.stringify({ next: "hand_over", case: name });
  if (s.state === "unknown") return over("entry_outcome_unknown");
  if (s.state === "late") return over("month_late");
  if (s.why === "not_prepared") return over("month_not_prepared");
  if (s.why === "other") return over("month_stopped");
  return JSON.stringify({ next: "act", action: "note_firms_own_stop", details: { why: s.why } });
}

export interface MonthsDeps {
  now(): number;
  firmIds(): Promise<string[]>;
  caseFile: Pick<CaseFile, "monthsToCheck">;
  /** Which of `says` the reason of the month's last stop begins with, by its place in the list, or null. Never the reason itself. */
  stopSays(firmId: string, matterId: string, says: readonly string[]): Promise<number | null>;
}
/** The database compares the words and answers with a number, so no case text ever comes to the worker. */
const stopSaysIn = (records: Pick<RecordsConnection, "tx">): MonthsDeps["stopSays"] => (firmId, matterId, says) =>
  records.tx(firmId, async (q) => {
    const r = await q(
      `SELECT (SELECT min(s.i) FROM unnest($2::text[]) WITH ORDINALITY AS s(say, i) WHERE starts_with(r.body->>'reason', s.say)) AS i
       FROM case_records r WHERE r.matter_id = $1 AND r.body->>'action' = 'stopped' ORDER BY r.seq DESC LIMIT 1`,
      [matterId, says],
    );
    return r[0]?.i ? Number(r[0].i) - 1 : null;
  });
/** Our own sentences, and what the worker is told when a reason begins with one. */
const SAYS: ReadonlyArray<[string, Signal["why"]]> = [...WHY.map((w): [string, Signal["why"]] => [OWN_STOPS[w], w]), [NOT_PREPARED_SAY, "not_prepared"], [ASKED_SAY, "not_prepared"]];
/** What the worker reads with, from a real database. */
export const monthsFrom = (records: Pick<RecordsConnection, "tx" | "firmIds">, now: () => number): MonthsDeps => ({ now, firmIds: () => records.firmIds(), caseFile: postgresCaseFile(records), stopSays: stopSaysIn(records) });
/** The stuck months of every firm, as far as our worker may know them. */
export async function signals(d: MonthsDeps): Promise<Signal[]> {
  const out: Signal[] = [];
  for (const firmId of await d.firmIds()) {
    // Asked from now on, so only months that are not over come back.
    for (const { matter: m, movedAt } of await d.caseFile.monthsToCheck(firmId, new Date(d.now()).toISOString())) {
      const age = d.now() - Date.parse(movedAt);
      const state = m.state === "outcome_unknown" ? "unknown" : m.state === "stopped" && age < NEWS_MS ? "stopped" : (m.state === "starting" || m.state === "started") && age >= LATE_MS ? "late" : null;
      if (!state) continue;
      let why: Signal["why"] = "other";
      if (state === "stopped") {
        const i = await d.stopSays(firmId, m.id, SAYS.map(([say]) => say));
        why = i === null ? "other" : SAYS[i]![1];
      }
      out.push({ item: `${await monthJobId({ firmId, clientId: m.clientId, month: m.month })}/${state}/${Date.parse(movedAt)}`, state, why });
    }
  }
  return out;
}

export async function lookAtMonths(d: MonthsDeps, desk: Pick<OperationsDesk, "known" | "take" | "raise">): Promise<void> {
  let lost = 0;
  for (const s of await signals(d)) {
    if (desk.known(LATE_MONTHS.worker, s.item)) continue;
    const answer = answerFor(s);
    if (!(await desk.take(LATE_MONTHS.worker, s.item, answer)).ok && !(await desk.raise(LATE_MONTHS.worker, s.item, (JSON.parse(answer) as { case?: string }).case))) lost++;
  }
  if (lost) throw new NoCase(lost);
}

// Assumed by Claude:
// - A month that stopped more than three days ago, before our worker first looked, is not brought up again.
// - A case stays open when its month recovers by itself: the founder marks it as handled. Closing it alone could hide one.
