// Run by scripts/prod-look.sh, never by hand. A READ-ONLY look at the Neon PRODUCTION branch before step 26 sets it
// up: which databases it holds, which tables in each with their row counts, which roles, and what the setup's markers
// would say. It reads no row's contents, only counts and names, and every query runs in a READ ONLY transaction.
import { readFileSync } from "node:fs";
import pg from "pg";

const url = process.env.LOOK_URL;
if (!url) throw new Error("No connection string. Nothing was run.");
const out = [];
const say = (line = "") => out.push(line);

async function readOnly(dbUrl, work) {
  const c = new pg.Client({ connectionString: dbUrl });
  await c.connect();
  try {
    await c.query("BEGIN READ ONLY");
    const q = (t, p) => c.query(t, p).then((r) => r.rows);
    // A query that may fail (a setting or role that doesn't exist here) runs inside a savepoint, so the look goes on.
    q.maybe = async (t) => {
      await c.query("SAVEPOINT look");
      try {
        const rows = await q(t);
        await c.query("RELEASE SAVEPOINT look");
        return rows;
      } catch (e) {
        await c.query("ROLLBACK TO SAVEPOINT look");
        throw e;
      }
    };
    const result = await work(q);
    await c.query("ROLLBACK");
    return result;
  } finally {
    await c.end();
  }
}
const urlFor = (db) => {
  const u = new URL(url);
  u.pathname = `/${db}`;
  return u.toString();
};

say(`Read-only look at the Neon production branch, ${new Date().toISOString()}`);
say("Only names and counts are read; no row's contents. Connection string and host left out.");
say();
const top = await readOnly(url, async (q) => ({
  branch: (await q.maybe("SHOW neon.branch_id").catch(() => [{ "neon.branch_id": "not a Neon database" }]))[0]["neon.branch_id"],
  version: (await q("SHOW server_version"))[0].server_version,
  dbs: (await q("SELECT datname FROM pg_database WHERE NOT datistemplate ORDER BY datname")).map((r) => r.datname),
  roles: await q("SELECT rolname, rolcanlogin, rolbypassrls FROM pg_roles WHERE rolname !~ '^(pg_|neon_)' AND rolname NOT IN ('cloud_admin', 'neon_superuser') ORDER BY rolname"),
}));
// The dev branch is staging's database (project ledger-desk, branch dev, step 16): never looked at as production.
if (top.branch === "br-steep-glitter-aw94ew1n") {
  console.log("That is the dev branch (staging's database), not production. Nothing more was read.");
  process.exit(1);
}
say(`Branch: ${top.branch}`);
say(`Postgres: ${top.version}`);
say(`Databases: ${top.dbs.join(", ")}`);
say();
say("Roles (system roles left out):");
for (const r of top.roles) say(`  ${r.rolname}${r.rolcanlogin ? ", can log in" : ""}${r.rolbypassrls ? ", BYPASSRLS" : ""}`);
say();

// The setup's own markers, read from the source so they stay the same as src/db/dev-setup.ts.
const setup = readFileSync(new URL("../src/db/dev-setup.ts", import.meta.url), "utf8");
const markers = [...setup.matchAll(/\{ name: "([^"]+)", file: "[^"]+", marker: ("|`)(.+?)\2 \}/g)].map((m) => ({ name: m[1], marker: m[3] }));

for (const db of top.dbs.filter((d) => d !== "postgres")) {
  const info = await readOnly(urlFor(db), async (q) => {
    const tables = await q(
      "SELECT n.nspname AS schema, c.relname AS name, c.relrowsecurity AS rls, c.relforcerowsecurity AS forced FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relkind IN ('r', 'p') AND n.nspname NOT IN ('pg_catalog', 'information_schema') AND n.nspname !~ '^pg_' ORDER BY 1, 2",
    );
    for (const t of tables) t.rows = (await q(`SELECT count(*)::int AS n FROM ${pg.escapeIdentifier(t.schema)}.${pg.escapeIdentifier(t.name)}`))[0].n;
    const functions = (await q("SELECT count(*)::int AS n FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public'"))[0].n;
    const parts = [];
    for (const m of markers) parts.push({ name: m.name, there: await q.maybe(m.marker).then((r) => r[0]?.there === true, (e) => `could not check (${e.message.split("\n")[0]})`) });
    return { tables, functions, parts };
  });
  say(`Database "${db}": ${info.tables.length} tables, ${info.functions} functions in public`);
  for (const t of info.tables) say(`  ${t.schema}.${t.name}: ${t.rows} rows${t.forced ? ", row security forced" : t.rls ? ", row security on (not forced)" : ""}`);
  say(`  What the setup's markers would say here (src/db/dev-setup.ts):`);
  for (const p of info.parts) say(`    ${p.name}: ${p.there === true ? "already there" : p.there === false ? "missing" : p.there}`);
  say();
}
console.log(out.join("\n"));

// Assumed by Claude:
// - The owner's connection may read every table on the branch; a table it cannot read stops the look with an error, and nothing changes.
// - A marker that fails (a role it names doesn't exist yet) is shown as "could not check", not as missing.
