// Run by scripts/delete-company.sh or scripts/delete-conversation.sh, never by hand. Deletes a firm that leaves (two
// stages) or one conversation, on the one Neon branch the founder names, as firm_eraser. Prints the run's record
// (store, what was done, before, after) and what is left or waiting. Shows no connection string and no client data.
import pg from "pg";
import { finishConversation, runStage, startRun } from "../src/deletion/delete-firm";

const PRODUCTION = "br-wandering-bar-awncvvrr";
const url = process.env.SETUP_URL;
const [mode, firmId, branch, extra] = [process.env.MODE, process.env.FIRM, process.env.BRANCH, process.env.EXTRA];
const stop = (why: string): never => { console.log(`${why} Nothing was deleted.`); process.exit(1); };
if (!url || !firmId || !branch || !mode) stop("Missing a setting.");
const pool = new pg.Pool({ connectionString: url, max: 2 });
try {
  const at = (await pool.query("SELECT current_setting('neon.branch_id', true) AS b")).rows[0]?.b ?? "not a Neon database";
  if (at !== branch) stop(`This database is ${String(at)}, not the branch you named (${branch}).`);
  if (at === PRODUCTION && process.env.CONFIRM !== "production") stop("This is production: say --confirm=production as well.");
  console.log(`Branch ${at}: confirmed.`);
  if (mode === "conversation") {
    const run = await startRun(pool, { firmId: firmId!, stage: "conversation", askedBy: "founder", conversation: extra });
    const r = await finishConversation(pool, firmId!, extra!);
    console.log(`Run ${run}: ${r.finished ? "finished, the conversation is deleted" : r.cloud === "could_not" ? "the Worker could not clear it: see its line" : "waiting for the Worker's next scheduled run (12:00, 18:00 or 03:00 UTC). Run this again after it."}`);
  } else {
    const stage = mode === "proof" ? "proof" : "content";
    const run = await startRun(pool, { firmId: firmId!, stage, askedBy: "founder", ...(stage === "content" ? { exportGivenAt: extra } : {}) });
    const r = await runStage(pool, firmId!, stage);
    console.log(`Run ${run} (${stage}): ${r.done.length} store(s) done now, ${r.skipped.length} done before.`);
    for (const l of r.left) console.log(`  LEFT ${l}`);
    for (const w of r.waiting) console.log(`  WAITING ${w}`);
    console.log(r.finished ? "Finished: every store checked, nothing left." : "Not finished. Run this again; each store is done once.");
  }
  // Read as firm_eraser, the one role that may read the record of deletions (forced row security hides it from the owner).
  const c = await pool.connect();
  let lines: { rows: Array<Record<string, unknown>> };
  try {
    await c.query("BEGIN");
    await c.query("SET LOCAL ROLE firm_eraser");
    lines = await c.query(`SELECT s.store, s.action, s.before_count, s.after_count, to_char(s.done_at AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS') AS at, coalesce(s.note, '') AS note
      FROM deletion_steps s JOIN deletion_runs r USING (run_id) WHERE r.firm_id = $1 ORDER BY s.done_at, s.store`, [firmId]);
    await c.query("ROLLBACK");
  } finally {
    c.release();
  }
  console.log("The record of this firm's deletions (store | done | before | after | at UTC | note):");
  for (const l of lines.rows) console.log(`  ${l.store} | ${l.action} | ${l.before_count ?? ""} | ${l.after_count ?? ""} | ${l.at} | ${l.note}`);
} finally {
  await pool.end();
}

// Assumed by Claude:
// - The founder asks for a deletion only after the firm has its export, and types the date it was given.
