// Set-up for a live run with the door's records in Postgres (a Neon dev branch). Runs in Node,
// outside the Worker, because only the database's owner can do these things and the Worker is
// never given the owner's connection:
//   - makes one database for the run, applies both schemas, and drops it at the end;
//   - makes the Worker's login role (ledger_worker) with a password made up for this run;
//   - runs a small desk on this computer that loads a made-up firm's set-up when the test asks.
// At the end it writes what the database holds (row counts only) to LEDGER_LIVE_DB_REPORT.
import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import pg from "pg";
import { WORKER_ROLE_SQL } from "../../src/db/records-connection";
import { postgresStore } from "../../src/dsor/records/postgres-store";

export default async function setup() {
  const plan = JSON.parse(process.env.LEDGER_LIVE_DB_PLAN ?? "null") as { ownerUrl: string; database: string; password: string; port: number; role: string } | null;
  if (!plan) return;
  const at = (database: string) => { const u = new URL(plan.ownerUrl); u.pathname = `/${database}`; return u.toString(); };
  const admin = new pg.Client({ connectionString: plan.ownerUrl });
  await admin.connect();
  await admin.query(`CREATE DATABASE ${plan.database}`);
  const pool = new pg.Pool({ connectionString: at(plan.database), max: 3 });
  for (const f of ["../../src/dsor/adapters/native/schema.sql", "../../src/dsor/records/schema.sql", "../../src/dsor/records/questions.sql", "../../src/dsor/records/document-sender.sql", "../../src/ssor/schema.sql"]) await pool.query(readFileSync(decodeURIComponent(new URL(f, import.meta.url).pathname), "utf8"));
  if (process.env.LEDGER_TEST_BREAK) await pool.query(process.env.LEDGER_TEST_BREAK);
  // The login role carries the run's name, so two runs at once cannot change each other's password.
  for (const statement of WORKER_ROLE_SQL) await admin.query(statement.replaceAll("ledger_worker", plan.role).replace("$PASSWORD", `'${plan.password}'`));

  const owner = (text: string, params?: unknown[]) => pool.query(text, params).then((r: { rows: Record<string, unknown>[] }) => r.rows);
  const store = postgresStore({ tx: () => { throw new Error("the set-up desk only loads set-up"); }, owner });
  const desk = createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      store.seed(JSON.parse(body)).then(
        () => res.writeHead(200).end("ok"),
        (e) => res.writeHead(500).end(String((e as Error).message)),
      );
    });
  });
  await new Promise<void>((done) => desk.listen(plan.port, "127.0.0.1", done));
  console.log(`\nLive run with the door's records in Postgres: host ${new URL(plan.ownerUrl).hostname.replace(/^[^.]+/, "…")}, database ${plan.database}, the Worker logs in as ${plan.role}.\n`);

  return async () => {
    await new Promise((done) => desk.close(done));
    const tables = ["door_firms", "door_members", "door_assignments", "door_decisions", "door_proposals", "door_keys", "door_transitions", "door_approvals", "door_intents", "door_intent_outcomes", "door_documents", "door_document_uses", "door_workpapers", "door_workpaper_marks"];
    const report: Record<string, unknown> = { database: plan.database, at: new Date().toISOString() };
    for (const t of tables) report[t] = Number((await owner(`SELECT count(*)::int AS n FROM ${t}`))[0]?.n);
    report.firmsWithDecisions = Number((await owner("SELECT count(DISTINCT firm_id)::int AS n FROM door_decisions"))[0]?.n);
    report.decisionsByOutcome = Object.fromEntries((await owner("SELECT body->>'outcome' AS o, count(*)::int AS n FROM door_decisions GROUP BY 1 ORDER BY 1")).map((r: Record<string, unknown>) => [String(r.o), Number(r.n)]));
    report.proposalsByLastState = Object.fromEntries((await owner("SELECT to_state AS s, count(*)::int AS n FROM (SELECT DISTINCT ON (proposal_id) to_state FROM door_transitions ORDER BY proposal_id, step DESC) x GROUP BY 1 ORDER BY 1")).map((r: Record<string, unknown>) => [String(r.s), Number(r.n)]));
    report.intentsWithoutOutcome = Number((await owner("SELECT count(*)::int AS n FROM door_intents i WHERE NOT EXISTS (SELECT 1 FROM door_intent_outcomes o WHERE o.intent_id = i.intent_id)"))[0]?.n);
    report.loginRoles = (await owner("SELECT rolname, rolsuper, rolbypassrls, rolinherit FROM pg_roles WHERE rolname IN ($1, 'ledger_app') ORDER BY 1", [plan.role]));
    report.tablesOwnedByTheWorker = Number((await owner("SELECT count(*)::int AS n FROM pg_tables WHERE tableowner IN ($1, 'ledger_app')", [plan.role]))[0]?.n);
    if (process.env.LEDGER_LIVE_DB_REPORT) writeFileSync(process.env.LEDGER_LIVE_DB_REPORT, `${JSON.stringify(report, null, 2)}\n`);
    await pool.end();
    await admin.query(`DROP DATABASE IF EXISTS ${plan.database} WITH (FORCE)`);
    await admin.query(`DROP ROLE IF EXISTS ${plan.role}`);
    await admin.end();
  };
}
