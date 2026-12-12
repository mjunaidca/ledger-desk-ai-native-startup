// The close worker's test surface: one Durable Object per conversation, on Pi Durable.
// Step 18, stage 3 (tests first): the interface the hard tests are written against.
// The worker itself is built at stage 5; if Pi's API forces a different shape there,
// this file and test/hard.test.ts change together and the change is shown.
import type { PostedEntry, ProposalState } from "../dsor/types";

/** Recorded model answers for the close worker's tests: for each message, the steps the model takes. */
export type CloseScript = Record<string, Array<{ toolCall: { name: string; args: Record<string, unknown> } } | { text: string }>>;

export interface CloseReply {
  /** "waiting_approval" means nothing is running: the worker is parked until a link is followed or expires. */
  status: "done" | "waiting_approval" | "outcome_unknown" | "stopped";
  answer: string;
  /** The signed link for the reviewer, when the worker is waiting. */
  approvalLink?: string;
}

export interface CloseRecord {
  /** Entries that actually landed in the made-up books. */
  posted: PostedEntry[];
  proposals: Array<{ id: string; state: ProposalState }>;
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
  setUp(script: CloseScript): Promise<void>;
  /** Test-only: the next post lands in the books, then the object stops before saving the outcome. */
  holdAfterPost(): Promise<void>;
  /** Test-only: moves the worker's clock. */
  setClock(epochMs: number): Promise<void>;
  ask(input: { text: string; requestId: string }): Promise<CloseReply>;
  /** What the approval link's route does when the reviewer follows it. */
  followLink(token: string, decision: "approve" | "reject"): Promise<{ ok: boolean; reason?: string }>;
  /** What the reconciliation job does: reads the books to settle an unknown outcome. */
  reconcile(): Promise<void>;
  record(): Promise<CloseRecord>;
}
