// Run by scripts/prod-setup.sh, never by hand (step 26). Like dev-setup-run.ts, but it first proves it is on the
// production branch: Neon's own branch ID must be the one the read-only look found (evidence/production/look-2026-12-19.txt),
// and the database must be ledger_desk. Anything else stops it before a single statement is run.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import pg from "pg";
import { setUpDatabase } from "../src/db/dev-setup";

/** Production's branch in the ledger-desk project, read by scripts/prod-look.sh on 19 December 2026. */
export const PRODUCTION_BRANCH = "br-wandering-bar-awncvvrr";
/** Staging's database (the dev branch, step 16). */
const DEV_BRANCH = "br-steep-glitter-aw94ew1n";

const url = process.env.SETUP_URL;
if (!url) throw new Error("No connection string was given. Nothing was run.");
const root = process.env.SETUP_ROOT ?? process.cwd();
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const where = (await client.query("SELECT current_database() AS db, current_user AS me, current_setting('neon.branch_id', true) AS branch, version() AS v")).rows[0] as { db: string; me: string; branch: string | null; v: string };
  if (where.branch === DEV_BRANCH) throw new Error("This is the dev branch (staging's database), not production. Nothing was run.");
  if (where.branch !== PRODUCTION_BRANCH) throw new Error(`This is branch ${where.branch ?? "(not a Neon branch)"}, not production's ${PRODUCTION_BRANCH}. Nothing was run.`);
  if (where.db !== "ledger_desk") throw new Error(`This is the database "${where.db}", not ledger_desk. Nothing was run.`);
  console.log(`Production branch ${where.branch}, database ${where.db}, as ${where.me} (${String(where.v).split(" ").slice(0, 2).join(" ")})`);
  const report = await setUpDatabase(
    (text, params) => client.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows),
    (path) => readFileSync(join(root, path), "utf8"),
    { worker: process.env.SETUP_WORKER_PW, auth: process.env.SETUP_AUTH_PW },
  );
  for (const line of report) console.log(`- ${line}`);
  console.log(`MADE=${report.filter((l) => l.endsWith(": added") && l.startsWith("login ")).map((l) => l.split(" ")[1]?.replace(":", "")).join(",")}`);
} finally {
  await client.end();
}
