// Step 29, from the founder's second fear (21 December 2026): a month is stuck because a model is down, and nobody is
// told. The month's "stopped" notice went to a list that no page shows. The home page now asks for the months that
// stopped and need a person. It only reads; carrying a month on stays on the reviewer's own page, with a passkey.
import type { CaseFile } from "./contract";
import type { StoppedMonth } from "./stopped-month";

/** `clientIds` are the clients this person is assigned to; no other client is named. The reason can hold amounts and people's words. */
export async function stoppedMonths(
  deps: { now(): Date; caseFile: Pick<CaseFile, "monthsToCheck" | "records"> },
  firmId: string,
  clientIds: readonly string[],
  withReason: boolean,
): Promise<StoppedMonth[]> {
  // Asked from now on, so only months that are not over come back.
  const open = await deps.caseFile.monthsToCheck(firmId, deps.now().toISOString());
  const found: StoppedMonth[] = [];
  for (const { matter, movedAt } of open) {
    const { state } = matter;
    if ((state !== "stopped" && state !== "outcome_unknown") || !clientIds.includes(matter.clientId)) continue;
    const last = withReason ? (await deps.caseFile.records(firmId, matter.id)).findLast((r) => r.body.action === state)?.body.reason : undefined;
    found.push({ clientId: matter.clientId, month: matter.month, state, since: movedAt, ...(typeof last === "string" && last ? { reason: last } : {}) });
  }
  return found;
}

// Assumed by Claude: only people assigned to the client are told, as everywhere else on the home page.
