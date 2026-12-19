// Run by scripts/made-up-report-on-dev.sh, never by hand. The weekly report on 100 MADE-UP jobs on the Neon DEV branch
// only (the founder's Done when, step 25): one transaction that adds step 25's second part if missing, writes the jobs,
// runs the report both ways as usage_reporter, and is ROLLED BACK, so nothing stays. No model is called.
import { readFileSync } from "node:fs";
import pg from "pg";
import { bothReportsText } from "../src/usage/weekly-report";
import { madeUpReportRolledBack, MADE_UP_WEEK } from "./made-up-hundred-jobs";

const DEV_BRANCH = "br-steep-glitter-aw94ew1n"; // project ledger-desk, branch dev (step 16, 8 December 2026)
const url = process.env.SETUP_URL;
if (!url) throw new Error("No connection string. Nothing was run.");
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const branch = (await client.query("SHOW neon.branch_id").catch(() => ({ rows: [{ "neon.branch_id": "not a Neon database" }] }))).rows[0]?.["neon.branch_id"];
  if (branch !== DEV_BRANCH) throw new Error(`This database is ${String(branch)}, not the dev branch. Nothing was run.`);
  const who = (await client.query("SELECT current_user AS u, (SELECT rolbypassrls FROM pg_roles WHERE rolname = current_user) AS b")).rows[0];
  console.log(`Dev branch ${branch}: confirmed. Running as ${String(who?.u)} (bypassrls=${String(who?.b)}).`);
  const started = new Date();
  const r = await madeUpReportRolledBack(client, (path) => readFileSync(path, "utf8"));
  console.log(`Run at ${started.toISOString()}; one transaction, rolled back.`);
  console.log(`Step 25's second part was ${r.partAddedInside ? "not on the branch: added inside the transaction, and rolled back with it" : "already on the branch"}.`);
  console.log(`Made-up jobs written inside the transaction: ${r.jobs}. Made-up rows left after the rollback: ${r.leftAfter}.`);
  console.log(`Model calls made by this run: 0 (the report reads rows; the made-up "model calls" are rows the seed wrote).`);
  console.log("");
  console.log(`MADE-UP DATA. The report for the week of ${MADE_UP_WEEK}:`);
  console.log(bothReportsText(r.reports));
} finally {
  await client.end();
}

// Assumed by Claude:
// - The dev branch's owner reads its own rows after the rollback through usage_reporter; a count of 0 there means none stayed.
