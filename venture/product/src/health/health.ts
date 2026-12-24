// Step 35: what a customer would feel right now, as counts and states. An alert fires on these and on nothing else: not
// on an error that a retry absorbed, and not on a busy processor (venture/product/docs/service-levels.md).
// It names no firm, client, month or reason, because the status page is open to anyone.
import { stoppedMonths } from "../month/stopped";
import type { CaseFile } from "../month/contract";
import { ASKED_SAY, NOT_PREPARED_SAY } from "../month/prepare";

/** A started month that has not reached a person after this long is late. The made-up months took 15 to 60 seconds on staging. */
export const LATE_MS = 30 * 60_000;
/** A month the worker failed to prepare is our problem for a day; after that it is an old one, still on the firm's own page. */
export const NOT_PREPARED_FOR_MS = 24 * 60 * 60_000;

export interface HealthNow {
  ok: boolean;
  records: "ok" | "down";
  signIn: "ok" | "down";
  /** Months started and not yet with a person. */
  late: number;
  /** Months with an entry sent and no answer whether it arrived. */
  unknown: number;
  /** Months the AI worker could not prepare in the last day. */
  notPrepared: number;
}
type LookedAt = Pick<CaseFile, "monthsToCheck" | "records">;
export interface HealthDeps {
  now(): Date;
  /** One read as sign-in's own login. Throws when it cannot be reached. */
  signIn(): Promise<unknown>;
  firmIds(): Promise<string[]>;
  /** One for each connection. The firms are shared out among them. */
  caseFiles: LookedAt[];
}

export async function healthNow(d: HealthDeps): Promise<HealthNow> {
  const now = d.now().getTime();
  const signIn = await d.signIn().then(() => "ok" as const, () => "down" as const);
  const n = { late: 0, unknown: 0, notPrepared: 0 };
  let records: HealthNow["records"] = "ok";
  const look = async (caseFile: LookedAt, firmId: string) => {
    const months = await caseFile.monthsToCheck(firmId, d.now().toISOString());
    for (const { matter, movedAt } of months) if ((matter.state === "starting" || matter.state === "started") && now - Date.parse(movedAt) >= LATE_MS) n.late += 1;
    const recent = months.filter((m) => m.matter.state === "outcome_unknown" || now - Date.parse(m.movedAt) < NOT_PREPARED_FOR_MS);
    const stopped = await stoppedMonths({ now: d.now, caseFile: { monthsToCheck: async () => recent, records: caseFile.records } }, firmId, [...new Set(recent.map((m) => m.matter.clientId))], true);
    for (const s of stopped) {
      if (s.state === "outcome_unknown") n.unknown += 1;
      else if ([NOT_PREPARED_SAY, ASKED_SAY].some((say) => s.reason?.startsWith(say))) n.notPrepared += 1;
    }
  };
  try {
    // Each case file has its own connection, so each takes the next firm as soon as it is free.
    const firms = (await d.firmIds()).values();
    await Promise.all(d.caseFiles.map(async (caseFile) => {
      for (const firmId of firms) await look(caseFile, firmId);
    }));
  } catch {
    records = "down";
  }
  return { ok: signIn === "ok" && records === "ok" && n.late + n.unknown + n.notPrepared === 0, records, signIn, ...n };
}

// Assumed by Claude:
// - Thirty minutes is a first setting, until the founder picks the promise and its time (step 35, question 1).
// - Made-up and rehearsal firms count too: a stuck rehearsal month is stuck for the same reason a real one would be.
// - Four connections are quick enough for about a hundred firms. One was not enough for 32: staging's page said "down" on
//   23 December 2026. With hundreds of firms it becomes one query.
