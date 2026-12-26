// Run by scripts/staging-sandbox-yesterday.sh, never by hand. On the Neon DEV branch only, which staging uses.
import pg from "pg";
import { look, makeYesterdays } from "./staging-sandbox-yesterday";

const DEV_BRANCH = "br-steep-glitter-aw94ew1n"; // project ledger-desk, branch dev (step 16, 8 December 2026)
const [what] = process.argv.slice(2);
if (what !== "make" && what !== "look") throw new Error("Say make or look. Nothing was run.");
const url = process.env.SETUP_URL;
if (!url) throw new Error("No connection string. Nothing was run.");
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const branch = (await client.query("SHOW neon.branch_id").catch(() => ({ rows: [{ "neon.branch_id": "not a Neon database" }] }))).rows[0]?.["neon.branch_id"];
  if (branch !== DEV_BRANCH) throw new Error(`This database is ${String(branch)}, not the dev branch. Nothing was run.`);
  console.log(`Dev branch ${branch}: confirmed.`);
  const q = (t: string, p?: unknown[]) => client.query(t, p).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  if (what === "make") {
    const p = await makeYesterdays(q, new Date());
    console.log(`Made ${p.firmId}, with the clock moved back for it. The next scheduled run is at ${p.nextRun}. Its visits end by age at ${p.shutsAt}.`);
  }
  console.log(JSON.stringify(await look(q), null, 2));
} finally {
  await client.end();
}

// Assumed by Claude:
// - Staging's Worker uses the dev branch, as in the other staging scripts.
