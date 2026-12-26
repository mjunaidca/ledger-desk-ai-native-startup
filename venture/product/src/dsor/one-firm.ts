// Step 45: one outside company (a QuickBooks company, say) serves one client of one firm at a time. The founder's
// decision of 25 December 2026. The row that says who holds a company is found by the company alone, across every firm,
// so the database settles it, also when two firms ask at the same moment (src/dsor/one-firm.sql).

export type Taken = "ours" | "other_client" | "other_firm";

export interface CompanyClaims {
  /** Holds the company for this client, or says who has it. Asking again for what this client already holds is "ours". */
  take(firmId: string, clientId: string, company: string, madeBy: string): Promise<Taken>;
  /** Frees what this client holds at this provider, except one company if it is named. */
  giveBack(firmId: string, clientId: string, provider: string, except?: string): Promise<void>;
}

/** The claims in Postgres, inside the firm's wall. A company is written as `provider:fingerprint`. */
export function postgresClaims(tx: <T>(firmId: string, fn: (q: (t: string, p?: unknown[]) => Promise<Array<Record<string, unknown>>>) => Promise<T>) => Promise<T>): CompanyClaims {
  return {
    take: (firmId, clientId, company, madeBy) => tx(firmId, async (q) => {
      // Another transaction that is taking the same company is waited for here, and its row then counts.
      await q("INSERT INTO door_company_claims (company, firm_id, client_id, made_by) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING", [company, firmId, clientId, madeBy]);
      // The firm's wall hides another firm's row, so a company that is held and can't be seen is another firm's.
      const holder = (await q("SELECT client_id FROM door_company_claims WHERE company = $1", [company]))[0];
      return !holder ? "other_firm" : holder.client_id === clientId ? "ours" : "other_client";
    }),
    giveBack: (firmId, clientId, provider, except) => tx(firmId, async (q) => void (await q("DELETE FROM door_company_claims WHERE client_id = $1 AND split_part(company, ':', 1) = $2 AND company IS DISTINCT FROM $3", [clientId, provider, except ?? null]))),
  };
}

// Assumed by Claude:
// - If the firm that holds a company gives it back between the two statements of take(), the answer is still "other firm". Trying again a moment later works.
