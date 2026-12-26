// The status board over the Worker's own kind of connection: how many database transactions it makes for each client, and
// which records of reads it leaves (fix A, 25 December 2026). Made-up months in a throwaway Postgres. A count, not a time.
import { afterEach, describe, expect, it } from "vitest";
import { type Meter, recordsOver, WORKER_ROLE_SQL } from "../../src/db/records-connection";
import { nativeLedgerAdapter } from "../../src/dsor/adapters";
import { createDoor } from "../../src/dsor/door";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import type { Caller } from "../../src/dsor/types";
import { answerMcp, type Connection } from "../../src/mcp/server";
import { booksSeed, FIRM_A, LINK_SECRET, MONTH, NOW, REVIEWER, routineEntry, RULES } from "../kit";
import { testClean } from "../privacy/kit";
import { freshLedger } from "./harness.mjs";

const CLIENTS = ["c1", "c2", "c3"];
const aiOf = (clientId: string): Caller => ({ userId: `svc-${clientId}`, firmId: FIRM_A, roles: ["preparer"], kind: "ai" });
/** The Worker's login under a name of this file's own: logins are shared by every database of the test server, and files run side by side. */
const LOGIN = "ledger_worker_trips";
const closers: Array<() => Promise<void>> = [];
afterEach(async () => { for (const c of closers.splice(0).reverse()) await c(); });

async function world() {
  const db = await freshLedger(CLIENTS.map((clientId) => { const b = booksSeed({ firmId: FIRM_A, clientId }); return { ...b, lines: b.lines.map((l) => ({ ...l, id: `${clientId}-${l.id}` })) }; }));
  closers.push(() => db.close());
  await db.asOwner(`DROP ROLE IF EXISTS ${LOGIN}`);
  for (const s of WORKER_ROLE_SQL) await db.asOwner(s.replaceAll("ledger_worker", LOGIN).replace("$PASSWORD", "'test-only-not-a-real-password'"));
  const records = postgresStore(db.records);
  await records.seed({
    firmId: FIRM_A, exceptionLimit: "1000.00",
    members: [{ userId: REVIEWER.userId, roles: ["reviewer"], kind: "human" }, ...CLIENTS.map((c) => ({ userId: aiOf(c).userId, roles: ["preparer" as const], kind: "ai" as const }))],
    clients: CLIENTS.map((clientId) => ({ clientId, adapter: "native-postgres" as const, knownVendors: ["Sample Supply Co"], holdingAccounts: ["10100"] })),
    assignments: CLIENTS.flatMap((clientId) => [{ userId: REVIEWER.userId, clientId }, { userId: aiOf(clientId).userId, clientId }]),
  });
  const meter: Meter = { transactions: 0, queries: 0, ms: 0 };
  const sql = recordsOver(db.connectionStringFor(LOGIN), meter);
  closers.push(() => sql.close());
  const store = postgresStore(sql);
  const door = createDoor({ store, adapterFor: () => nativeLedgerAdapter(sql.ledger), rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
  for (const clientId of CLIENTS) {
    const p = await door.propose(aiOf(clientId), { entry: routineEntry({ clientId }), idempotencyKey: `k-${clientId}` });
    if (!p.ok) throw new Error(p.message);
  }
  const c: Connection = {
    clean: testClean, person: REVIEWER, store, door, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, origin: "https://ledger.test", now: () => NOW,
    desk: (clientId, month) => ({ about: { firmId: FIRM_A, clientId, month }, desk: { openLink: async () => null, openPages: async () => [], brief: async () => null, takesEntries: async () => ({ ok: true }), entryArrived: async () => "told" } }),
    file: async () => null, startMonth: async () => ({ started: false, reason: "not_allowed" }), log: () => undefined,
  };
  const call = async (name: string, args: object) => {
    const [at, kept] = [meter.transactions, (await records.decisions()).length];
    const res = await answerMcp(new Request("https://ledger.test/mcp", { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-11-25" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }) }), c);
    const text = await res!.text();
    const { result } = JSON.parse(text.startsWith("{") ? text : (text.split("\n").find((l) => l.startsWith("data: {")) ?? "").slice(6)) as { result: any };
    return { shown: result.structuredContent, transactions: meter.transactions - at, records: (await records.decisions()).slice(kept).map((d) => `${d.callerId} ${d.clientId} ${d.operation} ${d.outcome}`).sort() };
  };
  return { call, board: (clients: string[]) => call("show_dashboard", { parts: [{ part: "status_board", show: "month_progress", month: MONTH, clients }] }) };
}

describe.skipIf(!!process.env.LEDGER_TEST_DATABASE_URL)("the status board's database trips", () => {
  it("reads each client's month once and its books twice, each with its record, and adds no more trips than that", async () => {
    const w = await world();
    const [one, three] = [await w.board(["c1"]), await w.board(CLIENTS)];
    expect(one.records).toEqual(["svc-c1 c1 month ALLOW", "svc-c1 c1 read ALLOW", "svc-c1 c1 read ALLOW"]);
    expect(three.records).toEqual(CLIENTS.flatMap((c) => [`svc-${c} ${c} month ALLOW`, `svc-${c} ${c} read ALLOW`, `svc-${c} ${c} read ALLOW`]));
    // It was 50 for each client with the month read three times (34 now). Raising this number makes every board slower: say why.
    expect((three.transactions - one.transactions) / 2).toBeLessThanOrEqual(34);
  });
  it("agrees with the month screen for each client", async () => {
    const w = await world();
    const rows = (await w.board(CLIENTS)).shown.dashboard.parts[0].rows as any[];
    for (const clientId of CLIENTS) {
      const { month } = (await w.call("what_needs_me", { clientId, month: MONTH })).shown;
      const row = rows.find((r) => r.clientId === clientId);
      expect(row).toMatchObject({ counts: month.counts, stage: month.stage, problem: null });
      expect(row.counts.waiting).toBe(1);
    }
  });
});

// Assumed by Claude:
// - The month's job, its links and its case file are left out here, as in step 51's count. They add trips of their own.
