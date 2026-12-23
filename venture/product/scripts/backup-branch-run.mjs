// Backs up one Neon branch and proves the backup by restoring it (docs/deploy.md, section 2, step 1). Called by
// scripts/backup-branch.sh, which hands it the owner's connection string in SRC_URL and never shows it.
// 1. Checks Neon's own branch ID against the one expected (EXPECT: production or dev), and refuses any other.
// 2. Counts every table's rows on the branch, as its owner.
// 3. pg_dump to ~/ledger-desk-backups/ (outside the repo, readable by you only).
// 4. Restores the dump into a throwaway local PostgreSQL 17, counts every table again, and compares.
// 5. Deletes the throwaway database; keeps the dump. Prints names and counts only, never a row or a password.
import { execFileSync, spawnSync } from "node:child_process";
import { pruneBackups } from "./prune-backups.mjs";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import pg from "pg";

const BRANCHES = { production: "br-wandering-bar-awncvvrr", dev: "br-steep-glitter-aw94ew1n" };
const expect = process.env.EXPECT;
if (!(expect in BRANCHES)) throw new Error("EXPECT must be production or dev. Nothing was run.");
const raw = process.env.SRC_URL ?? "";
if (!raw.startsWith("postgres")) throw new Error("No connection string. Nothing was run.");
const url = new URL(raw);
// pg_dump needs the direct connection, not Neon's pooler.
url.hostname = url.hostname.replace("-pooler.", ".");
const BIN = [process.env.PG_BIN, "/opt/homebrew/opt/postgresql@17/bin", "/usr/local/opt/postgresql@17/bin"].find((d) => d && existsSync(join(d, "pg_dump")));
if (!BIN) throw new Error("PostgreSQL 17's tools were not found; set PG_BIN. Nothing was run.");
const bin = (name) => join(BIN, name);
const env = { ...process.env, PGHOST: url.hostname, PGPORT: url.port || "5432", PGUSER: decodeURIComponent(url.username), PGPASSWORD: decodeURIComponent(url.password), PGDATABASE: url.pathname.slice(1), PGSSLMODE: "require" };
delete env.SRC_URL;

const countAll = async (client) => {
  const tables = (await client.query(`SELECT table_schema AS s, table_name AS t FROM information_schema.tables WHERE table_type = 'BASE TABLE' AND table_schema NOT IN ('pg_catalog', 'information_schema') AND table_schema NOT LIKE 'pg_%' AND table_schema NOT LIKE 'neon%' ORDER BY 1, 2`)).rows;
  const out = new Map();
  for (const { s, t } of tables) out.set(`${s}.${t}`, Number((await client.query(`SELECT count(*)::bigint AS n FROM "${s}"."${t}"`)).rows[0].n));
  return out;
};

const src = new pg.Client({ host: env.PGHOST, port: Number(env.PGPORT), user: env.PGUSER, password: env.PGPASSWORD, database: env.PGDATABASE, ssl: { rejectUnauthorized: true } });
await src.connect();
const branch = (await src.query("SELECT current_setting('neon.branch_id', true) AS b")).rows[0]?.b;
console.log(`Branch: ${branch ?? "(not a Neon branch)"}${branch === BRANCHES.production ? ", production" : branch === BRANCHES.dev ? ", the dev branch (staging's database)" : ""}.`);
if (branch !== BRANCHES[expect]) {
  await src.end();
  throw new Error(`This is not the ${expect} branch. Nothing was backed up.`);
}
const server = (await src.query("SHOW server_version")).rows[0].server_version;
const before = await countAll(src);
await src.end();
const rows = [...before.values()].reduce((a, b) => a + b, 0);
console.log(`On the branch: ${before.size} tables, ${rows} rows (PostgreSQL ${server}).`);

const dir = join(homedir(), "ledger-desk-backups");
mkdirSync(dir, { recursive: true, mode: 0o700 });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const file = join(dir, `${expect}-${branch}-${stamp}.dump`);
const dump = spawnSync(bin("pg_dump"), ["-Fc", "--no-password", "-f", file], { env, encoding: "utf8" });
if (dump.status !== 0) throw new Error(`pg_dump failed: ${(dump.stderr || "").replace(/postgres(ql)?:\/\/\S+/g, "[connection string removed]").slice(0, 400)}`);
chmodSync(file, 0o600);
console.log(`Backup: ~/ledger-desk-backups/${file.split("/").pop()} (outside the repo, readable by you only).`);
// Step 30 (founder's pick 1a): backups older than 30 days are deleted, so our own copies keep the deletion promise.
const pruned = pruneBackups(dir, 30);
console.log(`Older than 30 days, deleted: ${pruned.length ? pruned.join(", ") : "none"}.`);

// PostgreSQL will not start on a Mac from a shell with no language set, as Claude's has (step 34's release, 23 December 2026).
process.env.LC_ALL ||= "en_US.UTF-8";

// The proof: restore into a throwaway local server and count again.
const tmp = mkdtempSync(join(tmpdir(), "ld-restore-"));
const port = String(55000 + Math.floor(Math.random() * 4000));
const local = { ...process.env, PGHOST: tmp, PGPORT: port, PGUSER: "postgres", PGDATABASE: "restore" };
for (const k of ["PGPASSWORD", "PGSSLMODE"]) delete local[k];
try {
  execFileSync(bin("initdb"), ["-D", join(tmp, "data"), "-U", "postgres", "--auth=trust", "--no-sync"], { stdio: "ignore" });
  execFileSync(bin("pg_ctl"), ["-D", join(tmp, "data"), "-o", `-k ${tmp} -p ${port} -c listen_addresses=''`, "-w", "start"], { stdio: "ignore" });
  execFileSync(bin("createdb"), ["restore"], { env: local, stdio: "ignore" });
  // Neon writes its own column setting (pg_attver) into each table's entry; a plain PostgreSQL refuses it, and in a
  // custom-format restore that refusal drops the whole table. So the dump is turned into SQL and those lines removed.
  const sql = spawnSync(bin("pg_restore"), ["--no-owner", "--no-acl", "-f", "-", file], { encoding: "utf8", maxBuffer: 1 << 30 });
  if (sql.status !== 0) throw new Error("The dump could not be read back.");
  const lines = sql.stdout.split("\n");
  const kept = lines.filter((l) => !/^ALTER TABLE ONLY .+ ALTER COLUMN .+ SET \(pg_attver=\d+\);$/.test(l));
  const neonOnly = lines.length - kept.length;
  const restored = spawnSync(bin("psql"), ["-X", "-q", "-d", "restore", "-v", "ON_ERROR_STOP=0"], { env: local, input: kept.join("\n"), encoding: "utf8", maxBuffer: 1 << 30 });
  const errorLines = restored.stderr.split("\n").filter((l) => /ERROR:/.test(l));
  const errors = errorLines.length;
  // What kinds of statement failed (roles that exist only on Neon, Neon's extensions), never a row's content.
  const kinds = [...new Set(errorLines.map((l) => l.replace(/^.*ERROR:\s*/, "").replace(/"[^"]*"/g, '"…"').slice(0, 80)))].slice(0, 5);
  const back = new pg.Client({ host: tmp, port: Number(port), user: "postgres", database: "restore" });
  await back.connect();
  await back.query("SET row_security = off");
  const after = await countAll(back);
  await back.end();
  const differ = [...before].filter(([t, n]) => after.get(t) !== n).map(([t, n]) => `${t}: ${n} on the branch, ${after.get(t) ?? "missing"} restored`);
  console.log(`Restored locally: ${after.size} tables, ${[...after.values()].reduce((a, b) => a + b, 0)} rows; ${neonOnly} lines of Neon's own column setting left out; ${errors} other statements refused${kinds.length ? `, such as: ${kinds.join(" / ")}` : ""}.`);
  if (differ.length) {
    console.log("NOT MATCHING:");
    for (const d of differ) console.log(`  ${d}`);
    process.exitCode = 1;
  } else console.log(`Every table matches (${before.size} of ${before.size}). The backup is proven.`);
} finally {
  spawnSync(bin("pg_ctl"), ["-D", join(tmp, "data"), "-m", "immediate", "stop"], { stdio: "ignore" });
  rmSync(tmp, { recursive: true, force: true });
}

// Assumed by Claude:
// - Tables in schemas that start with pg_ or neon are Neon's own and are not counted.
// - Neon's own column setting (pg_attver, as step 25 found) is left out of the restore; any other refused statement is
//   counted and named by kind. The proof is the row counts, table by table.
