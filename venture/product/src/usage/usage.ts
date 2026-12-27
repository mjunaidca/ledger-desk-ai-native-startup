// Step 25: what a job is, what one model call costs, and the one log line every job writes through.
//
// A job is one unit of work started by one trigger: a month close (one Workflow), one chat turn with the worker, or
// one MCP tool call. It has one correlation ID, made at the trigger, that goes on every usage row and every log line
// of that job:
//   - a month close: monthJobId(key), worked out the same way by the Workflow, the coordinator and the month's worker;
//   - a chat turn: a new random ID the first time the worker sees the request (a repeat of the request is the same job);
//   - an MCP call: the random ID the connector has made for each call since step 21 (src/mcp/server.ts).
// Rows are written only by the firm's coordinator (src/month/coordinator.ts), which keeps them in its own storage and
// sends them on to Postgres (src/usage/postgres-usage.ts).
import { PRICES_PER_MTOK } from "../prices";
import type { MonthKey } from "../month/contract";
import { workflowIdFor } from "../month/ids";
import type { Activity, DataClass } from "../platform/types";
import { SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID } from "../sample/template";

export type JobKind = "month_close" | "chat_turn" | "mcp_call";

/** One job, written when it starts. */
export interface JobRow {
  correlationId: string;
  kind: JobKind;
  /** Null when the job names no client (an MCP call that lists the person's clients). */
  clientId: string | null;
  month: string | null;
  /** The tool's name for an MCP call; null otherwise. */
  what: string | null;
  startedAt: string;
  /**
   * A month close only: started by a person at the firm (the chat, a button, the API), or by the system (the schedule,
   * a message from outside). Day 30 counts month two only when a person started it (the founder, 19 December 2026).
   * Absent on other jobs, and on months written before step 25's second part.
   */
  startedBy?: "person" | "system";
}

/** One model call as the worker measured it, before the firm's budget has counted it. */
export interface CallIn {
  /** The conversation's object and Pi's transcript entry: the same call twice is one row. */
  callId: string;
  correlationId: string;
  /** Making a document searchable (step 32) costs money but is no job of a person's: it has calls and no job row. */
  jobKind: JobKind | "document_ingest" | "dream";
  clientId: string | null;
  model: string;
  provider: string;
  tokensIn: number;
  tokensOut: number;
  cacheRead: number;
  cacheWrite: number;
  /** Millionths of the currency, as a whole number in text (bigint does not cross an RPC call as itself everywhere). */
  costMicros: string;
  currency: string;
  calledAt: string;
  /**
   * Step 29: which worker and version made it, for what kind of work, over what kind of data. The name and version are
   * required since 27 December 2026: 32 of December's calls had none, because the search left them out and nothing noticed.
   */
  worker: string;
  workerVersion: number;
  activity?: Activity;
  dataClass?: DataClass;
  /** The model that should have answered and why it did not, when this call was a fallback. */
  fallbackFrom?: string;
  fallbackReason?: string;
}

/** One model call as written: with the month the budget counted it in, and whether it was counted. */
export interface CallRow extends Omit<CallIn, "costMicros" | "worker" | "workerVersion"> {
  /** Absent on calls kept before 27 December 2026 that named none. They stay as they are. */
  worker?: string;
  workerVersion?: number;
  /** A decimal with six places, such as "0.004000". */
  cost: string;
  budgetMonth: string;
  /** False when the charge was refused because it would pass the budget. The money was spent either way. */
  counted: boolean;
}

/** An entry a job proposed, so a person's decision on it can be traced back to the job. */
export interface EntryLink {
  correlationId: string;
  proposalId: string;
  clientId: string;
  month: string;
  /**
   * When it was proposed, for Day 7 (the founder, 19 December 2026). Stamped by the firm's coordinator when it takes
   * the link: a worker or the connector sends it straight after the request that proposed it.
   */
  proposedAt?: string;
}

/** A job's outcome, once a person has decided every entry it proposed (src/usage/outcome.ts). */
export interface OutcomeRow {
  correlationId: string;
  clientId: string | null;
  outcome: "accepted" | "corrected";
  entries: number;
  correctedEntries: number;
  /** Minutes with two decimals, as text; null when no request or no decision is on record. */
  reviewMinutes: string | null;
  decidedAt: string;
  rule: string;
  key: string;
}

/**
 * A client month signed by the firm's reviewer, for activation (the founder's rule, 19 December 2026). Written only by
 * the firm's coordinator, from the case file's hand-over: a worker or the connector cannot send one.
 */
export interface MonthSignedRow {
  /** The month's own job. */
  correlationId: string;
  clientId: string;
  month: string;
  signedAt: string;
  /** "Signed with N open items": a month signed with open items is signed. Null when the month stopped between the signature and its hand-over, which counts them (the founder's row 8, 19 December 2026). */
  openItems: number | null;
  /** Signed by a self-confirmed reviewer (step 24): it counts. */
  selfConfirmed: boolean;
  /** One of the made-up sample clients: kept, never counted as a client's month. */
  sample: boolean;
}

/** What a worker or the connector hands the coordinator. */
export interface UsageIn {
  jobs: JobRow[];
  calls: CallIn[];
  entries: EntryLink[];
}
/** What goes to Postgres. */
export interface UsageBatch {
  jobs: JobRow[];
  calls: CallRow[];
  entries: EntryLink[];
  outcomes: OutcomeRow[];
  signed: MonthSignedRow[];
}

/** The made-up sample clients a firm can add to try the product (src/sample/template.ts). Their months are not a client's. */
export function isSampleClient(clientId: string): boolean {
  return clientId === SAMPLE_CLIENT_ID || clientId === SAMPLE_WORK_CLIENT_ID;
}

// ----- cost -----

/**
 * What one call cost at list price, in millionths of a dollar, rounded up. Worked out in whole billionths per token,
 * so nothing is ever a float: the cheapest recorded rate ($0.01 per million tokens) is 10 billionths per token.
 */
export function costMicros(model: string, t: { input: number; output: number; cacheRead: number; cacheWrite: number }): bigint {
  const p = PRICES_PER_MTOK[model];
  if (!p) throw new Error(`no price recorded for ${model}`);
  const perToken = (usdPerMillion: number) => BigInt(Math.round(usdPerMillion * 1000));
  const tokens = (n: number) => {
    if (!Number.isSafeInteger(n) || n < 0) throw new Error("A token count must be a whole number, never below zero.");
    return BigInt(n);
  };
  const nano = tokens(t.input) * perToken(p.input) + tokens(t.output) * perToken(p.output) + tokens(t.cacheRead) * perToken(p.cacheRead) + tokens(t.cacheWrite) * perToken(p.cacheWrite);
  return (nano + 999n) / 1000n;
}

/** Millionths as a decimal with six places, such as 4000n as "0.004000". */
export function microsToDecimal(micros: bigint): string {
  if (micros < 0n) throw new Error("A cost is never below zero.");
  return `${micros / 1_000_000n}.${(micros % 1_000_000n).toString().padStart(6, "0")}`;
}

// ----- the month's job -----

/**
 * The correlation ID of one client's month close: the same wherever it is worked out, and naming neither the firm
 * nor the client, so it can stand on a log line. The month's usage_jobs row says which month it is.
 */
export async function monthJobId(key: MonthKey): Promise<string> {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`ledger-desk/month-job/${workflowIdFor(key)}`)));
  return `month-${[...bytes.slice(0, 16)].map((b) => b.toString(16).padStart(2, "0")).join("")}`;
}

// ----- the log line -----

type LogValue = string | number | boolean | null;
/**
 * Every log line a job writes goes through here, so it always carries the job's correlation ID. Like the connector's
 * line since step 21, it says what happened and never what was asked or answered.
 */
export function logJob(correlation: string, line: Record<string, LogValue>, level: "log" | "warn" = "log"): void {
  const text = JSON.stringify({ ...line, correlation });
  if (level === "warn") console.warn(text);
  else console.log(text);
}

// Assumed by Claude:
// - Every price in src/prices.ts is a whole number of thousandths of a dollar per million tokens (true of all eight
//   today), so Math.round(price * 1000) is exact. A price finer than that would need this to change.
// - Rounding each call up to the next millionth (rather than the conversation's total, as before step 25) can add at
//   most one millionth of a dollar per call. It never counts less than was spent.
// - A hash of the Workflow's ID is opaque enough for our own logs; it is not a secret.
// - The sample clients are known only by their two fixed IDs; a real client given one of those IDs would be taken for
//   a sample (the sample's IDs are made by the product, not chosen by a firm).
