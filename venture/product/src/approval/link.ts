// A signed, expiring approval link. Step 18, stage 3 (tests first): stubs. Nothing here works yet.
// The 10 December experiment (step 18 evidence, approval-spike) showed the mechanism on Pi 1.8.
import { NotBuiltYet } from "../contract";

export interface LinkClaims {
  /** The one reviewer this link is for. */
  reviewerId: string;
  firmId: string;
  clientId: string;
  month: string;
  /** What the link approves: one exception, or the month's batch. */
  target: { kind: "exception"; proposalId: string } | { kind: "batch" };
  /** The payload hash, or for a batch the hash over every proposal hash, that the link is bound to. */
  payloadHash: string;
  /** When the link stops working, as epoch milliseconds. */
  expiresAt: number;
}

export async function signLink(_claims: LinkClaims, _secret: string): Promise<string> {
  throw new NotBuiltYet("signLink");
}

export type LinkCheck = { ok: true; claims: LinkClaims } | { ok: false; reason: "bad_signature" | "expired" | "malformed" };

export async function verifyLink(_token: string, _secret: string, _nowMs: number): Promise<LinkCheck> {
  throw new NotBuiltYet("verifyLink");
}
