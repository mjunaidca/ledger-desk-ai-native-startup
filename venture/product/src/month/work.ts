// The pieces of one client's month, each safe to run again. The Workflow (monthly-close.ts) puts
// them in order and waits between them; nothing here waits for a person.
// - Every read, post and signature goes through the door. The case file is written beside it and
//   never asked for permission.
// - What was decided is read from the door's own records, never from the event that woke the month.
// - No model is called here.
import { type Settler, SETTLING, workpaperHash } from "../dsor/door";
import { signLink, verifyLink } from "../approval/link";
import { fingerprintOf } from "../dsor/money";
import type { Approval, DoorStore } from "../dsor/store";
import type { Caller, Door, DoorErr, EntryInput, LedgerLine, Proposal } from "../dsor/types";
import { findMisfiled, type HoldingCheck, holdingCheck } from "../prepare/reclassify";
import { isWritten, unanswered as unansweredItems } from "../approval/outcomes";
import { handOverItems, openKey } from "./end-state";
import { allToAnswer, countAll, type PaperQuestion, papersFor } from "./paper-questions";
import { proveMonth, recheckWorkpaper } from "../prove/prove";
import type { SourceDocument, Workpaper } from "../prove/types";
import { FINAL } from "../ssor/case-file";
import { APPROVAL_REQUEST_TTL_MS, openApproval, type ToolContext } from "../tools/index";
import type { CaseFile, Decision, Halt, MonthKey, PressMarks, NewCaseRecord, Told, WorkInput, WorkStep } from "./contract";
import { matterIdFor, workflowIdFor } from "./ids";
import { eventOf, type MonthLink, type MonthLinks } from "./links";
import { may } from "../auth/roles";
import { ASKED_SAY, askedInstead, NOT_PREPARED, NOT_PREPARED_SAY } from "./prepare";
import { newest, signable } from "../approval/describe";
import { itemsFrom, type MonthFacts } from "../learning/experience";
import type { Suggester } from "../learning/suggest";
import { monthJobId } from "../usage/usage";
import { monthSigned } from "../usage/outcome";

export interface DeskDeps {
  door: Door;
  settler: Settler;
  store: DoorStore;
  caseFile: CaseFile;
  /** Step 43: approved lessons, used only where the month first asks about its lines. */
  lessons?: Suggester;
  links: MonthLinks;
  /** The client's service identity: it reads, prepares and sends approved entries. */
  ai: Caller;
  /** The signed-in reviewer. Until sign-in exists (step 20) the loaded firm names them. */
  reviewer: Caller;
  rulebookVersion: string;
  linkSecret: string;
  now(): Date;
  documents: SourceDocument[];
  /** Entries already prepared for this client's month. */
  prepared: EntryInput[];
  /** Whether new work may begin: the stop switch, and for work that calls a model the budget too. */
  mayWork(callsModel: boolean): { ok: true } | { ok: false; reason: "stopped" | "over_budget" | "paused" };
}

/** New work, which the stop switch holds back. Settling, reading a decision and ending a month are not new work. */
const NEW_WORK: ReadonlySet<WorkStep> = new Set(["read-books", "prove-balances", "prepare-entries", "open-approval", "post-entries", "open-signature", "hand-over", "announce-finished"]);
/**
 * The steps a person's start carries (step 24, F-14). From the approval link on, the month is in the reviewer's
 * hands: only a current reviewer's decision moves it, so whoever started it no longer matters.
 */
const ON_THE_STARTERS_WORD: ReadonlySet<WorkStep> = new Set(["read-books", "prove-balances", "prepare-entries", "open-approval"]);
/**
 * The steps that draft from what was read, so the client's books must still be the ones it was read from. An entry already
 * drafted has its own check: the door posts it nowhere else, and the reviewer is asked again for the new books.
 */
const ON_THE_SAME_BOOKS: ReadonlySet<WorkStep> = new Set(["prove-balances", "prepare-entries"]);
/** The wait lasts a little longer than the links, so that when it ends the door agrees the deadline has passed. */
const PAST_DEADLINE_MS = 60_000;

const halt = (state: Halt["state"], reason: string, entries?: string[]): Told => ({ halt: { state, reason, ...(entries ? { entries } : {}) } });
/** Entries that wait for a decision nobody has been asked for. */
const unasked = (proposals: Proposal[], links: MonthLink[]) => {
  const asked = new Set(links.filter((l) => l.status === "open").flatMap((l) => Object.keys(l.payloadHashes)));
  return proposals.filter((p) => p.state === "PENDING_APPROVAL" && !asked.has(p.id));
};
const unsure = (p: Proposal) => p.state === "EXECUTING" || p.state === "OUTCOME_UNKNOWN";
/** The newest workpaper of each reconciliation: a balance proved again replaces the earlier paper. */
// The same rules the approval page shows (src/approval/describe.ts), so the page and the link never differ.

/**
 * The request that proposes an entry again once its approval no longer holds. Step 24 (founder's decision,
 * 18 December 2026): it keeps who reported the fact, while that person is still a member of the firm; someone
 * who has left is not named again, so the door does not refuse the month's own work.
 */
const ASKED_AGAIN = "It was approved before, and that approval no longer holds, so nothing was posted. Look at it as new.";
/** What the reviewer was told beside the entry goes with it, and so does the need for a decision of its own (a second reading, 25 December 2026). */
export async function againRequest(p: Pick<Proposal, "id" | "entry" | "reportedBy" | "forReviewer">, stillMember: (userId: string) => Promise<boolean>) {
  const keep = p.reportedBy !== undefined && (await stillMember(p.reportedBy));
  const { ownDecision = false, notes = [], part } = p.forReviewer ?? {};
  const forReviewer = { ownDecision, notes: [ASKED_AGAIN, ...notes.filter((n) => n !== ASKED_AGAIN)], ...(part ? { part } : {}) };
  return { entry: p.entry, idempotencyKey: `again:${p.id}`, forReviewer, ...(keep ? { reportedBy: p.reportedBy } : {}) };
}

export class MonthDesk {
  private readonly matterId: string;
  private readonly workflowId: string;
  constructor(
    private readonly key: MonthKey,
    private readonly d: DeskDeps,
  ) {
    this.matterId = matterIdFor(key);
    this.workflowId = workflowIdFor(key);
  }

  async run(step: WorkStep, input: WorkInput = {}): Promise<Told> {
    if (NEW_WORK.has(step)) {
      const free = this.d.mayWork(step === "prepare-entries");
      // Finding out what became of an entry already sent is not new work. It comes before the stop.
      if (!free.ok && step === "post-entries" && (await this.view()).proposals.some(unsure)) return { unknown: true };
      if (!free.ok) return halt("stopped", free.reason === "stopped" ? "The firm's stop switch is on." : free.reason === "paused" ? "The worker's month work is paused. A reviewer can let it go on." : "The firm's budget for the month is used up.");
    }
    if (ON_THE_STARTERS_WORD.has(step) && !(await this.starterMayStill())) return halt("stopped", "The person who started this month can no longer do that in this firm. A reviewer can carry it on.");
    if (ON_THE_SAME_BOOKS.has(step) && (await this.booksMovedHouse())) {
      return halt("stopped", "This client's books are kept in another system now than when this month was read, so nothing is drafted from those figures. Once the client is set back to the system it was read from, a reviewer can carry the month on.");
    }
    switch (step) {
      case "record-started": return this.recordStarted();
      case "read-books": return this.readBooks();
      case "prove-balances": return this.proveBalances();
      case "prepare-entries": return this.prepareEntries();
      case "note-preparation": return this.notePreparation(input.said ?? "");
      case "open-approval": return this.openApproval();
      case "read-approval": return this.readApproval(input);
      case "post-entries": return this.postEntries();
      case "settle-unknown": return this.settleUnknown();
      case "open-signature": return this.openSignature();
      case "read-signature": return this.readSignature();
      case "hand-over": return this.handOver();
      case "announce-finished":
        // The same write puts "month.finished" in the outbox.
        await this.d.caseFile.setState(this.key, "finished", this.at());
        return {};
      case "end-month": return this.endMonth(input);
    }
  }

  // ----- small helpers -----

  private at() {
    return this.d.now().toISOString();
  }
  private get scope() {
    return { clientId: this.key.clientId, month: this.key.month };
  }
  private async note(key: string, r: Omit<NewCaseRecord, "matterId" | "occurredAt" | "idempotencyKey">) {
    await this.d.caseFile.append(this.key.firmId, { ...r, matterId: this.matterId, occurredAt: this.at(), idempotencyKey: key });
  }
  private records() {
    return this.d.caseFile.records(this.key.firmId, this.matterId);
  }
  /** The same two questions as at the start (startMonthAs), asked in one look from the firm's own records on every such step, and before each tool the month's AI asks for (coordinator.mayAct). A month that the schedule started has nobody to check. */
  async starterMayStill(): Promise<boolean> {
    const by = (await this.records()).findLast((r) => r.body.action === "started-by" || r.body.action === "resumed")?.body.by;
    if (typeof by !== "string") return true;
    const member = await this.d.store.memberFor(this.key.firmId, by, this.key.clientId);
    return !!member && may(member.roles, "workflow_start");
  }
  /** Whether the client's setting names another books system than the one this month was read from. Step 19's open point, closed on 27 December 2026. */
  private async booksMovedHouse(): Promise<boolean> {
    const read = (await this.records()).findLast((r) => r.body.step === "read-books")?.body.adapter;
    return typeof read === "string" && (await this.d.store.client(this.key.firmId, this.key.clientId))?.adapter !== read;
  }
  private async noted(step: WorkStep) {
    return (await this.records()).some((r) => r.body.step === step);
  }
  /** A refusal that may pass by itself is thrown, so the Workflow tries the step again. Any other ends the month. */
  private refused(r: Pick<DoorErr, "code" | "message">): Told {
    if (r.code === "CONNECTOR_UNAVAILABLE" || r.code === "EVIDENCE_STORE_UNAVAILABLE") throw new Error(r.message);
    return halt("stopped", `The door refused (${r.code}): ${r.message}`);
  }
  /** The month's proposals and workpapers, with the ID of the door's decision that showed them. */
  private async view() {
    const r = await this.d.door.month(this.d.ai, this.scope);
    if (!r.ok) throw new Error(r.message);
    return { ...r.value, decisionId: r.decisionId, proposals: r.value.proposals.sort((a, b) => a.id.localeCompare(b.id)) };
  }

  /**
   * Step 25: what the autonomy rate's outcome needs, read and never written: each entry of the month with its state,
   * and when the case file says approval was asked for and decided, with the entries each held.
   */
  async usageFacts() {
    const view = await this.view();
    const records = await this.records();
    const ids = (x: unknown) => (Array.isArray(x) ? x.filter((i): i is string => typeof i === "string") : []);
    return {
      proposals: view.proposals.map((p) => ({ id: p.id, state: p.state, ...(p.supersedes ? { supersedes: p.supersedes } : {}) })),
      requested: records.filter((r) => r.body.action === "approval-requested").map((r) => ({ at: r.occurredAt, ids: [...ids(r.body.batch), ...ids(r.body.exceptions)] })),
      decided: records.filter((r) => r.body.action === "approved" || r.body.action === "rejected").map((r) => ({ at: r.occurredAt, ids: ids(r.body.items) })),
      // Activation (the founder's rule, 19 December 2026): whether, when and how the month was signed. Null until handed over.
      signed: monthSigned(records),
    };
  }

  /** Step 43: what this month leaves as experience, read through the door like any other read. Null while it is not over. */
  async experienceFacts(): Promise<MonthFacts | null> {
    const matter = await this.d.caseFile.matter(this.key);
    if (!matter || (matter.state !== "finished" && matter.state !== "rejected" && matter.state !== "expired")) return null;
    const view = await this.view();
    const lines = await this.d.door.read(this.d.ai, { ...this.scope, what: "ledger_lines" });
    if (!lines.ok) throw new Error(lines.message);
    const approvals = new Map<string, Approval>();
    const entries = new Map<string, string>();
    for (const p of view.proposals) {
      const a = await this.d.store.approval(this.key.firmId, p.id);
      if (a) approvals.set(p.id, a);
      const entryId = (await this.d.store.proposal(this.key.firmId, p.id))?.entryId;
      if (entryId) entries.set(p.id, entryId);
    }
    const last = (await this.records()).at(-1);
    const count = (state: Proposal["state"]) => view.proposals.filter((p) => p.state === state).length;
    return {
      jobId: this.matterId, month: this.key.month, outcome: matter.state, correlationId: await monthJobId(this.key), finishedAt: last?.occurredAt ?? this.at(),
      inputs: { rulebookVersion: this.d.rulebookVersion, documents: this.d.documents.length, prepared: this.d.prepared.length },
      output: { proposals: view.proposals.map((p) => p.id), posted: count("COMMITTED"), rejected: count("REJECTED"), workpapers: view.workpapers.map((w) => w.id) },
      items: itemsFrom(this.key.month, view.proposals, lines.value.data as LedgerLine[], approvals, entries),
    };
  }

  // ----- starting, reading, proving, preparing -----

  private async recordStarted(): Promise<Told> {
    const matter = await this.d.caseFile.matter(this.key);
    if (!matter) return halt("stopped", "There is no case file for this month.");
    if (FINAL.includes(matter.state)) return { over: true };
    // The start that created this Workflow may have died before it could write this.
    if (matter.state === "starting" || matter.state === "stopped" || matter.state === "outcome_unknown") await this.d.caseFile.setState(this.key, "started", this.at(), matter.state);
    const records = await this.records();
    return {
      run: records.filter((r) => r.body.action === "stopped" || r.body.action === "outcome_unknown").length,
      // Step 25 (Day 30): a person's start is on the case file (src/month/start.ts); a scheduled start leaves none.
      startedBy: records.some((r) => r.body.action === "started-by") ? "person" : "system",
    };
  }

  private async readBooks(): Promise<Told> {
    if (await this.noted("read-books")) return {};
    const r = await this.d.door.read(this.d.ai, { ...this.scope, what: "trial_balance" });
    if (!r.ok) return this.refused(r);
    // A document says what it says: reported, whoever sent it.
    for (const doc of this.d.documents) {
      await this.note(`document:${doc.id}`, { kind: "claim", source: "document", body: { document: doc.id, recon: doc.recon, account: doc.account, balance: doc.balance, asOf: doc.asOf, pulledAt: doc.pulledAt, fingerprint: doc.fingerprint } });
    }
    const { meta, data } = r.value;
    await this.note("read-books", { kind: "episode", source: "door", body: { step: "read-books", accounts: (data as unknown[]).length, adapter: meta.adapter, fingerprint: meta.fingerprint, readAt: meta.observedAt, figures: meta.origin }, evidence: [r.decisionId] });
    return {};
  }

  private prove(recons?: Workpaper["recon"][]) {
    return proveMonth({ door: this.d.door, store: this.d.store, rulebookVersion: this.d.rulebookVersion, now: this.d.now }, this.d.ai, { ...this.scope, documents: this.d.documents, ...(recons ? { recons } : {}) });
  }
  private async proveBalances(): Promise<Told> {
    if (await this.noted("prove-balances")) return {};
    const proved = await this.prove();
    if (proved.stopped) return this.refused({ code: proved.stopped.code as DoorErr["code"], message: proved.stopped.reason });
    const misfiled = await findMisfiled({ ...this.d, ...(this.d.lessons ? { suggest: this.d.lessons } : {}) }, this.d.ai, this.scope);
    const view = await this.view();
    await this.note("prove-balances", {
      kind: "episode", source: "door", evidence: [view.decisionId],
      body: { step: "prove-balances", proved: proved.workpapers.filter((w) => w.status === "proved").length, open: proved.workpapers.filter((w) => w.status !== "proved").map((w) => ({ recon: w.recon, account: w.account, difference: w.difference, status: w.status })), questions: [...proved.questions, ...misfiled.questions] },
    });
    return {};
  }

  /** Proposes what was prepared for the month. The month's worker is then asked by the Workflow, and its answer noted. */
  private async prepareEntries(): Promise<Told> {
    if (await this.noted("prepare-entries")) return { done: true };
    const proposed: string[] = [];
    for (const [i, entry] of this.d.prepared.entries()) {
      const r = await this.d.door.propose(this.d.ai, { entry, idempotencyKey: `prepared-${i}` });
      if (!r.ok) return proposed.length ? { ...this.refused(r), proposed } : this.refused(r);
      proposed.push(r.value.id);
    }
    return { proposed };
  }
  private async notePreparation(said: string): Promise<Told> {
    // A try that failed is kept, but not as this step's record: started again by a reviewer, the preparation is done again.
    if (said.startsWith(NOT_PREPARED)) {
      const tries = (await this.records()).filter((r) => r.body.action === "resumed").length;
      await this.note(`not-prepared:${tries}`, { kind: "claim", source: "worker", body: { action: "not-prepared", said } });
    } else await this.note("prepare-entries", { kind: "claim", source: "worker", body: { step: "prepare-entries", said } });
    if (said.startsWith(NOT_PREPARED)) return halt("stopped", `${NOT_PREPARED_SAY} ${said.slice(NOT_PREPARED.length)}`);
    // A question is not work done: the month stops for a person and shows it, before any approval or signature.
    if (askedInstead(said)) return halt("stopped", `${ASKED_SAY}: "${said.trim().slice(0, 500)}"`);
    return {};
  }

  // ----- the approval -----

  private async openApproval(): Promise<Told> {
    const { door, store, ai, rulebookVersion, linkSecret, now, links } = this.d;
    const ctx: ToolContext = { door, store, caller: ai, rulebookVersion, linkSecret, now, documents: async () => this.d.documents, approvals: links.forTool(), attempt: { id: this.workflowId, resumed: false } };
    const opened = await openApproval.run(ctx, this.scope);
    const refusal = opened.facts.find((f) => f.kind === "stopped" || f.kind === "refused");
    if (refusal) return halt("stopped", refusal.say);

    // A batch that grew has a new link, and a figure nobody has signed yet may move: what was sent before counts no more.
    const given = links.all(this.key.clientId, this.key.month).filter((l) => l.status === "open");
    const newest = links.latest(this.key.clientId, this.key.month, "batch")?.token;
    const open = given.filter((l) => l.kind === "exception" || (l.kind === "batch" && l.token === newest));
    if (open.length === 0) return {};
    for (const l of given) if (!open.includes(l)) links.mark(l.token, "closed");
    // The batch is waited for first: if it is rejected, the month is over.
    open.sort((a, b) => Number(b.kind === "batch") - Number(a.kind === "batch"));
    const view = await this.view();
    const waits = [];
    for (const l of open) waits.push({ suffix: l.proposalId ?? "", event: eventOf(l), batch: l.kind === "batch", decision: await this.decisionOn(l, view) });
    await this.note(`approval-requested:${await fingerprintOf(open.map((l) => l.payloadHashes))}`, {
      kind: "episode", source: "door", evidence: [view.decisionId],
      body: { action: "approval-requested", batch: view.proposals.filter((p) => p.state === "PENDING_APPROVAL" && p.lane === "batch").map((p) => p.id), exceptions: open.flatMap((l) => l.proposalId ?? []) },
    });
    if (waits.some((w) => !w.decision)) await this.d.caseFile.setState(this.key, "waiting_approval", this.at());
    return { waits, waitMs: this.left(open) };
  }
  private left(links: MonthLink[]): number {
    return Math.max(...links.map((l) => l.expiresAt)) - this.d.now().getTime() + PAST_DEADLINE_MS;
  }

  /** What the door's records say about one link, whatever anyone claims. Undefined while nobody has decided. */
  private async decisionOn(l: MonthLink, view?: Awaited<ReturnType<MonthDesk["view"]>>): Promise<Decision | undefined> {
    const v = view ?? (await this.view());
    const ids = Object.keys(l.payloadHashes);
    if (l.kind === "workpapers") {
      if (!ids.every((id) => v.workpapers.find((w) => w.id === id)?.signedBy)) return undefined;
      await this.noteDecision(l, "signed", v.decisionId);
      return "signed";
    }
    // An entry rejected by itself decides nothing about the others: they are what the link still asks about.
    const alone = l.kind === "batch" ? await this.rejectedAlone(v.proposals) : new Set<string>();
    if (ids.every((id) => alone.has(id))) return "rejected_alone";
    const states = v.proposals.filter((p) => ids.includes(p.id) && !alone.has(p.id)).map((p) => p.state);
    const decided = states.filter((s) => s !== "PENDING_APPROVAL");
    if (decided.length === 0) return l.status === "expired" ? "expired" : undefined;
    const decision = decided.some((s) => s !== "REJECTED" && s !== "EXPIRED") ? "approved" : decided.includes("REJECTED") ? "rejected" : "expired";
    // An approval that was cut off half-way decided only some of them: only those are on record as decided, and the rest are asked about again.
    if (decision !== "expired") await this.noteDecision(l, decision, v.decisionId, undefined, v.proposals.filter((p) => ids.includes(p.id) && !alone.has(p.id) && p.state !== "PENDING_APPROVAL").map((p) => p.id));
    return decision;
  }
  /** The entries a reviewer rejected one by one: rejected at the door, with their reason in the case file. */
  private async rejectedAlone(proposals: Proposal[]): Promise<Set<string>> {
    const rejected = proposals.filter((p) => p.state === "REJECTED").map((p) => p.id);
    if (rejected.length === 0) return new Set();
    const asked = new Set((await this.records()).filter((r) => r.body.action === "entry-reject-asked").map((r) => r.body.proposalId));
    return new Set(rejected.filter((id) => asked.has(id)));
  }
  private async noteDecision(l: MonthLink, decision: "approved" | "rejected" | "signed", decisionId: string, given?: PressMarks, items = Object.keys(l.payloadHashes)) {
    // Codex's review of the solo change, 18 December 2026, finding 1: a decision read back from the door has no press with it; the link kept who pressed.
    const marks = given ?? (this.d.links.byToken(l.token)?.selfConfirmed ? { selfConfirmed: true } : undefined);
    await this.note(`decided:${await fingerprintOf(l.payloadHashes)}`, {
      kind: "episode", source: "reviewer_link", evidence: [decisionId],
      // Step 24 (founder's decision, 18 December 2026): a self-confirmed reviewer's decision says so, in the case file, for good.
      body: { action: decision, what: l.kind, items, by: this.d.reviewer.userId, ...(marks?.selfConfirmed ? { selfConfirmed: true } : {}) },
    });
    this.d.links.mark(l.token, decision);
  }

  private async readApproval(input: WorkInput): Promise<Told> {
    const link = input.suffix ? this.d.links.forProposal(input.suffix) : this.d.links.latest(this.key.clientId, this.key.month, "batch");
    if (!link) throw new Error("This month has no such link.");
    return this.readLink(link, async () => {
      // The door marks the entries as expired only once the deadline inside our own link has passed.
      if (link.proposalId) await this.d.door.expireException(this.d.ai, { proposalId: link.proposalId, token: link.token });
      else await this.d.door.expireBatch(this.d.ai, { ...this.scope, payloadHashes: link.payloadHashes, token: link.token });
    });
  }
  /** Whether the signing decision now holds any of these workpapers back: a holding account not settled (18 December 2026). */
  private async holdsAny(workpaperIds: string[], view: { workpapers: Workpaper[] }, check?: HoldingCheck): Promise<boolean> {
    const { held } = check ?? (await holdingCheck(this.d, this.d.ai, this.scope));
    return workpaperIds.some((id) => held.has(view.workpapers.find((w) => w.id === id)?.account ?? ""));
  }
  private async readSignature(): Promise<Told> {
    const link = this.d.links.latest(this.key.clientId, this.key.month, "workpapers");
    if (!link) throw new Error("This month has no link for signing.");
    return this.readLink(link, async () => undefined);
  }
  private async readLink(link: MonthLink, expire: () => Promise<void>): Promise<Told> {
    // Cleared before the look, so an entry that arrives during it sends its own message.
    this.d.links.nudge(link.token, false);
    const view = await this.view();
    const decision = await this.decisionOn(link, view);
    const moved = link.kind === "workpapers" && view.workpapers.some((w) => w.id in link.payloadHashes && w.booksMoved && !w.signedBy);
    // Codex finding 1: a balance on the link that a holding account's question now holds makes the month ask again.
    const held = link.kind === "workpapers" && (await this.holdsAny(Object.keys(link.payloadHashes), view));
    const news = moved || held || this.unasked(view.proposals).length > 0 ? { again: true } : {};
    if (decision) return { decision, ...news, waitMs: this.left([link]) };
    // A link that was closed with nothing in its place cannot be answered, so its deadline ends nothing: the month asks again (Codex, 25 December 2026, finding 3).
    if (link.status === "closed" && news.again) return { ...news, waitMs: this.left([link]) };
    // Only our own deadline ends the wait. The engine may end one early or say it in another way, and then the month waits on.
    if (this.d.now().getTime() < link.expiresAt) return { ...news, waitMs: this.left([link]) };
    await expire();
    this.d.links.mark(link.token, "expired");
    await this.note(`expired:${await fingerprintOf(link.payloadHashes)}`, { kind: "episode", source: "door", body: { action: "expired", what: link.kind, items: Object.keys(link.payloadHashes) } });
    return { decision: "expired", ...news, waitMs: this.left([link]) };
  }

  // ----- posting and settling -----

  /** One name for one entry's one attempt. A step that runs again uses it again, and the door then knows it was cut off. */
  private attempt(proposalId: string) {
    return `${this.workflowId}:post:${proposalId}`;
  }
  private async notePosted(proposalId: string, decisionId: string, handedOver: boolean) {
    await this.note(`posted:${proposalId}`, { kind: "episode", source: "door", body: { action: handedOver ? "handed-over-as-file" : "posted", proposalId }, evidence: [decisionId] });
  }

  private async postEntries(): Promise<Told> {
    const { door, ai, store } = this.d;
    const view = await this.view();
    // Nothing more is posted while one outcome is not known.
    if (view.proposals.some(unsure)) return { unknown: true };
    const untold = await this.untold();
    if (untold) return untold;
    for (const p of view.proposals.filter((x) => x.state === "APPROVED")) {
      // The decision is on record before the act.
      await this.note(`post:${p.id}`, { kind: "decision", source: "door", body: { action: "post", proposalId: p.id, payloadHash: p.payloadHash }, ruleIds: [p.entry.ruleId], rulebookVersion: p.entry.rulebookVersion, evidence: [view.decisionId] });
      const r = await door.execute(ai, { proposalId: p.id, attemptId: this.attempt(p.id) });
      if (r.ok) {
        await this.notePosted(p.id, r.decisionId, r.outcome === "HANDED_OVER");
        continue;
      }
      // The door's answer can be lost even when the post was not: its record of the entry says which.
      const now = await store.proposal(this.key.firmId, p.id);
      if (r.code === "OUTCOME_UNKNOWN" || !now || unsure(now)) return { unknown: true };
      // The books changed under this one: it is held back for the reviewer, and the others go on.
      if (r.code === "STALE_STATE" && now.state === "INVALIDATED") continue;
      return halt("stopped", `Entry ${p.id} was approved but not posted (${r.code}): ${r.message}`, now.state === "FAILED" ? [p.id] : undefined);
    }
    return this.askAgain();
  }
  /**
   * Proposes again every entry whose approval no longer holds, so the month asks the reviewer about it on its next
   * round. Read from the door's records and proposed under a fixed key, so a step that was cut off here loses none.
   */
  private async askAgain(): Promise<Told> {
    for (const p of (await this.view()).proposals.filter((x) => x.state === "INVALIDATED")) {
      const r = await this.d.door.propose(this.d.ai, await againRequest(p, async (userId) => (await this.d.store.member(this.key.firmId, userId))?.kind === "human"));
      // Step 45: another entry stands for the same item or correction, or the entry it corrects has changed. It isn't asked
      // again, and the month's other work goes on.
      if (!r.ok && (r.code === "IDEMPOTENCY_CONFLICT" || (p.entry.corrects !== undefined && r.code === "POLICY_DENIED"))) {
        await this.note(`not-again:${p.id}`, { kind: "episode", source: "door", body: { action: "held-back", proposalId: p.id, why: r.message }, evidence: [r.decisionId] });
        continue;
      }
      if (!r.ok) return this.refused(r);
      await this.note(`held-back:${p.id}`, { kind: "episode", source: "door", body: { action: "held-back", proposalId: p.id, proposedAgainAs: r.value.id, looksLike: r.value.possibleDuplicates ?? [] }, evidence: [r.decisionId] });
    }
    return {};
  }

  /**
   * The month stops for every approved entry that is not in the books, until a stop on record has named it. Read from
   * the door's records, so a step whose answer was lost says the same again instead of going on without the entry.
   */
  private async untold(): Promise<Told | undefined> {
    const failed = (await this.view()).proposals.filter((p) => p.state === "FAILED").map((p) => p.id);
    if (failed.length === 0) return undefined;
    const told = new Set((await this.records()).flatMap((r) => (r.body.action === "stopped" && Array.isArray(r.body.entries) ? r.body.entries : [])));
    const left = failed.filter((id) => !told.has(id));
    return left.length ? halt("stopped", `Approved, and not in the books: ${left.join(", ")}. Each must be proposed and approved again.`, left) : undefined;
  }

  /** Settles every unknown outcome by reading the books. It never posts. */
  private async settleUnknown(): Promise<Told> {
    const { door, settler, ai } = this.d;
    const view = await this.view();
    const records = await this.records();
    const about = (action: string) => new Set(records.filter((r) => r.body.action === action).map((r) => r.body.proposalId));
    const [unknown, done] = [about("outcome-unknown"), about("settled-by-reconciliation")];
    let early = false;
    for (const p of view.proposals.filter((x) => unsure(x) || (unknown.has(x.id) && !done.has(x.id)))) {
      await this.note(`unknown:${p.id}`, { kind: "episode", source: "door", body: { action: "outcome-unknown", proposalId: p.id }, evidence: [view.decisionId] });
      let [state, decisionId] = [p.state, view.decisionId];
      if (unsure(p)) {
        // The same attempt coming back is how the door learns that the post was cut off.
        if (p.state === "EXECUTING") await door.execute(ai, { proposalId: p.id, attemptId: this.attempt(p.id) });
        const r = await settler.settleUnknown({ firmId: this.key.firmId, clientId: this.key.clientId, proposalId: p.id });
        if (!r.ok && r.code === "OUTCOME_UNKNOWN") {
          early = true;
          continue;
        }
        if (!r.ok) throw new Error(r.message);
        [state, decisionId] = [r.value.state, r.decisionId];
      }
      const landed = state === "COMMITTED";
      await this.note(`settled:${p.id}`, { kind: "episode", source: "door", body: { action: "settled-by-reconciliation", proposalId: p.id, landed, by: unsure(p) ? SETTLING : "the door's records" }, evidence: [decisionId] });
      if (landed) await this.notePosted(p.id, decisionId, false);
    }
    // Nothing was found, and it may still arrive. Nothing is concluded: the month looks again later.
    if (early) return { unknown: true };
    const untold = await this.untold();
    if (untold) return untold;
    return { left: (await this.view()).proposals.filter((p) => p.state === "APPROVED").length };
  }

  // ----- the signature and the hand-over -----

  private async openSignature(): Promise<Told> {
    const { door, store, ai, links, rulebookVersion, now } = this.d;
    const { clientId, month } = this.key;
    let view = await this.view();
    if (this.unasked(view.proposals).length > 0) return { again: true };
    for (const p of view.proposals) if (p.state === "COMMITTED" || p.state === "HANDED_OVER") await this.notePosted(p.id, view.decisionId, p.state === "HANDED_OVER");

    // The posts changed the books. Every balance is read again, and one that moved is proved again,
    // so nobody is asked to sign a figure the books no longer show.
    const moved: Workpaper["recon"][] = [];
    for (const w of newest(view.workpapers).filter((x) => !x.signedBy)) {
      if ((await recheckWorkpaper({ door, store, rulebookVersion, now }, ai, { workpaperId: w.id })).booksMoved) moved.push(w.recon);
    }
    if (moved.length) {
      const again = await this.prove(moved);
      if (again.stopped) return this.refused({ code: again.stopped.code as DoorErr["code"], message: again.stopped.reason });
      view = await this.view();
    }
    const papers = newest(view.workpapers);
    // The founder's decision (18 December 2026): a holding account's balance is not signed while a question about one
    // of its lines is open. It goes over as an open item with the question; every other balance is signed.
    const { held } = await holdingCheck(this.d, this.d.ai, this.scope);
    const ready = papers.filter((w) => signable(w) && !w.signedBy && !held.has(w.account));
    if (ready.length === 0) return papers.some((w) => w.signedBy) ? {} : halt("stopped", "No balance can be signed: none agrees with a document that can be relied on.");
    const reviewerId = view.reviewers[0];
    if (!reviewerId) return halt("stopped", "No assigned reviewer can sign this month, because each one prepared an entry in it.");

    const payloadHashes = Object.fromEntries(await Promise.all(ready.map(async (w) => [w.id, await workpaperHash(w)] as const)));
    const payloadHash = await fingerprintOf(payloadHashes);
    let link = links.latest(clientId, month, "workpapers");
    if (!(link?.status === "open" && (await fingerprintOf(link.payloadHashes)) === payloadHash)) {
      // Always later than the one before it, so asking again never makes the same link twice: that one is used up.
      const expiresAt = Math.max(now().getTime() + APPROVAL_REQUEST_TTL_MS, (link?.expiresAt ?? 0) + 1);
      if (link) links.mark(link.token, "closed");
      const token = await signLink({ reviewerId, firmId: this.key.firmId, clientId, month, target: { kind: "workpapers" }, payloadHash, expiresAt }, this.d.linkSecret);
      links.add({ token, kind: "workpapers", clientId, month, payloadHashes, expiresAt });
      link = links.byToken(token) as MonthLink;
    }
    await this.d.caseFile.setState(this.key, "waiting_signature", this.at());
    return { waits: [{ suffix: "", event: eventOf(link), batch: false }], waitMs: this.left([link]) };
  }

  /**
   * What the month leaves open when the balances in `signing` are signed. One list for the signature, which needs a
   * written outcome for each (step 26), and for the hand-over, which counts them.
   */
  private leftOpen(view: { workpapers: Workpaper[]; proposals: Proposal[] }, check: HoldingCheck, asked: PaperQuestion[], signing: ReadonlySet<string> = new Set()) {
    const of = (state: Proposal["state"]) => view.proposals.filter((p) => p.state === state).map((p) => p.id);
    const papers = newest(view.workpapers).filter((w) => !w.signedBy && !signing.has(w.id));
    return {
      // What does not agree is handed over as it is. Nothing is posted to close a difference.
      open: handOverItems(papers.map((w) => ({ recon: w.recon, account: w.account, difference: w.difference, status: w.status })), check),
      // Approved, and the books do not have it.
      notPosted: of("FAILED"),
      // Arrived in the moment of signing. It was never asked about and is not in the books.
      unanswered: of("PENDING_APPROVAL"),
      // The worker asked about a paper, and nothing is booked from it.
      ...(asked.length ? { papers: asked } : {}),
      // The holding accounts could not be checked: said, never taken as "nothing open".
      ...(check.notChecked ? { holdingNotChecked: check.notChecked } : {}),
    };
  }

  private async handOver(): Promise<Told> {
    const view = await this.view();
    const papers = newest(view.workpapers);
    const of = (state: Proposal["state"]) => view.proposals.filter((p) => p.state === state).map((p) => p.id);
    // The founder's decision (18 December 2026): an open holding-account question goes over as an open item, with the
    // question and the amount. It joins its account's balance when that balance has a workpaper.
    // An amount left in a holding account from an earlier month goes over too (Codex's second review).
    const check = await holdingCheck(this.d, this.d.ai, this.scope);
    const left = this.leftOpen(view, check, (await papersFor(this.d.store, this.key)).open);
    const records = await this.records();
    // Step 26: what the reviewer wrote for each item before signing stands beside it. One that came up after the
    // signature has no words, and the count says so.
    const answers = records.findLast((r) => r.body.action === "open-items-answered")?.body.outcomes as Array<{ key: string; outcome: string }> | undefined;
    const said = new Map((answers ?? []).map((a) => [a.key, a.outcome]));
    const open = left.open.map((o) => (said.has(openKey(o)) ? { ...o, outcome: said.get(openKey(o)) } : o));
    // Words for an entry, or for holding accounts that could not be read, have no line in `open` to stand beside (Codex finding 5).
    const beside = new Set(left.open.map(openKey));
    const otherOutcomes = allToAnswer(left).flatMap((i) => (!beside.has(i.key) && said.has(i.key) ? [{ key: i.key, outcome: said.get(i.key) }] : []));
    const withoutOutcome = allToAnswer(left).filter((i) => !said.has(i.key)).length;
    // Step 24 (founder's decision, 18 December 2026): a month signed by a self-confirmed reviewer says so wherever its end is told.
    const selfSigned = records.some((r) => r.body.action === "signed" && r.body.selfConfirmed === true);
    await this.note("hand-over", {
      kind: "episode", source: "door", evidence: [view.decisionId],
      body: {
        step: "hand-over",
        signed: papers.filter((w) => w.signedBy).map((w) => w.recon),
        ...left,
        open,
        posted: of("COMMITTED"), asFiles: of("HANDED_OVER"), rejected: of("REJECTED"),
        openItems: countAll(left),
        withoutOutcome,
        ...(otherOutcomes.length ? { otherOutcomes } : {}),
        ...(selfSigned ? { signedBySelfConfirmed: true } : {}),
      },
    });
    return {};
  }

  private async endMonth({ halt: why, run = 0 }: WorkInput): Promise<Told> {
    if (!why) throw new Error("A month ends early only for a reason.");
    if (why.state === "stopped" || why.state === "outcome_unknown") {
      await this.note(`end:${run}`, { kind: "episode", source: "door", body: { action: why.state, reason: why.reason, ...(why.entries ? { entries: why.entries } : {}) } });
    }
    await this.d.caseFile.setState(this.key, why.state, this.at());
    // A month that is over takes no more answers. One that only stopped may go on, so its links stay.
    if (FINAL.includes(why.state)) this.d.links.closeAll(this.key.clientId, this.key.month);
    return {};
  }

  // ----- an entry drafted in a chat -----

  private unasked(proposals: Proposal[]) {
    return unasked(proposals, this.d.links.all(this.key.clientId, this.key.month));
  }
  /** Signing is the end of taking entries in, a little before the month is finished. */
  private async over(): Promise<{ started: boolean; over: boolean }> {
    const matter = await this.d.caseFile.matter(this.key);
    const signed = this.d.links.latest(this.key.clientId, this.key.month, "workpapers")?.status === "signed";
    return { started: !!matter, over: !!matter && (FINAL.includes(matter.state) || signed) };
  }
  async takesEntries(): Promise<{ ok: true } | { ok: false; say: string }> {
    const may = this.d.mayWork(true);
    if (!may.ok) return { ok: false, say: may.reason === "stopped" ? "Not recorded: the firm's stop switch is on." : may.reason === "paused" ? "Not recorded: the worker's month work is paused." : "Not recorded: the firm's budget for the month is used up." };
    if ((await this.over()).over) return { ok: false, say: "Not recorded: This month is over. The reviewer must say how a finished month is corrected." };
    return { ok: true };
  }
  /** The caller gives only an ID. What the entry is, and whose, is read from the door's own records. */
  async arrived(proposalId: string): Promise<"tell" | "waiting" | "too_late"> {
    const p = await this.d.store.proposal(this.key.firmId, proposalId);
    if (!p || p.clientId !== this.key.clientId || p.month !== this.key.month) throw new Error("There is no such entry in this month.");
    const { started, over } = await this.over();
    if (!started) return "waiting";
    await this.note(`arrived:${p.id}`, { kind: "claim", source: "person_message", body: { action: "entry-arrived", proposalId: p.id, ...(over ? { tooLate: true } : {}) } });
    return over ? "too_late" : "tell";
  }

  // ----- the reviewer follows a link -----

  /** `wake` is set when the month's Workflow should be told, also when the link had been decided before. */
  async follow(link: MonthLink, decision: "approve" | "reject" | "sign", marks?: PressMarks): Promise<{ ok: boolean; reason?: string; wake?: boolean }> {
    const { door, reviewer, linkSecret, now } = this.d;
    const check = await verifyLink(link.token, linkSecret, now().getTime());
    if (!check.ok) return { ok: false, reason: check.reason };
    const signing = link.kind === "workpapers";
    const state = (await this.d.caseFile.matter(this.key))?.state;
    const waiting = state === (signing ? "waiting_signature" : "waiting_approval");
    if (link.status !== "open") return { ok: false, reason: `already_${link.status}`, wake: waiting };
    if (!waiting) return { ok: false, reason: "month_not_waiting" };
    if ((decision === "sign") !== signing) return { ok: false, reason: "wrong_link" };
    if (check.claims.reviewerId !== reviewer.userId) return { ok: false, reason: "not_this_reviewer" };

    if (signing) {
      // Nobody signs a month while an entry waits that could still change it.
      const now_ = await this.view();
      if (this.unasked(now_.proposals).length > 0) return { ok: false, reason: "new_entry", wake: true };
      // Step 24 (F-27): all of them or none, so "nothing was signed" is true.
      const workpaperIds = Object.keys(link.payloadHashes);
      // Codex finding 1 (18 December 2026): a link made before a holding account's question opened signs nothing.
      // The month wakes and asks again without that balance.
      const holding = await holdingCheck(this.d, this.d.ai, this.scope);
      if (await this.holdsAny(workpaperIds, now_, holding)) return { ok: false, reason: "holding_question_open", wake: true };
      // Step 26 (heard in rehearsal cycle 2, 20 December 2026): nobody signs past an open item without writing what
      // happens to it. The page asks; the month checks for itself, on what is open now.
      // A month the door has signed already, whose record was lost, keeps the words it was signed with (Codex finding 4).
      const signedAlready = now_.workpapers.some((w) => w.signedBy && workpaperIds.includes(w.id));
      const items = signedAlready ? [] : allToAnswer(this.leftOpen(now_, holding, (await papersFor(this.d.store, this.key)).open, new Set(workpaperIds)));
      if (unansweredItems(items, marks?.outcomes).length) return { ok: false, reason: "open_item_unanswered" };
      if (unansweredItems(items, marks?.outcomes, marks?.seen).length) return { ok: false, reason: "open_item_changed" };
      // Kept before the door decides, like who pressed: a signature is never on record with its reasons lost.
      if (items.length) {
        const outcomes = items.map(({ key, what }) => ({ key, what, outcome: marks!.outcomes![key]!.trim() }));
        await this.note(`answered:${await fingerprintOf({ link: link.payloadHashes, outcomes })}`, {
          kind: "episode", source: "reviewer_link", evidence: [now_.decisionId],
          body: { action: "open-items-answered", outcomes, by: reviewer.userId, ...(marks?.selfConfirmed ? { selfConfirmed: true } : {}) },
        });
      }
      // Codex's review of the solo change, 18 December 2026, finding 1: who pressed is kept before the door decides.
      this.d.links.pressed(link.token, marks?.selfConfirmed === true);
      const r = await door.signWorkpapers(reviewer, { workpaperIds, channel: { kind: "signed_link", token: link.token }, payloadHashes: link.payloadHashes });
      if (!r.ok) {
        if (r.code !== "STALE_STATE") return { ok: false, reason: r.code };
        // Step 24 (F-22): a balance moved. It is marked, and the month proves it again and asks with a new link.
        for (const workpaperId of workpaperIds) await recheckWorkpaper({ door, store: this.d.store, rulebookVersion: this.d.rulebookVersion, now }, this.d.ai, { workpaperId });
        return { ok: false, reason: "books_changed", wake: true };
      }
      await this.noteDecision(link, "signed", r.decisionId, marks);
      return { ok: true, wake: true };
    }
    // A batch that lost an entry since this link was made is asked about again: nobody approves another list than the one left.
    if (link.kind === "batch") {
      const { proposals } = await this.view();
      const alone = await this.rejectedAlone(proposals);
      if (Object.keys(link.payloadHashes).some((id) => alone.has(id))) {
        // The new link closes the old one as it is kept. What is left to close is a link with no entry left to ask about.
        await this.openApproval();
        this.d.links.mark(link.token, "closed");
        return { ok: false, reason: "batch_changed", wake: !this.batchOpen() };
      }
    }
    const channel = { kind: "signed_link" as const, token: link.token };
    const batch = { ...this.scope, payloadHashes: link.payloadHashes, channel };
    // Codex's review of the solo change, 18 December 2026, finding 1: who pressed is kept before the door decides.
    this.d.links.pressed(link.token, marks?.selfConfirmed === true);
    const r = link.proposalId
      ? await door.decideException(reviewer, { proposalId: link.proposalId, payloadHash: link.payloadHashes[link.proposalId] ?? "", decision: decision === "approve" ? "approve" : "reject", channel })
      : decision === "approve"
        ? await door.approveBatch(reviewer, batch)
        : await door.rejectBatch(reviewer, batch);
    // The door's only reason of this kind for one entry: others of its document are not there.
    if (!r.ok) return { ok: false, reason: link.proposalId && r.code === "POLICY_DENIED" ? "part_missing" : decision === "reject" && link.kind === "batch" && r.code === "CONFLICT" ? "partly_approved" : r.code };
    // The door may agree and have nothing left to approve: that is not an approval, and is never recorded as one.
    if ("approved" in r.value && r.value.approved.length === 0) return { ok: false, reason: "nothing_waiting", wake: true };
    await this.noteDecision(link, decision === "approve" ? "approved" : "rejected", r.decisionId, marks);
    return { ok: true, wake: true };
  }

  /** While a batch still waits, the month's Workflow waits for its newest link by itself. A wake for each entry rejected would use up its wakes. */
  private batchOpen(): boolean {
    return this.d.links.latest(this.key.clientId, this.key.month, "batch")?.status === "open";
  }

  /**
   * The reviewer rejects one entry of the batch (25 December 2026). The link was given for the whole batch, so it is
   * closed, and the month asks at once with a new link for exactly the entries left. A press that was cut off part-way
   * may be made again: each part says the same thing twice without doing it twice.
   */
  async rejectEntry(link: MonthLink, proposalId: string, why: string, marks?: PressMarks): Promise<{ ok: boolean; reason?: string; next?: string; wake?: boolean }> {
    const { door, reviewer, linkSecret, now, links } = this.d;
    const check = await verifyLink(link.token, linkSecret, now().getTime());
    if (!check.ok) return { ok: false, reason: check.reason };
    if (link.kind !== "batch" || !(proposalId in link.payloadHashes)) return { ok: false, reason: "wrong_link" };
    const waiting = (await this.d.caseFile.matter(this.key))?.state === "waiting_approval";
    if (link.status !== "open") return { ok: false, reason: `already_${link.status}`, wake: waiting && !this.batchOpen() };
    if (!waiting) return { ok: false, reason: "month_not_waiting" };
    if (check.claims.reviewerId !== reviewer.userId) return { ok: false, reason: "not_this_reviewer" };
    if (!isWritten(why)) return { ok: false, reason: "no_reason_given" };
    const said = { proposalId, why: why.trim(), by: reviewer.userId, ...(marks?.selfConfirmed ? { selfConfirmed: true } : {}) };
    // Kept before the door decides, as a signature's words are: a rejection is never on record with its reason lost.
    await this.note(`entry-reject-asked:${await fingerprintOf(said)}`, { kind: "episode", source: "reviewer_link", body: { action: "entry-reject-asked", ...said } });
    const r = await door.rejectOne(reviewer, { ...this.scope, payloadHashes: link.payloadHashes, proposalId, why: said.why, channel: { kind: "signed_link", token: link.token } });
    if (!r.ok) return { ok: false, reason: r.code };
    await this.note(`rejected-alone:${proposalId}`, { kind: "episode", source: "reviewer_link", evidence: [r.decisionId], body: { action: "rejected", what: "entry", items: [proposalId], ...said } });
    // The new link closes the old one as it is kept, so a stop here leaves the old one open and a second press recovers.
    await this.openApproval();
    links.mark(link.token, "closed");
    const next = links.latest(this.key.clientId, this.key.month, "batch");
    const theirs = next?.status === "open" ? await verifyLink(next.token, linkSecret, now().getTime()) : null;
    // The new link goes to the page only when it names the same reviewer.
    return { ok: true, wake: !this.batchOpen(), ...(next && theirs?.ok && theirs.claims.reviewerId === reviewer.userId ? { next: next.token } : {}) };
  }
}

// Assumed by Claude (step 25): usageFacts reads through the door like any other read, so it adds one read decision to
// the door's record at the month's end.
// Assumed by Claude (step 25, activation): usageFacts also says whether the month was signed (src/usage/outcome.ts
// monthSigned), from the same records, so activation costs no extra read.
// Assumed by Claude (25 December 2026, one entry rejected by itself):
// - The old link is closed and a new one made at once; the reviewer is also sent the new link, as for any new batch.
// - What was asked is noted before the door is called, so a crash in between leaves a record. The next press on the old link then closes it and asks for the entries left.

// Assumed by Claude (25 December 2026, Codex's review of the new design):
// - Approving in a moment when none of the entries waits is refused, and not recorded as an approval.
