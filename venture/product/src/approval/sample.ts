// The sample of a batch shown to the reviewer before a batch approval (spec case 10).
// A wrong category whose totals still agree passes the batch: that is measured, not prevented.
// Step 18, stage 3 (tests first): a stub. Nothing here works yet.
import { NotBuiltYet } from "../contract";
import type { DoorStore } from "../dsor/store";
import type { Proposal } from "../dsor/types";

/**
 * Picks the batch entries a reviewer is shown. The pick depends only on the month's
 * proposals, so the same batch always shows the same sample and it can be checked later.
 */
export async function batchSample(_store: DoorStore, _req: { clientId: string; month: string; size: number }): Promise<Proposal[]> {
  throw new NotBuiltYet("batchSample");
}
