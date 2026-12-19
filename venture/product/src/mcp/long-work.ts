// Step 23: long work in the chat. A month runs for minutes or days in its Workflow (step 19). The connector stays
// stateless: the Workflow's ID is the task handle, the case file's month row is the task's status, and a month that
// waits for the reviewer is a task that needs input, whose input is our own approval page.
//
// Read 16 December 2026: modelcontextprotocol.io/extensions/tasks/overview and the client support matrix.
// @modelcontextprotocol/server 2.4.0 has the task types but no task runtime, so tasks/get, tasks/update and
// tasks/cancel are answered here.
import { signedWith } from "../month/end-state";
import type { MatterState, MonthKey } from "../month/contract";
import { monthOfWorkflowId, workflowIdFor } from "../month/ids";

export const TASKS = "io.modelcontextprotocol/tasks";
export const EVENTS = "io.modelcontextprotocol/events";
/** How often an AI app should ask again. A month moves in minutes, not seconds. */
export const POLL_MS = 30_000;
/** How long a handle is kept answerable: a month's links last days, so the handle outlives them. */
export const TASK_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export type TaskStatus = "working" | "input_required" | "completed" | "failed" | "cancelled";
export interface Page {
  decision: "approve" | "sign";
  url: string;
}
export interface TaskView {
  taskId: string;
  status: TaskStatus;
  statusMessage: string;
  createdAt: string;
  lastUpdatedAt: string;
  ttlMs: number;
  pollIntervalMs: number;
  /** Only while the reviewer is asked: the page where they decide, never a form in the chat. */
  pages: Page[];
  /** An ended month: how many items it handed over open (null when that cannot be read). */
  openItems?: number | null;
  /** Step 24 (founder's decision, 18 December 2026): an ended month signed by a self-confirmed reviewer. */
  signedBySelfConfirmed?: boolean;
}

/** The sentence for an ended month, with how many items were handed over open. */
const endedSay = (n: number | null, self = false) => `The month is ${signedWith(n, self)}${n === null ? "." : " and handed over."}${n ? " Each open item is in the handover, with what is missing." : ""}`;

/** What a person reads about each state. No figure, name or document text: those are fetched with tools. */
const SAYS: Record<MatterState, { status: TaskStatus; say: string }> = {
  starting: { status: "working", say: "The month is starting." },
  started: { status: "working", say: "The worker is reading the books, proving the balances and preparing entries." },
  waiting_answer: { status: "working", say: "The worker has questions. They are on the month screen (what_needs_me); the month goes on once they are answered." },
  waiting_approval: { status: "input_required", say: "The month waits for the reviewer to approve its entries on Ledger Desk's approval page. Nothing is posted until then." },
  waiting_signature: { status: "input_required", say: "The entries are in the books. The month waits for the reviewer to sign the workpapers on Ledger Desk's approval page." },
  finished: { status: "completed", say: "" },
  // A stopped month or an unknown outcome is not the end: a person looks and the month goes on.
  stopped: { status: "working", say: "The month is stopped and waits for a person at the firm to look at it." },
  outcome_unknown: { status: "working", say: "It is not known whether an entry reached the books. The month waits until a read of the books settles it; nothing is sent again." },
  expired: { status: "failed", say: "The month ended because a decision did not come before its link ran out. Nothing was posted. It cannot be started again from the chat; a person at the firm looks at it on Ledger Desk." },
  rejected: { status: "failed", say: "The reviewer rejected the month's entries, so nothing was posted." },
};

export function taskView(key: MonthKey, matter: { state: MatterState; startedAt: string; changedAt?: string }, pages: Page[], openItems: number | null = null, selfSigned = false): TaskView {
  // The founder's decision (18 December 2026): an ended month is "signed with N open items", never only "finished".
  const s = matter.state === "finished" ? { ...SAYS.finished, say: endedSay(openItems, selfSigned) } : SAYS[matter.state];
  const asking = s.status === "input_required";
  // A wait with no open page is not one the chat can help with: the link may be opening, or already decided.
  const shown = asking ? pages.filter((p) => (matter.state === "waiting_signature" ? p.decision === "sign" : p.decision === "approve")) : [];
  return {
    taskId: workflowIdFor(key),
    status: asking && shown.length === 0 ? "working" : s.status,
    statusMessage: s.say,
    createdAt: matter.startedAt,
    lastUpdatedAt: matter.changedAt ?? matter.startedAt,
    ttlMs: TASK_TTL_MS,
    pollIntervalMs: POLL_MS,
    pages: shown,
    ...(matter.state === "finished" ? { openItems, ...(selfSigned ? { signedBySelfConfirmed: true } : {}) } : {}),
  };
}

/** The task as the Tasks extension's wire shape, with the reviewer's page asked for by URL. */
export function wireTask(t: TaskView, result?: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = {
    taskId: t.taskId,
    status: t.status,
    statusMessage: t.statusMessage,
    createdAt: t.createdAt,
    lastUpdatedAt: t.lastUpdatedAt,
    ttlMs: t.ttlMs,
    pollIntervalMs: t.pollIntervalMs,
  };
  if (t.status === "input_required") {
    // URL mode: the decision is taken on our page, behind the reviewer's passkey. The chat only opens it.
    out.inputRequests = Object.fromEntries(
      t.pages.map((p, i) => [
        `${p.decision}-${i + 1}`,
        { method: "elicitation/create", params: { mode: "url", message: p.decision === "sign" ? "Open Ledger Desk to sign this month's workpapers with your passkey." : "Open Ledger Desk to approve or reject this month's entries with your passkey.", url: p.url } },
      ]),
    );
  }
  if (t.status === "completed" && result !== undefined) out.result = result;
  if (t.status === "failed") out.error = { code: -32000, message: t.statusMessage };
  return out;
}

/** True when this request's client said it understands tasks (protocol revision 2026-07-28 envelope). */
export function wantsTasks(envelope: unknown): boolean {
  const caps = (envelope as Record<string, { extensions?: Record<string, unknown> }> | undefined)?.["io.modelcontextprotocol/clientCapabilities"];
  return Boolean(caps?.extensions && TASKS in caps.extensions);
}

/** The month a handle names, only if it is in the person's own firm. Anything else names nothing. */
export function monthOfHandle(taskId: unknown, firmId: string): MonthKey | null {
  if (typeof taskId !== "string" || taskId.length > 100) return null;
  const key = monthOfWorkflowId(taskId);
  return key && key.firmId === firmId ? key : null;
}

/** One answer for every handle that is not the person's: whether it exists elsewhere is not theirs to learn. */
export const NO_SUCH_TASK = "There is no month with this handle that you can see.";

// Assumed by Claude:
// - A stopped month and an unknown outcome stay "working", not "failed": the Tasks extension makes failed final,
//   and both can go on after a person looks (resume_month, a settling read).
// - tasks/cancel is acknowledged and does nothing: the extension makes cancellation cooperative, and stopping a
//   firm's work is the stop switch's job, which a person turns on deliberately.
// - Questions (waiting_answer) are not asked through the task: they are answered with answer_question on the month
//   screen, where the person sees the document the question is about.
