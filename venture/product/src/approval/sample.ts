// What the reviewer reads before a batch approval (spec case 10; review contract, section 4; the founder's choice of
// 13 December 2026): every entry whose vendor was under another category last time, and a sample of the others.
// A wrong category outside both still passes the batch: that is measured, not prevented.
import type { DoorStore } from "../dsor/store";
import type { Proposal } from "../dsor/types";

/** Review contract, section 4: 10% of the ordinary entries, at least 20, or all of them when there are fewer. */
export const sampleSize = (ordinary: number): number => Math.min(ordinary, Math.max(20, Math.ceil(ordinary / 10)));

export interface ReviewList {
  /** Always read. They take no place in the sample. */
  changed: Proposal[];
  sample: Proposal[];
  /** In the batch, and on neither list. */
  rest: Proposal[];
}

/**
 * The pick depends only on the entries' own fingerprints, so the same batch always shows the same
 * sample and it can be checked later, and the preparer cannot choose which entries are seen.
 */
export function reviewList(batch: Proposal[], size?: number): ReviewList {
  const others = batch.filter((p) => !p.categoryChange).sort((a, b) => (a.payloadHash < b.payloadHash ? -1 : a.payloadHash > b.payloadHash ? 1 : 0));
  const n = Math.max(0, size ?? sampleSize(others.length));
  return { changed: batch.filter((p) => p.categoryChange), sample: others.slice(0, n), rest: others.slice(n) };
}

/** The sample of a month's batch as it waits now. Entries decided before are not in it. */
export async function batchSample(store: DoorStore, req: { firmId: string; clientId: string; month: string; size?: number }): Promise<Proposal[]> {
  const waiting = (await store.proposalsFor(req.firmId, req.clientId, req.month)).filter((p) => p.lane === "batch" && p.state === "PENDING_APPROVAL");
  return reviewList(waiting, req.size).sample;
}
