// The close worker's test surface: one Durable Object per conversation, on Pi Durable.
// Step 18, stage 3 (tests first): the interface the hard tests are written against.
// The worker itself is built at stage 5; if Pi's API forces a different shape there,
// this file and test/hard.test.ts change together and the change is shown.
import type { Asked } from "../privacy/chat";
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
  /** Stands in for the signed-in reviewer. Since step 20 (C+) the chat follows no link; kept for the month's own tests. */
  signedInReviewer: Caller;
  /** Entries already prepared for the month. */
  prepared: EntryInput[];
  /**
   * Test-only: the month is proved when the conversation is loaded, as the month's Workflow would
   * have done it (step 20, C+: the chat no longer proves). Absent: nothing is proved.
   */
  proved?: boolean;
}

/** Recorded model answers for the close worker's tests: for each message, the steps the model takes. */
export type CloseScript = Record<string, Array<{ toolCall: { name: string; args: Record<string, unknown> } } | { text: string }>>;

export interface CloseReply {
  /** "waiting_approval" means nothing is running: the worker is parked until a link is followed or expires. */
  status: "done" | "waiting_approval" | "outcome_unknown" | "stopped";
  answer: string;
  /** The signed link for the reviewer, when the worker is waiting. */
  approvalLink?: string;
  /** The signed link for signing the proved balances, when the month waits for that. */
  signLink?: string;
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
  /** Test-only: moves the worker's clock. */
  setClock(epochMs: number): Promise<void>;
  /** Live runs only: loads a made-up firm and client and a real model. Refused unless LIVE_RUNS is on. */
  setUpLive(world: DevWorld, model: string): Promise<{ ok: true } | { ok: false; reason: string }>;
  /** Tokens of every model call in this conversation. */
  usage(): Promise<{ model: string | undefined; calls: number; input: number; output: number; cacheRead: number; cacheWrite: number; records: "postgres" | "stand-in"; db: { transactions: number; queries: number; ms: number; connections?: number } }>;
  ask(input: { text: string; requestId: string }): Promise<CloseReply>;
  /**
   * The chat as a signed-in person (step 20): the person comes from the tenant module. The first
   * person to speak owns the conversation; anyone else is refused and nothing runs.
   */
  askAs(person: Caller, input: Asked): Promise<CloseReply>;
  /** Test-only: stands in for the evidence store. */
  keepFile(key: string, bytes: Uint8Array): Promise<void>;
  /** Adds a kept file to the client's documents through the door, as the member (step 20 review fix). */
  receiveDocument(person: Caller, clientId: string, doc: { name: string; mediaType: string; sha256: string }): Promise<{ ok: true } | { ok: false; message: string }>;
  /**
   * Asked by a month's Workflow: the same worker, over the records and books the firm's coordinator
   * keeps, with only the tools that read and draft. Returns what it said. The same request ID again
   * returns the same answer.
   */
  askForMonth(key: MonthKey, input: { text: string; requestId: string }): Promise<string>;
  // followLink, reconcile and holdAfterPost left on 14 December 2026 (step 20, C+): links, posts and
  // their reconciliation are the month's Workflow's, through the firm's coordinator.
  record(): Promise<CloseRecord>;
}
