// Run by scripts/dev-add-parts.sh, never by hand. Adds the database parts that are missing (src/db/dev-setup.ts PARTS)
// on the Neon DEV branch only, each in one transaction, and makes no login and no Hyperdrive config (step 22).
import { readFileSync } from "node:fs";
import pg from "pg";
import { setUpDatabase } from "../src/db/dev-setup";

const DEV_BRANCH = "br-steep-glitter-aw94ew1n"; // project ledger-desk, branch dev (step 16, 8 December 2026)
const url = process.env.SETUP_URL;
if (!url) throw new Error("No connection string. Nothing was run.");
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const branch = (await client.query("SHOW neon.branch_id").catch(() => ({ rows: [{ "neon.branch_id": "not a Neon database" }] }))).rows[0]?.["neon.branch_id"];
  if (branch !== DEV_BRANCH) throw new Error(`This database is ${String(branch)}, not the dev branch. Nothing was run.`);
  console.log(`Dev branch ${branch}: confirmed.`);
  const q = (t: string, p?: unknown[]) => client.query(t, p).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  // No passwords: an existing login is left as it is, and a missing one is reported, not made.
  for (const line of await setUpDatabase(q, (path) => readFileSync(path, "utf8"), {})) console.log(line);
} finally {
  await client.end();
}

// Assumed by Claude:
// - The logins already exist on the dev branch (step 20), so "already there; password not changed" is expected for both.
