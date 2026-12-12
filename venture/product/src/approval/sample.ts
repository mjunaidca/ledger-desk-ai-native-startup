// The sample of a batch shown to the reviewer before a batch approval (spec case 10).
// A wrong category whose totals still agree passes the batch: that is measured, not prevented.
import type { DoorStore } from "../dsor/store";
import type { Proposal } from "../dsor/types";

/**
 * Picks the batch entries a reviewer is shown. The pick depends only on the entries' own
 * fingerprints, so the same batch always shows the same sample and it can be checked later,
 * and the preparer cannot choose which entries are seen.
 */
export async function batchSample(store: DoorStore, req: { firmId: string; clientId: string; month: string; size: number }): Promise<Proposal[]> {
  const batch = (await store.proposalsFor(req.firmId, req.clientId, req.month)).filter((p) => p.lane === "batch");
  return batch.sort((a, b) => (a.payloadHash < b.payloadHash ? -1 : a.payloadHash > b.payloadHash ? 1 : 0)).slice(0, Math.max(0, req.size));
}
