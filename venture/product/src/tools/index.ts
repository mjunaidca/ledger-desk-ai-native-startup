// The ten tools of the slice, each defined once: name, description, who may use it, a Zod schema
// for its input, and its code. Both faces (the standalone worker now, the MCP server in step 21)
// call these same definitions. A tool never reads or writes a client's books, or our own records
// of them, except through the door, and it decides nothing: authority is the door's.
import { describeChange } from "../dsor/category";
import { describeDuplicates } from "../dsor/duplicates";
import type { MonthBrief } from "../month/contract";
import { z } from "zod";
import { findMisfiled, proposeReclassification } from "../prepare/reclassify";
import { signLink } from "../approval/link";
import { reviewList } from "../approval/sample";
import { payloadHash } from "../dsor/door";
import type { DoorStore } from "../dsor/store";
import type { Caller, Door, DoorErr, Proposal, Role } from "../dsor/types";
import { recordExpense } from "../expense/expense";
import { proveMonth } from "../prove/prove";
import type { SourceDocument, Workpaper } from "../prove/types";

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
   */
  kind: "waiting_approval" | "outcome_unknown" | "rejected" | "expired" | "refused" | "stopped" | "note" | "posted";
  say: string;
  link?: string;
  /** Set when the link is for one exception, not for the batch. */
  proposalId?: string;
}
export interface ToolResult {
  /** What the model reads. */
  text: string;
  facts: Fact[];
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
  rulebookVersion: string;
  linkSecret: string;
  now(): Date;
  /** The outside documents on file for the month. */
  documents(clientId: string, month: string): Promise<SourceDocument[]>;
  approvals: ApprovalRequests;
  /** This tool call's own identity, saved before the call ran. `resumed` is true when the call was cut off and is running again. */
  attempt: { id: string; resumed: boolean };
  /** Tells the month under way that an entry was drafted. Returns a sentence for the person when there is something to say. */
  drafted?(proposalId: string): Promise<string | undefined>;
  /** What the case file says about the month this conversation is about. Null for any other, or when it has none. */
  brief?(clientId: string, month: string): Promise<MonthBrief | null>;
}

export interface ToolDef<S extends z.ZodType = z.ZodType> {
  name: string;
  description: string;
  /** Who the tool is for. The door checks authority from our own records; this list is for the faces. */
  roles: Role[];
  input: S;
  /** True when running it twice changes nothing. */
  readOnly: boolean;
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

/** One note for each balance that does not agree or has no document, so the reply always carries it. */
const breakNotes = (workpapers: Workpaper[]): Fact[] => workpapers.filter((w) => w.status !== "proved").map((w) => ({ kind: "note", say: `Not agreed: ${paper(w)}.` }));

function stage(proposals: Proposal[], workpapers: Workpaper[]): string {
  const has = (...states: string[]) => proposals.some((p) => states.includes(p.state));
  if (workpapers.length === 0 && proposals.length === 0) return "not started";
  if (has("OUTCOME_UNKNOWN", "EXECUTING")) return "posting: it is not known whether an entry reached the books";
  if (has("PENDING_APPROVAL")) return "waiting for approval";
  if (has("APPROVED")) return "approved, not yet posted";
  if (workpapers.some((w) => w.status !== "proved")) return "proved with breaks";
  return workpapers.every((w) => w.signedBy) && workpapers.length > 0 ? "signed" : "ready to sign";
}

function define<S extends z.ZodType>(def: ToolDef<S>): ToolDef<S> {
  return def;
}

export const startMonth = define({
  name: "start_month",
  description: "Start one assigned client's month: read the books, prove the twelve balances against the documents on file, and report what is ready for approval. Posts nothing. Its result already lists every break, every question and what is waiting, so there is no need to call month_status or list_breaks straight after it.",
  roles: ["preparer", "reviewer"],
  input: Month,
  readOnly: false,
  async run(ctx, args) {
    const proved = await proveMonth({ door: ctx.door, store: ctx.store, rulebookVersion: ctx.rulebookVersion, now: ctx.now }, ctx.caller, { ...args, documents: await ctx.documents(args.clientId, args.month) });
    if (proved.stopped) return { text: `The month stopped (${proved.stopped.code}): ${proved.stopped.reason}`, facts: [{ kind: "stopped", say: `The month stopped: ${proved.stopped.reason}` }] };
    const view = await ctx.door.month(ctx.caller, args);
    if (!view.ok) return refused(view);
    const waiting = view.value.proposals.filter((p) => p.state === "PENDING_APPROVAL");
    // Lines in a holding account are asked about. The worker proposes nothing for them by itself.
    const misfiled = await findMisfiled({ door: ctx.door, store: ctx.store }, ctx.caller, args);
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
  },
});

export const monthStatus = define({
  name: "month_status",
  description: "Where one client's month stands: not started, waiting for approval, posting, proved with breaks, ready to sign or signed.",
  roles: ["reviewer", "preparer"],
  input: Month,
  readOnly: true,
  async run(ctx, args) {
    const view = await ctx.door.month(ctx.caller, args);
    if (!view.ok) return refused(view);
    const { proposals, workpapers } = view.value;
    // Asked only after the door has let this caller see the month.
    const brief = await ctx.brief?.(args.clientId, args.month);
    // Each fact is one line of data behind where it came from, below the sentences that say how to read it.
    const file = brief ? `\nFrom the case file. ${brief.instructions.join(" ")}\n${brief.facts.map((f) => `- ${f.origin} ${f.kind}: ${JSON.stringify(f.body)}`).join("\n")}` : "";
    const count = (state: string) => proposals.filter((p) => p.state === state).length;
    return {
      text: `${args.month}: ${stage(proposals, workpapers)}. Workpapers: ${workpapers.length}, of which ${workpapers.filter((w) => w.status === "proved").length} proved and ${workpapers.filter((w) => w.signedBy).length} signed. Entries: ${count("PENDING_APPROVAL")} waiting for approval, ${count("APPROVED")} approved, ${count("COMMITTED")} posted, ${count("HANDED_OVER")} handed over as a file, ${count("REJECTED")} rejected, ${count("EXPIRED")} expired, ${count("OUTCOME_UNKNOWN") + count("EXECUTING")} with an unknown outcome.${file}`,
      facts: [],
    };
  },
});

export const listBreaks = define({
  name: "list_breaks",
  description: "Every balance of the month that does not agree with its document, or has no document.",
  roles: ["reviewer", "preparer"],
  input: Month,
  readOnly: true,
  async run(ctx, args) {
    const view = await ctx.door.month(ctx.caller, args);
    if (!view.ok) return refused(view);
    const open = view.value.workpapers.filter((w) => w.status !== "proved");
    return { text: open.length ? open.map(paper).join("\n") : view.value.workpapers.length ? "Every balance agrees." : "The month has not been proved yet.", facts: breakNotes(view.value.workpapers) };
  },
});

export const getWorkpaper = define({
  name: "get_workpaper",
  description: "One reconciliation's workpaper: the balance per the books, the document compared with, each reconciling item, the difference, and where each figure came from.",
  roles: ["reviewer", "preparer"],
  input: Month.extend({ recon: z.string().regex(/^R\d{2}$/).describe("The reconciliation, such as R01") }),
  readOnly: true,
  async run(ctx, args) {
    const view = await ctx.door.month(ctx.caller, args);
    if (!view.ok) return refused(view);
    const w = view.value.workpapers.filter((x) => x.recon === args.recon).at(-1);
    if (!w) return { text: `There is no workpaper for ${args.recon} in ${args.month}.`, facts: [] };
    const items = w.reconcilingItems.map((i) => `  ${i.date} ${i.amount} ${i.memo}, ${i.ageDays} days old`);
    return { text: [`Workpaper ${w.id}. ${paper(w)}`, `Rules: ${w.ruleIds.join(", ")} (${w.rulebookVersion}). Prepared by ${w.preparedBy}.`, items.length ? "Reconciling items:" : "No reconciling items.", ...items].join("\n"), facts: [] };
  },
});

export const askMonth = define({
  name: "ask_month",
  description: "The month's own records, to answer a question from: every workpaper and every proposed entry. Answer only from what this returns. If the answer is not there, say you cannot answer.",
  roles: ["reviewer", "preparer"],
  input: Month.extend({ question: z.string().min(1).max(500) }),
  readOnly: true,
  async run(ctx, args) {
    const view = await ctx.door.month(ctx.caller, args);
    if (!view.ok) return refused(view);
    const { proposals, workpapers } = view.value;
    if (!proposals.length && !workpapers.length) return { text: "There are no records for this month, so the question cannot be answered.", facts: [] };
    return { text: ["Workpapers:", ...workpapers.map(paper), "Entries:", ...proposals.map(line)].join("\n"), facts: [] };
  },
});

export const openApproval = define({
  name: "open_approval",
  description: "Ask the firm's reviewer to decide the month: returns one signed link for the batch, with a sample of it, and one signed link for each exception. It never approves anything itself.",
  roles: ["reviewer", "preparer"],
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

/** Posts approved entries one at a time, and stops at the first one that does not post cleanly. */
async function post(ctx: ToolContext, approved: Proposal[]): Promise<{ posted: number; handedOver: number; fact?: Fact }> {
  let posted = 0;
  let handedOver = 0;
  for (const p of approved) {
    const r = await ctx.door.execute(ctx.caller, { proposalId: p.id, attemptId: `${ctx.attempt.id}:${p.id}` });
    if (!r.ok) return { posted, handedOver, fact: { kind: r.code === "OUTCOME_UNKNOWN" ? "outcome_unknown" : "refused", say: `Entry ${p.id}: ${r.message}` } };
    if (r.outcome === "HANDED_OVER") handedOver += 1;
    else posted += 1;
  }
  return { posted, handedOver };
}

/** What a cut-off call does when it runs again: it marks what it was posting as unknown, and posts nothing. */
async function afterACutOff(ctx: ToolContext, proposals: Proposal[]): Promise<ToolResult> {
  const facts: Fact[] = [];
  for (const p of proposals.filter((x) => x.state === "EXECUTING" || x.state === "OUTCOME_UNKNOWN")) {
    const r = await ctx.door.execute(ctx.caller, { proposalId: p.id, attemptId: `${ctx.attempt.id}:${p.id}` });
    if (!r.ok && r.code === "OUTCOME_UNKNOWN") facts.push({ kind: "outcome_unknown", say: `Entry ${p.id}: ${r.message}` });
  }
  if (facts.length === 0) facts.push({ kind: "stopped", say: "This request was cut off part-way and was not carried on. Ask again to post the entries that are still approved." });
  return { text: facts.map((f) => f.say).join("\n"), facts };
}

export const approveBatch = define({
  name: "approve_batch",
  description: "Send the month's batch to the books once the reviewer has approved it on the approval screen or by their signed link. It cannot approve: without a recorded approval it posts nothing and says what the batch is waiting for.",
  roles: ["reviewer", "preparer"],
  input: Month,
  readOnly: false,
  async run(ctx, args) {
    const view = await ctx.door.month(ctx.caller, args);
    if (!view.ok) return refused(view);
    const batch = view.value.proposals.filter((p) => p.lane === "batch").sort((a, b) => a.id.localeCompare(b.id));
    if (ctx.attempt.resumed) return afterACutOff(ctx, batch);
    const of = (state: string) => batch.filter((p) => p.state === state);
    const facts: Fact[] = [];
    if (of("OUTCOME_UNKNOWN").length || of("EXECUTING").length) facts.push({ kind: "outcome_unknown", say: "It is not known whether an entry reached the books. A read of the books will settle it; nothing is posted again until then." });
    if (of("REJECTED").length) facts.push({ kind: "rejected", say: `The reviewer rejected ${plural(of("REJECTED").length, "entry", "entries")}. Rejected entries are not posted and are not proposed again.` });
    if (of("EXPIRED").length) facts.push({ kind: "expired", say: `${plural(of("EXPIRED").length, "entry", "entries")} expired before anyone decided. Nothing was posted.` });
    if (of("PENDING_APPROVAL").length) {
      const open = await ctx.approvals.latest(args.clientId, args.month);
      facts.push({ kind: "waiting_approval", say: "The batch has not been approved. Approval is given on the approval screen or by the reviewer's signed link, never in this chat.", ...(open?.status === "open" ? { link: open.token } : {}) });
    }
    const done = facts.some((f) => f.kind === "outcome_unknown") ? { posted: 0, handedOver: 0 } : await post(ctx, of("APPROVED"));
    if ("fact" in done && done.fact) facts.push(done.fact);
    const already = of("COMMITTED").length;
    // What the door reported, stated in code: the model's own sentence about a post is never the record of it.
    if (done.posted) facts.push({ kind: "posted", say: `${plural(done.posted, "entry", "entries")} posted to the books.` });
    if (done.handedOver) facts.push({ kind: "posted", say: `${plural(done.handedOver, "approved entry was", "approved entries were")} returned as a file, because the books are read-only to us. Nothing was posted.` });
    return { text: [`${plural(done.posted, "entry", "entries")} posted now, ${already} posted earlier, ${done.handedOver} handed over as a file.`, ...facts.map((f) => f.say)].join("\n"), facts };
  },
});

export const decideException = define({
  name: "decide_exception",
  description: "Send one exception to the books once the reviewer has approved it on the approval screen or by their signed link. It cannot approve or reject: it reports where the exception stands.",
  roles: ["reviewer", "preparer"],
  input: z.object({ proposalId: z.string().min(1) }),
  readOnly: false,
  async run(ctx, args) {
    const r = await ctx.door.execute(ctx.caller, { proposalId: args.proposalId, attemptId: `${ctx.attempt.id}:${args.proposalId}` });
    if (!r.ok) {
      if (r.code === "APPROVAL_REQUIRED") {
        const open = await ctx.approvals.forProposal(args.proposalId);
        return { text: r.message, facts: [{ kind: "waiting_approval", say: "This exception has not been approved. Approval is given on the approval screen or by the reviewer's signed link, never in this chat.", ...(open?.status === "open" ? { link: open.token, proposalId: args.proposalId } : {}) }] };
      }
      return refused(r);
    }
    const say = r.outcome === "HANDED_OVER" ? `Entry ${args.proposalId} was returned as a file, because the books are read-only to us. Nothing was posted.` : `Entry ${args.proposalId} was posted to the books.`;
    return { text: say, facts: [{ kind: "posted", say }] };
  },
});

export const signWorkpaper = define({
  name: "sign_workpaper",
  description: "The reviewer signs one workpaper. Refused for anyone else, for the AI, for a workpaper with a difference, and for one built on a figure that is only reported.",
  roles: ["reviewer"],
  input: z.object({ workpaperId: z.string().min(1) }),
  readOnly: false,
  async run(ctx, args) {
    const r = await ctx.door.signWorkpaper(ctx.caller, args);
    return r.ok ? { text: `Workpaper ${r.value.workpaperId} signed by ${r.value.signedBy}.`, facts: [] } : refused(r);
  },
});

export const recordExpenseTool = define({
  name: "record_expense",
  description: "Record one expense the preparer told you about, with its receipt or bill, as a proposed entry. Pass what you read from the document; leave a field null if you could not read it. Posts nothing.",
  roles: ["preparer"],
  input: Month.extend({
    document: z.object({ name: z.string().min(1), mediaType: z.string().min(1), sha256: z.string().regex(/^[0-9a-f]{64}$/) }),
    reading: z.object({
      vendor: z.string().nullable(),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
      total: z.string().regex(/^\d+\.\d{2}$/).nullable().describe("The total exactly as printed, with two decimals"),
      currency: z.string().length(3).nullable(),
      account: z.string().nullable().describe("The expense account you suggest, from the client's chart"),
      rawText: z.string(),
    }),
  }),
  readOnly: false,
  async run(ctx, args) {
    const r = await recordExpense({ door: ctx.door, store: ctx.store, rulebookVersion: ctx.rulebookVersion }, ctx.caller, { clientId: args.clientId, month: args.month, document: args.document, reading: args.reading, idempotencyKey: `expense:${ctx.attempt.id}` });
    const parts = [r.status === "question" ? "Not recorded yet." : `Proposed as ${r.proposal?.id}${r.status === "waiting_single_approval" ? ", waiting for its own approval" : ", in the batch"}.`, ...r.questions];
    if (r.proposal?.possibleDuplicates) parts.push(describeDuplicates(r.proposal.possibleDuplicates));
    if (r.possibleDuplicateOf) parts.push(`This document was already used for ${r.possibleDuplicateOf}.`);
    parts.push(await toldMonth(ctx, r.proposal?.id));
    return { text: parts.filter(Boolean).join("\n"), facts: [] };
  },
});

const toldMonth = async (ctx: ToolContext, proposalId: string | undefined) => (proposalId && (await ctx.drafted?.(proposalId))) || "";

export const reclassifyLineTool = define({
  name: "reclassify_line",
  description: "Propose moving one ledger line to the account a person named, with the document or written answer that shows it (rulebook D3.16). Use it only after a person has answered; never choose the account yourself. Posts nothing.",
  roles: ["preparer"],
  input: Month.extend({
    lineId: z.string().min(1).describe("The line's ID, exactly as start_month gave it"),
    toAccount: z.string().min(1).describe("The account the person named, from the client's chart"),
    reason: z.string().trim().min(1).describe("What the person said, in their words"),
    document: z.object({ name: z.string().min(1), mediaType: z.string().min(1), sha256: z.string().regex(/^[0-9a-f]{64}$/) }),
  }),
  readOnly: false,
  async run(ctx, args) {
    const r = await proposeReclassification({ door: ctx.door, store: ctx.store, rulebookVersion: ctx.rulebookVersion }, ctx.caller, args);
    return { text: [r.status === "proposed" ? `Proposed as ${r.proposal?.id}, waiting for the reviewer's own approval.` : "Not proposed.", ...r.questions, await toldMonth(ctx, r.proposal?.id)].filter(Boolean).join("\n"), facts: [] };
  },
});

export const TOOLS: ToolDef[] = [startMonth, monthStatus, listBreaks, getWorkpaper, askMonth, openApproval, approveBatch, decideException, recordExpenseTool, reclassifyLineTool, signWorkpaper] as ToolDef[];

/** Runs one tool the same way for every face: the input is checked against the tool's schema first. */
export async function runTool(def: ToolDef, ctx: ToolContext, rawArgs: unknown): Promise<ToolResult> {
  const parsed = def.input.safeParse(rawArgs);
  if (!parsed.success) return { text: `The input was not valid: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`, facts: [] };
  // A tool's role list is checked here, against the role in our own records, never the caller's claim.
  const member = await ctx.store.member(ctx.caller.firmId, ctx.caller.userId);
  if (!member || !def.roles.includes(member.role)) {
    const say = "This tool is not open to your role.";
    return { text: `Refused (AUTHORIZATION_DENIED): ${say}`, facts: [{ kind: "refused", say }] };
  }
  return def.run(ctx, parsed.data);
}
