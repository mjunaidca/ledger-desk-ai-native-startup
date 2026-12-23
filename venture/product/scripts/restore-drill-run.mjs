// Step 35: the restore drill's two looks. Called by scripts/restore-drill.sh with the owner's address in SRC_URL, which is
// never shown. WHAT=before looks at production and saves the picture; WHAT=after looks at the restored branch and compares.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import pg from "pg";
import { compare, picture } from "./restore-drill-lib.mjs";

const PRODUCTION = "br-wandering-bar-awncvvrr";
const DEV = "br-steep-glitter-aw94ew1n";
const DIR = "../../step-35-production-ready/evidence/restore-drill";
const FILE = `${DIR}/before.json`;
const { WHAT, SRC_URL = "", BRANCH = "", SNAPSHOT = "" } = process.env;
if (!["before", "after"].includes(WHAT) || !SRC_URL.startsWith("postgres")) throw new Error("Run scripts/restore-drill.sh. Nothing was read.");
if (WHAT === "before" && existsSync(FILE)) throw new Error("There is already a picture from before. It is evidence: rename it first if this is a new drill.");
if (WHAT === "after" && !existsSync(FILE)) throw new Error("There is no picture from before to compare with. Run the drill's first step.");
if (WHAT === "after" && (!/^br-[a-z0-9-]+$/.test(BRANCH) || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(SNAPSHOT))) throw new Error("Say which branch was restored and from which snapshot, by the time in its name: after br-... 2026-12-23T09:29:40Z. Nothing was read.");
const before = WHAT === "after" ? JSON.parse(readFileSync(FILE, "utf8")) : null;

const url = new URL(SRC_URL);
url.searchParams.delete("sslmode");
url.searchParams.delete("channel_binding");
const client = new pg.Client({ connectionString: url.href, ssl: { rejectUnauthorized: true } });
await client.connect();
try {
  const branch = (await client.query("SELECT current_setting('neon.branch_id', true) AS b")).rows[0]?.b;
  if (WHAT === "before" && branch !== PRODUCTION) throw new Error("This is not production's branch. Nothing was read.");
  if (WHAT === "after" && (branch !== BRANCH || branch === PRODUCTION || branch === DEV)) throw new Error("This is not the restored branch. Nothing was compared.");
  const now = new Date().toISOString();
  const p = await picture(client, before?.matterId);
  const rows = Object.values(p.tables).reduce((a, b) => a + b, 0);
  console.log(`${now}: branch ${branch}, ${Object.keys(p.tables).length} tables, ${rows} rows; one month with rows in ${Object.keys(p.month).length} tables.`);
  mkdirSync(DIR, { recursive: true });
  if (WHAT === "before") {
    writeFileSync(FILE, `${JSON.stringify({ at: now, branch, ...p }, null, 2)}\n`);
    console.log("Saved. Now make the snapshot in Neon, straight away (docs/restore-drill.md, step 2).");
  } else {
    const differ = compare(before, p);
    writeFileSync(`${DIR}/after-${now.slice(0, 16).replace(":", "")}.json`, `${JSON.stringify({ at: now, branch, snapshot: SNAPSHOT, differ, ...p }, null, 2)}\n`);
    console.log(`Compared with the picture of ${before.at}.`);
    for (const d of differ) console.log(`  ${d}`);
    console.log(differ.length ? "NOT MATCHING." : "Every table's row count matches, and the month's rows are the same.");
    process.exitCode = differ.length ? 1 : 0;
  }
} finally {
  await client.end();
}

// Assumed by Claude: production is quiet between the picture and the snapshot, which are made a minute apart. Anything written between them shows as a difference and is explained, not hidden.
