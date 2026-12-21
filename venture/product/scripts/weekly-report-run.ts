// Run by scripts/weekly-report.sh, never by hand. Prints the weekly report (src/usage/weekly-report.sql) for one week,
// read only, as usage_reporter. The connection string comes from REPORT_URL and is never printed.
//   --week YYYY-MM-DD   the Monday the week starts (default: the last full week, in UTC)
//   --json              the report as JSON instead of words
import { readFileSync } from "node:fs";
import pg from "pg";
import { routingText, runRoutingReport } from "../src/usage/routing-report";
import { bothReportsText, checkMonday, lastFullWeek, runWeeklyReports } from "../src/usage/weekly-report";

const url = process.env.REPORT_URL;
if (!url) throw new Error("No connection string in REPORT_URL. Nothing was run.");
const args = process.argv.slice(2);
const at = args.indexOf("--week");
const week = checkMonday(at >= 0 ? String(args[at + 1] ?? "") : lastFullWeek(new Date()));
const sql = readFileSync("src/usage/weekly-report.sql", "utf8");
// Step 29: --routing prints calls and cost by worker, model, kind of work and data stamp, and every hand-over, instead.
const routing = readFileSync("src/usage/routing-report.sql", "utf8");
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  if (args.includes("--routing")) {
    const rows = await runRoutingReport(client, routing, week);
    console.log(args.includes("--json") ? JSON.stringify(rows, null, 2) : routingText(week, rows));
  } else {
    const r = await runWeeklyReports(client, sql, week);
    console.log(args.includes("--json") ? JSON.stringify(r, null, 2) : bothReportsText(r));
  }
} finally {
  await client.end();
}

// Assumed by Claude:
// - Run from the product folder (scripts/weekly-report.sh changes to it first), so the query file is found from there.
