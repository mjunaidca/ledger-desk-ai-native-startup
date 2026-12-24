// Step 39: the shape of a served skill and of its approval, and the one rule for who may approve. The choice of which
// skills we serve is not made here.
import { may } from "../auth/roles";
import type { Caller } from "../dsor/types";

/** Who a skill is for. A client's skill is seen only by people assigned to that client, like everything about a client. */
export type SkillFor = { scope: "shared" } | { scope: "firm"; firmId: string } | { scope: "client"; firmId: string; clientId: string };

/** One version of one skill, as kept. `fingerprint` covers every file; an approval holds for that fingerprint only. */
export interface SkillVersion {
  for: SkillFor;
  name: string;
  version: number;
  files: Record<string, string>;
  fingerprint: string;
  /** The approval in the record, or null for a draft. */
  approved: { by: string; at: string; fingerprint: string } | null;
}

/** Reads the versions a request might serve. The server checks each one again, whatever this returns (src/skills/serve.ts). */
export interface SkillReader {
  versions(person: Caller): Promise<SkillVersion[]>;
}

export interface SkillApprovals {
  /** Keeps the decision and its line in the audit log together. Throws when it can't be kept, and then nothing was approved. */
  record(line: { firmId: string; actor: string; action: "approve_skill"; skill: string; version: number; fingerprint: string; allowed: boolean }): Promise<void>;
}

/** A firm's owner approves one version of the firm's own skill, by the fingerprint they were shown. Refusals are recorded too. */
export async function approveSkill(who: Caller, v: SkillVersion, shown: string, log: SkillApprovals): Promise<{ ok: true } | { ok: false; say: string }> {
  const no =
    v.for.scope === "shared" ? "Ledger Desk's own skill is approved by our expert, not by a firm."
    : who.kind !== "human" || who.firmId !== v.for.firmId || !may(who.roles, "manage_skills") ? "Only the firm's owner can approve the firm's skills. Nothing was approved."
    : shown !== v.fingerprint ? "This is not the text on your screen any more. Open the page again and read it. Nothing was approved."
    : null;
  await log.record({ firmId: who.firmId, actor: who.userId, action: "approve_skill", skill: v.name, version: v.version, fingerprint: shown, allowed: no === null });
  return no === null ? { ok: true } : { ok: false, say: no };
}

// Assumed by Claude:
// - A client's own rules make a skill for that client, not for the whole firm, because staff are walled to their clients.
// - A version is a whole number that only goes up. The Skills extension has no version field: AI apps notice a change by the files' fingerprints.
