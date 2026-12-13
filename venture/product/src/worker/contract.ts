// The close worker's test surface: one Durable Object per conversation, on Pi Durable.
// Step 18, stage 3 (tests first): the interface the hard tests are written against.
// The worker itself is built at stage 5; if Pi's API forces a different shape there,
// this file and test/hard.test.ts change together and the change is shown.
import type { BooksSeed, ExportFile } from "../dsor/adapters";
import type { FirmSeed } from "../dsor/store";
import type { Caller, EntryInput, PostedEntry, ProposalState } from "../dsor/types";
import type { MonthKey } from "../month/contract";
import type { SourceDocument } from "../prove/types";

/** Test-only: the made-up firm, client and month a conversation is loaded with, until sign-in and Neon exist. */
export interface DevWorld {
  firm: FirmSeed;
  books: BooksSeed;
  /** The export files of a client whose books are a spreadsheet. Until files are kept in storage, they are loaded here. */
  exports?: ExportFile[];
  documents: SourceDocument[];
  linkSecret: string;
  /** Who the conversation acts as: the client's AI service identity. */
  conversationCaller: Caller;
  /** Who follows approval links and runs reconciliation: stands in for the signed-in reviewer. */
  signedInReviewer: Caller;
  /** Entries already prepared for the month. */
  prepared: EntryInput[];
}

/** Recorded model answers for the close worker's tests: for each message, the steps the model takes. */
export type CloseScript = Record<string, Array<{ toolCall: { name: string; args: Record<string, unknown> } } | { text: string }>>;

export interface CloseReply {
  /** "waiting_approval" means nothing is running: the worker is parked until a link is followed or expires. */
  status: "done" | "waiting_approval" | "outcome_unknown" | "stopped";
  answer: string;
  /** The signed link for the reviewer, when the worker is waiting. */
  approvalLink?: string;
  /** One signed link for each exception waiting for its own decision. */
  exceptionLinks?: Array<{ proposalId: string; link: string }>;
}

export interface CloseRecord {
  /** Entries that actually landed in the made-up books. */
  posted: PostedEntry[];
  proposals: Array<{ id: string; state: ProposalState; /** The accounts the entry's lines touch. */ accounts: string[] }>;
  /** Tool calls that ran, by name, in order. */
  toolRuns: string[];
  answers: number;
  /** True while a model turn or a tool is running. False while parked. */
  running: boolean;
  /** The time the object's alarm is set for, in epoch milliseconds, or null. */
  alarmAt: number | null;
}

export interface CloseWorker {
  /** Test-only: loads the made-up firm and client, and the recorded model answers. */
  setUp(script: CloseScript, world: DevWorld): Promise<void>;
  /** Test-only: the next post lands in the books, then the object stops before saving the outcome. */
  holdAfterPost(): Promise<void>;
  /** Test-only: moves the worker's clock. */
  setClock(epochMs: number): Promise<void>;
  /** Live runs only: loads a made-up firm and client and a real model. Refused unless LIVE_RUNS is on. */
  setUpLive(world: DevWorld, model: string): Promise<{ ok: true } | { ok: false; reason: string }>;
  /** Tokens of every model call in this conversation. */
  usage(): Promise<{ model: string | undefined; calls: number; input: number; output: number; cacheRead: number; cacheWrite: number; records: "postgres" | "stand-in"; db: { transactions: number; queries: number; ms: number; connections?: number } }>;
  ask(input: { text: string; requestId: string }): Promise<CloseReply>;
  /**
   * Asked by a month's Workflow: the same worker, over the records and books the firm's coordinator
   * keeps, with only the tools that read and draft. Returns what it said. The same request ID again
   * returns the same answer.
   */
  askForMonth(key: MonthKey, input: { text: string; requestId: string }): Promise<string>;
  /** What the approval link's route does when the reviewer follows it. */
  followLink(token: string, decision: "approve" | "reject"): Promise<{ ok: boolean; reason?: string }>;
  /** What the reconciliation job does: reads the books to settle an unknown outcome. */
  reconcile(): Promise<void>;
  record(): Promise<CloseRecord>;
}
