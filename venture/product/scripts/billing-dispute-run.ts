// Run by scripts/billing-dispute.sh, never by hand. Step 37: the founder's answer to a disputed month, as the database's
// owner. The connection string comes from OWNER_URL and is never printed.
//   list                                              every dispute: firm, client, month, where it stands and what the firm said
//   uphold <firm ID> <client ID> <month YYYY-MM> ["what you tell the firm"]   the firm is right: the month is credited in full at the next daily run
//   refuse <firm ID> <client ID> <month YYYY-MM> "why"                        the charge stands, and the firm reads why
import pg from "pg";
import { decideDispute } from "../src/billing/decide";

const url = process.env.OWNER_URL;
if (!url) throw new Error("No connection string in OWNER_URL. Nothing was run.");
const [what, firmId = "", clientId = "", month = "", answer = ""] = process.argv.slice(2);
/** Neon's branches for Ledger Desk, as in scripts/founder-marks-run.ts. */
const BRANCHES: Record<string, string> = { "br-wandering-bar-awncvvrr": "production", "br-steep-glitter-aw94ew1n": "the dev branch (staging's database)" };
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const branch = (await client.query("SELECT current_setting('neon.branch_id', true) AS b")).rows[0]?.b as string | null;
  console.log(`Branch: ${branch ?? "(not a Neon branch)"}, ${branch ? (BRANCHES[branch] ?? "not one of Ledger Desk's two") : "a local database"}.`);
  if (what === "list") {
    // Forced row-level security holds the owner too, so each firm is read with that firm set.
    let any = false;
    for (const f of (await client.query("SELECT firm_id FROM door_firms ORDER BY 1")).rows as Array<{ firm_id: string }>) {
      await client.query("BEGIN READ ONLY");
      await client.query("SELECT set_config('app.firm_id', $1, true)", [f.firm_id]);
      const r = await client.query(
        `SELECT d.client_id, d.month, d.reason, x.upheld, s.made_id IS NOT NULL AS credited FROM billing_disputes d LEFT JOIN billing_dispute_decisions x USING (firm_id, client_id, month)
           JOIN billing_charges c USING (firm_id, client_id, month) LEFT JOIN billing_sent s ON s.firm_id = d.firm_id AND s.kind = 'credit' AND s.ref = c.charge_id::text
          WHERE d.firm_id = $1 ORDER BY 2, 1`, [f.firm_id]);
      await client.query("COMMIT");
      for (const d of r.rows) { any = true; console.log(`${f.firm_id}  ${d.client_id}  ${d.month}  ${d.upheld === null ? "waiting for you" : !d.upheld ? "refused" : d.credited ? "upheld, credited in full" : "upheld, credit not made yet"}\n    They said: ${String(d.reason).replace(/\p{Cc}+/gu, " ")}`); }
    }
    if (!any) console.log("No disputes.");
  } else if (what === "uphold" || what === "refuse") {
    await decideDispute(client, firmId, clientId, month, what === "uphold", answer);
    console.log(what === "uphold" ? "Upheld. The credit is not made yet: a daily run (03:00 UTC) makes it once the month is on a bill. Check with list." : "Refused. The charge stands.");
  } else {
    console.log("Say what to do: list, uphold <firm ID> <client ID> <YYYY-MM>, or refuse <firm ID> <client ID> <YYYY-MM> \"why\".");
    process.exitCode = 1;
  }
} finally {
  await client.end();
}

// Assumed by Claude:
// - Only the founder runs this, from their own terminal. A decision cannot be changed afterwards.
