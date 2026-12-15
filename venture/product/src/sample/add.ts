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
    const out = await records.tx<string>(firmId, async (q) => {
      const r = await q("SELECT add_sample_client($1, $2::jsonb, $3::jsonb) AS out", [userId, JSON.stringify(s.rows), JSON.stringify(s.settings)]);
      return String(r[0]?.out);
    });
    return { ok: true, added: out === "added", clientId: SAMPLE_CLIENT_ID, month: s.month };
  } catch (e) {
    const m = String((e as Error).message);
    if (m.includes("SAMPLE_NOT_ADMIN")) return { ok: false, reason: "not_admin", message: "Only the firm's owner or an admin can add the sample client." };
    if (m.includes("SAMPLE_NO_FIRM")) return { ok: false, reason: "no_firm", message: "No firm is set for this request, so no sample client was added." };
    return { ok: false, reason: "failed", message: "The sample client could not be added. Nothing was changed." };
  }
}

// Assumed by Claude:
// - A refusal's database text is never shown to the person; each reason has its own true sentence.
