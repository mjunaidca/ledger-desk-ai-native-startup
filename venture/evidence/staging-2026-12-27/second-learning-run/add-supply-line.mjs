// One more made-up unsorted line in the open month of one made-up firm, on the DEV branch: written the way seedLessonMonths writes its own.
import pg from "pg";
const firm = process.argv[2], client = "mock_sample_2", month = "2026-11", memo = "Card charge, not sorted yet", key = "made-up-lesson-line-2";
const c = new pg.Client({ connectionString: process.env.U }); await c.connect();
try {
  if ((await c.query("SHOW neon.branch_id")).rows[0]["neon.branch_id"] !== "br-steep-glitter-aw94ew1n") throw new Error("Not the dev branch. Nothing was run.");
  if (!/^Made-up Learning Firm 2$/.test((await c.query("SELECT name FROM organization WHERE id=$1", [firm])).rows[0]?.name ?? "")) throw new Error("Not the made-up firm. Nothing was run.");
  await c.query("BEGIN");
  await c.query("SELECT set_config('app.firm_id', $1, true), set_config('app.client_id', $2, true)", [firm, client]);
  if ((await c.query("SELECT 1 FROM release_jobs WHERE firm_id=$1 AND job_id=$2", [firm, `close:${firm}:${client}:${month}`])).rowCount) throw new Error("The month was already opened.");
  if ((await c.query("SELECT 1 FROM ledger_entries WHERE firm_id=$1 AND client_id=$2 AND idempotency_key=$3", [firm, client, key])).rowCount) throw new Error("Already there.");
  const e = (await c.query("INSERT INTO ledger_entries (firm_id, client_id, month, entry_date, memo, currency, vendor, idempotency_key, payload_hash, rule_id, rulebook_version) VALUES ($1,$2,$3,$4::date,$5,'USD','Rivetline Supply Co',$6,'made-up','made-up','made-up') RETURNING entry_id", [firm, client, month, `${month}-19`, memo, key])).rows[0].entry_id;
  for (const [n, [a, amt, ref]] of [["14900", "52.80", "L7"], ["33000", "-52.80", null]].entries())
    await c.query("INSERT INTO ledger_lines (entry_id, line_no, firm_id, client_id, account, amount, line_ref, memo) VALUES ($1,$2,$3,$4,$5,$6::numeric,$7,$8)", [e, n + 1, firm, client, a, amt, ref, memo]);
  await c.query("COMMIT"); console.log("Added: L7, Rivetline Supply Co, 52.80, in 2026-11, with a balancing line.");
} catch (x) { await c.query("ROLLBACK").catch(() => {}); console.log("Stopped:", x.message); process.exitCode = 1; } finally { await c.end(); }
