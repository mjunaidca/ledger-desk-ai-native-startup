// For the fail-first check only: npm run force -- off, run the tests, then
// npm run force -- on. Leaves FORCE on unless you say "off".
import pg from "pg";
import { readDevVars } from "../src/devvars";

const mode = process.argv[2];
if (mode !== "on" && mode !== "off") throw new Error('usage: npm run force -- on|off');
const client = new pg.Client({ connectionString: readDevVars().ADMIN_DATABASE_URL });
await client.connect();
await client.query(`ALTER TABLE notes ${mode === "on" ? "" : "NO "}FORCE ROW LEVEL SECURITY`);
const r = await client.query("SELECT relrowsecurity, relforcerowsecurity FROM pg_class WHERE relname = 'notes'");
await client.end();
console.log(`notes: row level security enabled=${r.rows[0].relrowsecurity}, forced=${r.rows[0].relforcerowsecurity}`);
