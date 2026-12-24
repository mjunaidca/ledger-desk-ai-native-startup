// Step 37: the founder's answer to a dispute, as the database's owner, from the founder's own terminal. Never the Worker,
// whose role cannot write one. The credit itself follows at the next daily run (src/billing/run.ts). No imports from the
// rest of the product, as in src/usage/founder-marks.ts.
export interface OwnerClient {
  query(text: string, params?: unknown[]): Promise<{ rows: Array<Record<string, unknown>> }>;
}

export async function decideDispute(c: OwnerClient, firmId: string, clientId: string, month: string, upheld: boolean, answer: string): Promise<void> {
  if (![firmId, clientId].every((x) => /^[A-Za-z0-9_-]{1,64}$/.test(x)) || !/^\d{4}-\d{2}$/.test(month)) throw new Error("Give the firm's ID, the client's ID and the month as YYYY-MM.");
  const said = answer.trim();
  if (!upheld && !said) throw new Error("Say why the charge stands: the firm reads it on its billing page. Nothing was decided.");
  if (said.length > 1000) throw new Error("Keep the answer under 1,000 characters. Nothing was decided.");
  await c.query("BEGIN");
  try {
    await c.query("SELECT set_config('app.firm_id', $1, true)", [firmId]);
    const there = await c.query(
      `SELECT x.upheld FROM billing_disputes d LEFT JOIN billing_dispute_decisions x USING (firm_id, client_id, month)
        WHERE d.firm_id = $1 AND d.client_id = $2 AND d.month = $3`, [firmId, clientId, month]);
    if (!there.rows.length) throw new Error("There is no dispute about that month. Nothing was decided.");
    if (there.rows[0]!.upheld !== null) throw new Error("That dispute is already decided. Nothing was changed.");
    await c.query("INSERT INTO billing_dispute_decisions (firm_id, client_id, month, upheld, answer) VALUES ($1, $2, $3, $4, $5)", [firmId, clientId, month, upheld, said || null]);
    await c.query("COMMIT");
  } catch (e) {
    await c.query("ROLLBACK").catch(() => undefined);
    throw e;
  }
}
// Assumed by Claude: None.
