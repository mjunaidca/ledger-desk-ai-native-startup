// The governed door (DSoR) and the ledger port: types only.
// Step 18, stage 3 (tests first): this file is the contract the tests are written against.
// It holds no behaviour. Spec: venture/product/spec.md. Design: docs/architecture.md, "DSoR".
// Names follow the DSoR specification v1.4.0, Part III (execution), where it has one.

/** An exact decimal as text, such as "1250.00". Money is never a JavaScript number. */
export type Decimal = string;

export type Role = "preparer" | "reviewer";

/**
 * Who is calling, from the verified sign-in (a fixed test firm until step 20).
 * `role` here is only what the caller claims: the door re-checks it in its own records.
 */
export interface Caller {
  userId: string;
  firmId: string;
  role: Role;
  kind: "human" | "ai";
}

/** Where a figure came from. Assigned by the server, never by the caller. */
export type Origin = "observed" | "reported" | "confirmed" | "inferred";

export type AdapterName = "fake" | "spreadsheet-export" | "native-postgres";

/** The one set of books a port call is about. Built by the door from the caller, never from tool input. */
export interface BooksRef {
  firmId: string;
  clientId: string;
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

/** The port every adapter implements. Tools never call it; only the door does. */
export interface LedgerPort {
  readonly name: AdapterName;
  /** False for an adapter that reads and proves only (a spreadsheet export). */
  readonly canPost: boolean;
  trialBalance(books: BooksRef, month: string): Promise<ReadResult<AccountBalance[]>>;
  ledgerLines(books: BooksRef, month: string, account?: string): Promise<ReadResult<LedgerLine[]>>;
  agingList(books: BooksRef, kind: "receivable" | "payable", asOf: string): Promise<ReadResult<AgingRow[]>>;
  /** Posts one balanced entry. The same key again returns the first entry and posts nothing. */
  postEntry(books: BooksRef, entry: EntryInput, idempotencyKey: string): Promise<PostedEntry>;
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
export type DoorOutcome = "READ" | "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXPIRED" | "COMMITTED" | "HANDED_OVER" | "SIGNED" | "CONFIRMED" | "RECONCILED" | "ATTACHED" | "MAPPING_SHOWN" | "MAPPING_CONFIRMED";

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

export type ExceptionReason = "break" | "new_vendor" | "over_limit" | "rule_not_batchable";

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
  preparedBy: string;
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
  propose(caller: Caller, req: { entry: EntryInput; idempotencyKey: string }): Promise<DoorResult<Proposal>>;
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
  /** Shows three known balances (cash, receivables, payables) as the export's mapping reads them. */
  mappingCheck(caller: Caller, req: { clientId: string; month: string }): Promise<DoorResult<MappingCheck>>;
  /** The reviewer ticks that each of the three balances reads correctly. A changed mapping must be ticked again. */
  confirmMapping(caller: Caller, req: { clientId: string; month: string; mappingFingerprint: string; ticked: Record<string, Decimal> }): Promise<DoorResult<{ mappingFingerprint: string }>>;
  /** The reviewer confirms that a supplied export is the client's books as of its date. */
  confirmSource(caller: Caller, req: { clientId: string; month: string; fingerprint: string }): Promise<DoorResult<{ fingerprint: string }>>;
  /** Keeps a document (a receipt, a bill) as evidence for the client. Returns its ID. */
  attachDocument(caller: Caller, req: { clientId: string; doc: DocumentInput }): Promise<DoorResult<{ documentId: string }>>;
  signWorkpaper(caller: Caller, req: { workpaperId: string }): Promise<DoorResult<{ workpaperId: string; signedBy: string }>>;
}
