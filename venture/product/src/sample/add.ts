// The sample client button (step 22). The firm comes from the transaction the caller opened for the
// signed-in person's firm; the person is the signed-in user. Neither is ever taken from the model.
import type { RecordsSql } from "../dsor/records/postgres-store";
import { SAMPLE_CLIENT_ID, sampleClient } from "./template";

export type SampleResult =
  | { ok: true; added: boolean; clientId: string; month: string }
  | { ok: false; reason: "not_admin" | "no_firm" | "failed"; message: string };

export async function addSampleClient(records: RecordsSql, firmId: string, userId: string, now: Date): Promise<SampleResult> {
  const s = sampleClient(now);
  try {
    const month = await records.tx<string | null>(firmId, async (q) => {
      // Step 24 (F-08): the person is set on the transaction, like the firm, and never passed as an argument.
      await q("SELECT set_config('app.user_id', $1, true)", [userId]);
      const r = await q("SELECT add_sample_client($1::jsonb, $2::jsonb) AS out", [JSON.stringify(s.rows), JSON.stringify(s.settings)]);
      // Null: it was added just now. Otherwise it was there, with the month it was made for.
      return String(r[0]?.out) === "added" ? null : ((await monthIn(q, firmId)) ?? s.month);
    });
    return { ok: true, added: month === null, clientId: SAMPLE_CLIENT_ID, month: month ?? s.month };
  } catch (e) {
    const m = String((e as Error).message);
    if (m.includes("SAMPLE_NOT_ADMIN")) return { ok: false, reason: "not_admin", message: "Only the firm's owner or an admin can add the sample client." };
    if (m.includes("SAMPLE_NO_FIRM")) return { ok: false, reason: "no_firm", message: "No firm is set for this request, so no sample client was added." };
    return { ok: false, reason: "failed", message: "The sample client could not be added. Nothing was changed." };
  }
}

type Query = Parameters<Parameters<RecordsSql["tx"]>[1]>[0];
async function monthIn(q: Query, firmId: string): Promise<string | null> {
  await q("SELECT set_config('app.client_id', $1, true)", [SAMPLE_CLIENT_ID]);
  const r = await q("SELECT max(month) AS month FROM ledger_periods WHERE firm_id = $1 AND client_id = $2", [firmId, SAMPLE_CLIENT_ID]);
  return r[0]?.month ? String(r[0].month) : null;
}
/** The month this firm's sample books are for: the one before the day the button was pressed, whatever today is (step 24, F-16). */
export const sampleMonth = (records: RecordsSql, firmId: string): Promise<string | null> => records.tx<string | null>(firmId, (q) => monthIn(q, firmId));

// Assumed by Claude:
// - A refusal's database text is never shown to the person; each reason has its own true sentence.
