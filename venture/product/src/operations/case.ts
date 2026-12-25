// Step 46: a case, as the desk keeps it and the page shows it. It imports nothing, because the page is built from it.
/** The people a case can reach, by role. The role each holds on the platform is in contract.ts. */
export type CompanyRole = "founder" | "helper" | "expert";
/** Who is next when a person does not answer: another person, or the AI assistant, which reminds and pauses and can do no more. */
export type NextRole = CompanyRole | "assistant";
export type Details = Record<string, string | number | boolean>;

export type CaseState = "open" | "approved" | "refused" | "handled";
export type Answer = Exclude<CaseState, "open">;
export interface Case {
  n: number;
  worker: string;
  item: string;
  reason: string;
  /** Set when the worker asks for a yes to one exact action. */
  action: string | null;
  details: Details | null;
  to: CompanyRole;
  then: NextRole;
  /** Who has it now, and when it goes to the other. */
  holder: CompanyRole;
  due: string;
  state: CaseState;
  openedAt: string;
  answeredBy: string | null;
  answeredAt: string | null;
  /** What happened to it, oldest first. */
  events: Array<{ at: string; what: string; who: string | null }>;
}
/** What a worker did alone, so the founder can check it later. */
export interface Filed { worker: string; item: string; action: string; details: Details; at: string }
export type ActState = "ready" | "started" | "done" | "failed" | "unknown";
export type Taken = { ok: false; reason: string } | { ok: true; act: ActState | null; caseNumber: number | null };
export type Answered = { ok: true; state: Answer; act: ActState | null } | { ok: false; status: 403 | 404 | 409; reason: string };

// Assumed by Claude: none.
