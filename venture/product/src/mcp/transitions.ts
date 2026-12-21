// Step 23: the firm's month changes, read from the case file in the firm's own transaction (forced row-level
// security), oldest first, after a position. Events are made from these rows and from nothing else.
import type { RecordsSql } from "../dsor/records/postgres-store";
import type { MatterState } from "../month/contract";
import type { Position, Transition } from "./events";

export function transitionsOver(records: Pick<RecordsSql, "tx">, firmId: string) {
  return async (after: Position | null, limit: number): Promise<Transition[]> => {
    const p = after ?? { at: new Date(0).toISOString(), matterId: "", step: 0 };
    const rows = await records.tx(firmId, (q) =>
      q(
        `SELECT t.matter_id, t.step, t.to_state, t.at, m.client_id, m.month, m.workflow_id
           FROM matter_transitions t JOIN matters m ON m.firm_id = t.firm_id AND m.matter_id = t.matter_id
          WHERE (t.at, t.matter_id, t.step) > ($1::timestamptz, $2, $3)
          ORDER BY t.at, t.matter_id, t.step
          LIMIT $4`,
        [p.at, p.matterId, p.step, Math.max(1, Math.min(limit, 500))],
      ),
    );
    return rows.map((r) => ({
      matterId: String(r.matter_id),
      step: Number(r.step),
      toState: String(r.to_state) as MatterState,
      at: new Date(r.at as string).toISOString(),
      clientId: String(r.client_id),
      month: String(r.month),
      workflowId: String(r.workflow_id),
    }));
  };
}

// Assumed by Claude:
// - Two changes at the same instant are ordered by matter and step, so a position never skips one of them.

/** Step 29: the firm's newest month change, where a new close.ready address starts listening. Null before the first. */
export function newestOver(records: Pick<RecordsSql, "tx">) {
  return async (firmId: string): Promise<Position | null> => {
    const [r] = await records.tx(firmId, (q) => q("SELECT at, matter_id, step FROM matter_transitions WHERE firm_id = $1 ORDER BY at DESC, matter_id DESC, step DESC LIMIT 1", [firmId]));
    return r ? { at: new Date(r.at as string).toISOString(), matterId: String(r.matter_id), step: Number(r.step) } : null;
  };
}
