// The door's own records: members, assignments, proposals, approvals, decisions, intents, workpapers.
// Step 18, stage 3 (tests first): types and stubs only. Nothing here works yet.
import { NotBuiltYet } from "../contract";
import type { DecisionRecord, IntentRecord, Proposal, Role } from "./types";
import type { Workpaper } from "../prove/types";

export interface FirmSeed {
  firmId: string;
  /** The largest entry, in the firm's currency, that may ride in the batch approval. */
  exceptionLimit: string;
  members: Array<{ userId: string; role: Role; kind: "human" | "ai" }>;
  clients: Array<{ clientId: string; adapter: "fake" | "spreadsheet-export" | "native-neon"; knownVendors: string[] }>;
  assignments: Array<{ userId: string; clientId: string }>;
}

/**
 * What the door keeps. In tests it is in memory; in the product it is Neon with forced
 * row-level security. The door reads authority from here, never from the caller's claim.
 */
export interface DoorStore {
  seed(firm: FirmSeed): Promise<void>;
  // Read-only views for tests and for the audit screen. None of these can change a record.
  decisions(): Promise<DecisionRecord[]>;
  intents(): Promise<IntentRecord[]>;
  proposals(): Promise<Proposal[]>;
  workpapers(): Promise<Workpaper[]>;
  /** Test-only: tries to change a stored decision, as the app's own identity. Must be refused. */
  tamperWithDecision(decisionId: string): Promise<"refused" | "changed">;
  /** Test-only: from now on every write is refused, as if the evidence database were down. Reads still work. */
  failWrites(on: boolean): void;
}

/** An in-memory store for tests. */
export function memoryStore(): DoorStore {
  throw new NotBuiltYet("memoryStore");
}
