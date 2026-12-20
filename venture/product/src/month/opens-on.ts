// Step 26, the change after rehearsal cycle 1 (the founder's pick, 20 December 2026): which month the home page opens a
// client on. In cycle 1 the founder, as the reviewer, saw an empty November while October waited for their signature.
// It only reads, and decides nothing: the page still asks the API for the month, its links and every press.
import type { CaseFile } from "./contract";
import { monthBefore } from "./schedule";

export type OpensOn = { month: string; why: "waiting" | "running" | "brought_in" | "last" };

export interface OpensOnDeps {
  now(): Date;
  caseFile: Pick<CaseFile, "monthsToCheck" | "matter">;
  /** The month a client was brought in with (src/import), if it came as a package. */
  broughtIn(firmId: string, clientId: string): Promise<string | undefined>;
}

/** A month that waits for a person, then one that is running, then a package not started yet, then last month. */
export async function opensOn(deps: OpensOnDeps, firmId: string, clientId: string): Promise<OpensOn> {
  const now = deps.now();
  // Asked from now on, so only months that are not over come back.
  const open = (await deps.caseFile.monthsToCheck(firmId, now.toISOString()))
    .map((m) => m.matter)
    .filter((m) => m.clientId === clientId)
    .sort((a, b) => a.month.localeCompare(b.month));
  const waiting = open.find((m) => m.state.startsWith("waiting_"));
  if (waiting) return { month: waiting.month, why: "waiting" };
  if (open[0]) return { month: open[0].month, why: "running" };
  const brought = await deps.broughtIn(firmId, clientId);
  if (brought && !(await deps.caseFile.matter({ firmId, clientId, month: brought }))) return { month: brought, why: "brought_in" };
  return { month: monthBefore(now), why: "last" };
}
