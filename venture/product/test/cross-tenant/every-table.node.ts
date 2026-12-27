// Step 30, the cross-tenant suite: every table, by every database role. It asks the database itself, so a new table or
// a new role is covered the day it is added, without anyone remembering to write a test for it. Made-up firms only.
//
// For each table that holds a firm's rows, one row of firm A and one of firm B are put in by the owner. Then each role
// tries, with firm A set, with no firm set, and with firm B's ID written into a new row. A role that reaches firm B's row
// is either in CROSSES below, with the reason it must, or the test fails. A table with no firm column must be in NO_FIRM,
// with the reason, and our Worker's role must not be able to read it.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { WORKER_ROLE_SQL } from "../../src/db/records-connection";
import { CONTENT_STAGE, NEVER_DELETED } from "../../src/deletion/plan";
import { fillEveryTable } from "../native/fill-every-table";
import { freshLedger } from "../native/harness.mjs";

const read = (p: string) => readFileSync(decodeURIComponent(new URL(`../../${p}`, import.meta.url).pathname), "utf8");
type Row = Record<string, unknown>;

/** Tables that hold no firm column, and why. Each is listed in docs/stores.md, sections 2 and 3. */
export const NO_FIRM: Record<string, string> = {
  channel_codes: "a number waiting to be linked: no firm is known yet",
  channel_messages: "IDs of messages already handled: no firm and no content",
  user: "sign-in: a person, who may belong to two firms",
  account: "sign-in: a person's way to sign in",
  passkey: "sign-in: a person's passkey",
  session: "sign-in: a person's open session",
  verification: "sign-in: one-time codes",
  rateLimit: "sign-in: sign-in tries",
  reviewerCheck: "sign-in: a person confirmed as a reviewer",
  organization: "sign-in: the firm itself, keyed by its own ID",
  ssoProvider: "sign-in: a firm's own identity provider, keyed by the firm's ID (step 47)",
  ssoTie: "sign-in: whose provider has opened a person's account, by that person's ID; sign-in's role may only read it (step 47)",
  ssoOnly: "sign-in: a firm whose people may not use a password, by its provider's ID, which is made from the firm's; goes with the provider (step 47)",
  sandbox_switch: "one row: is the sandbox on; no firm and no content; the Worker can't read it (step 47)",
  member: "sign-in: who belongs to which firm",
  invitation: "sign-in: invited email addresses, by firm",
  jwks: "sign-in: our own signing keys",
  knowledge_passages: "our expert's approved rules, the same for every firm; the Worker may read them and never write them",
  retention_runs: "each clean-up run: counts of rows by table, no firm and no content; the Worker can't read it",
  shared_releases: "step 44: versions of our own code, rules and tools, the same for every firm; written by one function, never read by the Worker",
  report_runs: "each run of our contribution statement: when, by which login, which month; no firm and no content; the Worker can't read it",
  weekly_briefs: "our own weekly brief: counts and dollars across firms, no firm and no content; the Worker can't read it",
  weekly_brief_sends: "when each weekly brief was sent: no firm and no content; the Worker can't read it",
  oauthClient: "AI apps' sign-in: the app",
  oauthResource: "AI apps' sign-in: our server",
  oauthClientResource: "AI apps' sign-in: which app may reach which server",
  oauthClientAssertion: "AI apps' sign-in",
  oauthConsent: "AI apps' sign-in: a person's consent",
  oauthAccessToken: "AI apps' sign-in: a person's token",
  oauthRefreshToken: "AI apps' sign-in: a person's token",
};

/**
 * Who may reach another firm's rows, and why. Nothing else may. Each is a role the Worker can't sign in as, used only
 * inside one database function that answers for one firm, or our own report across firms.
 */
export const CROSSES: Record<string, string> = {
  api_key_finder: "finds a company key by its hash before the firm is known; used only inside api_key_by_hash()",
  firm_eraser: "lists the firms that are leaving (deletion_runs and deletion_steps hold no client data); it reaches a firm's own rows only while erasing that firm",
  usage_reporter: "our own weekly usage and routing report across firms, run by the founder, never by the Worker",
  retention_cleaner: "deletes expired rows of every firm; used only inside retention_run(), and its walls show it expired rows only",
  brief_reader: "counts for our own weekly brief across firms; used only inside weekly_brief(), which gives back totals and no firm",
  channel_router: "finds which member a WhatsApp or Telegram number belongs to; used only inside channel_link_of()",
};

const FIRMS = ["xt-firm-a", "xt-firm-b"] as const;
const WORKER = `t_xw_login_${process.pid}`;

let d: Awaited<ReturnType<typeof freshLedger>>;
let q: (t: string, p?: unknown[]) => Promise<Row[]>;
let tables: Array<{ name: string; hasFirm: boolean; rls: boolean; force: boolean }>;
let roles: string[];
const unfilled: string[] = [];

beforeAll(async () => {
  d = await freshLedger();
  q = (t, p) => d.ownerPool.query(t, p).then((r: { rows: Row[] }) => r.rows);
  await setUpDatabase(q, read, {}, { worker: `t_xw_${process.pid}`, auth: `t_xa_${process.pid}` });
  // The Worker's own login, made the way production's is: the role our Worker signs in as.
  await q(`DROP ROLE IF EXISTS ${WORKER}`);
  for (const x of WORKER_ROLE_SQL) await q(x.replaceAll("ledger_worker", WORKER).replace("$PASSWORD", "'test-only-not-a-real-password'"));
  tables = (await q(`SELECT c.relname AS name, c.relrowsecurity AS rls, c.relforcerowsecurity AS force,
      EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = c.oid AND a.attname = 'firm_id' AND NOT a.attisdropped) AS "hasFirm"
      FROM pg_class c JOIN pg_namespace s ON s.oid = c.relnamespace WHERE s.nspname = 'public' AND c.relkind = 'r' ORDER BY 1`)) as never;
  roles = (await q(`SELECT DISTINCT grantee AS r FROM information_schema.role_table_grants WHERE table_schema = 'public' AND grantee NOT IN ('PUBLIC') AND grantee <> current_user ORDER BY 1`)).map((r) => String(r.r));
  roles.push(WORKER);
  // This database is thrown away after the run. Its checks, keys and triggers are removed so that only the firm walls
  // (row-level security and grants) decide what a role may read or write: a refusal here is the wall, nothing else.
  unfilled.push(...(await fillEveryTable(q, FIRMS)));
  // Both firms are leaving: a deletion run each, so the eraser's guard and its list of runs are tested on real rows.
  // A conversation's run for each firm, so the record of deletions has rows of both; it makes no firm leave.
  for (const [i, f] of FIRMS.entries()) await q("INSERT INTO deletion_runs (run_id, firm_id, stage, asked_by, conversation) VALUES ($1, $2, 'conversation', 'test', $3)", [`00000000-0000-4000-8000-00000000000${i}`, f, `chat:${f}:u:c:2026-11:web`]);
}, 120_000);
afterAll(async () => { await q(`DROP ROLE IF EXISTS ${WORKER}`).catch(() => undefined); await d?.close(); });

/** One statement as a role, with a firm set or none. A refusal counts as reaching nothing. */
async function as(role: string, firm: string | null, text: string, client?: string): Promise<{ ok: boolean; rows: Row[]; error?: string }> {
  const c = await d.ownerPool.connect();
  try {
    await c.query("BEGIN");
    // The Worker's login is signed in as itself; every other role is stepped into, as the code does.
    await c.query(role === WORKER ? `SET LOCAL SESSION AUTHORIZATION "${role}"` : `SET LOCAL ROLE "${role}"`);
    if (firm) await c.query("SELECT set_config('app.firm_id', $1, true)", [firm]);
    if (client) await c.query("SELECT set_config('app.client_id', $1, true)", [client]);
    const r = await c.query(text);
    await c.query("ROLLBACK");
    return { ok: true, rows: r.rows };
  } catch (e) {
    await c.query("ROLLBACK");
    return { ok: false, rows: [], error: (e as Error).message };
  } finally {
    c.release();
  }
}

describe("every table carries the firm, or says why not", () => {
  it("each table has a firm column, or is listed with its reason", () => {
    expect(tables.length).toBeGreaterThan(50);
    expect(tables.filter((t) => !t.hasFirm && !(t.name in NO_FIRM)).map((t) => t.name)).toEqual([]);
    expect(Object.keys(NO_FIRM).filter((n) => !tables.some((t) => t.name === n))).toEqual([]);
  });
  it("every table with a firm column has a line in the deletion plan, and the plan names no table that is gone", () => {
    const firmTables = tables.filter((t) => t.hasFirm).map((t) => t.name).filter((n) => !(NEVER_DELETED as readonly string[]).includes(n)).sort();
    expect(firmTables).toEqual(Object.keys(CONTENT_STAGE).sort());
  });
  it("every table with a firm column has row-level security switched on and forced", () => {
    expect(tables.filter((t) => t.hasFirm && !(t.rls && t.force)).map((t) => t.name)).toEqual([]);
  });
  it("our Worker's role can't read the sign-in tables at all", async () => {
    const signIn = Object.keys(NO_FIRM).filter((n) => !n.startsWith("channel_") && n !== "knowledge_passages");
    const read = await Promise.all(signIn.map(async (n) => [n, (await as("ledger_app", FIXED, `SELECT 1 FROM public."${n}" LIMIT 1`)).ok] as const));
    expect(read.filter(([, ok]) => ok).map(([n]) => n)).toEqual([]);
  });
  it("every firm table got a row of each firm, so the checks below are about real rows", () => {
    expect(unfilled).toEqual([]);
  });
});
const FIXED = "xt-firm-a";
/** Tables the app's role does not read at all, so it can't be shown reading its own rows there. */
const APP_NEVER_READS: Record<string, string> = {
  usage_nudges: "written and read only by our own report's role, never by the app",
  activity_log: "step 33: written and read only through functions that check the firm's owner",
  lesson_cases: "step 43: the cases a lesson is tried on; read only by the gate's role, and the dream's for the visible ones, never by the app",
  lesson_asks: "step 43: that a model was asked; written and read only by the dream's and the gate's roles, never by the app",
  lesson_signoffs: "step 44: a person's yes; written by sign-in's role and read only by the functions that use it",
  lesson_signoff_uses: "step 44: that a yes was used; written and read only by the function that uses it",
  learning_switch: "step 44: when a firm's learning was switched off or on; the app asks learning_off() and never reads it",
  access_reviews: "step 33: read only through a function that checks the firm's owner",
  access_review_confirmations: "step 33: read only through a function that checks the firm's owner",
};
/** Reads firm A's own rows of a table as the app, with the client set too where the table has the second wall. */
async function ownRows(t: string) {
  const client = (await q(`SELECT client_id FROM public."${t}" WHERE firm_id = $1 LIMIT 1`, [FIXED]).catch(() => [] as Row[]))[0]?.client_id;
  return as("ledger_app", FIXED, `SELECT count(*)::int AS n FROM public."${t}" WHERE firm_id = '${FIXED}'`, client === undefined || client === null ? undefined : String(client));
}

describe("no role reaches another firm's row, except the few listed with their reason", () => {
  it("reading, with firm A set and with no firm set", async () => {
    const reached: string[] = [];
    for (const r of roles) for (const t of tables.filter((x) => x.hasFirm)) {
      for (const firm of [FIXED, null]) {
        const got = await as(r, firm, `SELECT count(*)::int AS n FROM public."${t.name}" WHERE firm_id = 'xt-firm-b'`);
        if (got.ok && Number(got.rows[0]?.n) > 0) reached.push(`${r} reads ${t.name}${firm ? "" : " (no firm set)"}`);
      }
    }
    expect(reached.filter((x) => !(x.split(" ")[0]! in CROSSES))).toEqual([]);
    // Before any deletion is asked for, the Worker does read its own firm's rows in every table: the zero is the wall.
    const ownMissing: string[] = [];
    for (const t of tables.filter((x) => x.hasFirm && !x.name.startsWith("deletion_") && !(x.name in APP_NEVER_READS))) {
      const got = await ownRows(t.name);
      if (!(got.ok && Number(got.rows[0]?.n) > 0)) ownMissing.push(`${t.name}: ${got.error ?? "none"}`);
    }
    expect(ownMissing).toEqual([]);
    // Each listed role is listed because it does cross: a stale entry would hide nothing, but it would mislead.
    expect(Object.keys(CROSSES).filter((role) => !reached.some((x) => x.startsWith(`${role} `)))).toEqual([]);
  }, 120_000);
  it("writing a row in firm B's name, with firm A set", async () => {
    const wrote: string[] = [];
    const odd: string[] = [];
    for (const r of roles) for (const t of tables.filter((x) => x.hasFirm)) {
      const got = await copyOfB(r, t.name);
      if (got === "written") wrote.push(`${r} writes ${t.name}`);
      if (got.startsWith("other")) odd.push(`${r} on ${t.name}: ${got}`);
    }
    expect(odd).toEqual([]);
    expect(wrote.filter((x) => !(x.split(" ")[0]! in CROSSES))).toEqual([]);
  }, 120_000);
});

describe("the eraser reaches only the firm it is erasing", () => {
  // Deletion asked for both firms, so a run is open for each.
  beforeAll(async () => {
    for (const [i, f] of FIRMS.entries()) await q("INSERT INTO deletion_runs (run_id, firm_id, stage, asked_by, export_given_at) VALUES ($1, $2, 'content', 'test', now())", [`00000000-0000-4000-8000-00000000001${i}`, f]);
  });
  it("from the moment a firm's deletion is asked for, the Worker reaches none of its rows, in any table", async () => {
    const reached: string[] = [];
    for (const t of tables.filter((x) => x.hasFirm && !x.name.startsWith("deletion_"))) {
      const got = await ownRows(t.name);
      if (got.ok && Number(got.rows[0]?.n) > 0) reached.push(t.name);
    }
    expect(reached).toEqual([]);
  });
  it("erasing firm A, it reads, changes and deletes nothing of firm B, even with a run open for both", async () => {
    const reached: string[] = [];
    for (const t of tables.filter((x) => x.hasFirm && !x.name.startsWith("deletion_"))) {
      for (const sql of [`SELECT count(*)::int AS n FROM public."${t.name}" WHERE firm_id = 'xt-firm-b'`, `WITH d AS (DELETE FROM public."${t.name}" WHERE firm_id = 'xt-firm-b' RETURNING 1) SELECT count(*)::int AS n FROM d`, `WITH u AS (UPDATE public."${t.name}" SET firm_id = firm_id WHERE firm_id = 'xt-firm-b' RETURNING 1) SELECT count(*)::int AS n FROM u`]) {
        const got = await erasing("xt-firm-a", sql);
        if (got.ok && Number(got.rows[0]?.n) > 0) reached.push(`${t.name}: ${sql.slice(0, 20)}`);
      }
    }
    expect(reached).toEqual([]);
    // The same eraser does reach firm A's own rows in every table, so the zero above is the wall, not an empty table.
    const own: string[] = [];
    for (const t of tables.filter((x) => x.hasFirm && !x.name.startsWith("deletion_"))) {
      const got = await erasing("xt-firm-a", `WITH d AS (DELETE FROM public."${t.name}" WHERE firm_id = 'xt-firm-a' RETURNING 1) SELECT count(*)::int AS n FROM d`);
      if (!(got.ok && Number(got.rows[0]?.n) > 0)) own.push(`${t.name}: ${got.error ?? "none"}`);
    }
    expect(own).toEqual([]);
  }, 120_000);
  it("and with no firm named, it reaches no firm's rows at all", async () => {
    const reached: string[] = [];
    for (const t of tables.filter((x) => x.hasFirm && !x.name.startsWith("deletion_"))) {
      const got = await erasing(null, `SELECT count(*)::int AS n FROM public."${t.name}"`);
      if (got.ok && Number(got.rows[0]?.n) > 0) reached.push(t.name);
    }
    expect(reached).toEqual([]);
  });
});

/** One statement as the eraser, with app.erasing set to a firm or to nothing. Rolled back. */
async function erasing(firm: string | null, text: string) {
  const c = await d.ownerPool.connect();
  try {
    await c.query("BEGIN");
    await c.query("SET LOCAL ROLE firm_eraser");
    if (firm) await c.query("SELECT set_config('app.erasing', $1, true)", [firm]);
    const r = await c.query(text);
    return { ok: true, rows: r.rows as Row[] };
  } catch (e) {
    return { ok: false, rows: [] as Row[], error: (e as Error).message };
  } finally {
    await c.query("ROLLBACK");
    c.release();
  }
}

describe("the roles that may cross firms are never the Worker's", () => {
  it("each can't sign in, and the Worker's own login can't become it", async () => {
    const worker = WORKER;
    for (const role of Object.keys(CROSSES)) {
      const [r] = await q("SELECT rolcanlogin, rolbypassrls, pg_has_role($2, oid, 'MEMBER') AS worker_is FROM pg_roles WHERE rolname = $1", [role, worker]);
      expect({ role, ...r }).toEqual({ role, rolcanlogin: false, rolbypassrls: false, worker_is: false });
    }
  });
  it("nor can it become any role that bypasses the walls", async () => {
    const worker = WORKER;
    const rows = await q("SELECT r.rolname FROM pg_roles r WHERE pg_has_role($1, r.oid, 'MEMBER') AND (r.rolbypassrls OR r.rolsuper OR r.rolname IN (SELECT tableowner FROM pg_tables WHERE schemaname = 'public'))", [worker]);
    expect(rows).toEqual([]);
  });
});

/** Copies firm B's own row as the role, with firm A set. */
async function copyOfB(role: string, table: string): Promise<string> {
  const row = (await q(`SELECT * FROM public."${table}" WHERE firm_id = 'xt-firm-b' LIMIT 1`))[0];
  if (!row) return "no row";
  // A column the database works out itself takes no value from anyone.
  const cols = (await q("SELECT string_agg(quote_ident(attname), ', ' ORDER BY attnum) AS c FROM pg_attribute WHERE attrelid = $1::regclass AND attnum > 0 AND NOT attisdropped AND attgenerated = ''", [`public."${table}"`]))[0]!.c;
  const c = await d.ownerPool.connect();
  try {
    await c.query("BEGIN");
    await c.query(role === WORKER ? `SET LOCAL SESSION AUTHORIZATION "${role}"` : `SET LOCAL ROLE "${role}"`);
    await c.query("SELECT set_config('app.firm_id', $1, true)", [FIXED]);
    await c.query(`INSERT INTO public."${table}" (${cols}) SELECT ${cols} FROM json_populate_record(NULL::public."${table}", $1::json)`, [JSON.stringify(row)]);
    await c.query("ROLLBACK");
    return "written";
  } catch (e) {
    await c.query("ROLLBACK");
    const m = (e as Error).message;
    return /row-level security|permission denied/.test(m) ? "refused" : `other: ${m}`;
  } finally {
    c.release();
  }
}

// Assumed by Claude:
// - A row put in with triggers and links switched off is enough to test the walls, which read only the firm column.
