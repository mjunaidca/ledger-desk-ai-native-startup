// What one row of the home page's client table says, worked out from the server's own answers. No request is made here.
import { openItemsOf, selfSignedOf, signedWith } from "../../../../src/month/end-state";
import type { StoppedMonth } from "../../../../src/month/stopped-month";
import { whoMay } from "../../../../src/auth/roles";

export type Brief = { matter?: { state?: string } | null; facts?: unknown[] } | null;
/** What /api/v1/clients/:clientId/month answers (src/month/opens-on.ts). */
export type OpensOn = { month: string; why: "waiting" | "running" | "brought_in" | "last" };
export type OpenPage = { decision: "approve" | "sign"; proposalId?: string; page: string };

/** What was read for one client's month. `state` is null when the month has not started. */
export type MonthRead =
  | { kind: "reading"; month?: string }
  | { kind: "failed"; month?: string; error: string }
  | { kind: "read"; month: string; why?: OpensOn["why"]; state: string | null; facts: unknown[]; pages: OpenPage[]; stopped?: StoppedMonth };

/** The table's groups, in the order a person should look at them. */
export const GROUPS = [
  { id: "needs", title: "Needs a person" },
  { id: "unread", title: "Could not be read" },
  { id: "start", title: "Not started" },
  { id: "running", title: "The AI is working" },
  { id: "done", title: "Signed" },
] as const;
export type GroupId = (typeof GROUPS)[number]["id"];
export type Tone = "danger" | "warn" | "info" | "ok" | "quiet";
export type Said = { group: GroupId; tone: Tone; status: string; waits: string; detail?: string };

export const isMonth = (m: string): boolean => /^\d{4}-(0[1-9]|1[0-2])$/.test(m);

/** Last calendar month, in UTC: the month a close usually works on. */
export function lastMonth(now = new Date()): string {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

const upper = (s: string) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

/** A read month in words: how it stands, and which person it waits for. A state this page does not know goes to a person. */
export function say(read: Extract<MonthRead, { kind: "read" }>): Said {
  const { state, stopped } = read;
  if (stopped?.state === "outcome_unknown" || state === "outcome_unknown") {
    return { group: "needs", tone: "danger", status: "An entry was sent, and we do not know yet whether it reached the books.", waits: "Someone to look in the books", detail: "Look in the books for the entry before anything else is done. It is not sent again." };
  }
  if (stopped || state === "stopped") return { group: "needs", tone: "danger", status: "The work stopped.", waits: `${upper(whoMay("resume_month"))} can carry it on.`, detail: stopped?.reason };
  switch (state) {
    case null:
      return { group: "start", tone: "quiet", status: read.why === "brought_in" ? "Brought in, not started" : "Not started", waits: upper(whoMay("start_month")) };
    case "starting":
    case "started":
      return { group: "running", tone: "info", status: "Running", waits: "Nobody" };
    case "waiting_answer":
      return { group: "needs", tone: "warn", status: "Waiting for an answer", waits: upper(whoMay("answer_question")), detail: "It is answered in your AI app." };
    case "waiting_approval":
      return { group: "needs", tone: "warn", status: "Waiting for approval", waits: upper(whoMay("approve")) };
    case "waiting_signature":
      return { group: "needs", tone: "warn", status: "Waiting for signature", waits: upper(whoMay("sign")) };
    case "finished":
      // The founder's decision (18 December 2026): an ended month is "signed with N open items", never only "finished".
      return { group: "done", tone: "ok", status: upper(signedWith(openItemsOf(read.facts as never), selfSignedOf(read.facts as never))), waits: "Nobody" };
    default:
      return { group: "needs", tone: "warn", status: upper(state.replaceAll("_", " ")), waits: "Someone to decide what is next" };
  }
}

export const groupOf = (read: MonthRead): GroupId => (read.kind === "read" ? say(read).group : "unread");

// Assumed by Claude:
// - "Needs a person" holds expired and rejected months too: nothing moves them on by itself.
// - The person a month waits for is named by role, because the server does not say who by name.
