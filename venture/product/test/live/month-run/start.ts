// Starts step 19's one real run: node_modules/.bin/tsx test/live/month-run/start.ts <dev branch host>
//   - reads DATABASE_URL from the git-ignored .dev.vars and refuses any other host than the one named,
//     because step 18's runs went to the production branch by mistake;
//   - makes the database ledger_month_run on that branch if it is missing, with all three schemas;
//   - gives the Worker's login (ledger_worker_month) a new password for this start, kept in no file;
//   - loads the made-up firm, then runs the Worker on this computer with the records in that database.
// The Worker never gets the owner's connection. Nothing is deployed and no model is called.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import pg from "pg";
import { WORKER_ROLE_SQL } from "../../../src/db/records-connection";
import { postgresStore } from "../../../src/dsor/records/postgres-store";
import { FIRM, theWorld } from "./world";

const DATABASE = "ledger_month_run";
const ROLE = "ledger_worker_month";
const PORT = 8799;
const here = (p: string) => decodeURIComponent(new URL(p, import.meta.url).pathname);

const wanted = process.argv[2];
const found = readFileSync(here("../../../.dev.vars"), "utf8").match(/^DATABASE_URL=["']?([^"'\n]+)/m)?.[1];
if (!wanted || !found) throw new Error("Name the dev branch's host, and keep DATABASE_URL in .dev.vars.");
const owner = new URL(found);
// Making a database and a login needs the direct address, not the pooled one.
owner.hostname = owner.hostname.replace("-pooler.", ".");
if (owner.hostname.split(".")[0] !== wanted) throw new Error("DATABASE_URL is not on the branch you named. Nothing was touched.");

const admin = new pg.Client({ connectionString: owner.toString() });
await admin.connect();
const has = async (text: string, value: string) => ((await admin.query(text, [value])).rowCount ?? 0) > 0;
const fresh = !(await has("SELECT 1 FROM pg_database WHERE datname = $1", DATABASE));
if (fresh) await admin.query(`CREATE DATABASE ${DATABASE}`);
owner.pathname = `/${DATABASE}`;
const db = new pg.Client({ connectionString: owner.toString() });
await db.connect();
if (fresh) {
  try {
    for (const f of ["../../../src/dsor/adapters/native/schema.sql", "../../../src/dsor/records/schema.sql", "../../../src/dsor/records/questions.sql", "../../../src/dsor/records/document-sender.sql", "../../../src/ssor/schema.sql"]) {
      await db.query(readFileSync(here(f), "utf8"));
      console.log(`Applied ${f.replace("../../../", "")}`);
    }
  } catch (e) {
    // Half a schema is worse than none. This start made the database a moment ago and it holds nothing.
    await db.end();
    await admin.query(`DROP DATABASE ${DATABASE}`);
    await admin.end();
    throw e;
  }
}
const password = randomBytes(24).toString("hex");
if (await has("SELECT 1 FROM pg_roles WHERE rolname = $1", ROLE)) await admin.query(`ALTER ROLE ${ROLE} PASSWORD '${password}'`);
else for (const statement of WORKER_ROLE_SQL) await admin.query(statement.replaceAll("ledger_worker", ROLE).replace("$PASSWORD", `'${password}'`));
if ((await db.query("SELECT 1 FROM door_firms WHERE firm_id = $1", [FIRM])).rowCount === 0) {
  const query = (text: string, params?: unknown[]) => db.query(text, params).then((r: { rows: Record<string, unknown>[] }) => r.rows);
  await postgresStore({ tx: () => { throw new Error("only the set-up is loaded here"); }, owner: query }).seed(theWorld().firm);
}
await db.end();
await admin.end();
console.log(`The made-up firm is in ${DATABASE} on ${wanted}. Starting the Worker on this computer.`);

const worker = new URL(owner);
worker.username = ROLE;
worker.password = password;
const child = spawn(here("../../../node_modules/.bin/wrangler"), ["dev", "-c", here("./wrangler.jsonc"), "--port", String(PORT), "--persist-to", here("../../../.wrangler/month-run")], {
  stdio: "inherit",
  env: { ...process.env, CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_RECORDS_DB: worker.toString(), WRANGLER_SEND_METRICS: "false" },
});
for (const signal of ["SIGINT", "SIGTERM"] as const) process.on(signal, () => child.kill(signal));
child.on("exit", (code) => process.exit(code ?? 0));
