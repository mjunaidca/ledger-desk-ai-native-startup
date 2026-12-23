// Step 30: one row of each made-up firm in every table that has a firm column, for the tests that must cover every
// table (the cross-tenant suite and deletion). The database is a throwaway one: its checks and keys are removed first,
// so a row of any shape goes in, and the triggers are switched off while filling and back on after, unless asked.
type Q = (t: string, p?: unknown[]) => Promise<Array<Record<string, unknown>>>;

/** A value Postgres accepts for a column it requires. Only the firm column carries meaning. */
function valueFor(col: { name: string; type: string }, firm: string, n: number): string {
  if (col.name === "firm_id") return `'${firm}'`;
  if (col.name === "month" || col.name === "budget_month") return "'2026-11'";
  if (col.name === "currency") return "'USD'";
  const t = col.type;
  if (t.endsWith("[]")) return "'{}'";
  if (t === "uuid") return "gen_random_uuid()";
  if (/^(integer|bigint|smallint)$/.test(t)) return String(1000 + n);
  if (t.startsWith("numeric")) return "1";
  if (t === "boolean") return "false";
  if (t === "date") return "'2026-11-01'";
  if (t.startsWith("timestamp")) return "now()";
  if (t === "jsonb" || t === "json") return `'{"words": "Bluefin Marine owes 4471.18"}'`;
  // Step 32: an embedding, any 1,024 numbers.
  if (t.startsWith("vector")) return "array_fill(1::real, ARRAY[1024])::vector";
  if (t === "bytea") return "'\\x00'";
  return `'xt-${firm}-${col.name}-${n}'`;
}

export async function fillEveryTable(q: Q, firms: readonly string[], opts: { rows?: number; triggersOnAfter?: boolean } = {}): Promise<string[]> {
  const tables = (await q(`SELECT c.relname AS name FROM pg_class c JOIN pg_namespace s ON s.oid = c.relnamespace
      WHERE s.nspname = 'public' AND c.relkind = 'r' AND c.relname NOT LIKE 'deletion_%'
      AND EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = c.oid AND a.attname = 'firm_id' AND NOT a.attisdropped) ORDER BY 1`)).map((r) => String(r.name));
  for (const t of tables) {
    for (const c of await q(`SELECT conname FROM pg_constraint WHERE conrelid = $1::regclass AND contype IN ('c', 'u', 'p', 'f', 'x')`, [`public."${t}"`])) {
      await q(`ALTER TABLE public."${t}" DROP CONSTRAINT IF EXISTS "${String(c.conname)}" CASCADE`);
    }
    await q(`ALTER TABLE public."${t}" DISABLE TRIGGER USER`);
  }
  const unfilled: string[] = [];
  for (const t of tables) {
    const cols = (await q(`SELECT a.attname AS name, format_type(a.atttypid, a.atttypmod) AS type FROM pg_attribute a
        WHERE a.attrelid = $1::regclass AND a.attnum > 0 AND NOT a.attisdropped AND a.attgenerated = '' AND a.attidentity = ''
        AND (a.attnotnull OR a.attname IN ('firm_id', 'result')) ORDER BY a.attnum`, [`public."${t}"`])) as Array<{ name: string; type: string }>;
    for (const [i, firm] of firms.entries()) for (let k = 0; k < (opts.rows ?? 1); k++) {
      await q(`INSERT INTO public."${t}" (${cols.map((x) => `"${x.name}"`).join(", ")}) VALUES (${cols.map((x) => valueFor(x, firm, i * 100 + k)).join(", ")})`).catch((e: Error) => void unfilled.push(`${t}: ${e.message}`));
    }
  }
  if (opts.triggersOnAfter) for (const t of tables) await q(`ALTER TABLE public."${t}" ENABLE TRIGGER USER`);
  return unfilled;
}

// Assumed by Claude:
// - Every guard a deletion must pass is a trigger or a wall (row-level security and grants), not a check constraint,
//   so a test database without its checks still tests them. The constraints are tested in their own suites.
