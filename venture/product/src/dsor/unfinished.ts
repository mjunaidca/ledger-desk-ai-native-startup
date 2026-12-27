// Step 45: a client's entries that are approved and not in the books yet, or whose outcome nobody knows. Read inside the firm's wall.
import type { RecordsConnection } from "../db/records-connection";
import type { AdapterName, EntryInput } from "./types";

export type Unfinished = "APPROVED" | "EXECUTING" | "OUTCOME_UNKNOWN";
export interface UnfinishedEntry { proposalId: string; clientId: string; month: string; state: Unfinished; entry: EntryInput }

export const unfinishedEntries = (records: Pick<RecordsConnection, "tx">, firmId: string, clientIds: readonly string[]): Promise<UnfinishedEntry[]> =>
  records.tx(firmId, async (q) =>
    (await q(
      `SELECT p.proposal_id, p.client_id, p.month, p.body -> 'entry' AS entry, t.to_state FROM door_proposals p
        CROSS JOIN LATERAL (SELECT to_state FROM door_transitions t WHERE t.proposal_id = p.proposal_id ORDER BY step DESC LIMIT 1) t
        WHERE p.firm_id = $1 AND p.client_id = ANY($2::text[]) AND t.to_state IN ('APPROVED', 'EXECUTING', 'OUTCOME_UNKNOWN') ORDER BY p.n`,
      [firmId, [...clientIds]],
    )).map((r) => ({ proposalId: String(r.proposal_id), clientId: String(r.client_id), month: String(r.month), state: r.to_state as Unfinished, entry: r.entry as EntryInput })));

/** The firm's clients whose own settings name these books. */
export const clientsOn = (records: Pick<RecordsConnection, "tx">, firmId: string, adapter: AdapterName): Promise<string[]> =>
  records.tx(firmId, async (q) => (await q("SELECT client_id FROM door_clients WHERE firm_id = $1 AND settings ->> 'adapter' = $2 ORDER BY client_id", [firmId, adapter])).map((r) => String(r.client_id)));

// Assumed by Claude: None.
