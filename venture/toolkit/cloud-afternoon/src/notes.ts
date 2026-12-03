// The only way the toolkit reads notes. Works with any pg-style client
// (node-postgres in tests, @neondatabase/serverless in the Worker).
export interface Db {
  query(text: string, params?: unknown[]): Promise<{ rows: any[] }>;
}

export interface Note {
  company_id: string;
  body: string;
}

// Reads notes as one company, inside one transaction. set_config(..., true)
// sets app.company_id for this transaction only, so it can't leak into the
// next request that reuses the connection. `onlyCompany` is an extra filter
// the caller may ask for; row-level security still decides what is visible.
export async function readNotesAs(db: Db, company: string, onlyCompany?: string): Promise<Note[]> {
  await db.query("BEGIN");
  try {
    await db.query("SELECT set_config('app.company_id', $1, true)", [company]);
    const result = onlyCompany
      ? await db.query("SELECT company_id, body FROM notes WHERE company_id = $1 ORDER BY body", [onlyCompany])
      : await db.query("SELECT company_id, body FROM notes ORDER BY company_id, body");
    await db.query("COMMIT");
    return result.rows as Note[];
  } catch (err) {
    await db.query("ROLLBACK");
    throw err;
  }
}

// Reads notes without setting any company. Only the tests call this, to prove
// that a forgotten company returns nothing rather than everything.
export async function readNotesWithNoCompany(db: Db): Promise<Note[]> {
  const result = await db.query("SELECT company_id, body FROM notes ORDER BY company_id, body");
  return result.rows as Note[];
}
