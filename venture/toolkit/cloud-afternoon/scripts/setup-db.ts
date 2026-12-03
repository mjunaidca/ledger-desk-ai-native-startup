// Creates the two toolkit roles with new random passwords, runs the
// migrations, and writes their connection strings into .dev.vars.
// Run as: npm run setup-db. Prints no secrets.
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import pg from "pg";
import { readDevVars } from "../src/devvars";

const vars = readDevVars();
const admin = vars.ADMIN_DATABASE_URL;
if (!admin || admin.includes("<password>")) throw new Error("Set ADMIN_DATABASE_URL in .dev.vars first");

const client = new pg.Client({ connectionString: admin });
await client.connect();

const urls: Record<string, string> = {};
for (const [role, key] of [["toolkit_owner", "OWNER_DATABASE_URL"], ["toolkit_worker", "DATABASE_URL"]] as const) {
  const password = randomBytes(24).toString("hex"); // hex only, safe to quote
  const exists = await client.query("SELECT 1 FROM pg_roles WHERE rolname = $1", [role]);
  const verb = exists.rowCount ? "ALTER" : "CREATE";
  await client.query(`${verb} ROLE ${role} WITH LOGIN NOBYPASSRLS PASSWORD '${password}'`);
  const url = new URL(admin);
  url.username = role;
  url.password = password;
  urls[key] = url.toString();
}
// The admin must be able to act as toolkit_owner to hand it the table.
await client.query("GRANT toolkit_owner TO CURRENT_USER");
await client.query("GRANT USAGE ON SCHEMA public TO toolkit_owner, toolkit_worker");
// An owner of a table must be allowed to create in its schema.
await client.query("GRANT CREATE ON SCHEMA public TO toolkit_owner");

for (const file of ["001_notes.sql", "002_seed.sql"]) {
  await client.query(readFileSync(new URL(`../migrations/${file}`, import.meta.url), "utf8"));
}

const check = await client.query(
  "SELECT rolname, rolbypassrls, rolsuper FROM pg_roles WHERE rolname IN ('toolkit_owner','toolkit_worker') ORDER BY rolname",
);
await client.end();

let text = readFileSync(".dev.vars", "utf8");
for (const [key, value] of Object.entries(urls)) {
  const line = `${key}="${value}"`;
  text = new RegExp(`^${key}=.*$`, "m").test(text) ? text.replace(new RegExp(`^${key}=.*$`, "m"), line) : `${text.trimEnd()}\n${line}\n`;
}
writeFileSync(".dev.vars", text);

console.log("Roles (neither may bypass row-level security):");
for (const r of check.rows) console.log(`  ${r.rolname}: bypassrls=${r.rolbypassrls} superuser=${r.rolsuper}`);
console.log("Migrations and made-up seed rows applied. Wrote DATABASE_URL and OWNER_DATABASE_URL to .dev.vars (values not shown).");
