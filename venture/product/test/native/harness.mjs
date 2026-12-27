// Test helpers for our own ledger: a fresh database for each test, loaded with made-up books,
// and the `tx` the adapter needs (one transaction, as the app's role, firm and client set).
import { readFileSync } from "node:fs";
import pg from "pg";

let n = 0;
const settings = () => JSON.parse(process.env.LEDGER_TEST_PG ?? "null") ?? (() => { throw new Error("The throwaway Postgres is not running (global-setup.mjs)."); })();
const cents = (t) => { const neg = t.startsWith("-"); const [w, f = ""] = (neg ? t.slice(1) : t).split("."); const c = BigInt(w) * 100n + BigInt(f.padEnd(2, "0")); return neg ? -c : c; };
const money = (c) => `${c < 0n ? "-" : ""}${(c < 0n ? -c : c) / 100n}.${((c < 0n ? -c : c) % 100n).toString().padStart(2, "0")}`;
const previous = (month) => { const [y, m] = month.split("-").map(Number); return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`; };
const lastDay = (month) => { const [y, m] = month.split("-").map(Number); return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10); };
const daysBefore = (date, days) => new Date(Date.parse(`${date}T00:00:00Z`) - days * 86_400_000).toISOString().slice(0, 10);

/** A new, empty ledger database, copied from the template that holds the schema. */
export async function freshLedger(seeds = []) {
  const base = settings();
  // On a running Postgres (a Neon branch) the databases carry the run's name, so the run can drop its own and no others.
  const at = (database) => {
    if (!base.url) return { ...base, database };
    const u = new URL(base.url);
    u.pathname = `/${database}`;
    return { connectionString: u.toString() };
  };
  const database = base.url ? `ledger_t_${base.run}_${process.pid}_${++n}` : `ledger_t_${process.pid}_${++n}`;
  const home = base.url ? new URL(base.url).pathname.slice(1) || "postgres" : "postgres";
  const admin = new pg.Client(at(home));
  await admin.connect();
  // Neon keeps its own connections open to every database, and Postgres will not copy a template
  // that anything is connected to (found on 12 December 2026: 29 of 32 tests stopped there). So on
  // a running Postgres each database starts empty and gets the schema applied, the way a deploy would.
  await admin.query(base.url ? `CREATE DATABASE ${database}` : `CREATE DATABASE ${database} TEMPLATE ${base.template ?? "ledger_template"}`);
  await admin.end();
  const pool = new pg.Pool({ ...at(database), max: 4 });
  if (base.url) {
    await pool.query(readFileSync(new URL("../../src/dsor/adapters/native/schema.sql", import.meta.url), "utf8"));
    await pool.query(readFileSync(new URL("../../src/dsor/records/schema.sql", import.meta.url), "utf8"));
    await pool.query(readFileSync(new URL("../../src/dsor/records/questions.sql", import.meta.url), "utf8"));
    await pool.query(readFileSync(new URL("../../src/dsor/records/document-sender.sql", import.meta.url), "utf8"));
    await pool.query(readFileSync(new URL("../../src/ssor/schema.sql", import.meta.url), "utf8"));
    if (process.env.LEDGER_TEST_BREAK) await pool.query(process.env.LEDGER_TEST_BREAK);
  }

  /** Runs as the owner, who is a superuser here and so passes row-level security. Triggers still apply. */
  const asOwner = (text, params) => pool.query(text, params).then((r) => r.rows);

  /** What the adapter uses: one transaction, as ledger_app, with the firm and client set for it. */
  const sql = {
    async tx(books, fn) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await client.query("SET LOCAL ROLE ledger_app");
        await client.query("SELECT set_config('app.firm_id', $1, true), set_config('app.client_id', $2, true)", [books.firmId, books.clientId]);
        const out = await fn((text, params) => client.query(text, params).then((r) => r.rows));
        await client.query("COMMIT");
        return out;
      } catch (e) {
        await client.query("ROLLBACK").catch(() => undefined);
        throw e;
      } finally {
        client.release();
      }
    },
  };

  /** Runs one statement as the app's role with no firm or client set, or with the ones given. */
  async function asApp(text, params = [], books) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SET LOCAL ROLE ledger_app");
      if (books) await client.query("SELECT set_config('app.firm_id', $1, true), set_config('app.client_id', $2, true)", [books.firmId, books.clientId]);
      const r = await client.query(text, params);
      await client.query("COMMIT");
      return { ok: true, rows: r.rows, rowCount: r.rowCount };
    } catch (e) {
      await client.query("ROLLBACK").catch(() => undefined);
      return { ok: false, error: String(e.message) };
    } finally {
      client.release();
    }
  }

  for (const seed of seeds) await load(pool, seed);

  /** What the door's record store uses: one transaction, as the app's role, with only the firm set. */
  const records = {
    async tx(firmId, fn) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await client.query("SET LOCAL ROLE ledger_app");
        await client.query("SELECT set_config('app.firm_id', $1, true)", [firmId]);
        const out = await fn((text, params) => client.query(text, params).then((r) => r.rows));
        await client.query("COMMIT");
        return out;
      } catch (e) {
        await client.query("ROLLBACK").catch(() => undefined);
        throw e;
      } finally {
        client.release();
      }
    },
    /** Set-up and the test-only views. The Worker has no such connection. */
    owner: asOwner,
  };
  /** One statement as the app's role, with this firm set (or none). */
  async function asAppOfFirm(text, params = [], firmId) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SET LOCAL ROLE ledger_app");
      if (firmId) await client.query("SELECT set_config('app.firm_id', $1, true)", [firmId]);
      const r = await client.query(text, params);
      await client.query("COMMIT");
      return { ok: true, rows: r.rows, rowCount: r.rowCount };
    } catch (e) {
      await client.query("ROLLBACK").catch(() => undefined);
      return { ok: false, error: String(e.message) };
    } finally {
      client.release();
    }
  }

  return {
    sql,
    /** How to reach this database as the given login role: what the Worker's own connection is given. */
    connectionStringFor: (user) => {
      // On a running Postgres a login needs its password: the one every test gives the logins it makes.
      if (base.url) { const u = new URL(at(database).connectionString); if (user === decodeURIComponent(u.username)) return u.toString(); u.username = user; u.password = "test-only-not-a-real-password"; return u.toString(); }
      return `postgresql://${user}@localhost:${base.port}/${database}?host=${encodeURIComponent(base.host)}`;
    },
    /** How the owner's own scripts reach this database: on a running Postgres, with the owner's name and password it was given. */
    ownerUrl: () => (base.url ? at(database).connectionString : `postgresql://${base.user}@localhost:${base.port}/${database}?host=${encodeURIComponent(base.host)}`),
    local: !base.url,
    /** The owner's own pool (a superuser locally), for set-up a test does as the owner, such as sign-in's tables. */
    ownerPool: pool,
    /** Loads more made-up books into this database. */
    load: async (more) => { for (const seed of more) await load(pool, seed); },
    records,
    asAppOfFirm,
    asOwner,
    asApp,
    /** Tries to change a posted entry, first as the app's role and then as the owner. Both must be refused. */
    async tryToChange(entryId, how, books) {
      const text = how === "update" ? "UPDATE ledger_entries SET memo = 'changed' WHERE entry_id = $1::uuid" : "DELETE FROM ledger_entries WHERE entry_id = $1::uuid";
      const app = await asApp(text, [entryId], books);
      const owner = await pool.query(text, [entryId]).then(() => ({ ok: true }), (e) => ({ ok: false, error: String(e.message) }));
      const lines = await pool.query(how === "update" ? "UPDATE ledger_lines SET amount = amount + 1 WHERE entry_id = $1::uuid" : "DELETE FROM ledger_lines WHERE entry_id = $1::uuid", [entryId]).then(() => ({ ok: true }), (e) => ({ ok: false, error: String(e.message) }));
      return app.ok || owner.ok || lines.ok ? "changed" : "refused";
    },
    closeMonth: (books, month) => pool.query("UPDATE ledger_periods SET status = 'closed' WHERE firm_id = $1 AND client_id = $2 AND month = $3", [books.firmId, books.clientId, month]),
    // On a running Postgres the test's database is dropped as soon as the test ends. Left to the end of
    // the run, 116 of them filled a Neon project's 1 GB on 12 December 2026 and every later test failed.
    close: async () => {
      await pool.end();
      if (!base.url) return;
      const again = new pg.Client(at(home));
      await again.connect();
      await again.query(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`).catch(() => undefined);
      await again.end();
    },
  };
}

/**
 * Loads one made-up client: the chart, last month closed with an opening entry, this month open
 * with the seed's lines in one balanced entry, and the open items behind the aging lists.
 * A real ledger has no one-sided lines, so the seed's lines get one balancing line on equity.
 */
async function load(pool, seed) {
  const { firmId, clientId } = seed.books;
  const prev = previous(seed.month);
  const control = { 11000: "receivable", 20000: "payable" };
  for (const a of seed.accounts) {
    await pool.query("INSERT INTO ledger_accounts (firm_id, client_id, code, name, currency, control_kind) VALUES ($1, $2, $3, $4, $5, $6)", [firmId, clientId, a.account, a.name, a.currency, control[a.account] ?? null]);
  }
  await pool.query("INSERT INTO ledger_periods (firm_id, client_id, month) VALUES ($1, $2, $3), ($1, $2, $4)", [firmId, clientId, prev, seed.month]);

  const activity = new Map();
  for (const l of seed.lines) activity.set(l.account, (activity.get(l.account) ?? 0n) + cents(l.amount));
  const total = [...activity.values()].reduce((s, c) => s + c, 0n);
  const equity = "30000";
  if (total !== 0n) activity.set(equity, (activity.get(equity) ?? 0n) - total);

  const entry = async (month, date, memo, key, lines) => {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const { rows } = await client.query(
        "INSERT INTO ledger_entries (firm_id, client_id, month, entry_date, memo, currency, idempotency_key, payload_hash, rule_id, rulebook_version) VALUES ($1, $2, $3, $4::date, $5, $6, $7, 'seed', 'seed', 'seed') RETURNING entry_id",
        [firmId, clientId, month, date, memo, seed.currency, key],
      );
      let no = 0;
      for (const l of lines) {
        await client.query("INSERT INTO ledger_lines (entry_id, line_no, firm_id, client_id, account, amount, line_ref, memo, cleared) VALUES ($1, $2, $3, $4, $5, $6::numeric, $7, $8, $9)", [rows[0].entry_id, ++no, firmId, clientId, l.account, l.amount, l.id ?? null, l.memo ?? null, l.cleared ?? null]);
      }
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK").catch(() => undefined);
      throw e;
    } finally {
      client.release();
    }
  };

  const opening = seed.accounts.map((a) => ({ account: a.account, amount: money(cents(a.balance) - (activity.get(a.account) ?? 0n)) })).filter((l) => cents(l.amount) !== 0n);
  await entry(prev, lastDay(prev), "Opening balances", "seed-opening", opening);
  await pool.query("UPDATE ledger_periods SET status = 'closed' WHERE firm_id = $1 AND client_id = $2 AND month = $3", [firmId, clientId, prev]);
  if (seed.lines.length) {
    const lines = seed.lines.map((l) => ({ ...l }));
    if (total !== 0n) lines.push({ account: equity, amount: money(-total), memo: "Balancing line for the made-up month" });
    // The seed's lines carry their own dates; the entry takes the first one.
    await entry(seed.month, seed.lines[0].date, "Made-up activity for the month", "seed-activity", lines);
  }
  const end = lastDay(seed.month);
  for (const [kind, rows] of [["receivable", seed.receivables], ["payable", seed.payables]]) {
    for (const r of rows) {
      await pool.query("INSERT INTO ledger_open_items (firm_id, client_id, kind, party, amount, doc_date) VALUES ($1, $2, $3, $4, $5::numeric, $6::date)", [firmId, clientId, kind, r.party, r.amount, daysBefore(end, r.ageDays)]);
    }
  }
}
