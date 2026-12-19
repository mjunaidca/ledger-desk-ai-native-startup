// Step 25, the founder's picks of 19 December 2026: the two things only the founder records, as the database's owner,
// from their own terminal (scripts/founder-marks.sh). Never called by the Worker, which cannot do either.
//   - markFirm: a firm run by the founder's students or friends. It stays in the totals; the weekly report shows the
//     totals without it too, reading the mark each time it runs.
//   - recordNudge: the founder chased a firm. Day 30 counts month two only with no nudge since month one started.
//   - markRehearsal (step 26): a firm run with an AI-played client, never a pilot. In no number of the report.
// Each runs in a transaction of its own, with the firm set first, so it works whether or not the firm wall holds the
// login (the dev branch's owner has BYPASSRLS, rehearsal of 19 December 2026; a stricter owner would be held). No
// imports from the rest of the product: the script bundles only this file.

/** A connection that can run one query at a time, such as a pg client. */
export interface OwnerClient {
  query(text: string, params?: unknown[]): Promise<{ rows: Array<Record<string, unknown>> }>;
}

function checkFirmId(firmId: string): string {
  if (typeof firmId !== "string" || !/^[A-Za-z0-9_.:-]{1,200}$/.test(firmId)) throw new Error(`"${firmId}" is not a firm ID. Run the list to see them.`);
  return firmId;
}

async function inFirm<T>(c: OwnerClient, firmId: string, fn: () => Promise<T>): Promise<T> {
  await c.query("BEGIN");
  try {
    await c.query("SET LOCAL row_security = on");
    await c.query("SELECT set_config('app.firm_id', $1, true)", [firmId]);
    const out = await fn();
    await c.query("COMMIT");
    return out;
  } catch (e) {
    await c.query("ROLLBACK").catch(() => undefined);
    throw e;
  }
}

/** Marks a firm as one run by the founder's students or friends (true), or takes the mark off (false). */
export async function markFirm(c: OwnerClient, firmId: string, studentOrFriend: boolean): Promise<{ firmId: string; studentOrFriend: boolean }> {
  checkFirmId(firmId);
  return inFirm(c, firmId, async () => {
    const r = await c.query("UPDATE door_firms SET student_or_friend = $2 WHERE firm_id = $1 RETURNING firm_id, student_or_friend", [firmId, studentOrFriend]);
    if (r.rows.length !== 1) throw new Error(`No firm with the ID ${firmId}. Nothing was changed.`);
    return { firmId, studentOrFriend: r.rows[0]!.student_or_friend === true };
  });
}

/**
 * Step 26 (item 6 of the founder's brief, 19 December 2026): marks a firm as a rehearsal, run with an AI-played client
 * and never a pilot (true), or takes the mark off (false). A rehearsal firm is in no number of the weekly report.
 */
export async function markRehearsal(c: OwnerClient, firmId: string, rehearsal: boolean): Promise<{ firmId: string; rehearsal: boolean }> {
  checkFirmId(firmId);
  return inFirm(c, firmId, async () => {
    const r = await c.query("UPDATE door_firms SET rehearsal = $2 WHERE firm_id = $1 RETURNING firm_id, rehearsal", [firmId, rehearsal]);
    if (r.rows.length !== 1) throw new Error(`No firm with the ID ${firmId}. Nothing was changed.`);
    return { firmId, rehearsal: r.rows[0]!.rehearsal === true };
  });
}

/** Records that the founder chased a firm at `at` (an ISO time). The same nudge twice is one row. */
export async function recordNudge(c: OwnerClient, firmId: string, at: string, now: Date = new Date()): Promise<{ firmId: string; nudgedAt: string }> {
  checkFirmId(firmId);
  const when = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/.test(at) ? new Date(at) : null;
  if (!when || Number.isNaN(when.getTime())) throw new Error(`"${at}" is not a time. Write it as 2026-12-18T09:30Z (UTC), or leave it out for now.`);
  // A minute's grace for the clock; a nudge is recorded after it happened, never before.
  if (when.getTime() > now.getTime() + 60_000) throw new Error(`${when.toISOString()} is in the future. Record a nudge once it has happened.`);
  return inFirm(c, firmId, async () => {
    if ((await c.query("SELECT 1 FROM door_firms WHERE firm_id = $1", [firmId])).rows.length !== 1) throw new Error(`No firm with the ID ${firmId}. Nothing was recorded.`);
    await c.query("INSERT INTO usage_nudges (firm_id, nudged_at) VALUES ($1, $2::timestamptz) ON CONFLICT DO NOTHING", [firmId, when.toISOString()]);
    return { firmId, nudgedAt: when.toISOString() };
  });
}

/**
 * Every firm with its mark, and its name from sign-in when the owner can read it, for the founder's own screen only.
 * The firms are read as the report's role (which reads every firm's ID and mark); the names as the owner.
 */
export async function firmsAndMarks(c: OwnerClient): Promise<Array<{ firmId: string; name: string | null; studentOrFriend: boolean; rehearsal: boolean }>> {
  await c.query("BEGIN TRANSACTION READ ONLY");
  try {
    await c.query("SET LOCAL row_security = on");
    await c.query("SET LOCAL ROLE usage_reporter");
    const firms = (await c.query("SELECT firm_id, student_or_friend, rehearsal FROM door_firms ORDER BY firm_id")).rows;
    await c.query("RESET ROLE");
    const names = new Map<string, string>();
    await c.query("SAVEPOINT names");
    try {
      for (const r of (await c.query('SELECT id, name FROM "organization" WHERE id = ANY($1::text[])', [firms.map((f) => String(f.firm_id))])).rows) names.set(String(r.id), String(r.name));
      await c.query("RELEASE SAVEPOINT names");
    } catch {
      // No sign-in table here, or the owner cannot read it: the list shows IDs only.
      await c.query("ROLLBACK TO SAVEPOINT names");
    }
    await c.query("COMMIT");
    return firms.map((f) => ({ firmId: String(f.firm_id), name: names.get(String(f.firm_id)) ?? null, studentOrFriend: f.student_or_friend === true, rehearsal: f.rehearsal === true }));
  } catch (e) {
    await c.query("ROLLBACK").catch(() => undefined);
    throw e;
  }
}

// Assumed by Claude:
// - The founder knows which firms are their students' or friends'; nothing in the product can tell, so only the
//   founder marks them.
// - A firm's name is shown on the founder's screen and never written to a file or an evidence folder.
// - A nudge's time is the founder's word for when they chased the firm; it may be recorded later than it happened.
