// Step 24, found on staging on 18 December 2026: the month screen said "waiting for approval" for a month
// that had never been started, so nobody had been asked. The founder's pick A: one true sentence about who
// acts next and when, worked out in code from the month's state, never by the model.
import type { MatterState } from "../month/contract";
import { signedWith } from "../month/end-state";

/** The month's state as the case file has it. "unknown": this conversation cannot see it, so nothing is claimed. */
export type MonthState = MatterState | "not_started" | "unknown";

export interface NextStepInput {
  /** YYYY-MM */
  month: string;
  now: Date;
  /** Entries waiting for approval. */
  waiting: number;
  state: MonthState;
  /** The client's close day, from its firm's settings. Absent: nothing starts the month by itself. */
  closeDay: number | undefined;
  /** For an ended month: how many items its hand-over left open. Null or absent when that cannot be read. */
  openItems?: number | null;
  /** Step 24 (founder's decision, 18 December 2026): true when a self-confirmed reviewer signed the ended month. */
  selfSigned?: boolean;
}

const NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const monthName = (y: number, m0: number) => `${NAMES[m0]} ${y}`;

/** The short word after "The month is", and the sentence under it. Null when there is nothing new to say. */
export function nextStep({ month, now, waiting, state, closeDay, openItems = null, selfSigned = false }: NextStepInput): { stage: string; say: string } | null {
  if (waiting === 0 || state === "unknown") return null;
  const [y, m] = month.split("-").map(Number) as [number, number];
  const name = monthName(y, m - 1);
  const entries = waiting === 1 ? "1 entry" : `${waiting} entries`;
  const them = waiting === 1 ? "it" : "them";
  const its = `its ${entries}`;
  switch (state) {
    case "not_started": {
      const nextStart = Date.UTC(y, m, 1);
      // The schedule starts a month on the client's day in the month after it, at its first run that day (12:00 UTC).
      const closeAt = closeDay === undefined ? undefined : new Date(Date.UTC(y, m, closeDay));
      const closeOn = closeAt ? `${closeAt.getUTCDate()} ${monthName(closeAt.getUTCFullYear(), closeAt.getUTCMonth())}` : "";
      if (now.getTime() < nextStart) {
        return closeAt
          ? { stage: "still open", say: `${name} is still open. ${entries} ${waiting === 1 ? "is" : "are"} recorded, and the reviewer is asked about ${them} when ${name} is closed, from ${closeOn}.` }
          : { stage: "still open", say: `${name} is still open. ${entries} ${waiting === 1 ? "is" : "are"} recorded. No close day is set for this client, so nobody is asked about ${them} until a preparer or reviewer starts the close on Ledger Desk's page.` };
      }
      if (closeAt && now.getTime() < closeAt.getTime()) return { stage: "not started", say: `${name} has ended. Its close starts on ${closeOn}, and then the reviewer is asked about ${its}.` };
      return { stage: "not started", say: `${name} has not been started, so nobody has been asked about ${its}. A preparer or reviewer starts it on Ledger Desk's page.` };
    }
    case "starting":
    case "started":
      return { stage: "being prepared", say: `Ledger Desk is preparing the month. The reviewer is asked about ${its} when the balances are proved.` };
    case "waiting_answer":
      return { stage: "waiting for an answer", say: `A question waits for a preparer or reviewer to answer. After that, the reviewer is asked about ${its}.` };
    case "waiting_approval":
      // Codex finding 5: an entry drafted after the reviewer was asked is not on their page yet; the month adds it when it next looks.
      return { stage: "waiting for approval", say: "The month waits for the reviewer's approval on the approval page. An entry drafted after the reviewer was asked is added to what they are asked when the month next looks." };
    case "waiting_signature":
      return { stage: "waiting for the signature", say: `The balances wait for the reviewer's signature. The reviewer is asked about its ${waiting} waiting ${waiting === 1 ? "entry" : "entries"} before anything is signed.` };
    case "stopped":
      return { stage: "stopped", say: `The close was stopped, so nobody is asked about ${its} until a reviewer resumes it.` };
    case "finished":
      // The founder's decision (18 December 2026): never only "finished".
      return { stage: signedWith(openItems, selfSigned), say: `The month was ${signedWith(openItems, selfSigned)}, so nobody will be asked about ${its}. A reviewer decides what happens to ${them}.` };
    case "expired":
      return { stage: state, say: `The close has ${state}, so nobody will be asked about ${its}. A reviewer decides what happens to them.` };
    case "rejected":
      return { stage: state, say: `The close has been rejected, so nobody will be asked about ${its}. A reviewer decides what happens to them.` };
    case "outcome_unknown":
      return { stage: "posting: it is not known whether an entry reached the books", say: `It is not known yet whether an entry reached the books. Ledger Desk settles that by reading the books before anyone is asked about ${its}.` };
  }
}

// Assumed by Claude:
// - "From the close day" and not "at": the schedule runs twice that day and catches up on later days.
// - A close day later than the month has days rolls into the next month, as Date.UTC does. Firms set days 1 to 28.
// - "A reviewer decides what happens to them" for a finished, expired or rejected close: the code has no path for those entries yet.
