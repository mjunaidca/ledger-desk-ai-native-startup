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

export default async function setup() {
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
