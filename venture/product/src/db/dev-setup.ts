// Sets up a database for step 20 (his picks A and B, 14 December 2026): the parts that are missing,
// each in one transaction, then the two logins Hyperdrive uses. Run by the founder against the Neon
// DEV branch with scripts/dev-setup.sh, which asks for the connection string and passwords without
// showing them. Never against production (step 26 sets that up). Running it twice changes nothing.
import { WORKER_ROLE_SQL } from "./records-connection";

type Q = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;

/** In order: each needs the ones before it. A part counts as there when its first object exists. */
export const PARTS = [
  { name: "our own ledger", file: "src/dsor/adapters/native/schema.sql", marker: "SELECT to_regclass('public.ledger_entries') IS NOT NULL AS there" },
  { name: "the door's records", file: "src/dsor/records/schema.sql", marker: "SELECT to_regclass('public.door_firms') IS NOT NULL AS there" },
  { name: "the worker's questions", file: "src/dsor/records/questions.sql", marker: "SELECT to_regclass('public.door_questions') IS NOT NULL AS there" },
  { name: "the case file", file: "src/ssor/schema.sql", marker: "SELECT to_regclass('public.matters') IS NOT NULL AS there" },
  { name: "sign-in's tables (Better Auth)", file: "src/auth/schema.generated.sql", marker: `SELECT to_regclass('public."user"') IS NOT NULL AS there` },
  { name: "the walls between sign-in and the records", file: "src/auth/postgres.sql", marker: "SELECT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'auth_copy_firm') AS there" },
  { name: "the AI apps' sign-in tables (Better Auth)", file: "src/auth/connector-schema.generated.sql", marker: `SELECT to_regclass('public."oauthClient"') IS NOT NULL AS there` },
  { name: "the wall around the AI apps' sign-in tables", file: "src/auth/connector.sql", marker: `SELECT has_table_privilege('ledger_auth', '"oauthClient"', 'SELECT') AS there` },
  { name: "WhatsApp and Telegram links", file: "src/channels/schema.sql", marker: "SELECT to_regclass('public.channel_links') IS NOT NULL AS there" },
  { name: "the sample client button (step 22)", file: "src/sample/schema.sql", marker: "SELECT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'add_sample_client') AS there" },
  { name: "the sample client button, for the signed-in person only (step 24)", file: "src/sample/signed-in-user.sql", marker: "SELECT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'add_sample_client_inner') AS there" },
  { name: "removing a linked number (step 24)", file: "src/channels/linking.sql", marker: "SELECT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'channel_peek_code') AS there" },
  { name: "who sent a document (step 24)", file: "src/dsor/records/document-sender.sql", marker: "SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'door_documents' AND column_name = 'sent_by') AS there" },
  { name: "the second sample client, with work in its month (step 24)", file: "src/sample/second-sample.sql", marker: "SELECT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'add_sample_client_named') AS there" },
  { name: "sign-in tries and confirmed reviewers (step 24)", file: "src/auth/step24-schema.generated.sql", marker: `SELECT to_regclass('public."reviewerCheck"') IS NOT NULL AS there` },
  { name: "the wall around those two", file: "src/auth/step24.sql", marker: `SELECT has_table_privilege('ledger_auth', '"reviewerCheck"', 'SELECT') AS there` },
  // Step 24 (founder's decision, 18 December 2026): roles are a list. A fresh door_members has the column already.
  { name: "roles as a list (step 24)", file: "src/dsor/records/roles-list.sql", marker: "SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'door_members' AND column_name = 'roles') AS there" },
  // Step 25: one row per job, per model call, per entry a job proposed and per outcome, and the report's read-only role.
  // Its last object is the marker, so a part stopped halfway (it cannot be: one transaction) would not read as there.
  { name: "usage rows and the weekly report (step 25)", file: "src/usage/schema.sql", marker: "SELECT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'usage_activated_firms') AS there" },
  // Step 25, the founder's measures of 19 December 2026: the student-or-friend mark, nudges, who started a month and
  // when an entry was proposed. The first part is already on the dev branch, so this is a part of its own.
  { name: "students' and friends' firms, nudges, who started a month and when an entry was proposed (step 25)", file: "src/usage/schema-2.sql", marker: "SELECT to_regclass('public.usage_nudges') IS NOT NULL AND has_table_privilege('usage_reporter', 'public.usage_nudges', 'SELECT') AS there" },
  // Step 26, item 6 of the founder's brief: rehearsal firms, left out of every number. Its marker is its last grant.
  { name: "rehearsal firms (step 26)", file: "src/usage/schema-3.sql", marker: "SELECT CASE WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'door_firms' AND column_name = 'rehearsal') THEN has_column_privilege('usage_reporter', 'public.door_firms', 'rehearsal', 'SELECT') ELSE false END AS there" },
  // Step 26, item 3 of the founder's brief: the feedback intake, one row per item a signed-in person sends, read weekly
  // by the founder as usage_reporter. Its marker is its last grant.
  { name: "the feedback intake (step 26)", file: "src/feedback/schema.sql", marker: "SELECT to_regclass('public.feedback_items') IS NOT NULL AND has_table_privilege('usage_reporter', 'public.feedback_items', 'SELECT') AS there" },
  // Step 26 (the founder's yes of 20 December 2026): a client's month brought in as one checked package, by one
  // function, with each file's fingerprint, who and when. Its marker is the function the Worker may call.
  { name: "bringing a client's month in (step 26)", file: "src/import/schema.sql", marker: "SELECT to_regclass('public.door_import_files') IS NOT NULL AND has_function_privilege('ledger_app', 'public.import_client_month(text, text, jsonb, jsonb, jsonb)', 'EXECUTE') AS there" },
  // Step 29: who made each model call, for what, over which data, and why it was handed over; then company keys.
  { name: "who made each model call, and why it was handed over (step 29)", file: "src/usage/routing.sql", marker: "SELECT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'usage_fallback_has_reason') AS there" },
  { name: "company keys for the public API (step 29)", file: "src/platform/api-keys.sql", marker: "SELECT CASE WHEN to_regprocedure('public.api_key_by_hash(text)') IS NULL THEN false ELSE has_function_privilege('ledger_app', 'public.api_key_by_hash(text)', 'EXECUTE') END AS there" },
  // Step 30: each client's own connection to an outside system, sealed, inside the firm's wall. Before the deletion part,
  // which gives the eraser every firm table there is when it runs.
  { name: "each client's own connections (step 30)", file: "src/dsor/connections.sql", marker: "SELECT to_regclass('public.door_client_connections') IS NOT NULL AS there" },
  // Step 30 (the founder's choice of 21 December 2026): deleting a firm that leaves, in two stages, with a record of
  // each store cleared. Its marker is the Worker's grant, the last thing it does.
  { name: "deleting a firm that leaves (step 30)", file: "src/deletion/schema.sql", marker: "SELECT CASE WHEN to_regprocedure('public.deletion_cloud_done(uuid, text, text, bigint, bigint, text)') IS NULL THEN false ELSE has_function_privilege('ledger_app', 'public.deletion_cloud_done(uuid, text, text, bigint, bigint, text)', 'EXECUTE') END AS there" },
  // The fault of 25 December 2026: the deletion part's guard stopped every announcement from being marked as sent. Its marker is the guard's own search_path.
  { name: "marking an announcement as sent, mended (25 December 2026)", file: "src/deletion/outbox-mark.sql", marker: "SELECT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'outbox_only_sent_once' AND 'search_path=public, pg_temp' = ANY (proconfig)) AS there" },
  // Step 32: search by meaning. After the deletion part, whose loop has already run where it is live: the two firm tables
  // here carry the eraser's rules themselves. Its marker is its last grant.
  { name: "search by meaning (step 32)", file: "src/search/schema.sql", marker: "SELECT CASE WHEN to_regclass('public.knowledge_passages') IS NULL THEN false ELSE has_table_privilege('ledger_app', 'public.knowledge_passages', 'SELECT') END AS there" },
  // Step 33: the activity log, the monthly access list and the clean-up. Last: it reads and guards tables of the parts above.
  { name: "the activity log, the access list and the clean-up (step 33)", file: "src/controls/schema.sql", marker: "SELECT to_regprocedure('public.retention_run()') IS NOT NULL AS there" },
  // Step 36: a row for each run of the contribution statement, which reads every firm's usage rows.
  { name: "who ran the contribution statement (step 36)", file: "src/usage/report-runs.sql", marker: "SELECT CASE WHEN to_regclass('public.report_runs') IS NULL THEN false ELSE has_column_privilege('usage_reporter', 'public.report_runs', 'scope', 'INSERT') END AS there" },
  // Step 37: billing. After the signed months it charges for and the deletion part, whose rules its tables carry themselves.
  { name: "billing (step 37)", file: "src/billing/schema.sql", marker: "SELECT CASE WHEN to_regclass('public.billing_dispute_decisions') IS NULL THEN false ELSE has_table_privilege('ledger_app', 'public.billing_dispute_decisions', 'SELECT') END AS there" },
  // Step 39: the firm's own skills and who may connect an AI app. After the activity log, whose kinds it adds to.
  { name: "the firm's skills and who may connect (step 39)", file: "src/skills/schema.sql", marker: "SELECT CASE WHEN to_regprocedure('public.connect_rule_of(text)') IS NULL THEN false ELSE has_function_privilege('ledger_app', 'public.connect_rule_of(text)', 'EXECUTE') END AS there" },
  // Step 42: the founder's weekly brief. It reads the firm record, the case file and the usage tables.
  { name: "the founder's weekly brief (step 42)", file: "src/brief/schema.sql", marker: "SELECT CASE WHEN to_regprocedure('public.weekly_brief_ended(date, integer, text)') IS NULL THEN false ELSE has_function_privilege('ledger_app', 'public.weekly_brief_ended(date, integer, text)', 'EXECUTE') END AS there" },
  // Step 43: experience, candidates, the gate's reports and memory. After the activity log, search and the deletion part, whose functions it uses.
  { name: "the worker that learns (step 43)", file: "src/learning/schema.sql", marker: "SELECT CASE WHEN to_regprocedure('public.lesson_revoke(text, uuid)') IS NULL THEN false ELSE has_function_privilege('lesson_approver', 'public.lesson_revoke(text, uuid)', 'EXECUTE') END AS there" },
  // Step 43's value test: names a bank cuts short. Its marker is the function's own text, as the first version has the same name.
  { name: "names a bank cuts short, in lessons (step 43)", file: "src/learning/cut-names.sql", marker: "SELECT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'lesson_matches' AND prosrc LIKE '%starts_with%') AS there" },
  { name: "a lesson returns after three newer months (step 43, rules version 2)", file: "src/learning/newer-months.sql", marker: "SELECT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'lesson_last_opposite') AS there" },
  // Step 44: releases of lessons, the canary, the way back and the learning budget. After step 43's part, whose tables it reads.
  { name: "releases of lessons and the learning budget (step 44)", file: "src/learning/releases.sql", marker: "SELECT CASE WHEN to_regprocedure('public.learning_may_dream()') IS NULL THEN false ELSE has_function_privilege('ledger_app', 'public.learning_may_dream()', 'EXECUTE') END AS there" },
  { name: "why the privacy filter stopped a lesson (step 44)", file: "src/learning/release-why.sql", marker: "SELECT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'release_checks_why_is_no_pass') AS there" },
  { name: "what the second review of the releases found (step 44)", file: "src/learning/release-fixes.sql", marker: "SELECT to_regprocedure('public.release_job_has(text)') IS NOT NULL AS there" },
  { name: "what the third review of the releases found (step 44)", file: "src/learning/release-fixes-2.sql", marker: "SELECT to_regprocedure('public.lesson_list_print(uuid[])') IS NOT NULL AS there" },
  // Step 45: one outside company serves one firm's client at a time. After the deletion part, whose rules it carries itself. Its marker is its last grant.
  { name: "one company, one firm (step 45)", file: "src/dsor/one-firm.sql", marker: "SELECT CASE WHEN to_regclass('public.door_company_claims') IS NULL THEN false ELSE has_table_privilege('ledger_app', 'public.door_company_claims', 'INSERT') END AS there" },
  { name: "single sign-on's table (Better Auth, step 47)", file: "src/auth/sso-schema.generated.sql", marker: `SELECT to_regclass('public."ssoProvider"') IS NOT NULL AS there` },
  { name: "the walls around single sign-on (step 47)", file: "src/auth/sso.sql", marker: "SELECT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'deletion_sign_in_before_sso') AS there" },
  { name: "the sandbox firm (step 47)", file: "src/sandbox/schema.sql", marker: "SELECT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'sandbox_reset') AS there" },
  // Step 30's last open part: after the deletion part, whose rules it carries itself. Its marker is its last grant.
  { name: "the files sent in a conversation (step 30)", file: "src/deletion/conversation-files.sql", marker: "SELECT CASE WHEN to_regclass('public.conversation_files') IS NULL THEN false ELSE has_table_privilege('ledger_app', 'public.conversation_files', 'INSERT') END AS there" },
  // Step 44's off switch. Its marker is its last grant.
  { name: "learning's off switch (step 44)", file: "src/learning/off-switch.sql", marker: "SELECT CASE WHEN to_regprocedure('public.learning_off()') IS NULL THEN false ELSE has_function_privilege('ledger_app', 'public.learning_off()', 'EXECUTE') END AS there" },
  // Step 43's repairs, last: it replaces a function of step 43's part and adds the draft procedures, which read the case file.
  { name: "two checks at the same moment, and draft procedures (step 43)", file: "src/learning/gate-fixes.sql", marker: "SELECT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'procedure_drafts_evidence') AS there" },
] as const;

/** Step 43: the Worker's login may step into the dream's and the gate's roles too, one at a time, as into the app's. */
export const LEARNING_ROLES_SQL = [
  "GRANT lesson_dreamer TO ledger_worker WITH INHERIT FALSE, SET TRUE",
  "GRANT lesson_gate TO ledger_worker WITH INHERIT FALSE, SET TRUE",
] as const;

/**
 * Sign-in's login. Hyperdrive cannot pass a startup role, so this login has sign-in's grants directly
 * (INHERIT) and may not step into any other role (SET FALSE). It reaches sign-in's tables only.
 */
export const AUTH_ROLE_SQL = [
  "CREATE ROLE ledger_auth_login LOGIN INHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD $PASSWORD",
  "GRANT ledger_auth TO ledger_auth_login WITH INHERIT TRUE, SET FALSE",
] as const;

const LOGINS = [
  { name: "ledger_worker", sql: WORKER_ROLE_SQL, key: "worker" },
  { name: "ledger_auth_login", sql: AUTH_ROLE_SQL, key: "auth" },
] as const;

/** `names` is for tests only: logins are shared by every database in a Postgres cluster, so each test makes its own. */
export async function setUpDatabase(q: Q, read: (path: string) => string, passwords: { worker?: string; auth?: string }, names: { worker: string; auth: string } = { worker: "ledger_worker", auth: "ledger_auth_login" }): Promise<string[]> {
  const report: string[] = [];
  for (const part of PARTS) {
    if ((await q(part.marker))[0]?.there === true) {
      report.push(`${part.name}: already there`);
      continue;
    }
    // One query with no parameters runs as one transaction: if any statement fails, none of the part stays.
    try {
      await q(read(part.file));
    } catch (e) {
      throw new Error(`Stopped at "${part.name}": ${(e as Error).message}. Nothing of that part was kept, and nothing after it was tried.`);
    }
    report.push(`${part.name}: added`);
  }
  for (const login of LOGINS) {
    const role = names[login.key];
    if (!/^[a-z_][a-z0-9_]{0,62}$/.test(role)) throw new Error("A login name must be plain lowercase letters, digits and underscores.");
    const exists = (await q("SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = $1) AS there", [role]))[0]?.there === true;
    if (exists) {
      report.push(`login ${role}: already there; password not changed`);
      continue;
    }
    const password = passwords[login.key];
    if (!password) {
      report.push(`login ${role}: not made (no password given)`);
      continue;
    }
    // The password is quoted by Postgres itself (format %L), never pasted into the statement by us.
    const [create, grant] = login.sql.map((x) => x.replace(login.name, role));
    const stmt = (await q("SELECT format(replace($1, '$PASSWORD', '%L'), $2::text) AS s", [create, password]))[0]?.s;
    await q(`${String(stmt)}; ${grant}`);
    report.push(`login ${role}: added`);
  }
  // Also for a login made before step 43. Giving a right it already has changes nothing.
  if ((await q("SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = $1) AS there", [names.worker]))[0]?.there === true) {
    for (const x of LEARNING_ROLES_SQL) await q(x.replace("ledger_worker", names.worker));
  }
  return report;
}

// Assumed by Claude:
// - A part whose first table or function exists is complete, because each part is applied in one transaction.
// - The founder's owner login on Neon may create roles (Neon's owner role has CREATEROLE through neon_superuser).
// - Step 25: the usage part's marker is its last function, so a part found half there cannot read as there.
// - Step 30 (22 December 2026): the connections part comes before the deletion part, so the eraser is given every firm table there is, that one included.
