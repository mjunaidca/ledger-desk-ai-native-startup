// The status board over up to three real database connections (25 December 2026), in a throwaway Postgres with made-up months:
// the same screen and the same records as over one, two firms side by side, a connection cut in the middle, and none left open.
import { afterEach, describe, expect, it } from "vitest";
import { type RecordsConnection, recordsOver, WORKER_ROLE_SQL } from "../../src/db/records-connection";
import { nativeLedgerAdapter } from "../../src/dsor/adapters";
import { createDoor } from "../../src/dsor/door";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import type { DoorStore } from "../../src/dsor/store";
import type { Caller } from "../../src/dsor/types";
import { extraLines, type LineParts } from "../../src/mcp/lines";
import { answerMcp, type Connection } from "../../src/mcp/server";
import { briefOrNull } from "../../src/ssor/case-file";
import { postgresCaseFile } from "../../src/ssor/postgres-case-file";
import { booksSeed, FIRM_A, FIRM_B, LINK_SECRET, MONTH, NOW, REVIEWER, REVIEWER_B, routineEntry, RULES } from "../kit";
import { testClean } from "../privacy/kit";
import { freshLedger } from "./harness.mjs";

const OF: Record<string, string[]> = { [FIRM_A]: ["c1", "c2", "c3", "c4", "c5"], [FIRM_B]: ["d1", "d2", "d3"] };
const PEOPLE = [REVIEWER, REVIEWER_B];
const aiOf = (firmId: string, clientId: string): Caller => ({ userId: `svc-${clientId}`, firmId, roles: ["preparer"], kind: "ai" });
/** The Worker's login under a name of this file's own: logins are shared by every database of the test server, and files run side by side. */
const LOGIN = "ledger_worker_lines";
const closers: Array<() => Promise<void>> = [];
afterEach(async () => { for (const c of closers.splice(0).reverse()) await c(); });

async function world() {
  const db = await freshLedger(Object.entries(OF).flatMap(([firmId, clients]) => clients.map((clientId) => { const b = booksSeed({ firmId, clientId }); return { ...b, lines: b.lines.map((l) => ({ ...l, id: `${clientId}-${l.id}` })) }; })));
  closers.push(() => db.close());
  await db.asOwner(`DROP ROLE IF EXISTS ${LOGIN}`);
  for (const s of WORKER_ROLE_SQL) await db.asOwner(s.replaceAll("ledger_worker", LOGIN).replace("$PASSWORD", "'test-only-not-a-real-password'"));
  const records = postgresStore(db.records);
  const parts: LineParts = { store: (sql) => postgresStore(sql), door: (store: DoorStore, sql) => createDoor({ store, adapterFor: () => nativeLedgerAdapter(sql.ledger), rules: RULES, linkSecret: LINK_SECRET, now: () => NOW }) };
  for (const person of PEOPLE) {
    const { firmId } = person, clients = OF[firmId]!;
    await records.seed({
      firmId, exceptionLimit: "1000.00",
      members: [{ userId: person.userId, roles: ["reviewer"], kind: "human" }, ...clients.map((c) => ({ userId: aiOf(firmId, c).userId, roles: ["preparer" as const], kind: "ai" as const }))],
      clients: clients.map((clientId) => ({ clientId, adapter: "native-postgres" as const, knownVendors: ["Sample Supply Co"], holdingAccounts: ["10100"] })),
      assignments: clients.flatMap((clientId) => [{ userId: person.userId, clientId }, { userId: aiOf(firmId, clientId).userId, clientId }]),
    });
  }
  const url = db.connectionStringFor(LOGIN);
  const setup = recordsOver(url);
  for (const [firmId, clients] of Object.entries(OF)) for (const clientId of clients.slice(0, 2)) {
    const p = await parts.door(postgresStore(setup), setup).propose(aiOf(firmId, clientId), { entry: routineEntry({ clientId }), idempotencyKey: `k-${clientId}` });
    if (!p.ok) throw new Error(p.message);
  }
  await setup.close();
  const open = async () => Number((await db.asOwner("SELECT count(*) AS n FROM pg_stat_activity WHERE usename = $1 AND datname = current_database()", [LOGIN]))[0]!.n);

  /** One request as src/app.ts makes it: its own connection, its own extra lines, all closed after the answer. */
  const board = async (person: Caller, o: { lines?: boolean; brief?: "own connection" | "coordinator"; connect?: typeof recordsOver; own?: typeof recordsOver; clients?: string[] } = {}) => {
    const sql = (o.own ?? recordsOver)(url);
    const lines = extraLines(url, parts, o.connect);
    const store = parts.store(sql);
    const logs: Record<string, string | number>[] = [];
    /** The coordinator's own way to a brief: a connection of its own for each one. */
    const asked: string[] = [];
    const c: Connection = {
      clean: testClean, person, store, door: parts.door(store, sql), rulebookVersion: RULES.version, linkSecret: LINK_SECRET, origin: "https://ledger.test", now: () => NOW,
      desk: (clientId, month) => ({ about: { firmId: person.firmId, clientId, month }, desk: { openLink: async () => null, openPages: async () => [], brief: async (key) => { asked.push(`${key.firmId} ${key.clientId}`); const its = recordsOver(url); try { return await briefOrNull(postgresCaseFile(its), key); } finally { await its.close(); } }, takesEntries: async () => ({ ok: true }), entryArrived: async () => "told" } }),
      matter: async (clientId, month) => { const m = await postgresCaseFile(sql).matter({ firmId: person.firmId, clientId, month }); return m ? { state: m.state, startedAt: m.startedAt } : null; },
      ...(o.brief === "coordinator" ? {} : { brief: (clientId: string, month: string) => briefOrNull(postgresCaseFile(sql), { firmId: person.firmId, clientId, month }) }),
      file: async () => null, startMonth: async () => ({ started: false, reason: "not_allowed" }), log: (l) => void logs.push(l), ...(o.lines === false ? {} : { beside: lines.open }),
    };
    const res = await answerMcp(new Request("https://ledger.test/mcp", { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-11-25" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "show_dashboard", arguments: { parts: [{ part: "status_board", show: "month_progress", month: MONTH, clients: o.clients ?? null }] } } }) }), c);
    const text = await res!.text();
    const { result } = JSON.parse(text.startsWith("{") ? text : (text.split("\n").find((l) => l.startsWith("data: {")) ?? "").slice(6)) as { result: any };
    const during = await open();
    await Promise.all([sql.close(), lines.close()]);
    return { result, rows: result.structuredContent?.dashboard?.parts[0].rows as any[], during, logs, asked };
  };
  const kept = async (work: () => Promise<unknown>) => {
    const from = (await records.decisions()).length;
    await work();
    return (await records.decisions()).slice(from).map((d) => `${d.firmId} ${d.callerId} ${d.clientId} ${d.operation} ${d.outcome}`).sort();
  };
  /** Months in the case file: one that waits, one that ended with an item handed over open, one stopped; the others never started. */
  const begun = async (firmId: string) => {
    const file = postgresCaseFile(db.records), [a, b, c] = OF[firmId]!, at = NOW.toISOString();
    for (const [clientId, state] of [[a!, "waiting_approval"], [b!, "finished"], [c!, "stopped"]] as const) {
      const { matter } = await file.openMatter({ firmId, clientId, month: MONTH }, at);
      await file.append(firmId, { matterId: matter.id, kind: "claim", source: "document", occurredAt: at, idempotencyKey: `note:${clientId}`, body: { note: `Only for ${firmId}`, ...(state === "finished" ? { step: "hand-over", openItems: 2 } : {}) } });
      await file.setState({ firmId, clientId, month: MONTH }, "started", at);
      await file.setState({ firmId, clientId, month: MONTH }, state, at);
    }
  };
  return { db, board, kept, open, begun, url };
}
/** A closed connection leaves the server's own list a moment later. */
const gone = async (open: () => Promise<number>) => { for (let i = 0; i < 50 && (await open()); i++) await new Promise((r) => setTimeout(r, 20)); return open(); };

/** A connection the server ends just before the transaction with this number. */
function cutAt(w: Awaited<ReturnType<typeof world>>, url: string, at: number): RecordsConnection {
  const sql = recordsOver(url);
  let calls = 0;
  return { ...sql, tx: async (firmId, fn) => {
    if (++calls === at) await sql.tx(firmId, async (q) => { await w.db.asOwner("SELECT pg_terminate_backend($1)", [(await q("SELECT pg_backend_pid() AS pid"))[0]!.pid]); });
    return sql.tx(firmId, fn);
  } };
}

describe.skipIf(!!process.env.LEDGER_TEST_DATABASE_URL)("the status board over up to three connections", () => {
  it("shows the same screen and leaves the same records as over one, with three connections and none left open", async () => {
    const w = await world();
    let one: any, three: any;
    const before = await w.kept(async () => { one = await w.board(REVIEWER, { lines: false }); });
    expect(await gone(w.open)).toBe(0);
    const after = await w.kept(async () => { three = await w.board(REVIEWER); });
    expect(three.rows).toEqual(one.rows);
    expect(three.rows.map((r: any) => r.problem)).toEqual([null, null, null, null, null]);
    expect(after).toEqual(before);
    expect(after).toHaveLength(15);
    expect([one.during, three.during]).toEqual([1, 3]);
    expect(await gone(w.open)).toBe(0);
  });
  it("opens nothing more for a board of one client", async () => {
    const w = await world();
    expect((await w.board(REVIEWER, { clients: ["c1"] })).during).toBe(1);
  });
  it("two firms at the same moment see only their own clients, and another firm's client is refused", async () => {
    const w = await world();
    const boards = await Promise.all([REVIEWER, REVIEWER_B, REVIEWER, REVIEWER_B].map((p) => w.board(p)));
    boards.forEach((b, i) => {
      const [own, other] = i % 2 ? [FIRM_B, FIRM_A] : [FIRM_A, FIRM_B];
      expect(b.rows.map((r) => r.clientId).sort()).toEqual(OF[own]);
      for (const c of OF[other]!) expect(JSON.stringify(b.result)).not.toContain(`"${c}"`);
    });
    const records = await w.kept(async () => { expect((await w.board(REVIEWER, { clients: ["c1", "d1"] })).result.isError).toBe(true); });
    expect(records).toEqual([]);
  });
  it("extra connections that cannot be opened: the whole board still shows, over the request's own", async () => {
    const w = await world();
    let b: any;
    const records = await w.kept(async () => { b = await w.board(REVIEWER, { connect: (url) => recordsOver(url.replace(LOGIN, "nobody_here")) }); });
    expect(b.rows.map((r: any) => r.problem)).toEqual([null, null, null, null, null]);
    expect(records).toHaveLength(15);
    expect(b.logs.filter((l: any) => l.event === "board_line_lost")).toHaveLength(2);
    expect(b.during).toBe(1);
    expect(await gone(w.open)).toBe(0);
  });
  it("one connection cut in the middle of a read: that client is read again in full, and both tries keep their records", async () => {
    const w = await world();
    const plain = await w.board(REVIEWER_B, { lines: false });
    let n = 0, b: any;
    const cut = (url: string) => (++n === 1 ? cutAt(w, url, 6) : recordsOver(url));
    const records = await w.kept(async () => { b = await w.board(REVIEWER_B, { connect: cut }); });
    expect(b.rows).toEqual(plain.rows);
    expect(b.logs.filter((l: any) => l.event === "board_line_lost")).toHaveLength(1);
    // Every client keeps at least the three records of its full read.
    for (const c of OF[FIRM_B]!) expect(records.filter((r) => r.includes(` ${c} `)).length).toBeGreaterThanOrEqual(3);
    expect(await gone(w.open)).toBe(0);
  });
  it("the request's own connection cut in the middle: that client is said, never half counted, and the others show", async () => {
    const w = await world();
    const b = await w.board(REVIEWER_B, { own: (url) => cutAt(w, url, 12) });
    const bad = b.rows.filter((r) => r.problem);
    expect(bad).toHaveLength(1);
    expect(b.rows[0]).toBe(bad[0]);
    expect(bad[0]).toMatchObject({ stage: null, counts: null, left: null });
    expect(bad[0].problem).toContain("Could not be read");
    expect(b.rows.filter((r) => !r.problem)).toHaveLength(2);
    expect(await gone(w.open)).toBe(0);
  });
  it("the brief over the request's own connection: the same board and records as through the coordinator, which is not asked", async () => {
    const w = await world();
    for (const firmId of [FIRM_A, FIRM_B]) await w.begun(firmId);
    for (const lines of [true, false]) {
      let today: any, fast: any;
      const before = await w.kept(async () => { today = await w.board(REVIEWER, { brief: "coordinator", lines }); });
      const after = await w.kept(async () => { fast = await w.board(REVIEWER, { lines }); });
      expect(fast.rows).toEqual(today.rows);
      expect(after).toEqual(before);
      expect(JSON.stringify(fast.rows)).toContain("signed with 2 open items");
      // Five clients asked it six times: once each, and once more for the job of the month that ended.
      expect([today.asked.length, fast.asked.length]).toEqual([6, 0]);
    }
    expect(await gone(w.open)).toBe(0);
  });
  it("a brief asked for another firm's month over this connection finds nothing, and each firm finds its own", async () => {
    const w = await world();
    for (const firmId of [FIRM_A, FIRM_B]) await w.begun(firmId);
    const sql = recordsOver(w.url);
    closers.push(() => sql.close());
    const line = extraLines(w.url, { store: (q) => postgresStore(q), door: () => ({}) as never });
    closers.push(() => line.close());
    const own = { person: REVIEWER, matter: async () => null, brief: async () => null } as unknown as Connection;
    const over = line.open(own);
    expect((await over.brief!("c1", MONTH))?.facts).toMatchObject([{ body: { note: `Only for ${FIRM_A}` } }]);
    expect(await over.brief!("d1", MONTH)).toBeNull();
    // Even handed the other firm's own month ID, the wall in the database shows no row of it.
    const theirs = (await postgresCaseFile(sql).matter({ firmId: FIRM_B, clientId: "d1", month: MONTH }))!;
    expect(await postgresCaseFile(sql).standing(FIRM_A, theirs.id)).toEqual([]);
    expect(await postgresCaseFile(sql).standing(FIRM_B, theirs.id)).toHaveLength(1);
  });
});

// Assumed by Claude:
// - The month's job page links and the shared pool (Hyperdrive) are not part of this test; they are looked at on staging.
