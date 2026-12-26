// Step 29: the routing report for seven full days, 19 December 2026 10:23 UTC to 26 December 2026 10:23 UTC, on staging.
// The same query and the same words as scripts/weekly-report.sh --routing; only the first and last moment differ.
// Read only, as usage_reporter. The connection string comes from REPORT_URL and is never printed.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { routingText, runRoutingReport } from "../../../../venture/product/src/usage/routing-report";

const FROM = "2026-12-19 10:23:00+00", TO = "2026-12-26 10:23:00+00";
if (Date.now() < Date.parse("2026-12-26T10:23:00Z")) throw new Error("The seven days end at 10:23 UTC on 26 December. Nothing was run.");
const url = process.env.REPORT_URL;
if (!url) throw new Error("No connection string in REPORT_URL. Nothing was run.");
const { Client } = createRequire(path.resolve("package.json"))("pg");

let sql = readFileSync("src/usage/routing-report.sql", "utf8");
for (const [was, now] of [
  ["called_at >= $1::date::timestamp AT TIME ZONE 'UTC'", `$1::date IS NOT NULL AND called_at >= '${FROM}'::timestamptz`],
  ["called_at < ($1::date + 7)::timestamp AT TIME ZONE 'UTC'", `called_at < '${TO}'::timestamptz`],
] as const) {
  if (sql.split(was).length !== 2) throw new Error("The routing query has changed. Nothing was run.");
  sql = sql.replace(was, now);
}

const client = new Client({ connectionString: url });
await client.connect();
try {
  const [, ...rest] = routingText("2026-12-14", await runRoutingReport(client, sql, "2026-12-14")).split("\n");
  console.log(["ROUTING REPORT, staging, seven full days: 19 December 2026, 10:23 UTC, to 26 December 2026, 10:23 UTC.",
    "Not the Monday-to-Monday week. Every firm on staging is made up. Sample clients and rehearsals are included.",
    `Run read only on ${new Date().toISOString()}.`, "", ...rest].join("\n"));
} finally {
  await client.end();
}

// Assumed by Claude:
// - Run from venture/product, as README.md beside this file says.
