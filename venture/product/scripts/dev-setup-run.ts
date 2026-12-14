// Run by scripts/dev-setup.sh, never by hand: it reads the connection string and the two passwords from
// its environment, which the shell script filled without showing them. Prints only what it did.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import pg from "pg";
import { setUpDatabase } from "../src/db/dev-setup";

const url = process.env.SETUP_URL;
if (!url) throw new Error("No connection string was given. Nothing was run.");
const root = process.env.SETUP_ROOT ?? process.cwd();
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const where = (await client.query("SELECT current_database() AS db, current_user AS me, version() AS v")).rows[0] as { db: string; me: string; v: string };
  console.log(`Database ${where.db}, as ${where.me} (${String(where.v).split(" ").slice(0, 2).join(" ")})`);
  const report = await setUpDatabase(
    (text, params) => client.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows),
    (path) => readFileSync(join(root, path), "utf8"),
    { worker: process.env.SETUP_WORKER_PW, auth: process.env.SETUP_AUTH_PW },
  );
  for (const line of report) console.log(`- ${line}`);
  // The shell script makes the Hyperdrive configs only for logins added now, whose passwords it holds.
  console.log(`MADE=${report.filter((l) => l.endsWith(": added") && l.startsWith("login ")).map((l) => l.split(" ")[1]?.replace(":", "")).join(",")}`);
} finally {
  await client.end();
}
