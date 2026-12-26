// The governed door (DSoR) and the ledger port: types only.
// Step 18, stage 3 (tests first): this file is the contract the tests are written against.
// It holds no behaviour. Spec: venture/product/spec.md. Design: docs/architecture.md, "DSoR".
// Names follow the DSoR specification v1.4.0, Part III (execution), where it has one.

/** An exact decimal as text, such as "1250.00". Money is never a JavaScript number. */
export type Decimal = string;

/** A role in the firm (step 20: one table, src/auth/roles.ts). The door itself checks only "reviewer" for approving and signing. */
export type Role = "owner" | "admin" | "reviewer" | "preparer" | "viewer" | "client";

/**
 * Who is calling, from the verified sign-in (a fixed test firm until step 20).
 * `roles` here is only what the caller claims: the door re-checks it in its own records.
 * Step 24 (founder's decision, 18 December 2026): roles are a list. One person may hold several, such as owner and
 * reviewer; a caller built from a membership gets them from rolesOf (src/auth/roles.ts), once, where it is built.
 */
export interface Caller {
  userId: string;
  firmId: string;
  roles: readonly Role[];
  kind: "human" | "ai";
}

/** Where a figure came from. Assigned by the server, never by the caller. */
export type Origin = "observed" | "reported" | "confirmed" | "inferred";

export type AdapterName = "fake" | "spreadsheet-export" | "native-postgres" | "quickbooks-online";

/** The one set of books a port call is about. Built by the door from the caller, never from tool input. */
export interface BooksRef {
  firmId: string;
  clientId: string;
  /**
   * Step 45: the outside company these books must be, as `whichBooks` named it when the entry was drafted or sent. Every
   * request to that system checks it, so a client connected to another company since then is never read or written.
   */
  company?: string;
}

/** One line of an entry. A debit is positive and a credit is negative; an entry's lines sum to zero. */
export interface EntryLine {
  account: string;
  amount: Decimal;
}

export interface EntryInput {
  /** What the entry is about, when only one entry about it may wait at a time, such as "reclassify:2026-11:L4". */
  subject?: string;
  clientId: string;
  /** The month the entry belongs to, as YYYY-MM. */
  month: string;
  /** The entry's date, as YYYY-MM-DD. */
  date: string;
  memo: string;
  currency: string;
  lines: EntryLine[];
  /** The admitted rule this entry follows, and the rulebook version it was read from. */
  ruleId: string;
  rulebookVersion: string;
  vendor?: string;
  /** Set when the entry corrects a balance that did not tie out. */
  breakId?: string;
  /** Set on a correction: the ID of the posted entry this one reverses, line for line. */
  reverses?: string;
  /** Step 45, set on a correction without a document: the ID of the booked entry it moves. The door checks it (correction.ts). */
  corrects?: string;
  /** Documents kept as evidence for this entry (IDs from `attachDocument`). */
  evidenceIds?: string[];
}

// ---------- The ledger port: what every adapter answers ----------

export interface ReadMeta {
  adapter: AdapterName;
  /** When the adapter read the books, as an ISO time. */
  observedAt: string;
  /** A fingerprint of exactly what was read, so a workpaper can be reproduced. */
  fingerprint: string;
  origin: Origin;
  /** Set by an adapter that reads through a column mapping: a fingerprint of that mapping. */
  mappingFingerprint?: string;
  /**
   * Set by an adapter that reads a supplied file: a fingerprint of everything supplied, not only of
   * what this read returned. The reviewer's confirmation is tied to it, so a change in any part of
   * the export makes every figure from it reported again.
   */
  sourceFingerprint?: string;
}

export interface ReadResult<T> {
  data: T;
  meta: ReadMeta;
}

export interface AccountBalance {
  account: string;
  name: string;
  balance: Decimal;
  currency: string;
}

export interface LedgerLine {
  id: string;
  date: string;
  account: string;
  amount: Decimal;
  memo: string;
  vendor?: string;
  cleared?: boolean;
  /** The entry the line belongs to, where the books say so. */
  entryId?: string;
}

export interface AgingRow {
  party: string;
  amount: Decimal;
  /** Days past the document's date at the as-of date. */
  ageDays: number;
}

export interface PostedEntry {
  entryId: string;
  idempotencyKey: string;
  clientId: string;
  month: string;
  date: string;
  lines: EntryLine[];
  /** Set on an entry that reverses an earlier one. */
  reverses?: string;
}

export type AdapterErrorCode =
  | "ACCESS_REVOKED"
  | "TIMEOUT"
  | "READ_ONLY"
  | "UNBALANCED"
  | "IMMUTABLE"
  | "PERIOD_CLOSED"
  | "MAPPING_MISMATCH"
  /** The export is for another day, or holds only part of what was asked for. The message says which. */
  | "WRONG_EXPORT"
  /** The client's settings name books that this Worker has no connection to. */
  | "NOT_CONNECTED"
  /** The books already show what looks like the same cost, and the post was told to look. Nothing was written. */
  | "SAME_COST"
  /** Step 45: an outside system could not take the call now. It is known that nothing was written, so it may be tried again. */
  | "BUSY"
  /** Step 45: an outside system refused the call for a reason of its own. It is known that nothing was written. */
  | "REFUSED"
  /** Step 45: the client is connected to another company than the one this call is for. Nothing was sent. */
  | "OTHER_BOOKS"
  /** Step 45: the door's own last look, just before the post, said no. Nothing was sent. */
  | "STOPPED"
  /** Step 45: the books hold something under this entry's number that we cannot read as ours. Only a person can say what it is. */
  | "UNSURE"
  | "NOT_FOUND";

export class AdapterError extends Error {
  constructor(
    public readonly code: AdapterErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "AdapterError";
  }
}

export interface DocumentInput {
  name: string;
  mediaType: string;
  sha256: string;
}

/** What a post must not repeat: a cost of the same party and amount within the window, unless its entry is known. */
export interface UnlessRecorded {
  windowDays: number;
  /** Entry IDs the reviewer was shown and approved as other costs. */
  known: string[];
}

/**
 * Step 45: the door's last look before a post: is the approval still good, and its reviewer still one? It throws STOPPED
 * when not. An adapter that reads or waits before it writes calls it again, with nothing left between it and the write.
 * One that writes in the records' own database passes its open transaction: the records are then read on that connection. A
 * request has only one, so a look that waited for another turn on it would never come.
 */
export type MayStillPost = (inside?: OpenTransaction) => Promise<void>;
export type OpenTransaction = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;

/** The port every adapter implements. Tools never call it; only the door does. */
export interface LedgerPort {
  readonly name: AdapterName;
  /** False for an adapter that reads and proves only (a spreadsheet export). */
  readonly canPost: boolean;
  trialBalance(books: BooksRef, month: string): Promise<ReadResult<AccountBalance[]>>;
  ledgerLines(books: BooksRef, month: string, account?: string): Promise<ReadResult<LedgerLine[]>>;
  agingList(books: BooksRef, kind: "receivable" | "payable", asOf: string): Promise<ReadResult<AgingRow[]>>;
  /**
   * Posts one balanced entry. The same key again returns the first entry and posts nothing. With `unless`, the books
   * look for the same cost and write in one step that no other post of this client can come between, or refuse with
   * SAME_COST. Books that others write in directly cannot promise that: such an adapter must say so in its notes.
   */
  postEntry(books: BooksRef, entry: EntryInput, idempotencyKey: string, unless?: UnlessRecorded, mayStillPost?: MayStillPost): Promise<PostedEntry>;
  /**
   * How long after it was asked a post may still land, when nobody waits for its answer any more. Within
   * that time, "not found" proves nothing. Zero only where a read cannot miss a post that is under way.
   */
  readonly landsWithinMs: number;
  /**
   * Step 45: true where people can renumber or delete an entry in the books, so "not found" never proves "not posted",
   * however long we wait. An unknown outcome then stays unknown until it is found or a person settles it.
   */
  readonly missProvesNothing?: boolean;
  /** Step 45: the outside company this client is connected to now, checked with that system. Only where a connection can change. */
  whichBooks?(books: BooksRef): Promise<string>;
  /** Looks an entry up by its key: how an unknown outcome is settled without posting again. */
  findByKey(books: BooksRef, idempotencyKey: string): Promise<PostedEntry | null>;
  attachDocument(books: BooksRef, doc: DocumentInput): Promise<{ documentId: string }>;
}

// ---------- The door: results, errors and records ----------

export type DoorErrorCode =
  | "AUTHENTICATION_REQUIRED"
  | "AUTHORIZATION_DENIED"
  | "RESOURCE_NOT_FOUND"
  | "VALIDATION_FAILED"
  | "POLICY_DENIED"
  | "SOD_VIOLATION"
  | "APPROVAL_REQUIRED"
  | "APPROVAL_EXPIRED"
  | "APPROVAL_MISMATCH"
  | "APPROVAL_INVALIDATED"
  | "CONFLICT"
  | "STALE_STATE"
  | "IDEMPOTENCY_CONFLICT"
  | "OUTCOME_UNKNOWN"
  | "CONNECTOR_UNAVAILABLE"
  | "EVIDENCE_STORE_UNAVAILABLE"
  | "UNSUPPORTED_CAPABILITY"
  /** Our extension: an export's columns do not tie to its own totals. */
  | "MAPPING_MISMATCH";

export type RetryClass = "never" | "safe_same_key" | "after_delay" | "after_state_refresh" | "after_reconciliation";

/** HANDED_OVER is our extension: the entry was returned as a file because the books are read-only to us. */
export type DoorOutcome = "IMPORTED" | "READ" | "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXPIRED" | "COMMITTED" | "HANDED_OVER" | "SIGNED" | "CONFIRMED" | "RECONCILED" | "ATTACHED" | "MAPPING_SHOWN" | "MAPPING_CONFIRMED";

export interface DoorOk<T> {
  ok: true;
  outcome: DoorOutcome;
  value: T;
  decisionId: string;
  requestId: string;
}

export interface DoorErr {
  ok: false;
  code: DoorErrorCode;
  retry: RetryClass;
  message: string;
  decisionId: string;
  requestId: string;
}

export type DoorResult<T> = DoorOk<T> | DoorErr;

export type ProposalState =
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "EXECUTING"
  | "COMMITTED"
  | "FAILED"
  | "OUTCOME_UNKNOWN"
  /** Our extension: returned as a file because the books are read-only to us. Final. */
  | "HANDED_OVER"
  | "REJECTED"
  | "EXPIRED"
  | "INVALIDATED"
  | "CANCELLED";

export type ExceptionReason = "break" | "new_vendor" | "over_limit" | "rule_not_batchable" | "possible_duplicate" | "accounting_judgement";

/** Step 45: what the AI's own accounting gives the reviewer to look at. Written by our code; the working is the AI's words. */
export interface ForReviewer {
  /** True for anything but a plain purchase: the entry never rides in the batch. */
  ownDecision: boolean;
  notes: string[];
  /** Set when one document makes several entries. */
  part?: { n: number; of: number };
}

/** Something that looks like the same event: same amount and same party, a few days apart at most. */
export interface PossibleDuplicate {
  /** "books": a line already in the client's books. "waiting": another entry of ours. */
  where: "books" | "waiting";
  ref: string;
  date: string;
  amount: Decimal;
  memo: string;
}

/** The vendor's latest other entry was under another category. */
export interface CategoryChange {
  where: "books" | "waiting";
  /** The earlier entry: its ID in the books, or our own proposal's. */
  ref: string;
  date: string;
  memo: string;
  /** Account numbers that say what the cost was for, then and now. */
  from: string[];
  to: string[];
}

export interface Proposal {
  id: string;
  clientId: string;
  month: string;
  entry: EntryInput;
  /** sha256 over the canonical JSON of the stored entry. An approval binds to this. */
  payloadHash: string;
  state: ProposalState;
  /** "batch": covered by the one batch approval. "exception": needs its own approval. */
  lane: "batch" | "exception";
  exceptionReasons: ExceptionReason[];
  /** What the entry looked like when it was drafted. The reviewer sees it, so an approval says: this is another cost. */
  possibleDuplicates?: PossibleDuplicate[];
  /** Set when the vendor was under another category last time. The entry stays in the batch, and the reviewer always reads it. */
  categoryChange?: CategoryChange;
  preparedBy: string;
  /**
   * Step 24 (founder's decision, 18 December 2026): the user ID of the person who reported the fact behind the entry
   * (an expense, a receipt, an answer about a line). Absent: no person reported it, and the month's own worker drafted
   * it from the books. The door checked it was a person of the firm when it was proposed. It is not part of
   * `payloadHash`: an approval binds to the entry, not to who reported it. The AI is still the preparer.
   */
  reportedBy?: string;
  /** Step 45: kept beside the entry, not in it, so it is never written to the client's books. */
  forReviewer?: ForReviewer;
  /** The books this was drafted for, by the client's settings that day. An approval reaches no others. Missing: it is not sent. */
  books?: AdapterName;
  /** Step 45: the outside company it was drafted for, where the books are one (`whichBooks`). An approval reaches no other. */
  booksCompany?: string;
  supersedes?: string;
}

/** How an approval reached the door. "relayed" is text passed on by the agent, which never counts. */
export type ApprovalChannel = { kind: "screen" } | { kind: "signed_link"; token: string } | { kind: "relayed" };

export interface DecisionRecord {
  id: string;
  at: string;
  operation: string;
  callerId: string;
  firmId: string;
  clientId: string | null;
  outcome: "ALLOW" | "DENY" | "REQUIRE_APPROVAL";
  code?: DoorErrorCode;
  reason?: string;
  payloadHash?: string;
  ruleIds: string[];
  rulebookVersion?: string;
}

export interface IntentRecord {
  id: string;
  at: string;
  proposalId: string;
  operation: string;
  payloadHash: string;
  idempotencyKey: string;
  adapter: AdapterName;
  /** Step 45: the outside company it was sent to. Its outcome is looked for there and nowhere else. */
  company?: string;
  callerId: string;
  /** Empty until the outcome is known. An intent with no outcome reads OUTCOME_UNKNOWN. */
  outcome?: "COMMITTED" | "FAILED";
}

export interface ExecuteValue {
  proposalId: string;
  entryId?: string;
  /** For read-only books: the approved entry as a file for the firm to enter. */
  file?: { name: string; content: string };
}

export interface MappingCheck {
  /** A fingerprint of the column mapping itself. */
  mappingFingerprint: string;
  /** The three balances the reviewer checks against what they know of the client. */
  balances: Array<{ account: string; name: string; balance: Decimal }>;
}

export interface ReadRequest {
  clientId: string;
  month: string;
  what: "trial_balance" | "ledger_lines" | "aging_receivable" | "aging_payable";
  account?: string;
}

/** The rules `ksor build` admitted, loaded at build time. Drafts are never in here. */
export interface AdmittedRules {
  version: string;
  admitted: ReadonlySet<string>;
  /** Admitted rules whose entries may ride in the batch approval. */
  batchEligible: ReadonlySet<string>;
}

export interface Door {
  read(caller: Caller, req: ReadRequest): Promise<DoorResult<ReadResult<unknown>>>;
  /**
   * `reportedBy` (step 24, founder's decision, 18 December 2026): the person who reported the fact behind the entry,
   * from who is speaking or who sent the document, never from a tool's input. The door refuses one who is not a person
   * of the caller's own firm, and keeps it on the proposal outside the entry's fingerprint.
   */
  propose(caller: Caller, req: { entry: EntryInput; idempotencyKey: string; reportedBy?: string; forReviewer?: ForReviewer }): Promise<DoorResult<Proposal>>;
  /** One approval for every batch-lane proposal of the month. Each hash must match its stored proposal. */
  approveBatch(
    caller: Caller,
    req: { clientId: string; month: string; payloadHashes: Record<string, string>; channel: ApprovalChannel },
  ): Promise<DoorResult<{ approved: string[] }>>;
  /** Approves or rejects one exception. */
  decideException(
    caller: Caller,
    req: { proposalId: string; payloadHash: string; decision: "approve" | "reject"; channel: ApprovalChannel },
  ): Promise<DoorResult<Proposal>>;
  /** The month's proposals and workpapers for one client, behind both walls like every read, and the reviewers who may decide it. */
  month(caller: Caller, req: { clientId: string; month: string }): Promise<DoorResult<{ proposals: Proposal[]; workpapers: import("../prove/types").Workpaper[]; reviewers: string[] }>>;
  /** The reviewer rejects the month's batch, on the screen or by their signed link. Rejected entries never post. */
  rejectBatch(
    caller: Caller,
    req: { clientId: string; month: string; payloadHashes: Record<string, string>; channel: ApprovalChannel },
  ): Promise<DoorResult<{ rejected: string[] }>>;
  /**
   * The reviewer rejects one entry of the batch and nothing else, with why (25 December 2026). The same authority as
   * rejecting the batch: their own link for exactly this batch, or the screen. The other entries keep waiting.
   */
  rejectOne(
    caller: Caller,
    req: { clientId: string; month: string; payloadHashes: Record<string, string>; proposalId: string; why: string; channel: ApprovalChannel },
  ): Promise<DoorResult<{ rejected: string }>>;
  /** Marks a batch nobody decided as expired. Only once the deadline inside our own signed link has passed. */
  expireBatch(caller: Caller, req: { clientId: string; month: string; payloadHashes: Record<string, string>; token: string }): Promise<DoorResult<{ expired: string[] }>>;
  /** Marks one exception nobody decided as expired. Only once the deadline inside its own signed link has passed. */
  expireException(caller: Caller, req: { proposalId: string; token: string }): Promise<DoorResult<Proposal>>;
  /**
   * Executes the stored payload of an approved proposal. Takes no payload from its caller.
   * `attemptId` names the caller's one attempt, saved before the call. The same attempt coming
   * back for an entry still marked as being posted means the caller died mid-post: the outcome
   * is then unknown, and is recorded so.
   */
  execute(caller: Caller, req: { proposalId: string; attemptId?: string }): Promise<DoorResult<ExecuteValue>>;
  /** Settles an unknown outcome by reading the books. Never by an AI caller, never by posting again. */
  reconcileUnknown(caller: Caller, req: { proposalId: string }): Promise<DoorResult<Proposal>>;
  /**
   * Step 45: a reviewer looked in the books and says what became of an entry whose outcome the books can't show. The books
   * are read again first: "posted" needs an entry there with exactly what was approved, and "not_posted" is refused while
   * our entry, or one just like it that the reviewer has not named as another, is there.
   */
  settleByHand(caller: Caller, req: { proposalId: string; answer: { is: "posted"; entryId: string } | { is: "not_posted"; notOurs?: string[] } }): Promise<DoorResult<Proposal>>;
  /** Shows three known balances (cash, receivables, payables) as the export's mapping reads them. */
  mappingCheck(caller: Caller, req: { clientId: string; month: string }): Promise<DoorResult<MappingCheck>>;
  /** The reviewer ticks that each of the three balances reads correctly. A changed mapping must be ticked again. */
  confirmMapping(caller: Caller, req: { clientId: string; month: string; mappingFingerprint: string; ticked: Record<string, Decimal> }): Promise<DoorResult<{ mappingFingerprint: string }>>;
  /** The reviewer confirms that a supplied export is the client's books as of its date. */
  confirmSource(caller: Caller, req: { clientId: string; month: string; fingerprint: string }): Promise<DoorResult<{ fingerprint: string }>>;
  /**
   * Step 26 (the founder's yes of 20 December 2026): brings a client's month in as one checked package, as a new client.
   * The firm and the person are the caller's; the files are checked whole before anything is kept; `keep` stores each
   * file's bytes by its fingerprint (the evidence store), and then one database function loads the package, once.
   */
  importMonth(caller: Caller, req: ImportRequest): Promise<DoorResult<ImportResult>>;
  /** Keeps a document (a receipt, a bill) as evidence for the client. Returns its ID. */
  attachDocument(caller: Caller, req: { clientId: string; doc: DocumentInput }): Promise<DoorResult<{ documentId: string }>>;
  /**
   * Signs one workpaper. Only the named reviewer, by their own signed link: `payloadHashes` is the
   * link's list of workpaper fingerprints, and this workpaper must be in it as it is now.
   */
  signWorkpaper(caller: Caller, req: { workpaperId: string; channel: ApprovalChannel; payloadHashes: Record<string, string> }): Promise<DoorResult<{ workpaperId: string; signedBy: string }>>;
  /** The same for several: every one is checked first, and they are signed together or not at all (step 24, F-27). */
  signWorkpapers(caller: Caller, req: { workpaperIds: string[]; channel: ApprovalChannel; payloadHashes: Record<string, string> }): Promise<DoorResult<{ workpaperIds: string[]; signedBy: string }>>;
}

/** Step 26: what a person sends to bring a client's month in. The firm is never in it. */
export interface ImportRequest {
  clientId: string;
  clientName: string;
  month: string;
  reviewerUserId: string;
  files: Array<{ name: string; text: string }>;
  /** Keeps each file's bytes as they arrived, by fingerprint, before the load. Set by the server, never by the caller. */
  keep?: (files: Array<{ name: string; sha256: string; text: string }>) => Promise<void>;
}
export interface ImportResult {
  clientId: string;
  month: string;
  /** "sha256:<package fingerprint>": what the reviewer confirms. */
  fingerprint: string;
  files: Array<{ name: string; sha256: string; bytes: number; kind: string }>;
  flags: string[];
  totals: { trialBalanceDebits: string; ledgerLines: number; entries: number };
  reviewerUserId: string;
}

// Assumed by Claude (step 45): two new codes, BUSY and REFUSED, are enough to say an outside system wrote nothing.

// Assumed by Claude (25 December 2026, one entry rejected by itself):
// - The caller sends the whole batch's hashes, so the door can check the link against them.
