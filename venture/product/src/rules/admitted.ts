// The rules the door admits, taken from the rulebook's build and from nowhere else.
import type { AdmittedRules } from "../dsor/types";
import { BUILD } from "./admitted.generated";

/** A numbered sub-rule (D2.1.2) belongs to its document (D2.1). */
export const documentOf = (ruleId: string): string => ruleId.split(".").slice(0, 2).join(".");

/**
 * Entries under these rules may ride in the batch approval; every other rule's entry gets its own.
 * This list is the spec's (spec.md, Approvals), not the rulebook's: the rulebook has no document
 * on it yet, so the expert has not approved it. Until one is admitted, anything not listed here
 * waits for its own approval, which is the safe side.
 */
const BATCH_ELIGIBLE = ["C2.1", "C2.4"];

export function admittedRules(): AdmittedRules {
  const admitted = new Set<string>(BUILD.documents.map((d) => d.id));
  return { version: BUILD.buildId, admitted, batchEligible: new Set(BATCH_ELIGIBLE.filter((id) => admitted.has(documentOf(id)))) };
}
