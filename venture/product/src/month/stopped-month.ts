// What the home page is told about a month that stopped (stopped.ts). Alone here, so the page needs none of the Worker's types.
export interface StoppedMonth {
  clientId: string;
  month: string;
  /** "outcome_unknown": an entry was sent and nobody knows yet whether it arrived. Never told as stopped, done or failed. */
  state: "stopped" | "outcome_unknown";
  since: string;
  reason?: string;
}
