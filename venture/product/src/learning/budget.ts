// Step 44: what learning may cost, and when it stops. The numbers are the founder's, kept per firm in learning_settings; with none
// set, nothing is spent. Every model call for learning reserves its most first, so two at the same moment can't both take the
// last of the budget. Going back to an earlier release, taking a lesson back and reporting an error never ask this.
import type { RecordsConnection } from "../db/records-connection";
import type { BooksRef } from "../dsor/types";

type Sql = Pick<RecordsConnection, "tx">;
export type MayDream = "yes" | "no settings" | "budget spent" | "nothing passing";

export interface LearningBudget {
  /** False: the call would pass the firm's budget for the month, or the firm has none. */
  reserve(firmId: string, callId: string, micros: bigint): Promise<boolean>;
  settle(firmId: string, callId: string, micros: bigint): Promise<void>;
}
export const learningBudget = (sql: Sql): LearningBudget => ({
  reserve: (firmId, callId, micros) => sql.tx<boolean>(firmId, async (q) => (await q("SELECT learning_reserve($1, $2) AS ok", [callId, micros.toString()]))[0]!.ok === true),
  settle: (firmId, callId, micros) => sql.tx<void>(firmId, async (q) => void (await q("SELECT learning_settle($1, $2)", [callId, micros.toString()]))),
});

/** Whether Ledger Desk switched learning on for this firm: its numbers are set, and it was not switched off since (off-switch.sql). Otherwise nothing of the firm is collected, proposed or tried. */
export const learningOn = (sql: Sql, firmId: string) => sql.tx<boolean>(firmId, async (q) => (await q("SELECT EXISTS (SELECT 1 FROM learning_settings WHERE firm_id = $1) AND NOT learning_off() AS yes", [firmId]))[0]!.yes === true);

/** Whether the firm may dream now, or which stop rule holds. */
export const mayDreamNow = (sql: Sql, firmId: string) => sql.tx<MayDream>(firmId, async (q) => (await q("SELECT learning_may_dream() AS said"))[0]!.said as MayDream);

/** Whether a month of this client ended since its last paid dream. Without one, a dream would read the same evidence again. */
export const somethingNew = (sql: Pick<RecordsConnection, "ledger">, books: BooksRef) =>
  sql.ledger.tx(books, async (q) =>
    (await q("SELECT EXISTS (SELECT 1 FROM experience e WHERE e.outcome = 'finished' AND e.written_at > coalesce((SELECT max(d.at) FROM dreams d WHERE d.model IS NOT NULL), '-infinity')) AS yes"))[0]!.yes === true);

// Assumed by Claude:
// - A call that fails or never answers keeps its whole reservation, because it may have been charged.
