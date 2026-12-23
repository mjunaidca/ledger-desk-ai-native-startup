// Step 23: long work in the chat. A month runs for minutes or days in its Workflow (step 19). The connector stays
// stateless: the Workflow's ID is the task handle, the case file's month row is the task's status, and a month that
// waits for the reviewer is a task that needs input, whose input is our own approval page.
//
// Read 16 December 2026: modelcontextprotocol.io/extensions/tasks/overview and the client support matrix.
// @modelcontextprotocol/server 2.4.0 has the task types but no task runtime, so tasks/get, tasks/update and
// tasks/cancel are answered here.
import { approvalUrl } from "../approval/press-flow";
import { readLink } from "../approval/link";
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
  /** The one reviewer the page's signed link is made out to, read from the link itself; null when it is not ours. */
  for: string | null;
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

/**
 * What a person who is not the one asked reads about a wait (the founder's item 6, 19 December 2026). The link is
 * made out to one reviewer and the page refuses anyone else, so nobody else is handed a request they cannot answer.
 */
const OTHERS: Partial<Record<MatterState, string>> = {
  waiting_approval: "The month waits for the firm's reviewer to approve or reject its entries on Ledger Desk's own approval page, signed in, with their passkey. Nothing is asked of you in this chat, and nothing is posted until then.",
  waiting_signature: "The entries are in the books. The month waits for the firm's reviewer to sign its workpapers on Ledger Desk's own signing page, signed in, with their passkey. Nothing is asked of you in this chat, and the AI cannot sign.",
};

/** A page already decided on, with the one reviewer its link was made out to. */
export interface Decided {
  decision: "approve" | "sign";
  status: "approved" | "rejected" | "signed";
  for: string | null;
}

/**
 * What a person reads once the page has been used, while the month is still moving on from it (the founder on staging,
 * 19 December 2026: after the link was used Claude said the question was "no longer open… may have expired"). Only a
 * decision is recorded, never a visit, so these say what was decided, not that a page was opened.
 */
const DONE_BY_YOU: Record<Decided["status"], string> = {
  signed: "You signed this month's workpapers on Ledger Desk's own signing page. The month is being handed over; this says so when it is done. Nothing more is asked of you in this chat.",
  approved: "You approved this month's entries on Ledger Desk's own approval page. The month goes on from there; nothing more is asked of you in this chat.",
  rejected: "You rejected entries on Ledger Desk's own approval page, and nothing you rejected is posted. The month goes on from there; nothing more is asked of you in this chat.",
};
const DONE_BY_REVIEWER: Record<Decided["status"], string> = {
  signed: "The firm's reviewer signed this month's workpapers on Ledger Desk's own signing page. The month is being handed over. Nothing is asked of you in this chat.",
  approved: "The firm's reviewer approved this month's entries on Ledger Desk's own approval page. The month goes on from there. Nothing is asked of you in this chat.",
  rejected: "The firm's reviewer rejected entries on Ledger Desk's own approval page, and nothing rejected is posted. The month goes on from there. Nothing is asked of you in this chat.",
};

/** What a person reads about each state. No figure, name or document text: those are fetched with tools. */
const SAYS: Record<MatterState, { status: TaskStatus; say: string }> = {
  starting: { status: "working", say: "The month is starting." },
  started: { status: "working", say: "The worker is reading the books, proving the balances and preparing entries." },
  waiting_answer: { status: "working", say: "The worker has questions. They are on the month screen (what_needs_me); the month goes on once they are answered." },
  waiting_approval: { status: "working", say: "Waiting for your decision: approve or reject this month's entries on Ledger Desk's own approval page, signed in, with your passkey. It is done there, not in this chat, and nothing is posted until then." },
  waiting_signature: { status: "working", say: "Waiting for your signature: sign this month's workpapers on Ledger Desk's own signing page, signed in, with your passkey. The entries are in the books. It is done there, not in this chat, and the AI cannot sign." },
  finished: { status: "completed", say: "" },
  // A stopped month or an unknown outcome is not the end: a person looks and the month goes on.
  stopped: { status: "working", say: "The month is stopped and waits for a person at the firm to look at it." },
  outcome_unknown: { status: "working", say: "It is not known whether an entry reached the books. The month waits until a read of the books settles it; nothing is sent again." },
  expired: { status: "failed", say: "The month ended because a decision did not come before its link ran out. Nothing was posted. It cannot be started again from the chat; a person at the firm looks at it on Ledger Desk." },
  rejected: { status: "failed", say: "The reviewer rejected the month's entries, so nothing was posted." },
};

/**
 * The month as a task for one person, `asker` (the signed-in person's ID). A wait gives the page's address only to the
 * person its link is made out to; anyone else, or a call that names nobody, is told who it waits for and gets no link.
 *
 * The founder's choice on staging (19 December 2026): no input request at all. Claude labels any input request "a
 * question for you", and a vanished one "no longer open… may have expired", whatever its words. So a wait stays
 * "working", the address is in the status, and once the page is used the status says what was decided there.
 */
export function taskView(key: MonthKey, matter: { state: MatterState; startedAt: string; changedAt?: string }, pages: Page[], openItems: number | null = null, selfSigned = false, asker: string | null = null, decided: Decided[] = []): TaskView {
  // The founder's decision (18 December 2026): an ended month is "signed with N open items", never only "finished".
  const s = matter.state === "finished" ? { ...SAYS.finished, say: endedSay(openItems, selfSigned) } : SAYS[matter.state];
  const want = matter.state === "waiting_signature" ? "sign" : matter.state === "waiting_approval" ? "approve" : null;
  // A wait with no open page for this person is not one their chat can help with: the page is another reviewer's,
  // or the link may be opening, or it is already decided.
  const shown = want ? pages.filter((p) => asker !== null && p.for === asker && p.decision === want) : [];
  const stillOpen = want ? pages.some((p) => p.decision === want) : false;
  const done = want && !shown.length && !stillOpen ? decided.filter((d) => d.decision === want) : [];
  const mine = done.findLast((d) => asker !== null && d.for === asker);
  const say = !want
    ? s.say
    : shown.length
      ? `${s.say} The page: ${shown.map((p) => p.url).join(" ")}`
      : mine
        ? DONE_BY_YOU[mine.status]
        : done.length
          ? DONE_BY_REVIEWER[done[done.length - 1]!.status]
          : (OTHERS[matter.state] ?? s.say);
  return {
    taskId: workflowIdFor(key),
    status: s.status,
    statusMessage: say,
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
  // No input requests (the founder's choice, 19 December 2026): the page's address is in the status instead.
  if (t.status === "completed" && result !== undefined) out.result = result;
  if (t.status === "failed") out.error = { code: -32000, message: t.statusMessage };
  return out;
}

/** The month's open pages as addresses on our own site, each with the reviewer its signed link is made out to. */
export async function pagesOf(open: Array<{ decision: "approve" | "sign"; token: string }>, origin: string, linkSecret: string): Promise<Page[]> {
  return Promise.all(
    open.map(async (p) => {
      const read = await readLink(p.token, linkSecret);
      return { decision: p.decision, url: approvalUrl(origin, p.token, p.decision), for: read.ok ? read.claims.reviewerId : null };
    }),
  );
}

/** The month's decided pages, each with the reviewer its signed link was made out to; a link we did not sign is no one's. */
export async function decidedOf(done: Array<{ decision: "approve" | "sign"; token: string; status: Decided["status"] }>, linkSecret: string): Promise<Decided[]> {
  return Promise.all(
    done.map(async (d) => {
      const read = await readLink(d.token, linkSecret);
      return { decision: d.decision, status: d.status, for: read.ok ? read.claims.reviewerId : null };
    }),
  );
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
