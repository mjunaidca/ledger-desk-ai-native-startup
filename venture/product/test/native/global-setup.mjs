// Starts a throwaway Postgres for the ledger's tests and removes it afterwards. Nothing here
// touches any other Postgres on the computer: it is a new data folder in the system's temp
// folder, on its own socket and port, with made-up data only.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import pg from "pg";

function binDir() {
  const tried = [process.env.PG_BIN, "/opt/homebrew/opt/postgresql@17/bin", "/usr/local/opt/postgresql@17/bin", "/usr/lib/postgresql/17/bin"].filter(Boolean);
  for (const dir of tried) if (existsSync(join(dir, "initdb"))) return dir;
  try {
    const dir = execFileSync("pg_config", ["--bindir"], { encoding: "utf8" }).trim();
    if (existsSync(join(dir, "initdb"))) return dir;
  } catch {}
  throw new Error("The ledger's tests need PostgreSQL 17 on this computer. Set PG_BIN to the folder that holds initdb and pg_ctl.");
}

/** A connection string with another database name in it. */
const withDatabase = (url, database) => { const u = new URL(url); u.pathname = `/${database}`; return u.toString(); };

/**
 * The same tests against a Postgres that is already running, such as a Neon branch. Set
 * LEDGER_TEST_DATABASE_URL to the branch's direct connection string (not the pooled one) in your
 * own terminal. It makes its own databases, named ledger_tpl_<run> and ledger_t_<run>_..., and
 * drops them at the end. It touches no other database. Never point it at production.
 */
async function remote(url) {
  // A connection string holds a password, so a string we cannot read is never printed back.
  try { new URL(url); } catch { throw new Error("LEDGER_TEST_DATABASE_URL is not a connection string we can read. It should start with postgresql:// and name a database."); }
  const run = `${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
  const template = `ledger_tpl_${run}`;
  const connect = async (database) => { const c = new pg.Client({ connectionString: withDatabase(url, database) }); await c.connect(); return c; };
  const home = new URL(url).pathname.slice(1) || "postgres";
  const admin = await connect(home);
  const { rows } = await admin.query("SELECT current_setting('server_version') AS version, (SELECT rolsuper FROM pg_roles WHERE rolname = current_user) AS superuser");
  await admin.query(`CREATE DATABASE ${template}`);
  const t = await connect(template);
  await t.query(readFileSync(new URL("../../src/dsor/adapters/native/schema.sql", import.meta.url), "utf8"));
  await t.query(readFileSync(new URL("../../src/dsor/records/schema.sql", import.meta.url), "utf8"));
  await t.query(readFileSync(new URL("../../src/dsor/records/questions.sql", import.meta.url), "utf8"));
  await t.query(readFileSync(new URL("../../src/dsor/records/document-sender.sql", import.meta.url), "utf8"));
  await t.query(readFileSync(new URL("../../src/ssor/schema.sql", import.meta.url), "utf8"));
  // Here the owner is not a superuser, so it must be allowed to act as the app's role, as the Worker's connection is.
  await t.query("DO $$ BEGIN EXECUTE format('GRANT ledger_app TO %I WITH SET TRUE', current_user); END $$");
  if (process.env.LEDGER_TEST_BREAK) await t.query(process.env.LEDGER_TEST_BREAK);
  await t.end();
  process.env.LEDGER_TEST_PG = JSON.stringify({ url, run, template });
  console.log(`\nLedger tests on a running Postgres: host ${new URL(url).hostname.replace(/^[^.]+/, "…")}, server ${rows[0].version}, owner is ${rows[0].superuser ? "" : "not "}a superuser, run ${run}\n`);
  return async () => {
    const { rows: left } = await admin.query("SELECT datname FROM pg_database WHERE datname = $1 OR datname LIKE $2", [template, `ledger\\_t\\_${run}\\_%`]);
    for (const d of left) await admin.query(`DROP DATABASE IF EXISTS ${d.datname} WITH (FORCE)`);
    await admin.end();
  };
}

export default async function setup() {
  if (process.env.LEDGER_TEST_DATABASE_URL) return remote(process.env.LEDGER_TEST_DATABASE_URL);
  const bin = binDir();
  // A Unix socket path may be at most about 100 characters, and macOS's own temp folder is longer
  // than that, so the folder goes in /tmp where there is one.
  const dir = mkdtempSync(join(existsSync("/tmp") ? "/tmp" : tmpdir(), "ledger-pg-"));
  // Postgres refuses to start under a locale the computer does not have, so it gets a plain one.
  const env = { ...process.env, LC_ALL: "C", LANG: "C" };
  const port = 54000 + Math.floor(Math.random() * 900);
  execFileSync(join(bin, "initdb"), ["-D", join(dir, "data"), "-U", "ledger_owner", "-A", "trust", "--no-sync", "-E", "UTF8", "--locale=C"], { stdio: "ignore", env });
  execFileSync(join(bin, "pg_ctl"), ["-D", join(dir, "data"), "-o", `-p ${port} -k ${dir} -c listen_addresses='' -c fsync=off`, "-l", join(dir, "log"), "-w", "start"], { stdio: "ignore", env });

  const admin = new pg.Client({ host: dir, port, user: "ledger_owner", database: "postgres" });
  await admin.connect();
  await admin.query("CREATE DATABASE ledger_template");
  await admin.end();
  const template = new pg.Client({ host: dir, port, user: "ledger_owner", database: "ledger_template" });
  await template.connect();
  await template.query(readFileSync(new URL("../../src/dsor/adapters/native/schema.sql", import.meta.url), "utf8"));
  await template.query(readFileSync(new URL("../../src/dsor/records/schema.sql", import.meta.url), "utf8"));
  await template.query(readFileSync(new URL("../../src/dsor/records/questions.sql", import.meta.url), "utf8"));
  await template.query(readFileSync(new URL("../../src/dsor/records/document-sender.sql", import.meta.url), "utf8"));
  await template.query(readFileSync(new URL("../../src/ssor/schema.sql", import.meta.url), "utf8"));
  // The sample client's role is shared by every test database on this server; made once here so parallel set-ups find it (step 22).
  // Roles belong to the whole server, so two test files making the same one at the same moment collide (seen 16 December 2026).
  // Step 30: firm_eraser too, made by src/deletion/schema.sql in every test database that sets up the parts.
  for (const role of ["ledger_auth", "channel_router", "sample_maker", "firm_eraser"]) {
    await template.query(`DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = '${role}') THEN CREATE ROLE ${role} NOLOGIN NOBYPASSRLS; END IF; END $$`);
  }
  await template.query("DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ledger_auth_login') THEN CREATE ROLE ledger_auth_login LOGIN NOINHERIT; END IF; END $$");
  // Step 32: roles belong to the whole server, not to one test database. Two test files setting up their databases at the
  // same moment both found a role missing and both made it, and one failed. They are made here once, before any test.
  for (const role of ["ledger_auth", "sample_maker", "channel_router", "import_maker", "usage_reporter", "api_key_finder", "firm_eraser"]) {
    await template.query(`DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = '${role}') THEN CREATE ROLE ${role} NOLOGIN NOBYPASSRLS; END IF; END $$`);
  }
  // For breaking a guard on purpose: extra SQL run after the schema, so its test can be shown failing.
  if (process.env.LEDGER_TEST_BREAK) await template.query(process.env.LEDGER_TEST_BREAK);
  await template.end();

  process.env.LEDGER_TEST_PG = JSON.stringify({ host: dir, port, user: "ledger_owner" });
  return async () => {
    try {
      execFileSync(join(bin, "pg_ctl"), ["-D", join(dir, "data"), "-m", "immediate", "stop"], { stdio: "ignore" });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };
}

// Assumed by Claude:
// - Step 30: firm_eraser is made once here, like the other shared roles, so parallel test files never race to make it.
