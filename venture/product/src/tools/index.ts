// The chat's tools, each defined once: name, description, a Zod schema for its input, and its code.
// Both faces (the standalone worker now, the MCP server in step 21) call these same definitions. A
// tool never reads or writes a client's books, or our own records of them, except through the door,
// and it decides nothing: authority is the door's. Who may use a tool is one table, src/auth/roles.ts.
// Step 20 (main decision C+, 14 December 2026): the chat drives the month and only the month's
// Workflow writes to the books, so no tool here posts, approves, signs or signs a link for a batch.
import { CANNOT_BILL, NOT_IN_PLAN, NOT_PAID } from "../billing/gate";
import { openItemsOf, selfSignedOf, signedWith } from "../month/end-state";
import { nextStep, type MonthState } from "../needs/next-step";
import { capLists, landOn, type MonthView } from "../needs/view";
import { describeChange } from "../dsor/category";
import { describeDuplicates } from "../dsor/duplicates";
import type { MonthBrief } from "../month/contract";
import { z } from "zod";
import { findMisfiled, proposeReclassification } from "../prepare/reclassify";
import { readLink, signLink } from "../approval/link";
import { reviewList } from "../approval/sample";
import { payloadHash, workpaperHash } from "../dsor/door";
import type { DoorStore } from "../dsor/store";
import type { AccountBalance, Caller, Door, DoorErr, Proposal } from "../dsor/types";
import { draftEntry } from "../draft/entry";
import { openDocument } from "../draft/open";
import { type Action, aRoleWords, hasRole, may, whoMay } from "../auth/roles";
import { askBooks, type BooksFigure, QUESTIONS } from "../books/ask";
import { TAX_IS_NOT_OURS, taxLine } from "../books/tax-account";
import { totalsOnly, withoutPay } from "../books/pay";
import { readMonth } from "../needs/month-read";
import { whatNeedsMe } from "../needs/needs";
import { explainBalance } from "../prove/explain";
import { proveMonth } from "../prove/prove";
import { otherMonth, SLICE_RECONS, type SourceDocument, type Workpaper } from "../prove/types";
import type { Suggester } from "../learning/suggest";
import { type Clean, REFUSE_ALL, UNCHECKED } from "../privacy/clean";
import { VISITOR_ONLY_LOOKS, visitorMay } from "../sandbox/enter";
import type { FeedbackStore } from "../feedback/feedback";
import { sendFeedbackTool } from "./feedback";
import type { SearchResult } from "../search/search";
import { monthEntriesTool, proposeEntriesTool, readRulesTool } from "./accounting";
import { documentReporter, toldMonth } from "./drafting";
import { keepQuestion, Question } from "./question";
import { searchDocumentsTool } from "./search";

/** How long a reviewer has to follow an approval link. A draft number: the firm's own rule replaces it. */
export const APPROVAL_REQUEST_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Something the person must be told, written in code from what the door said. The worker puts
 * these in its reply itself, so the model's own words cannot turn "unknown" into "posted".
 */
export interface Fact {
  /**
   * "note" is something the reader must not miss (a balance that does not agree, a question for a
   * person): it is always in the reply, beside whatever else is said, and changes no status.
   * "posted" is what the door reported as posted or handed over.
   * "drafted" is an entry the door recorded as proposed (step 20): the reply says so in code, so a
   * chat on WhatsApp or Telegram never carries the model's own "recorded" or "posted".
   * "question" is a drafting tool's question for the person (nothing was proposed); like "drafted" it
   * replaces the model's own sentence and changes no status.
   */
  kind: "waiting_approval" | "outcome_unknown" | "rejected" | "expired" | "refused" | "stopped" | "note" | "posted" | "drafted" | "question";
  say: string;
  link?: string;
  /** Set when the link is for one exception, not for the batch. */
  proposalId?: string;
  /** What the link's page takes. Absent means a decision on entries. */
  decision?: "approve" | "sign";
  /** Set on a refusal the AI may still put right: the person hears it only when no draft and no question came after it. */
  unlessLater?: boolean;
  /**
   * Step 45: what the worker looked up on its way, not what it did. When it finishes a document after this, "for_itself"
   * (a rule it read) is left out of the reply, and "how_it_stood" (the month before that document) is told as that.
   */
  lookedUp?: "for_itself" | "how_it_stood";
}
export interface ToolResult {
  /** What the model reads. */
  text: string;
  /** The same month as fields, for a screen (step 22). Never read by the model as instructions. */
  month?: MonthView;
  /** Step 38: ask_books' answer as fields, for a screen part. Absent when the books cannot answer. */
  books?: BooksFigure;
  facts: Fact[];
  /** The product's own next step for the model. Kept apart from text that may hold a stranger's words. */
  next?: string;
  /** A picture or a PDF the model sees beside the text. */
  file?: { data: string; mimeType: string };
  /** The input did not fit the tool, so nothing ran. A caller that is a program is told so as an error. */
  invalid?: true;
}

export interface ApprovalRequest {
  clientId: string;
  month: string;
  /** Set when the request is for one exception. Absent for the month's batch. */
  proposalId?: string;
  payloadHashes: Record<string, string>;
  token: string;
  expiresAt: number;
  status: "open" | "approved" | "rejected" | "expired";
}
/** Where the face keeps the approval links it has given out, so a link is one-use and has a deadline. */
export interface ApprovalRequests {
  open(req: Omit<ApprovalRequest, "status">): Promise<void>;
  /** The newest request for the month's batch. */
  latest(clientId: string, month: string): Promise<ApprovalRequest | null>;
  /** The newest request for one exception. */
  forProposal(proposalId: string): Promise<ApprovalRequest | null>;
}

export interface ToolContext {
  door: Door;
  /** Used only by the core modules the tools call (proving, the batch sample, the expense tool). */
  store: DoorStore;
  /** The signed-in person or the client's service identity. Never taken from the model. */
  caller: Caller;
  /**
   * The signed-in person speaking in the chat (step 20), from the tenant module, never from a message.
   * When set, each tool checks this person's role, read again from our records, and their assignment
   * to the client named; the door still acts as `caller`.
   */
  speaker?: Caller;
  /** Step 45: moving a booked entry because the speaker asks for it, from our own record of this conversation. Absent where nobody chats. */
  move?: {
    /** What the speaker typed last, oldest first. Never a file's words, a voice note's or ours. */
    said(): string[];
    /** Puts one exact move to them. False when another one was already put to them in this same answer. */
    ask(key: string, say: string): boolean;
    /** Our question and their typed yes, when this message is that yes and to this very move. */
    agreed(key: string): { asked: string; answer: string } | null;
  };
  rulebookVersion: string;
  linkSecret: string;
  now(): Date;
  /** The outside documents on file for the month. */
  documents(clientId: string, month: string): Promise<SourceDocument[]>;
  /** A kept file's bytes, for the caller's own firm. Absent where no files are kept. Step 33: `by` opens it, kept in the firm's log first. */
  file?(clientId: string, sha256: string, by: string | null): Promise<Uint8Array | null>;
  approvals: ApprovalRequests;
  /** The month's open link for signing its balances, when the month waits for that. */
  signLink?(clientId: string, month: string): Promise<string | null>;
  /** This tool call's own identity, saved before the call ran. `resumed` is true when the call was cut off and is running again. */
  attempt: { id: string; resumed: boolean };
  /** True when the call came through another company's AI app: what it says a person said is its own writing. */
  viaApp?: boolean;
  /** Tells the month under way that an entry was drafted. Returns a sentence for the person when there is something to say. */
  drafted?(proposalId: string): Promise<string | undefined>;
  /** What the case file says about the month this conversation is about. Null for any other, or when it has none. */
  brief?(clientId: string, month: string): Promise<MonthBrief | null>;
  /** The month's state from its case file (step 24): "not_started" when it has none, "unknown" for a month this conversation cannot see. */
  monthState?(clientId: string, month: string): Promise<MonthState>;
  /**
   * Starts the month's Workflow (step 20, C+). The face checks the person's role and assignment again
   * before it starts anything. Absent where no Workflow can be started: then no month starts here.
   */
  startMonth?(clientId: string, month: string): Promise<{ started: true; workflowId: string } | { started: false; reason: string; workflowId?: string }>;
  /** Step 45: the tool that finishes a document in our own chat. Absent: draft_entry. */
  finishWith?: "propose_entries";
  /** Step 26, item 3: where feedback items are kept, each in the person's own firm. Absent: send_feedback says it cannot keep one. */
  feedback?: FeedbackStore;
  /** Step 43: approved lessons, shown as a suggestion beside a question about a line. */
  suggest?: Suggester;
  /** Step 31: hides personal details in words a person typed. Absent: such words are refused, never passed on. */
  clean?: Clean;
  /** Step 32: search by meaning, inside one firm and client. Absent: search_documents says it cannot search. Step 33: `by` is the person asking, for the firm's log. */
  search?(firmId: string, clientId: string, question: string, by: string): Promise<SearchResult>;
}

export interface ToolDef<S extends z.ZodType = z.ZodType> {
  /** Also the tool's line in the role table, src/auth/roles.ts. */
  name: Action;
  description: string;
  input: S;
  /** True when running it twice changes nothing. */
  readOnly: boolean;
  /**
   * Step 26: true for a tool that names no client and acts for the signed-in person only (send_feedback). A face runs
   * it with no client's AI preparer, desk or month; the role table and runTool still check the person.
   */
  firmWide?: true;
  run(ctx: ToolContext, args: z.infer<S>): Promise<ToolResult>;
}

const Month = z.object({
  clientId: z.string().min(1).describe("The client's ID, as the firm assigned it"),
  month: z.string().regex(/^\d{4}-\d{2}$/).describe("Calendar month as YYYY-MM"),
});

const refused = (r: DoorErr): ToolResult => ({ text: `Refused (${r.code}): ${r.message}`, facts: [{ kind: r.code === "OUTCOME_UNKNOWN" ? "outcome_unknown" : "refused", say: r.message }] });
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const line = (p: Proposal) => `${p.id}: ${p.entry.date} ${p.entry.memo}, ${p.entry.lines.map((l) => `${l.account} ${l.amount}`).join(" / ")} ${p.entry.currency}, rule ${p.entry.ruleId} (${p.entry.rulebookVersion}), ${p.state.toLowerCase().replace(/_/g, " ")}`;
const paper = (w: Workpaper) =>
  `${w.recon} account ${w.account}: books ${w.bookBalance} (${w.bookRead.origin}, read ${w.bookRead.observedAt})` +
  (w.document ? `, document ${w.document.balance} as of ${w.document.asOf} (${w.document.origin}, pulled ${w.document.pulledAt})` : ", no document on file") +
  `, difference ${w.difference}, ${w.status.replace(/_/g, " ")}${w.draft ? ", draft: built on a reported figure" : ""}${w.booksMoved ? ", the books have moved since" : ""}${w.signedBy ? `, signed by ${w.signedBy}` : ""}`;

/** True when the person being answered may see totals only. Read from our own records; the month's own worker, with nobody to answer, sees all. */
const seesTotalsOnly = async (ctx: ToolContext, clientId: string) => {
  if (!ctx.speaker) return false;
  // Their role for this client. Someone who has just lost the client sees no more than totals.
  const member = await ctx.store.memberFor(ctx.speaker.firmId, ctx.speaker.userId, clientId);
  return !member || totalsOnly(member.roles);
};

/** The line a tax account's balance carries, or nothing. */
const taxLines = (accounts: ReadonlyArray<{ account: string; name?: string }>) => [taxLine(accounts)].filter((l) => l !== null);

/** One note for each balance that does not agree or has no document, so the reply always carries it. */
const breakNotes = (workpapers: Workpaper[]): Fact[] => {
  const open = workpapers.filter((w) => w.status !== "proved");
  return [...open.map((w) => `Not agreed: ${paper(w)}.`), ...taxLines(open)].map((say) => ({ kind: "note", say }));
};

const has = (proposals: Proposal[], ...states: string[]) => proposals.some((p) => states.includes(p.state));

/** For another company's AI app, about a month nobody has started. */
const ASK_BEFORE_START = "This month has not started. Don't call start_month in this turn: ask the person in the chat whether to start it, naming the client and the month, and wait for their answer. Call start_month only after they say yes to that.";

/** Step 24: who acts next and when, from the month's own state. Null where nothing new can be said truly. */
async function nextFor(ctx: ToolContext, args: { clientId: string; month: string }, proposals: Proposal[]) {
  const state: MonthState = ctx.monthState ? await ctx.monthState(args.clientId, args.month) : "unknown";
  const closeDay = state === "not_started" ? (await ctx.store.closeDays(ctx.caller.firmId)).find((c) => c.clientId === args.clientId)?.closeDay : undefined;
  // The founder's decision (18 December 2026): an ended month says how many items it handed over open.
  const brief = state === "finished" ? await ctx.brief?.(args.clientId, args.month) : null;
  const openItems = brief ? openItemsOf(brief.facts) : null;
  const selfSigned = brief ? selfSignedOf(brief.facts) : false;
  const next = has(proposals, "OUTCOME_UNKNOWN", "EXECUTING") ? null : nextStep({ month: args.month, now: ctx.now(), waiting: proposals.filter((p) => p.state === "PENDING_APPROVAL").length, state, closeDay, openItems, selfSigned });
  return { state, next, ended: state === "finished" ? signedWith(openItems, selfSigned) : null };
}

/** Exported for its test only. */
export function stage(proposals: Proposal[], workpapers: Workpaper[], begun = false, next?: { stage: string } | null, ended?: string | null): string {
  const has = (...states: string[]) => proposals.some((p) => states.includes(p.state));
  if (ended) return ended;
  if (workpapers.length === 0 && proposals.length === 0) return begun ? "under way, and the balances are not proved yet" : "not started";
  if (has("OUTCOME_UNKNOWN", "EXECUTING")) return "posting: it is not known whether an entry reached the books";
  if (has("PENDING_APPROVAL")) return next?.stage ?? "waiting for approval";
  if (has("APPROVED")) return "approved, not yet posted";
  if (workpapers.some((w) => w.status !== "proved" || otherMonth(w))) return "checked, with some balances apart";
  return workpapers.every((w) => w.signedBy) && workpapers.length > 0 ? "signed" : "ready to sign";
}

function define<S extends z.ZodType>(def: ToolDef<S>): ToolDef<S> {
  return def;
}

/**
 * Proves one month and reports it: the month's Workflow's own work (step 19), and what the tests of
 * proving call. Until step 20 the chat's start_month ran this itself; under C+ only the Workflow does.
 */
export async function proveAndReport(ctx: ToolContext, args: { clientId: string; month: string }): Promise<ToolResult> {
  const proved = await proveMonth({ door: ctx.door, store: ctx.store, rulebookVersion: ctx.rulebookVersion, now: ctx.now }, ctx.caller, { ...args, documents: await ctx.documents(args.clientId, args.month) });
  if (proved.stopped) return { text: `The month stopped (${proved.stopped.code}): ${proved.stopped.reason}`, facts: [{ kind: "stopped", say: `The month stopped: ${proved.stopped.reason}` }] };
  const view = await ctx.door.month(ctx.caller, args);
  if (!view.ok) return refused(view);
  const waiting = view.value.proposals.filter((p) => p.state === "PENDING_APPROVAL");
  // Lines in a holding account are asked about. The worker proposes nothing for them by itself.
  const misfiled = await findMisfiled({ door: ctx.door, store: ctx.store, ...(ctx.suggest ? { suggest: ctx.suggest } : {}) }, ctx.caller, args);
  return {
    text: [
      `${plural(proved.workpapers.length, "workpaper")} prepared; ${plural(proved.breaks.length, "balance does", "balances do")} not agree.`,
      ...proved.breaks.map((b) => `Break ${b.recon}, account ${b.account}: ${b.amount}, ${b.ageDays} days old.`),
      ...proved.questions,
      ...misfiled.questions,
      `${plural(waiting.filter((p) => p.lane === "batch").length, "entry", "entries")} for the batch approval and ${plural(waiting.filter((p) => p.lane === "exception").length, "exception")} waiting.`,
    ].join("\n"),
    // Breaks and questions for a person are notes: the reply carries them even if the model leaves them out.
    facts: [...breakNotes(view.value.workpapers), ...[...proved.questions, ...misfiled.questions].map((say): Fact => ({ kind: "note", say }))],
  };
}

const STOPPED_BECAUSE: Record<string, string> = {
  stopped: "The firm's stop switch is on, so no month starts until a reviewer resumes it.",
  over_budget: "The firm's budget for the month is spent, so no new month starts.",
  paused: "The worker's month work is paused in this firm, so no month starts until a reviewer lets it go on.",
  ...NOT_PAID,
  not_in_plan: NOT_IN_PLAN,
  cannot_bill: CANNOT_BILL,
  locked: "Someone is starting this month at this very moment. Ask again in a minute.",
  source_not_confirmed: "This month was brought in as a package, and the client's reviewer has not yet confirmed it as the client's books. It starts once they confirm it on Ledger Desk's home page.",
};

export const startMonth = define({
  name: "start_month",
  description: "Start one assigned client's month, only when the person asks to start it. Never for \"post\", \"approve\" or \"sign\": a person does those on Ledger Desk's own page, and what_needs_me gives the link. Its Workflow then reads the books, proves the twelve balances, and asks the firm's reviewer for approval by signed link. Starting posts nothing, and the chat never posts. Use what_needs_me later to see how it stands.",
  input: Month,
  readOnly: false,
  async run(ctx, args) {
    // The door checks the client against the person's assignments first, as for any read.
    const view = await ctx.door.month(ctx.caller, args);
    if (!view.ok) return refused(view);
    if (!ctx.startMonth) {
      const say = "A month starts only through its Workflow, and none can be started from here.";
      return { text: say, facts: [{ kind: "stopped", say }] };
    }
    const r = await ctx.startMonth(args.clientId, args.month);
    if (r.started) {
      const say = `${args.month} for ${args.clientId} has started. Its Workflow reads the books, proves the balances and asks the reviewer for approval by signed link. Nothing is posted until the reviewer approves.`;
      return { text: say, facts: [{ kind: "note", say }] };
    }
    if (r.reason === "already_started") {
      const say = `${args.month} for ${args.clientId} has already started; it is not started a second time. Ask how it stands to see where it is.`;
      return { text: say, facts: [{ kind: "note", say }] };
    }
    const say = STOPPED_BECAUSE[r.reason] ?? `The month did not start (${r.reason}).`;
    return { text: say, facts: [{ kind: "stopped", say }] };
  },
});

/** The month's own open links, for a reader who may have them. Reads only: the chat opens no link. */
/**
 * A link is made out to one reviewer, and the page refuses anyone else (found while fixing the 19 December live test).
 * The person asking sees the link only when it is theirs; anyone else is told it waits for another reviewer.
 */
async function theirsOnly(ctx: ToolContext, f: Fact): Promise<Fact> {
  if (!f.link) return f;
  const read = await readLink(f.link, ctx.linkSecret);
  if (read.ok && read.claims.reviewerId === (ctx.speaker ?? ctx.caller).userId) return f;
  const { link: _hidden, ...rest } = f;
  return { ...rest, say: `${f.say} Its link is made out to one reviewer, and only they can use it. Nothing is asked of you here.` };
}
async function openLinks(ctx: ToolContext, on: { clientId: string; month: string }, proposals: Proposal[]): Promise<Fact[]> {
  const facts: Fact[] = [];
  const until = (at: number) => new Date(at).toISOString();
  const batch = await ctx.approvals.latest(on.clientId, on.month);
  if (batch?.status === "open") facts.push({ kind: "waiting_approval", say: `The batch is waiting for the reviewer's decision until ${until(batch.expiresAt)}. Nothing has been posted.`, link: batch.token });
  for (const p of proposals.filter((x) => x.state === "PENDING_APPROVAL" && x.lane === "exception")) {
    const one = await ctx.approvals.forProposal(p.id);
    if (one?.status === "open") facts.push({ kind: "waiting_approval", say: `Entry ${p.id} is waiting for the reviewer's own decision until ${until(one.expiresAt)}.`, link: one.token, proposalId: p.id });
  }
  return Promise.all(facts.map((f) => theirsOnly(ctx, f)));
}
/** The case file's facts, each one line of data behind where it came from, below the sentences that say how to read it. */
const caseFileText = (brief: MonthBrief | null | undefined) => (brief ? `\nFrom the case file. ${brief.instructions.join(" ")}\n${brief.facts.map((f) => `- ${f.origin} ${f.kind}: ${JSON.stringify(f.body)}`).join("\n")}` : "");

export const approvalLinks = define({
  name: "approval_links",
  description: "The approval links the month's Workflow has already opened for the reviewer, if any. It opens none and signs none: the Workflow asks for approval of the drafted entries, then for a signature on the balances that agree; a balance that does not agree is left out and handed over as it is.",
  input: Month,
  readOnly: true,
  async run(ctx, args) {
    const view = await ctx.door.month(ctx.caller, args);
    if (!view.ok) return refused(view);
    const facts = await openLinks(ctx, args, view.value.proposals);
    if (facts.length === 0) {
      // A note, so the reply carries it even when the model says it "sent" something.
      const say = "Nothing is waiting for the reviewer: the month has not asked for approval yet, or nothing needs a decision. Its Workflow asks once the balances are proved; a balance that does not agree is left out of the signature and handed over as it is.";
      return { text: say, facts: [{ kind: "note", say }] };
    }
    return { text: facts.map((f) => f.say).join("\n"), facts };
  },
});

export const monthStatus = define({
  name: "month_status",
  description: "Where one client's month stands: not started, waiting for approval, posting, proved with breaks, ready to sign or signed.",
  input: Month,
  readOnly: true,
  async run(ctx, args) {
    const view = await ctx.door.month(ctx.caller, args);
    if (!view.ok) return refused(view);
    const { proposals, workpapers } = view.value;
    // Asked only after the door has let this caller see the month.
    const brief = await ctx.brief?.(args.clientId, args.month);
    // The case file's records hold people's words and single amounts: a role that sees totals only gets the product's lines.
    const file = caseFileText(brief && (await seesTotalsOnly(ctx, args.clientId)) ? { ...brief, facts: [] } : brief);
    const { next, ended } = await nextFor(ctx, args, proposals);
    const count = (state: string) => proposals.filter((p) => p.state === state).length;
    return {
      text: `${args.month}: ${stage(proposals, workpapers, Boolean(brief), next, ended)}.${next ? ` ${next.say}` : ""} Workpapers: ${workpapers.length}, of which ${workpapers.filter((w) => w.status === "proved").length} proved and ${workpapers.filter((w) => w.signedBy).length} signed. Entries: ${count("PENDING_APPROVAL")} waiting for approval, ${count("APPROVED")} approved, ${count("COMMITTED")} posted, ${count("HANDED_OVER")} handed over as a file, ${count("REJECTED")} rejected, ${count("EXPIRED")} expired, ${count("OUTCOME_UNKNOWN") + count("EXECUTING")} with an unknown outcome.${file}`,
      facts: [],
    };
  },
});

export const listBreaks = define({
  name: "list_breaks",
  description: "Every balance of the month that does not agree with its document, or has no document.",
  input: Month,
  readOnly: true,
  async run(ctx, args) {
    const view = await ctx.door.month(ctx.caller, args);
    if (!view.ok) return refused(view);
    const open = view.value.workpapers.filter((w) => w.status !== "proved");
    return { text: open.length ? [...open.map(paper), ...taxLines(open)].join("\n") : view.value.workpapers.length ? "Every balance agrees." : "The month has not been proved yet.", facts: breakNotes(view.value.workpapers) };
  },
});

// Found live on staging, 14 December 2026: the founder named the account in words ("Fuel") and the worker
// had no way to see the chart, so it asked him for a code. Now it reads the chart and picks the code itself;
// draft_entry still refuses any code the chart does not have.
export const listAccounts = define({
  name: "list_accounts",
  description: "The client's chart of accounts for the month: each account's code, name and balance. Use it to pick the account code for an expense from what the person said or what the document shows; never ask the person for a code.",
  input: Month,
  readOnly: true,
  async run(ctx, args) {
    const r = await ctx.door.read(ctx.caller, { clientId: args.clientId, month: args.month, what: "trial_balance" });
    if (!r.ok) return refused(r);
    const all = r.value.data as AccountBalance[];
    const rows = (await seesTotalsOnly(ctx, args.clientId)) ? withoutPay(all) : all;
    return { text: [...rows.map((a) => `${a.account} ${a.name}: ${a.balance} ${a.currency}`), ...taxLines(rows)].join("\n") || "This client's chart has no accounts.", facts: [] };
  },
});

export const getWorkpaper = define({
  name: "get_workpaper",
  description: "One reconciliation's workpaper: the balance per the books, the document compared with, each reconciling item, the difference, and where each figure came from.",
  input: Month.extend({ recon: z.string().regex(/^R\d{2}$/).describe("The reconciliation, such as R01") }),
  readOnly: true,
  async run(ctx, args) {
    const view = await ctx.door.month(ctx.caller, args);
    if (!view.ok) return refused(view);
    const w = view.value.workpapers.filter((x) => x.recon === args.recon).at(-1);
    if (!w) return { text: `There is no workpaper for ${args.recon} in ${args.month}.`, facts: [] };
    const items = (await seesTotalsOnly(ctx, args.clientId)) ? (w.reconcilingItems.length ? [`  ${w.reconcilingItems.length} in all. This role sees totals only.`] : []) : w.reconcilingItems.map((i) => `  ${i.date} ${i.amount} ${i.memo}, ${i.ageDays} days old`);
    return { text: [`Workpaper ${w.id}. ${paper(w)}`, `Rules: ${w.ruleIds.join(", ")} (${w.rulebookVersion}). Prepared by ${w.preparedBy}.`, items.length ? "Reconciling items:" : "No reconciling items.", ...items, ...taxLines([w])].join("\n"), facts: [] };
  },
});

export const whatNeedsMeTool = define({
  name: "what_needs_me",
  description: "Everything in one client's month that waits for a person: questions to answer, entries to approve, balances that do not agree, documents nobody looked at, balances to sign. Use it for \"what needs me?\", \"what is left?\" and \"where does the month stand?\".",
  input: Month,
  readOnly: true,
  async run(ctx, args) {
    // Read once for this answer and handed on. It was read three times for each client (status board, 25 December 2026).
    const read = await readMonth(ctx.door, ctx.caller, args);
    const view = read.result;
    if (!view.ok) return refused(view);
    const { proposals, workpapers } = view.value;
    const who = ctx.speaker ?? ctx.caller;
    // Step 24 (founder's decision, 18 December 2026): roles are a list, from our own records.
    const roles = (await ctx.store.memberFor(who.firmId, who.userId, args.clientId))?.roles ?? [];
    const brief = await ctx.brief?.(args.clientId, args.month);
    const { state, next, ended } = await nextFor(ctx, args, proposals);
    const stands = `${args.month}: ${stage(proposals, workpapers, Boolean(brief), next, ended)}.${next ? ` ${next.say}` : ""}`;
    // The client's own contact hears where the month stands, and no figure or question of the firm's.
    if (hasRole(roles, "client")) return { text: stands, facts: [{ kind: "note", say: stands }] };
    const counts = await seesTotalsOnly(ctx, args.clientId);
    const r = await whatNeedsMe({ door: ctx.door, store: ctx.store, ...(ctx.suggest ? { suggest: ctx.suggest } : {}) }, ctx.caller, args, counts, read);
    if (!r.ok) return refused(r);
    const month: MonthView = capLists({ view: "month", clientId: args.clientId, month: args.month, stage: stage(proposals, workpapers, Boolean(brief), next, ended), ...(next ? { next: next.say } : {}), land: landOn(roles, r.view.counts), roles: [...roles], totalsOnly: counts, asOf: ctx.now().toISOString(), links: 0, ...r.view });
    // Our own chat has no screen. In another company's AI app the month may also show as a screen, which already says all of it.
    // A month nobody has started: the guide our expert approved says to ask first, and an app went on to start_month by itself
    // (staging, 27 December 2026). Our server asks again before anything starts, whatever the app does.
    const mayStart = state === "not_started" && may(roles, "start_month");
    const onScreen = ctx.viaApp ? { next: `If the person can see Ledger Desk's month screen for this month, it already shows all of this: say only where the month stands, in one line. If not, give them the list.${mayStart ? ` ${ASK_BEFORE_START}` : ""}` } : {};
    if (counts) return { text: `${stands}\n${r.say}`, facts: [{ kind: "note", say: `${stands}\n${r.say}`, lookedUp: "how_it_stood" }], month, ...onScreen };
    const links = may(roles, "approval_links") ? await openLinks(ctx, args, proposals) : [];
    const sign = may(roles, "sign") ? await ctx.signLink?.(args.clientId, args.month) : null;
    if (sign) links.push(await theirsOnly(ctx, { kind: "note", say: "The proved balances wait for the reviewer's signature on the approval page.", link: sign, decision: "sign" }));
    month.links = links.filter((l) => l.link).length;
    // Said in code, so the model cannot turn "drafted" into "sent for approval".
    const unsent = (!next || state === "waiting_approval" || state === "waiting_signature") && may(roles, "approval_links") && !links.some((l) => l.kind === "waiting_approval") && proposals.some((p) => p.state === "PENDING_APPROVAL");
    const say = `${stands}\n${r.say}${unsent ? "\n\nNo approval link is open here: the reviewer has not been asked yet, or was asked in another conversation." : ""}`;
    return { text: `${say}${ctx.viaApp ? "" : caseFileText(brief)}`, facts: [{ kind: "note", say, lookedUp: "how_it_stood" }, ...links], month, ...onScreen };
  },
});

export const answerQuestionTool = define({
  name: "answer_question",
  description: "Keep a person's answer to one of the worker's questions, in their own words, then finish that document. Only when the person speaking has just answered it; never answer it yourself. Get the question's ID from what_needs_me. It approves and posts nothing.",
  input: Month.extend({
    questionId: z.string().min(1).describe("The question's ID, such as q_12"),
    answer: z.string().trim().min(1).max(1000).describe("What the person said, in their words"),
    moveTo: z
      .object({ account: z.string().min(1).describe("The account the person named, as a code from the client's chart"), sha256: z.string().regex(/^[0-9a-f]{64}$/).describe("The received document that shows it") })
      .nullable()
      .describe("Only for a question about a ledger line (its ID starts with line:). Otherwise null. Never choose the account yourself"),
    nothingToBook: z.boolean().describe("True only when the person said there is nothing to record for this document, such as a file sent by mistake"),
  }),
  readOnly: false,
  async run(ctx, args) {
    const person = ctx.speaker ?? ctx.caller;
    const say = (text: string): ToolResult => ({ text, facts: [{ kind: "note", say: text }] });
    if (person.kind !== "human") return say("Only a person can answer a question. Nothing was kept.");
    const view = await ctx.door.month(ctx.caller, { clientId: args.clientId, month: args.month });
    if (!view.ok) return refused(view);
    // Step 31: kept without phone numbers, addresses and account numbers, because the month's worker reads it later.
    const answer = await (ctx.clean ?? REFUSE_ALL)("typed", args.answer);
    if (!answer.ok) return { text: answer.say, facts: [{ kind: "refused", say: answer.say }] };
    if (args.questionId.startsWith("line:")) return moveLine(ctx, person, { ...args, answer: answer.text });
    const find = async () => (await ctx.store.questionsFor(ctx.caller.firmId, args.clientId, args.month)).find((q) => q.id === args.questionId);
    const q = await find();
    if (!q) return say(`There is no question ${args.questionId} for this client in ${args.month}.`);
    const saved = await ctx.store.answerQuestion(ctx.caller.firmId, q.id, { text: answer.text, by: person.userId, at: ctx.now().toISOString(), nothingToBook: args.nothingToBook, ...(ctx.viaApp ? { viaApp: true } : {}) });
    if (!saved) {
      const first = (await find())?.answer;
      return say(`Question ${q.id} was already answered by ${first?.by}: "${first?.text}". That answer stays.`);
    }
    if (args.nothingToBook) return say(`Question ${q.id} is closed: nothing to book.`);
    // The person hears the second sentence only when no draft and no new question followed.
    return {
      text: `The answer to ${q.id} is kept. Now finish the document: call open_document with sha256 ${q.sha256}, then ${ctx.finishWith ?? "draft_entry"}. The question was "${q.ask}" and the person's answer is "${answer.text}".`,
      next: `Finish the document: call open_document with sha256 ${q.sha256}, then ${ctx.finishWith ?? "draft_entry"}.`,
      facts: [{ kind: "note", say: `Your answer to ${q.id} is kept. No entry is drafted from it yet.`, unlessLater: true }],
    };
  },
});

/** A person's answer about a line in a holding account drafts the move itself (D3.16). The reviewer still decides it. */
async function moveLine(ctx: ToolContext, person: Caller, args: { clientId: string; month: string; questionId: string; answer: string; moveTo: { account: string; sha256: string } | null }): Promise<ToolResult> {
  const say = (text: string, drafted = false): ToolResult => ({ text, facts: [{ kind: drafted ? "drafted" : "note", say: text }] });
  const roles = (await ctx.store.memberFor(person.firmId, person.userId, args.clientId))?.roles;
  // Step 24 (founder's decision, 18 December 2026): a reviewer may report facts too, so a reviewer's answer moves a line
  // as a preparer's does. The AI drafts the move (the door proposes as ctx.caller) and a reviewer decides it, so rule
  // 0.3.1 holds. A viewer, an owner or admin who is not a reviewer, and a client contact are still refused.
  if (!may(roles, "reclassify_line")) return say(`Only ${whoMay("reclassify_line")} may ask for a line to be moved: the AI drafts the move and a reviewer decides it. Nothing was drafted.`);
  if (!args.moveTo) return say("Which account does this line belong to, and which document shows it? Nothing was drafted.");
  const doc = await ctx.store.receivedDocument(ctx.caller.firmId, args.clientId, args.moveTo.sha256);
  if (!doc) return say("No document with that fingerprint was received for this client. Send the document first. Nothing was drafted.");
  const r = await proposeReclassification({ door: ctx.door, store: ctx.store, rulebookVersion: ctx.rulebookVersion }, ctx.caller, {
    clientId: args.clientId, month: args.month, lineId: args.questionId.slice("line:".length), toAccount: args.moveTo.account, reason: args.answer,
    document: { name: doc.name, mediaType: "application/octet-stream", sha256: doc.sha256 },
    // Step 24 (founder's decision, 18 December 2026): the person who answered reported the fact behind the move.
    reportedBy: person.userId,
  });
  return say([r.proposal ? `Proposed as ${r.proposal.id}, waiting for the reviewer's own approval. Nothing is posted until then.` : "Not proposed.", ...r.questions, await toldMonth(ctx, r.proposal?.id)].filter(Boolean).join("\n"), Boolean(r.proposal));
}

const YearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
export const askBooksTool = define({
  name: "ask_books",
  description: "A money question answered from the client's books: spending (all, by account or by supplier), profit, cash, what customers owe, what is owed to suppliers, each for a period and, if asked, compared with another. It does every sum itself and names its sources. Give its figures as they are and never work one out. If none of its questions fits what the person asked, say you can't answer that.",
  input: z.object({
    clientId: z.string().min(1).describe("The client's ID, as the firm assigned it"),
    ask: z.enum(QUESTIONS).describe("spend: costs in a period. profit: income less costs in a period. cash: bank and petty cash at the end of the last month. customers_owe and suppliers_owed: open invoices and bills at the end of the last month"),
    from: YearMonth.describe("The first month, YYYY-MM"),
    to: YearMonth.describe("The last month, YYYY-MM. The same as from for one month"),
    account: z.string().max(60).nullable().describe("For spend: one kind of cost, by its account code or by a word from the account's name, or null for all"),
    supplier: z.string().trim().min(2).max(100).nullable().describe("For spend: a supplier's name or part of it, or null for all. Not an account: when the person names a kind of cost (fuel, materials, rent), put it in account and leave this null"),
    compareWith: z.object({ from: YearMonth, to: YearMonth }).nullable().describe("For spend and profit: a second period to compare with, or null"),
  }),
  readOnly: true,
  async run(ctx, args) {
    // What is shown depends on the role in our own records, never on what the caller claims.
    const who = ctx.speaker ?? ctx.caller;
    const member = await ctx.store.memberFor(who.firmId, who.userId, args.clientId);
    if (!member) return { text: "You are not assigned to this client.", facts: [{ kind: "refused", say: "You are not assigned to this client." }] };
    const r = await askBooks({ door: ctx.door, store: ctx.store }, ctx.caller, args, member.roles);
    return { text: r.say, facts: [{ kind: "note", say: r.say }], ...(r.ok ? { books: r.figure } : {}) };
  },
});

export const explainBalanceTool = define({
  name: "explain_balance",
  description: "Why a balance does not agree with its document: the real line, waiting entry or open item that fits the difference, or that nobody knows yet. Use it for \"why doesn't the bank agree?\" and for what does not agree this month. Pass on its answer as it is: when it says it does not know, so do you. It never closes a difference.",
  input: Month.extend({
    recon: z.enum(SLICE_RECONS).nullable().describe("Which balance: R01 bank, R03 card, R04 loan, R05 card processor clearing, R06 processor reserves, R07 undeposited funds, R08 payroll liabilities, R09 sales tax, R10 customers owe, R11 suppliers are owed, R18 opening balance and control checks, R27 journal register. Null for every balance that does not agree"),
  }),
  readOnly: true,
  async run(ctx, args) {
    const r = await explainBalance({ door: ctx.door, store: ctx.store }, ctx.caller, args, await seesTotalsOnly(ctx, args.clientId));
    // Seen on staging, 27 December 2026: asked how much sales tax is owed, an AI app gave this balance beside "we can't tell".
    // So the answer says what to do with it. Our own next step, kept apart from words that may be a stranger's.
    return { text: r.say, facts: [{ kind: r.ok ? "note" : "refused", say: r.say }], ...(r.ok && r.tax ? { next: TAX_IS_NOT_OURS } : {}) };
  },
});

export const askMonth = define({
  name: "ask_month",
  description: "The month's own records, to answer a question from: every workpaper and every proposed entry. Answer only from what this returns. If the answer is not there, say you cannot answer.",
  input: Month.extend({ question: z.string().min(1).max(500) }),
  readOnly: true,
  async run(ctx, args) {
    const view = await ctx.door.month(ctx.caller, args);
    if (!view.ok) return refused(view);
    const { proposals, workpapers } = view.value;
    if (!proposals.length && !workpapers.length) return { text: "There are no records for this month, so the question cannot be answered.", facts: [] };
    return { text: ["Workpapers:", ...workpapers.map(paper), ...taxLines(workpapers), "Entries:", ...proposals.map(line)].join("\n"), facts: [] };
  },
});

/** The Workflow's own step that asks for approval (work.ts). Not one of the chat's tools under C+. */
export const openApproval = define({
  name: "open_approval",
  description: "Ask the firm's reviewer to decide the month: returns one signed link for the batch, with a sample of it, and one signed link for each exception. It never approves anything itself.",
  input: Month,
  readOnly: false,
  async run(ctx, args) {
    const view = await ctx.door.month(ctx.caller, args);
    if (!view.ok) return refused(view);
    const pending = view.value.proposals.filter((p) => p.state === "PENDING_APPROVAL").sort((a, b) => a.id.localeCompare(b.id));
    const batch = pending.filter((p) => p.lane === "batch");
    const exceptions = pending.filter((p) => p.lane === "exception");
    if (pending.length === 0) return { text: "No entry is waiting for a decision.", facts: [] };
    // Every link names one reviewer: the first one assigned to the client who prepared nothing this month.
    const reviewerId = view.value.reviewers[0];
    if (!reviewerId) return { text: "No reviewer assigned to this client can decide this month: each one prepared an entry in it.", facts: [{ kind: "stopped", say: "No assigned reviewer can decide this month, because each one prepared an entry in it." }] };
    const expiresAt = ctx.now().getTime() + APPROVAL_REQUEST_TTL_MS;
    const until = (at: number) => new Date(at).toISOString();
    const claims = { reviewerId, firmId: ctx.caller.firmId, clientId: args.clientId, month: args.month };
    const facts: Fact[] = [];
    const text: string[] = [];

    if (batch.length) {
      const payloadHashes = Object.fromEntries(batch.map((p) => [p.id, p.payloadHash]));
      const hash = await payloadHash(payloadHashes);
      const { changed, sample, rest } = reviewList(batch);
      text.push(`${plural(batch.length, "entry", "entries")} in the batch.`);
      if (changed.length) text.push(`${plural(changed.length, "entry", "entries")} to read first, because the vendor was under another category last time:`, ...changed.map((p) => `${line(p)}. ${p.categoryChange ? describeChange(p.categoryChange) : ""}`));
      if (sample.length) text.push(`Sample to read, ${sample.length} of the ${changed.length ? "other " : ""}${sample.length + rest.length}:`, ...sample.map(line));
      // The same batch asked about twice gets the same link, not a second one.
      let open = await ctx.approvals.latest(args.clientId, args.month);
      if (!(open?.status === "open" && (await payloadHash(open.payloadHashes)) === hash)) {
        const token = await signLink({ ...claims, target: { kind: "batch" }, payloadHash: hash, expiresAt }, ctx.linkSecret);
        await ctx.approvals.open({ clientId: args.clientId, month: args.month, payloadHashes, token, expiresAt });
        open = { clientId: args.clientId, month: args.month, payloadHashes, token, expiresAt, status: "open" };
      }
      facts.push({ kind: "waiting_approval", say: `The batch is waiting for the reviewer's decision until ${until(open.expiresAt)}. Nothing has been posted.`, link: open.token });
    }
    if (exceptions.length) text.push(`${plural(exceptions.length, "exception")}, each with its own link:`);
    for (const p of exceptions) {
      text.push(`${line(p)}. Why it needs its own decision: ${p.exceptionReasons.join(", ").replace(/_/g, " ")}.${p.possibleDuplicates ? ` ${describeDuplicates(p.possibleDuplicates)}` : ""}${p.categoryChange ? ` ${describeChange(p.categoryChange)}` : ""}`);
      let open = await ctx.approvals.forProposal(p.id);
      if (!(open?.status === "open" && open.payloadHashes[p.id] === p.payloadHash)) {
        const token = await signLink({ ...claims, target: { kind: "exception", proposalId: p.id }, payloadHash: p.payloadHash, expiresAt }, ctx.linkSecret);
        const req = { clientId: args.clientId, month: args.month, proposalId: p.id, payloadHashes: { [p.id]: p.payloadHash }, token, expiresAt };
        await ctx.approvals.open(req);
        open = { ...req, status: "open" };
      }
      facts.push({ kind: "waiting_approval", say: `Entry ${p.id} is waiting for the reviewer's own decision until ${until(open.expiresAt)}.`, link: open.token, proposalId: p.id });
    }
    return { text: text.join("\n"), facts };
  },
});

export const signWorkpaper = define({
  name: "sign_workpaper",
  description: "Gives the reviewer their own signing link for one workpaper. It never signs: only the reviewer, by following the link, can sign. Refused for anyone else, for the AI, for a workpaper with a difference, and for one built on a figure that is only reported.",
  input: Month.extend({ workpaperId: z.string().min(1) }),
  readOnly: false,
  async run(ctx, args) {
    // Changed in step 20 (his ask, 13 December 2026): this tool used to sign. Once a reviewer signs
    // in to a chat, the model could then sign in their name. A signature is the reviewer's own act.
    const view = await ctx.door.month(ctx.caller, args);
    if (!view.ok) return refused(view);
    const w = view.value.workpapers.find((x) => x.id === args.workpaperId);
    if (!w) return { text: `There is no workpaper ${args.workpaperId} in ${args.month}.`, facts: [] };
    if (w.signedBy) return { text: `Workpaper ${w.id} was already signed by ${w.signedBy}.`, facts: [] };
    const why = otherMonth(w) ? `Its document is dated ${otherMonth(w)}, which is not in ${w.month}.` : w.draft ? "It rests on a reported figure. Confirm the source first." : w.booksMoved ? "The books have changed since it was prepared. It must be re-read first." : w.status !== "proved" ? (w.status === "missing_document" ? "The document for this balance is missing." : "This balance does not tie out.") : null;
    if (why) return { text: `Workpaper ${w.id} cannot be signed yet. ${why}`, facts: [{ kind: "note", say: `Workpaper ${w.id} cannot be signed yet. ${why}` }] };
    const payloadHashes = { [w.id]: await workpaperHash(w) };
    const expiresAt = ctx.now().getTime() + APPROVAL_REQUEST_TTL_MS;
    // Step 20 review fix: the link is made out to the signed-in person speaking, not the chat's AI identity.
    const token = await signLink({ reviewerId: (ctx.speaker ?? ctx.caller).userId, firmId: ctx.caller.firmId, clientId: args.clientId, month: args.month, target: { kind: "workpapers" }, payloadHash: await payloadHash(payloadHashes), expiresAt }, ctx.linkSecret);
    const say = `Workpaper ${w.id} is ready for your signature on your own signing link, until ${new Date(expiresAt).toISOString()}. Nothing was signed in this chat.`;
    return { text: say, facts: [{ kind: "waiting_approval", say, link: token }] };
  },
});

export const openDocumentTool = define({
  name: "open_document",
  description: "See a receipt, bill or other file someone sent: the picture or PDF itself, with the client's accounts and settings and the approved rules for a purchase. Call it first for every photo, PDF or text receipt in a message. A voice note or a text receipt has no picture: it gives the words, as data.",
  input: Month.extend({ sha256: z.string().regex(/^[0-9a-f]{64}$/).describe("The file's sha256, exactly as the message gives it") }),
  readOnly: true,
  async run(ctx, args) {
    const r = await openDocument({ door: ctx.door, store: ctx.store, by: (ctx.speaker ?? ctx.caller).userId, file: async (clientId, sha256, by) => (await ctx.file?.(clientId, sha256, by)) ?? null, clean: ctx.viaApp ? "pass" : (ctx.clean ?? REFUSE_ALL) }, ctx.caller, args);
    return r.ok ? { text: r.text, facts: [], ...(r.file ? { file: r.file } : {}) } : { text: `Not opened: ${r.say}`, facts: UNCHECKED.has(r.say) ? [{ kind: "refused", say: r.say }] : [] };
  },
});

const Amount = z.string().regex(/^\d+\.\d{2}$/);
export const draftEntryTool = define({
  name: "draft_entry",
  description: "Finish a document: give either a whole entry or a question, never both. Give an entry when the document and the rules settle what was bought, when, how much and how it was paid. Give a question when something is missing, torn, outside the month, possibly personal, or not a purchase at all. Never ask what the document, the sender, the client's settings or what the firm told us already answers, and never ask whether it is a duplicate: every draft is checked against the books and the other drafts, and the reviewer is told. Drafting posts nothing and pays nothing: the reviewer decides.",
  input: Month.extend({
    sha256: z.string().regex(/^[0-9a-f]{64}$/).describe("The file's sha256, exactly as the message gives it"),
    entry: z
      .object({
        vendor: z.string().min(1),
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        total: Amount.describe("The total exactly as printed"),
        currency: z.string().length(3),
        costs: z.array(z.object({ account: z.string().min(1), amount: Amount })).min(1).max(20).describe("One line for each account. A document with two kinds of cost has two lines. They add up to the total"),
        paidFrom: z.string().min(1).describe("The account the money came from: the card, the bank or petty cash, or accounts payable when the document is a bill not yet paid"),
        ruleId: z.string().min(1).describe("The rule you followed, such as C5.1"),
        reason: z.string().trim().min(1).max(200).describe("Why these accounts, in one short sentence the reviewer can check against the document"),
        openQuestion: z.string().trim().max(200).nullable().describe("Only when the rule says to record the entry AND open a question that does not block the close, such as a level needed before a filing. Otherwise null"),
        confidence: z.number().min(0).max(1).describe("How sure you are that the whole entry is right (rulebook A2.6)"),
      })
      .nullable(),
    question: Question.nullable(),
  }),
  readOnly: false,
  async run(ctx, args) {
    const notDrafted = (why: string): ToolResult => ({ text: `Not drafted: ${why}`, facts: [{ kind: "question", say: `Not drafted: ${why}`, unlessLater: true }] });
    const { entry, question: asked } = args;
    if ((entry === null) === (asked === null)) return notDrafted("give either an entry or a question, and leave the other null.");
    if (asked) return keepQuestion(ctx, args, asked, notDrafted);
    const e = entry as NonNullable<typeof entry>;
    const reportedBy = await documentReporter(ctx, args.clientId, args.sha256);
    const r = await draftEntry({ door: ctx.door, store: ctx.store, rulebookVersion: ctx.rulebookVersion }, ctx.caller, { clientId: args.clientId, month: args.month, sha256: args.sha256, ...e, idempotencyKey: `draft:${ctx.attempt.id}`, ...(reportedBy ? { reportedBy } : {}) });
    if (!r.ok) return notDrafted(r.say);
    const p = r.proposal;
    const name = (account: string) => `${account} ${r.chart.find((a) => a.account === account)?.name ?? ""}`.trim();
    const say = [
      r.already ? `This document was already drafted as ${p.id}; it was not drafted again.` : `Proposed as ${p.id}${p.lane === "exception" ? ", waiting for its own approval" : ", in the batch"}. Nothing is posted until the reviewer approves.`,
      `${e.vendor}, ${e.date}, ${e.total} ${e.currency}`,
      ...p.entry.lines.map((l) => (l.amount.startsWith("-") ? `From ${name(l.account)}` : `${l.amount} to ${name(l.account)}`)),
      `Why: ${e.reason} (rule ${e.ruleId})`,
      ...(e.openQuestion ? [`Open question, not holding the entry: ${e.openQuestion}`] : []),
      ...(p.possibleDuplicates ? [describeDuplicates(p.possibleDuplicates)] : []),
      ...(r.alreadyUsedFor ? [`This document was already used for ${r.alreadyUsedFor}.`] : []),
      await toldMonth(ctx, p.id),
    ].filter(Boolean).join("\n");
    return { text: say, facts: [{ kind: "drafted", say }] };
  },
});

export const reclassifyLineTool = define({
  name: "reclassify_line",
  description: "Propose moving one ledger line to the account a person named, with the document or written answer that shows it (rulebook D3.16). Use it only after a person has answered; never choose the account yourself. Posts nothing.",
  input: Month.extend({
    lineId: z.string().min(1).describe("The line's ID, exactly as start_month gave it"),
    toAccount: z.string().min(1).describe("The account the person named, from the client's chart"),
    reason: z.string().trim().min(1).describe("What the person said, in their words"),
    document: z.object({ name: z.string().min(1), mediaType: z.string().min(1), sha256: z.string().regex(/^[0-9a-f]{64}$/) }),
  }),
  readOnly: false,
  async run(ctx, args) {
    // Step 24 (founder's decision, 18 December 2026): the person speaking reported the move. For the month's own
    // worker, which nobody speaks to, whoever sent the document reported it, as for draft_entry (Codex's review of the solo change, 18 December 2026, finding 3).
    // Only the schema's own fields are passed on, never a reporter from input.
    const { clientId, month, lineId, toAccount, reason, document } = args;
    const reportedBy = await documentReporter(ctx, clientId, document.sha256);
    const r = await proposeReclassification({ door: ctx.door, store: ctx.store, rulebookVersion: ctx.rulebookVersion }, ctx.caller, { clientId, month, lineId, toAccount, reason, document, ...(reportedBy ? { reportedBy } : {}) });
    const text = [r.status === "proposed" ? `Proposed as ${r.proposal?.id}, waiting for the reviewer's own approval.` : "Not proposed.", ...r.questions, await toldMonth(ctx, r.proposal?.id)].filter(Boolean).join("\n");
    return { text, facts: [{ kind: r.proposal ? "drafted" : "question", say: text }] };
  },
});

/**
 * What a person's assistant is given, in our chat and through the connector (the founder's seven, 14 December 2026),
 * and since step 26 send_feedback (item 3 of the founder's brief, 19 December 2026), and step 32 search_documents. None posts, approves or signs.
 */
export const PERSON_TOOLS: ToolDef[] = [whatNeedsMeTool, openDocumentTool, draftEntryTool, answerQuestionTool, explainBalanceTool, askBooksTool, startMonth, sendFeedbackTool, searchDocumentsTool] as ToolDef[];
/** Step 45: our own chat. What a person's assistant has, with propose_entries in draft_entry's place, and the entries and rules to work from. */
export const CHAT_TOOLS: ToolDef[] = [...PERSON_TOOLS.filter((t) => t.name !== "draft_entry"), monthEntriesTool, readRulesTool, proposeEntriesTool] as ToolDef[];
/** What the month's own worker is given: reading and drafting, with nobody to ask. */
export const MONTH_TOOLS: ToolDef[] = [monthStatus, listBreaks, listAccounts, getWorkpaper, explainBalanceTool, openDocumentTool, draftEntryTool, reclassifyLineTool] as ToolDef[];
/** Every tool there is, for the role table's tests. ask_month, approval_links and sign_workpaper are given to no AI since step 21. */
export const TOOLS: ToolDef[] = [...new Set([...PERSON_TOOLS, ...CHAT_TOOLS, ...MONTH_TOOLS, askMonth, approvalLinks, signWorkpaper] as ToolDef[])];

/**
 * Runs one tool the same way for every face. Who may use it is checked first (step 20: a person
 * without the role learns nothing about the tool's input), then the input against its schema.
 */
export async function runTool(def: ToolDef, ctx: ToolContext, rawArgs: unknown): Promise<ToolResult> {
  const no = (say: string): ToolResult => ({ text: `Refused (AUTHORIZATION_DENIED): ${say}`, facts: [{ kind: "refused", say }] });
  // In a chat, the person speaking is who the role table asks about; the door still acts as the caller.
  const who = ctx.speaker ?? ctx.caller;
  if (ctx.speaker && ctx.speaker.firmId !== ctx.caller.firmId) return no("You are not a member of this firm.");
  // The one role table (src/auth/roles.ts), against the role in our own records, never the caller's claim.
  const named = (rawArgs as { clientId?: unknown } | null)?.clientId;
  // A speaker who names a client: their role and that client are read in one look. Two looks can add up to a right they never had.
  const theirs = ctx.speaker && typeof named === "string" ? await ctx.store.memberFor(who.firmId, who.userId, named) : undefined;
  // Not theirs: their role alone is read, only to say which of the two is missing. Nothing runs.
  const member = theirs ?? (await ctx.store.member(who.firmId, who.userId));
  if (!member || (ctx.speaker && member.kind !== "human")) return no("This tool is not open to your role.");
  // Step 24, item 5: say who does it, from the same table.
  if (!may(member.roles, def.name)) return no(`As ${aRoleWords(member.roles)} you cannot do this: ${whoMay(def.name)} does.`);
  // Step 47: a sandbox visitor is a viewer, and may do less than one.
  if (!visitorMay(who.userId, def.name)) return no(VISITOR_ONLY_LOOKS);
  // The door checks the AI's own assignment.
  if (theirs === null) return no("You are not assigned to this client.");
  const parsed = def.input.safeParse(rawArgs);
  if (!parsed.success) return { text: `The input was not valid: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`, facts: [], invalid: true };
  return def.run(ctx, parsed.data);
}

// Assumed by Claude (step 20, stage 4):
// - Proving and its report stay in this file as proveAndReport, because the tests of proving and its questions read that report; the chat no longer calls it.
// - "Already started" is told as a note, not a stop: the month is running, which is what the person asked for.
