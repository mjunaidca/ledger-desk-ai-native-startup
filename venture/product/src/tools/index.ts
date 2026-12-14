// The chat's tools, each defined once: name, description, a Zod schema for its input, and its code.
// Both faces (the standalone worker now, the MCP server in step 21) call these same definitions. A
// tool never reads or writes a client's books, or our own records of them, except through the door,
// and it decides nothing: authority is the door's. Who may use a tool is one table, src/auth/roles.ts.
// Step 20 (main decision C+, 14 December 2026): the chat drives the month and only the month's
// Workflow writes to the books, so no tool here posts, approves, signs or signs a link for a batch.
import { describeChange } from "../dsor/category";
import { describeDuplicates } from "../dsor/duplicates";
import type { MonthBrief } from "../month/contract";
import { z } from "zod";
import { findMisfiled, proposeReclassification } from "../prepare/reclassify";
import { signLink } from "../approval/link";
import { reviewList } from "../approval/sample";
import { payloadHash, workpaperHash } from "../dsor/door";
import type { DoorStore } from "../dsor/store";
import type { Caller, Door, DoorErr, Proposal } from "../dsor/types";
import { recordExpense } from "../expense/expense";
import { type Action, may } from "../auth/roles";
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
  /**
   * The signed-in person speaking in the chat (step 20), from the tenant module, never from a message.
   * When set, each tool checks this person's role, read again from our records, and their assignment
   * to the client named; the door still acts as `caller`.
   */
  speaker?: Caller;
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
  /**
   * Starts the month's Workflow (step 20, C+). The face checks the person's role and assignment again
   * before it starts anything. Absent where no Workflow can be started: then no month starts here.
   */
  startMonth?(clientId: string, month: string): Promise<{ started: true; workflowId: string } | { started: false; reason: string; workflowId?: string }>;
}

export interface ToolDef<S extends z.ZodType = z.ZodType> {
  /** Also the tool's line in the role table, src/auth/roles.ts. */
  name: Action;
  description: string;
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
}

const STOPPED_BECAUSE: Record<string, string> = {
  stopped: "The firm's stop switch is on, so no month starts until a reviewer resumes it.",
  over_budget: "The firm's budget for the month is spent, so no new month starts.",
  locked: "Someone is starting this month at this very moment. Ask again in a minute.",
};

export const startMonth = define({
  name: "start_month",
  description: "Start one assigned client's month. Its Workflow then reads the books, proves the twelve balances, and asks the firm's reviewer for approval by signed link. Starting posts nothing, and the chat never posts. Use month_status later to see how it stands.",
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

export const approvalLinks = define({
  name: "approval_links",
  description: "The approval links the month's Workflow has already opened for the reviewer, if any. It opens none and signs none: the Workflow asks for approval of the drafted entries, then for a signature on the balances that agree; a balance that does not agree is left out and handed over as it is.",
  input: Month,
  readOnly: true,
  async run(ctx, args) {
    const view = await ctx.door.month(ctx.caller, args);
    if (!view.ok) return refused(view);
    const facts: Fact[] = [];
    const until = (at: number) => new Date(at).toISOString();
    const batch = await ctx.approvals.latest(args.clientId, args.month);
    if (batch?.status === "open") facts.push({ kind: "waiting_approval", say: `The batch is waiting for the reviewer's decision until ${until(batch.expiresAt)}. Nothing has been posted.`, link: batch.token });
    for (const p of view.value.proposals.filter((x) => x.state === "PENDING_APPROVAL" && x.lane === "exception")) {
      const one = await ctx.approvals.forProposal(p.id);
      if (one?.status === "open") facts.push({ kind: "waiting_approval", say: `Entry ${p.id} is waiting for the reviewer's own decision until ${until(one.expiresAt)}.`, link: one.token, proposalId: p.id });
    }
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
  input: Month,
  readOnly: true,
  async run(ctx, args) {
    const view = await ctx.door.month(ctx.caller, args);
    if (!view.ok) return refused(view);
    const open = view.value.workpapers.filter((w) => w.status !== "proved");
    return { text: open.length ? open.map(paper).join("\n") : view.value.workpapers.length ? "Every balance agrees." : "The month has not been proved yet.", facts: breakNotes(view.value.workpapers) };
  },
});

// Found live on staging, 14 December 2026: the founder named the account in words ("Fuel") and the worker
// had no way to see the chart, so it asked him for a code. Now it reads the chart and picks the code itself;
// record_expense still refuses any code the chart does not have.
export const listAccounts = define({
  name: "list_accounts",
  description: "The client's chart of accounts for the month: each account's code, name and balance. Use it to pick the account code for an expense from what the person said or what the document shows; never ask the person for a code.",
  input: Month,
  readOnly: true,
  async run(ctx, args) {
    const r = await ctx.door.read(ctx.caller, { clientId: args.clientId, month: args.month, what: "trial_balance" });
    if (!r.ok) return refused(r);
    const rows = r.value.data as Array<{ account: string; name: string; balance: string; currency: string }>;
    return { text: rows.map((a) => `${a.account} ${a.name}: ${a.balance} ${a.currency}`).join("\n") || "This client's chart has no accounts.", facts: [] };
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
    const items = w.reconcilingItems.map((i) => `  ${i.date} ${i.amount} ${i.memo}, ${i.ageDays} days old`);
    return { text: [`Workpaper ${w.id}. ${paper(w)}`, `Rules: ${w.ruleIds.join(", ")} (${w.rulebookVersion}). Prepared by ${w.preparedBy}.`, items.length ? "Reconciling items:" : "No reconciling items.", ...items].join("\n"), facts: [] };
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
    return { text: ["Workpapers:", ...workpapers.map(paper), "Entries:", ...proposals.map(line)].join("\n"), facts: [] };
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
    const why = w.draft ? "It rests on a reported figure. Confirm the source first." : w.booksMoved ? "The books have changed since it was prepared. It must be re-read first." : w.status !== "proved" ? (w.status === "missing_document" ? "The document for this balance is missing." : "This balance does not tie out.") : null;
    if (why) return { text: `Workpaper ${w.id} cannot be signed yet. ${why}`, facts: [{ kind: "note", say: `Workpaper ${w.id} cannot be signed yet. ${why}` }] };
    const payloadHashes = { [w.id]: await workpaperHash(w) };
    const expiresAt = ctx.now().getTime() + APPROVAL_REQUEST_TTL_MS;
    // Step 20 review fix: the link is made out to the signed-in person speaking, not the chat's AI identity.
    const token = await signLink({ reviewerId: (ctx.speaker ?? ctx.caller).userId, firmId: ctx.caller.firmId, clientId: args.clientId, month: args.month, target: { kind: "workpapers" }, payloadHash: await payloadHash(payloadHashes), expiresAt }, ctx.linkSecret);
    const say = `Workpaper ${w.id} is ready for your signature on your own signing link, until ${new Date(expiresAt).toISOString()}. Nothing was signed in this chat.`;
    return { text: say, facts: [{ kind: "waiting_approval", say, link: token }] };
  },
});

// Found live on staging, 14 December 2026: the worker refused a voice note as "not a receipt", though the
// voice note is the kept file and its words are saved beside it (the step's Done when). The description says so now.
export const recordExpenseTool = define({
  name: "record_expense",
  description: "Record one expense the preparer told you about as a proposed entry. Its evidence is the file they sent by WhatsApp or Telegram and we kept: a photo, a PDF or a voice note (for a voice note, its saved words are the evidence; a cash purchase often has no other). Pass what you read from it, pick the account with list_accounts, and leave a field null only if it is really missing; then ask for that field alone. Posts nothing and pays nothing.",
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
    const text = parts.filter(Boolean).join("\n");
    return { text, facts: [{ kind: r.proposal ? "drafted" : "question", say: text }] };
  },
});

const toldMonth = async (ctx: ToolContext, proposalId: string | undefined) => (proposalId && (await ctx.drafted?.(proposalId))) || "";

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
    const r = await proposeReclassification({ door: ctx.door, store: ctx.store, rulebookVersion: ctx.rulebookVersion }, ctx.caller, args);
    const text = [r.status === "proposed" ? `Proposed as ${r.proposal?.id}, waiting for the reviewer's own approval.` : "Not proposed.", ...r.questions, await toldMonth(ctx, r.proposal?.id)].filter(Boolean).join("\n");
    return { text, facts: [{ kind: r.proposal ? "drafted" : "question", say: text }] };
  },
});

/** The chat's tools (both faces). Under C+ none of them posts: approve_batch and decide_exception left on 14 December 2026. */
export const TOOLS: ToolDef[] = [startMonth, monthStatus, listBreaks, listAccounts, getWorkpaper, askMonth, approvalLinks, recordExpenseTool, reclassifyLineTool, signWorkpaper] as ToolDef[];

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
  const member = await ctx.store.member(who.firmId, who.userId);
  if (!member || (ctx.speaker && member.kind !== "human") || !may(member.role, def.name)) return no("This tool is not open to your role.");
  // The speaker must be assigned to the client named, read again on this call. (The door checks the AI's own assignment.)
  const named = (rawArgs as { clientId?: unknown } | null)?.clientId;
  if (ctx.speaker && typeof named === "string" && !(await ctx.store.assigned(who.firmId, who.userId, named))) return no("You are not assigned to this client.");
  const parsed = def.input.safeParse(rawArgs);
  if (!parsed.success) return { text: `The input was not valid: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`, facts: [] };
  return def.run(ctx, parsed.data);
}

// Assumed by Claude (step 20, stage 4):
// - Proving and its report stay in this file as proveAndReport, because the tests of proving and its questions read that report; the chat no longer calls it.
// - "Already started" is told as a note, not a stop: the month is running, which is what the person asked for.
