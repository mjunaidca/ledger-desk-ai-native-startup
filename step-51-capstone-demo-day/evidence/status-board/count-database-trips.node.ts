// @ts-nocheck
// Counts the database trips behind the status board, on made-up months in a throwaway local Postgres.
// It lives here, outside the product, so the product's own tests don't run it. To repeat it, copy it to
// venture/product/test/native/zz-count.node.ts, then from venture/product:
//   OUT=/tmp/count.jsonl npx vitest run -c vitest.native.config.ts test/native/zz-count.node.ts
// and delete the copy. It needs PostgreSQL on the computer and touches no other database.
// Assumed by Claude: an empty month is enough to count the trips; a full one makes more.
import net from "node:net";
import { expect, it } from "vitest";
import { recordsOver, WORKER_ROLE_SQL } from "../../src/db/records-connection";
import { nativeLedgerAdapter } from "../../src/dsor/adapters";
import { createDoor } from "../../src/dsor/door";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { whatNeedsMeTool } from "../../src/tools/index";
import { showDashboardTool } from "../../src/tools/dashboard";
import { booksSeed, FIRM_A, LINK_SECRET, MONTH, NOW, REVIEWER, RULES } from "../kit";
import { freshLedger } from "./harness.mjs";
const N = 8, ids = Array.from({ length: N }, (_, i) => `c${i + 1}`);
it("counts", async () => {
  const db = await freshLedger(ids.map((clientId) => booksSeed({ firmId: FIRM_A, clientId })));
  await db.asOwner("DROP ROLE IF EXISTS ledger_worker");
  for (const s of WORKER_ROLE_SQL) await db.asOwner(s.replace("$PASSWORD", "'x-test'"));
  await postgresStore(db.records).seed({ firmId: FIRM_A, exceptionLimit: "1000.00", members: [{ userId: REVIEWER.userId, roles: ["reviewer"], kind: "human" }], clients: ids.map((clientId) => ({ clientId, adapter: "native-postgres", knownVendors: [], holdingAccounts: ["14000"] })), assignments: ids.map((clientId) => ({ userId: REVIEWER.userId, clientId })) });
  const base = JSON.parse(process.env.LEDGER_TEST_PG);
  let delay = 0;
  const later = (from, to) => from.on("data", (d) => setTimeout(() => to.writable && to.write(d), delay));
  const srv = net.createServer((a) => { a.setNoDelay(); const b = net.connect(`${base.host}/.s.PGSQL.${base.port}`); later(a, b); later(b, a); for (const x of [a, b]) x.on("error", () => {}); a.on("close", () => b.end()); b.on("close", () => a.end()); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const name = new URL(db.connectionStringFor("ledger_worker")).pathname;
  const url = `postgresql://ledger_worker@127.0.0.1:${srv.address().port}${name}`;
  const out = [];
  const board = async (n, d, conns = 1) => {
    delay = d;
    const meter = { transactions: 0, queries: 0, ms: 0 };
    const pool = Array.from({ length: conns }, () => recordsOver(url, meter));
    for (const p of pool) await p.tx(FIRM_A, (q) => q("SELECT 1"));
    meter.transactions = meter.queries = 0;
    let doors = {};
    const ctxOf = (sql) => { const store = postgresStore(sql); const door = createDoor({ store, adapterFor: () => nativeLedgerAdapter(sql.ledger), rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
      return { door: new Proxy(door, { get: (t, k) => typeof t[k] === "function" ? (...a) => { doors[k === "read" ? `read ${a[1].what}` : String(k)] = (doors[k === "read" ? `read ${a[1].what}` : String(k)] ?? 0) + 1; return t[k](...a); } : t[k] }), store, caller: REVIEWER, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: () => NOW, documents: async () => [], approvals: { latest: async () => null, latestSign: async () => null, latestBatch: async () => null }, attempt: { id: "a", resumed: false } }; };
    const ctxs = pool.map(ctxOf);
    const t = performance.now();
    let i = 0;
    const r = await showDashboardTool.run({ person: REVIEWER, store: ctxs[0].store, reads: { month: (clientId, month) => whatNeedsMeTool.run(ctxs[i++ % conns], { clientId, month }), job: async () => null, figure: async () => { throw 1; }, now: () => NOW } }, { parts: [{ part: "status_board", show: "month_progress", month: MONTH, clients: ids.slice(0, n) }] });
    // A board that failed, or left a client out, is not a fast board: it must not be written down as one.
    const rows = r.dashboard?.parts[0].rows ?? [];
    expect({ rows: rows.length, problems: rows.filter((x) => x.problem).length }, r.dashboard ? "the board" : r.text).toEqual({ rows: n, problems: 0 });
    out.push({ clients: n, roundTripMs: d * 2, connections: conns, transactions: meter.transactions, statements: meter.queries, tookMs: Math.round(performance.now() - t), doors: n === 1 ? doors : undefined });
    for (const p of pool) await p.close();
  };
  for (const n of [1, 2, 3, 8]) await board(n, 0);
  for (const n of [1, 3]) await board(n, 5);
  await board(3, 5, 3);
  (await import("node:fs")).writeFileSync(process.env.OUT, out.map((o) => JSON.stringify(o)).join("\n"));
  // What each door call costs by itself, for one client.
  {
    delay = 0;
    const meter = { transactions: 0, queries: 0, ms: 0 };
    const sql = recordsOver(url, meter);
    const store = postgresStore(sql);
    const door = createDoor({ store, adapterFor: () => nativeLedgerAdapter(sql.ledger), rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
    const cost = async (what, f) => { const [t, q] = [meter.transactions, meter.queries]; const r = await f(); if (r && r.ok === false) throw new Error(what); return { call: what, transactions: meter.transactions - t, statements: meter.queries - q }; };
    const on = { clientId: "c1", month: MONTH };
    const calls = [await cost("door.month", () => door.month(REVIEWER, on)), await cost("door.read ledger_lines", () => door.read(REVIEWER, { ...on, what: "ledger_lines" })), await cost("door.read trial_balance", () => door.read(REVIEWER, { ...on, what: "trial_balance" }))];
    (await import("node:fs")).appendFileSync(process.env.OUT, "\n" + calls.map((c) => JSON.stringify(c)).join("\n"));
    await sql.close();
  }
  srv.close(); await db.close();
}, 60000);
