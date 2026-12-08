// The contract every foundation's worker meets, so one test suite runs on all three.
// Step 16 spec: venture/product/spec.md.

export type Foundation = "pi" | "sdk" | "managed";

export interface AskInput {
  text: string;
  /** The caller's key for this message. The same key twice is one message, not two. */
  requestId: string;
}

export interface WorkerReply {
  requestId: string;
  status: "done" | "unanswered";
  answer: string; // empty when unanswered
  /** Why there is no answer, when status is "unanswered" (for example "interrupted"). */
  reason?: string;
}

export interface RunRecord {
  /** Every time get_spend actually ran in this conversation, across restarts, with its arguments. */
  toolRuns: Array<{ category: string; month: string }>;
  /** How many final answers the conversation has. */
  answers: number;
}

/**
 * Test-only: the recorded model answers a worker replays instead of calling a model.
 * A script maps each user message to the model turns that answer it. A worker keeps
 * its script in durable storage, so it survives a kill.
 */
export type RecordedScript = Record<string, RecordedTurn[]>;

export interface RecordedTurn {
  toolCall?: { name: "get_spend"; args: { category: string; month: string } };
  text?: string;
}

export interface FoundationWorker {
  /** Test-only: replay these recorded model turns instead of calling a model. */
  useRecording(script: RecordedScript): Promise<void>;
  /** Test-only: stop after the tool has answered and before the final reply, until released or killed. */
  holdAfterTool(on: boolean): Promise<void>;
  ask(input: AskInput): Promise<WorkerReply>;
  /** The reply to a message sent earlier, waiting for it if it is still running. */
  result(requestId: string): Promise<WorkerReply>;
  record(): Promise<RunRecord>;
}

export class NotBuiltYet extends Error {
  constructor(what: string) {
    super(`${what} is not built yet (step 16: tests first, code after)`);
    this.name = "NotBuiltYet";
  }
}
