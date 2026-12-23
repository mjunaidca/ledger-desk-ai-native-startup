// Step 35: what the restore drill compares (scripts/restore-drill.sh). It reads and never writes: every query runs in a
// read-only transaction. The picture holds table names, row counts and short fingerprints, never a row.
const nameOf = (r) => `"${r.s}"."${r.t}"`;

/** Every table's row count, and one month's rows as a count and a fingerprint for each table that holds any of them. */
export async function picture(client, matterId) {
  await client.query("BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY");
  try {
    // With this off, a login that a firm wall would hide rows from gets an error, not a smaller count.
    await client.query("SET LOCAL row_security = off");
    const cols = (await client.query(`SELECT c.table_schema AS s, c.table_name AS t, array_agg(c.column_name::text) AS has FROM information_schema.columns c JOIN information_schema.tables x USING (table_schema, table_name)
      WHERE x.table_type = 'BASE TABLE' AND c.table_schema NOT IN ('pg_catalog', 'information_schema') AND c.table_schema NOT LIKE 'pg_%' AND c.table_schema NOT LIKE 'neon%' GROUP BY 1, 2 ORDER BY 1, 2`)).rows;
    const tables = {};
    for (const c of cols) tables[`${c.s}.${c.t}`] = Number((await client.query(`SELECT count(*)::bigint AS n FROM ${nameOf(c)}`)).rows[0].n);
    const at = matterId
      ? (await client.query("SELECT matter_id, firm_id, client_id, month FROM matters WHERE matter_id = $1", [matterId])).rows[0]
      : (await client.query("SELECT matter_id, firm_id, client_id, month FROM matters ORDER BY (state = 'finished') DESC, started_at DESC LIMIT 1")).rows[0];
    const month = {};
    if (at) for (const c of cols) {
      const by = c.has.includes("firm_id") && c.has.includes("matter_id") ? ["x.firm_id = $1 AND x.matter_id = $2", [at.firm_id, at.matter_id]]
        : ["firm_id", "client_id", "month"].every((k) => c.has.includes(k)) ? ["x.firm_id = $1 AND x.client_id = $2 AND x.month = $3", [at.firm_id, at.client_id, at.month]] : null;
      if (!by) continue;
      const r = (await client.query(`SELECT count(*)::bigint AS n, left(md5(coalesce(string_agg(x::text, E'\\n' ORDER BY x::text), '')), 12) AS f FROM ${nameOf(c)} x WHERE ${by[0]}`, by[1])).rows[0];
      if (Number(r.n) > 0) month[`${c.s}.${c.t}`] = `${r.n} rows, ${r.f}`;
    }
    return { matterId: at?.matter_id ?? null, tables, month };
  } finally {
    await client.query("ROLLBACK");
  }
}

/** What does not match, one line each. A month with no rows proves nothing, so it does not match either. */
export function compare(before, after) {
  const out = [];
  for (const t of new Set([...Object.keys(before.tables), ...Object.keys(after.tables)])) if (before.tables[t] !== after.tables[t]) out.push(`${t}: ${before.tables[t] ?? "no such table"} before, ${after.tables[t] ?? "no such table"} restored`);
  if (!before.matterId || Object.keys(before.month).length === 0) out.push("No month was found to compare.");
  for (const t of new Set([...Object.keys(before.month), ...Object.keys(after.month)])) if (before.month[t] !== after.month[t]) out.push(`the month in ${t}: ${before.month[t] ?? "nothing"} before, ${after.month[t] ?? "nothing"} restored`);
  return out;
}

// Assumed by Claude:
// - A month's rows are those with its matter, or with its firm, client and month. The door's entries that name only a proposal are covered by the row counts, not by the month's fingerprint.
