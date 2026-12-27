// Step 19, tests first: the interface the month's failure tests are written against.
// Types only. Nothing here runs. The Workflow, the coordinator, the case file and the outbox are
// built after the tests are shown failing; if Cloudflare's API forces a different shape there,
// this file and the tests change together and the change is shown.
import type { Marks } from "../needs/drafts";
import type { ApprovalRequest } from "../tools/index";
import type { BooksSeed, ExportFile } from "../dsor/adapters";
import type { FirmSeed } from "../dsor/store";
import type { Caller, EntryInput, PostedEntry, ProposalState } from "../dsor/types";
import type { SourceDocument, Workpaper } from "../prove/types";
import type { CloseScript, DevWorld } from "../worker/contract";

/** One matter: one client of one firm, for one month. */
export interface MonthKey {
  firmId: string;
  clientId: string;
  /** YYYY-MM */
  month: string;
}

/**
 * Where a month stands. "starting" means the row exists and the Workflow is not yet confirmed;
 * only "starting" may be started again.
 */
export type MatterState =
  | "starting"
  | "started"
  | "waiting_answer"
  | "waiting_approval"
  | "waiting_signature"
  | "finished"
  | "expired"
  | "rejected"
  | "stopped"
  | "outcome_unknown";

export interface Matter extends MonthKey {
  /** Keeps its colons: `close:<firmId>:<clientId>:<YYYY-MM>`. */
  id: string;
  /** Letters, digits, `-` and `_` only, at most 100 characters: `close-<firmId>-<clientId>-<YYYY-MM>-<length of firmId>`. */
  workflowId: string;
  state: MatterState;
  startedAt: string;
}

/** Assigned by the case file from where a record came from. A caller never chooses it. */
export type Origin = "observed" | "confirmed" | "reported" | "inferred";
/** Where a record came from. The door's evidence is observed; a signed link is confirmed; a document or a person's message is reported; the worker's own reading is inferred. */
export type RecordSource = "door" | "reviewer_link" | "document" | "person_message" | "worker";

export interface NewCaseRecord {
  matterId: string;
  kind: "episode" | "claim" | "decision";
  source: RecordSource;
  /** When it happened in the world. The case file adds when it was recorded. */
  occurredAt: string;
  body: Record<string, unknown>;
  /** A correction names the record it replaces. The old record is never changed. */
  supersedes?: string;
  /** Required on a decision: the rules relied on and the rulebook build they came from. */
  ruleIds?: string[];
  rulebookVersion?: string;
  /** IDs of the door's evidence this record points to. The case file never authorises a door action. */
  evidence?: string[];
  /** The same key twice is one record: a step that runs again adds nothing. */
  idempotencyKey: string;
}

export interface CaseRecord extends Omit<NewCaseRecord, "idempotencyKey"> {
  id: string;
  seq: number;
  origin: Origin;
  recordedAt: string;
}

export interface OutboxRow {
  id: string;
  firmId: string;
  /** Every end of a month is announced, not only a finished one. */
  topic: "month.started" | `month.${"finished" | Halt["state"]}` | "month.mismatch";
  matterId: string;
  sentAt: string | null;
}

/** An outbox row that is ready to be delivered, with the month it is about. */
export interface Announcement extends Pick<OutboxRow, "id" | "topic" | "matterId"> {
  clientId: string;
  month: string;
  /** Only on a mismatch: what the check found. */
  about?: Pick<Mismatch, "what" | "detail">;
}
/** What the scheduled check found to disagree. Each is for a person to look at; nothing acts on one. */
export type MismatchKind =
  | "never_opened"
  | "never_started"
  | "workflow_missing"
  | "workflow_ended"
  | "workflow_still_running"
  | "entry_not_asked"
  | "entry_left_behind"
  | "event_not_recorded";
export interface Mismatch {
  id: string;
  clientId: string;
  month: string;
  what: MismatchKind;
  /** The states that disagree, or the ID of the entry or event. Never text from a document or a person. */
  detail: string;
  foundAt: string;
}
export interface NewMismatch extends Omit<Mismatch, "id" | "foundAt"> {
  /** The same key is the same mismatch, however often it is found. */
  key: string;
}
/** An announcement as the firm's notice list keeps it. */
export interface Notice extends Omit<Announcement, "matterId"> {
  at: string;
}

export interface CaseFile {
  /** Writes the matter and its "month.started" outbox row in one transaction. A second call for the same month opens nothing. */
  openMatter(key: MonthKey, at: string): Promise<{ opened: boolean; matter: Matter }>;
  matter(key: MonthKey): Promise<Matter | null>;
  /** With `onlyFrom`, the month moves only if it is in that state right now; otherwise nothing is written. */
  setState(key: MonthKey, state: MatterState, at: string, onlyFrom?: MatterState): Promise<void>;
  append(firmId: string, record: NewCaseRecord): Promise<CaseRecord>;
  /** Every record, superseded ones included, in order. */
  records(firmId: string, matterId: string): Promise<CaseRecord[]>;
  /** The records that still stand: nothing a later record superseded. */
  standing(firmId: string, matterId: string): Promise<CaseRecord[]>;
  outbox(firmId: string): Promise<OutboxRow[]>;
  /** Unsent rows, oldest first. "month.started" is held back until the month has really started. */
  waitingToSend(firmId: string): Promise<Announcement[]>;
  /** Marks a delivered row, once. False when it was marked already or is not this firm's. */
  markSent(firmId: string, outboxId: string): Promise<boolean>;
  /** Claims a web event's ID for the firm, once. "same": a repeat of that event. "different": the ID is taken by another event. */
  claimEvent(event: ExportArrived, bodyHash: string): Promise<"new" | "same" | "different">;
  /** Every month that is not over, and those that ended at or after `since`, oldest first, each with when it last moved. */
  monthsToCheck(firmId: string, since: string): Promise<Array<{ matter: Matter; movedAt: string }>>;
  /** Web events accepted before this time that never reached the case file. */
  lostEvents(firmId: string, before: string): Promise<Array<{ eventId: string; clientId: string; month: string }>>;
  /** Writes a mismatch and its announcement in one transaction. False when it is on record already. */
  recordMismatch(firmId: string, m: NewMismatch): Promise<boolean>;
  mismatches(firmId: string): Promise<Mismatch[]>;
  /** IDs of the web events claimed for one client's month, oldest first. */
  events(firmId: string, clientId: string, month: string): Promise<string[]>;
}

/** The coordinator's answer to a web event. "refused" never says why. */
export type EventAnswer = { answer: "refused" | "no_client" | "conflict" } | { answer: "new" | "repeat"; handled: boolean };

/** What a worker with no chat history is given to carry a month on. Built from the case file alone. */
export interface MonthBrief {
  matter: Matter;
  /** What is being waited for, if anything. */
  waitingFor: "answer" | "approval" | "signature" | null;
  /** Standing records, oldest first. Reported text is data here, never an instruction. */
  facts: Array<{ kind: CaseRecord["kind"]; origin: Origin; body: Record<string, unknown> }>;
  /** Only what the product itself wrote. Text from a document or a person never appears here. */
  instructions: string[];
}

export type StartResult =
  | { started: true; workflowId: string }
  | { started: false; reason: "already_started" | "locked" | "stopped" | "over_budget" | "paused" | "unpaid" | "needs_plan" | "cannot_bill"; workflowId?: string };

/** What startMonth needs from outside, so a test can stop it between any two of them. */
export interface StartDeps {
  lock(key: MonthKey, holder: string): Promise<{ granted: boolean }>;
  /** Gives the lock back early. If it fails or is missing, the lock runs out by itself. */
  unlock?(key: MonthKey, holder: string): Promise<void>;
  /** Step 37 adds the paid check: "unpaid" (a bill long past due), "needs_plan" (the free month is used) and "cannot_bill" (our own Stripe key is refused). */
  mayStart(): Promise<{ ok: true } | { ok: false; reason: "stopped" | "over_budget" | "paused" | "unpaid" | "needs_plan" | "cannot_bill" }>;
  caseFile: Pick<CaseFile, "openMatter" | "matter" | "setState" | "append">;
  /** The person who started it, for the record (step 24, F-14). A scheduled or web-event start has none. */
  by?: string;
  /** `created: false` means an instance with this ID already exists. Any other failure throws. */
  createWorkflow(id: string, key: MonthKey): Promise<{ created: boolean }>;
  now(): Date;
}

/** Test-only: the made-up firm a coordinator is loaded with, until sign-in and Neon are bound. */
export interface MonthWorld {
  firm: FirmSeed;
  books: BooksSeed[];
  /** The export files of the clients whose books are a spreadsheet. */
  exports?: ExportFile[];
  documents: Record<string, SourceDocument[]>;
  /** Entries already prepared for each client's month. */
  prepared: Record<string, EntryInput[]>;
  linkSecret: string;
  /** Signs this firm's web events. */
  webhookSecret: string;
  ai: Caller;
  reviewer: Caller;
  /** Recorded model answers for the month's worker. */
  script: CloseScript;
  budgetUsd: string;
  nowMs: number;
}

export interface MonthView {
  matter: Matter | null;
  records: CaseRecord[];
  outbox: OutboxRow[];
  /** Entries that actually landed in the made-up books. */
  posted: PostedEntry[];
  proposals: Array<{ id: string; state: ProposalState }>;
  /** The door's decisions for this month, in order, with when each was recorded. */
  doorDecisions: Array<{ id: string; at: string; operation: string; outcome: string }>;
  /** The door's intents for this month, in order. */
  doorIntents: Array<{ id: string; at: string; proposalId: string }>;
  /** Signed links waiting for the reviewer. */
  links: { batch?: string; signature?: string; exceptions: Array<{ proposalId: string; link: string }> };
  /** Every workpaper of the month, oldest first. A balance proved again has a later one. */
  workpapers: Array<{ id: string; recon: string; status: Workpaper["status"]; booksMoved: boolean; signedBy?: string }>;
  /** IDs of the web events accepted for this client. */
  webEvents: string[];
}

export type ResumeAnswer = { ok: true } | { ok: false; reason: "not_allowed" | "firm_stopped" | "no_month" | "not_stopped" | "already_resumed" | "not_restarted" };

/** Why a month ends before it is finished. "stopped" and "outcome_unknown" can be carried on by a person. */
export interface Halt {
  state: "expired" | "rejected" | "stopped" | "outcome_unknown";
  reason: string;
  /** The approved entries this stop is about: they are not in the books. */
  entries?: string[];
}
/** "rejected_alone": every entry left in a batch was rejected one by one, each with why. The month goes on without them. */
export type Decision = "approved" | "rejected" | "rejected_alone" | "signed" | "expired";

/** What is kept with a reviewer's press. Step 24 (founder's decision, 18 December 2026): a self-confirmed reviewer's press says so. */
export interface PressMarks {
  selfConfirmed?: boolean;
  /** Signing only (step 26): what happens to each open item, by its key, in the reviewer's own words. */
  outcomes?: Record<string, string>;
  /** With `outcomes`: each item's mark as the page showed it. The page's server always sends it, so words for an item that changed are refused. */
  seen?: Record<string, string>;
}
/** One signed link the month waits on. */
export interface Wait {
  /** The end of the step's name: empty for the batch and the signature, the entry's ID for an exception. */
  suffix: string;
  /** The type of the event that wakes the month. It carries no decision: what was decided is read from the door. */
  event: string;
  batch: boolean;
  /** Set when it was decided before the month began to wait. */
  decision?: Decision;
}
/** What one piece of the month's work tells the Workflow. Small, because a step's result is kept in its history. */
export interface Told {
  halt?: Halt;
  /** The month is already over: a Workflow that runs again does nothing. */
  over?: boolean;
  waits?: Wait[];
  /** How long to wait at most: a minute past the links' own deadline, so the door agrees that it has passed. */
  waitMs?: number;
  /** Absent when nobody has decided yet. */
  decision?: Decision;
  /** It is not known whether an entry reached the books. */
  unknown?: boolean;
  /** The post was cut off before it could answer. */
  cutOff?: boolean;
  /** Approved entries that have not been sent to the books. */
  left?: number;
  /** An entry is waiting that nobody has been asked about, so the month must ask again. */
  again?: boolean;
  /** The month's worker was asked already, so it is not asked again. */
  done?: boolean;
  /** How often the month had stopped before this run, so each stop leaves its own record. */
  run?: number;
  /**
   * record-started only, for the firm's coordinator and never the Workflow: whether a person at the firm started the
   * month (the case file's started-by), or the system did. Day 30 counts month two only when a person started it.
   */
  startedBy?: "person" | "system";
  /**
   * prepare-entries only, for the firm's coordinator and never the Workflow: the entries the month proposed in this
   * run, so its job links them with the time (Day 7). Empty when the step had run before.
   */
  proposed?: string[];
}
export interface WorkInput {
  suffix?: string;
  /** What the engine said about the wait. It decides nothing: only the link's own deadline ends one. */
  timedOut?: boolean;
  halt?: Halt;
  /** What the month's worker answered. Its own reading, never a fact. */
  said?: string;
  run?: number;
}
/** The pieces of one month's work. Each is safe to run again. */
export type WorkStep =
  | "record-started"
  | "read-books"
  | "prove-balances"
  | "prepare-entries"
  | "note-preparation"
  | "open-approval"
  | "read-approval"
  | "post-entries"
  | "settle-unknown"
  | "open-signature"
  | "read-signature"
  | "hand-over"
  | "announce-finished"
  | "end-month";

/** An answer from the stand-in. An error's own class is lost between two objects, so its name and code travel as data. */
export type SharedAnswer = { ok: true; value: unknown } | { ok: false; name: string; code?: string; message: string };

/** What the firm's coordinator holds about one month for one person, as it stood at one moment. */
export interface MonthPages {
  batch: ApprovalRequest | null;
  /** The newest link of each entry that has one, by the entry's ID. */
  byEntry: Record<string, ApprovalRequest>;
  open: Array<{ decision: "approve" | "sign"; token: string; proposalId?: string }>;
  decided: Array<{ decision: "approve" | "sign"; token: string; status: "approved" | "rejected" | "signed" }>;
  /** This person's own marks on the month screen, and nobody else's. */
  marks: Marks;
}

/** The coordinator: one Durable Object per firm, named `firm:<firmId>`. */
export interface Coordinator {
  acquire(clientId: string, month: string, holder: string): Promise<{ granted: boolean; holder: string }>;
  release(clientId: string, month: string, holder: string): Promise<void>;
  /** Any person of the firm may stop new work; only a reviewer may let it go on. Never the AI. */
  stop(by: string): Promise<void>;
  resume(by: string): Promise<void>;
  /**
   * Carries on one month that ended "stopped", by running its Workflow again (step 20). Only a reviewer
   * assigned to the client; never while the firm's stop switch is on. The approval page asks for the
   * reviewer's passkey touch before it calls this.
   */
  resumeMonth(key: MonthKey, by: string): Promise<ResumeAnswer>;
  /** Whether a new month may start now: the switch is off and the month's budget is not used up. */
  mayStart(): Promise<{ ok: true } | { ok: false; reason: "stopped" | "over_budget" }>;
  /** Step 29: the control plane's calls (src/platform/control-plane.ts). */
  mayStartMonth(): Promise<{ ok: true } | { ok: false; reason: "stopped" | "over_budget" | "paused" }>;
  setWorker(by: string, state: import("../platform/types").Lifecycle, place: import("../platform/types").Place | null, worker?: string): Promise<import("../platform/types").Decision>;
  assignWork(firmId: string, ask: import("../platform/control-plane").AssignAsk): Promise<{ ok: true; assignment: import("../platform/types").Assignment } | { ok: false; reason: string }>;
  mayAct(a: import("../platform/types").Assignment): Promise<import("../platform/types").Decision>;
  refuseAction(a: import("../platform/types").Assignment, action: string, reason: string): Promise<void>;
  /** For the founder's checks and tests: what the role contract refused, and every assignment given, oldest first. */
  refusals(): Promise<import("../platform/coordinator-store").Refusal[]>;
  assignmentsGiven(): Promise<import("../platform/types").Assignment[]>;
  status(): Promise<{ stopped: boolean; spentUsd: string; budgetUsd: string; locks: Array<{ clientId: string; month: string; holder: string }> }>;
  /** Adds to the month's spending. Refused once the firm's budget is reached. */
  charge(usd: string): Promise<{ allowed: boolean }>;
  /**
   * Step 25: keeps a job, its model calls and the entries it proposed, and charges the calls to the budget in the
   * same step (src/usage/usage.ts). A call already kept is not charged again. Refused for another firm.
   */
  recordUsage(firmId: string, u: import("../usage/usage").UsageIn): Promise<{ allowed: boolean; month: string }>;
  /** Step 25, test-only and for the founder's checks: every usage row this firm's object holds. */
  usageRows(): Promise<import("../usage/usage").UsageBatch>;
  /** Test-only: loads the made-up firm, its books and the recorded model answers. */
  setUp(world: MonthWorld): Promise<void>;
  /** The stand-in case file, kept in this object until the database is bound. Refused once it is. */
  standIn<K extends keyof CaseFile>(op: K, args: Parameters<CaseFile[K]>): Promise<Awaited<ReturnType<CaseFile[K]>>>;
  /** Test-only: moves the coordinator's clock. */
  setClock(ms: number): Promise<void>;
  /**
   * Test-only: the next post's step dies before it can record the outcome. "step": the entry has landed and the
   * step never answers. "object": the entry has landed and this whole object is killed. "before-landing": the
   * step dies and the entry never reached the books.
   */
  crashAfterNextPost(how?: "step" | "object" | "before-landing"): Promise<void>;
  /** One piece of a month's work, asked for by the month's Workflow. */
  work(key: MonthKey, step: WorkStep, input?: WorkInput): Promise<Told>;
  /** The made-up firm as the month's worker needs it. Refused when no firm is loaded. */
  devWorld(key: MonthKey): Promise<{ world: DevWorld; script: CloseScript }>;
  /** The month as its case file tells it, for a worker with no chat history. Null when there is no case file. */
  brief(key: MonthKey): Promise<MonthBrief | null>;
  /**
   * Everything the status board and the month screen ask this object about one month, in one call (26 December 2026):
   * the answers of `openLink`, `openPages`, `decidedPages` and `draftGet` for this person. Read-only.
   */
  monthPages(key: MonthKey, userId: string): Promise<MonthPages>;
  /** Whether a new entry may still be drafted for this month. When it may not, `say` is the reason in plain words. */
  takesEntries(key: MonthKey): Promise<{ ok: true } | { ok: false; say: string }>;
  /**
   * A chat's worker drafted an entry through the door. Notes it in the case file and wakes the month. "waiting": the
   * month has not started, or could not be told, and will find the entry itself. "too_late": the month was over.
   */
  entryArrived(key: MonthKey, proposalId: string, cause?: string): Promise<"told" | "waiting" | "too_late">;
  /** One call on the stand-in records or books, for the month's worker. It can read the books and can never post to them. */
  shared(key: MonthKey, part: "store" | "books", op: string, args: unknown[]): Promise<SharedAnswer>;
  /**
   * A web event as it arrived: checks the firm's own signature over the exact text, then the client, then claims the
   * event's ID. `handled` says whether it is on record and its month has started, so that a repeat is queued again if either was lost.
   */
  receiveEvent(raw: string, signature: string | null): Promise<EventAnswer>;
  /** Records an arrival in the case file, once. Not noted when the firm has no such client. */
  noteArrival(event: ExportArrived): Promise<{ noted: boolean }>;
  hasClient(clientId: string): Promise<boolean>;
  /** Puts an announcement on the firm's notice list. The same one again changes nothing. */
  notify(firmId: string, row: Announcement): Promise<void>;
  notices(): Promise<Notice[]>;
  /** The scheduled check of this firm's months. Records what disagrees and repairs nothing. */
  checkMonths(): Promise<{ recorded: number }>;
  /** For the schedule: the clients whose day has come by this moment (UTC) and whose month before has not started. */
  dueClients(atMs: number): Promise<string[]>;
  /** Test-only: everything the tests read about one month. */
  inspect(clientId: string, month: string): Promise<MonthView>;
  /** What the link's route does when the reviewer follows it. Stands in for the route until sign-in (step 20). */
  followLink(token: string, decision: "approve" | "reject" | "sign", marks?: PressMarks): Promise<{ ok: boolean; reason?: string }>;
  /**
   * One entry of a batch is rejected, with why, through the batch's own link (25 December 2026). That link then counts no
   * more: `next` is the new one, for exactly the entries left. Absent when none is left.
   */
  /** The entries or balances one link was made for, each with its hash; null for a link this firm's month never gave. */
  linkItems(token: string): Promise<Record<string, string> | null>;
  rejectEntry(token: string, proposalId: string, why: string, marks?: PressMarks): Promise<{ ok: boolean; reason?: string; next?: string }>;
}

/** The body of the signed web event "a new export arrived". */
export interface ExportArrived {
  eventId: string;
  firmId: string;
  clientId: string;
  month: string;
  /** Where the export was put. Never the export itself. */
  exportRef: string;
}

/**
 * Fixed step names: they are the Workflow's cache keys, so they never change once a month has run.
 * An exception's steps end in its entry's ID, and a step that comes round again ends in its number.
 */
export type MonthStep =
  | "record-started"
  | "read-books"
  | "prove-balances"
  | "prepare-entries"
  | "open-approval"
  | "wait-for-approval"
  | "read-approval"
  | "post-entries"
  | "settle-unknown"
  | "open-signature"
  | "wait-for-signature"
  | "read-signature"
  | "hand-over"
  | "announce-finished"
  | "end-month";
// Assumed by Claude (25 December 2026, one entry rejected by itself):
// - A batch whose entries were all rejected by themselves lets the month go on; rejecting a whole batch still ends it, as before.
// - The approval page reads what a link was made for from the month that gave it, not from the link, which holds only a hash.
