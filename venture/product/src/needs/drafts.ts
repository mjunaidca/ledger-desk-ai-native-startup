// Step 22: a half-finished review survives. A reviewer's "Looks right" and "Question it" marks on the month screen,
// kept for the firm and the person the session names. Marks are a reviewer's notes to themself: they approve,
// post and sign nothing, and the approval page asks again for every decision.

export type Mark = "ok" | "q";
export type Marks = Record<string, Mark>;

export interface DraftStore {
  get(firmId: string, userId: string, clientId: string, month: string): Promise<Marks>;
  /** Applies only the marks given (null clears one) to what is kept, in one step, and keeps only entries that wait. */
  change(firmId: string, userId: string, clientId: string, month: string, change: Record<string, Mark | null>, waiting: string[]): Promise<Marks>;
}

/** The storage key inside the firm's own coordinator (`firm:<firmId>`): the person, the client and the month. */
export const draftKey = (userId: string, clientId: string, month: string) => `draft:${JSON.stringify([userId, clientId, month])}`;

/** Only marks for entries that wait now, and at most as many as wait. */
export function keepable(marks: Record<string, unknown>, waiting: string[]): Marks {
  const out: Marks = {};
  for (const id of waiting) if (marks[id] === "ok" || marks[id] === "q") out[id] = marks[id];
  return out;
}

/** The marks after a change: the change applied to what was kept, then only entries that wait. */
export function applyChange(kept: Marks, change: Record<string, Mark | null>, waiting: string[]): Marks {
  const next: Record<string, unknown> = { ...kept };
  for (const [id, m] of Object.entries(change)) if (m === null) delete next[id]; else next[id] = m;
  return keepable(next, waiting);
}

export function memoryDrafts(): DraftStore {
  const kept = new Map<string, Marks>();
  return {
    get: async (firmId, userId, clientId, month) => ({ ...(kept.get(`${firmId} ${draftKey(userId, clientId, month)}`) ?? {}) }),
    change: async (firmId, userId, clientId, month, change, waiting) => {
      const k = `${firmId} ${draftKey(userId, clientId, month)}`;
      const next = applyChange(kept.get(k) ?? {}, change, waiting);
      kept.set(k, next);
      return { ...next };
    },
  };
}

// Assumed by Claude:
// - The step names a Durable Object per firm and person (org:<orgId>:user:<userId>). Ledger Desk keeps the marks in
//   the firm's existing coordinator object under the person's key instead, because a new Durable Object class needs a
//   remote migration that waits for the founder's approval. The firm still comes only from the object's own name.
