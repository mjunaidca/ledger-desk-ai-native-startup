// Step 19, job 16: the record of a mismatch, against a real Postgres. Made-up data only.
import { afterEach, describe, expect, it } from "vitest";
import { recordsOver, WORKER_ROLE_SQL } from "../../src/db/records-connection";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { runCheck } from "../../src/month/check";
import { postgresCaseFile } from "../../src/ssor/postgres-case-file";
import { CLIENT_1, CLIENT_2, FIRM_A, FIRM_B, firmSeed, MONTH, NOW } from "../kit";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((db) => db.close()));
});
async function fresh() {
  const db = await freshLedger();
  open.push(db);
  return { db, caseFile: postgresCaseFile(db.records) };
}
const key = { firmId: FIRM_A, clientId: CLIENT_1, month: MONTH };
const found = { clientId: CLIENT_1, month: MONTH, what: "workflow_missing" as const, detail: "started", key: "k1" };

describe("the months a check looks at", () => {
  it("every month that is not over, and those that ended lately, each with when it last moved", async () => {
    const { caseFile } = await fresh();
    const other = { ...key, clientId: CLIENT_2 };
    await caseFile.openMatter(key, "2026-12-01T10:00:00.000Z");
    await caseFile.openMatter(other, "2026-12-01T10:00:00.000Z");
    await caseFile.setState(other, "started", "2026-12-02T10:00:00.000Z");
    await caseFile.setState(other, "expired", "2026-12-03T10:00:00.000Z");
    const seen = (since: string) => caseFile.monthsToCheck(FIRM_A, since).then((r) => r.map((x) => [x.matter.clientId, x.matter.state, x.movedAt]));
    expect(await seen("2026-12-03T00:00:00.000Z")).toEqual([[CLIENT_1, "starting", "2026-12-01T10:00:00.000Z"], [CLIENT_2, "expired", "2026-12-03T10:00:00.000Z"]]);
    expect(await seen("2026-12-04T00:00:00.000Z")).toEqual([[CLIENT_1, "starting", "2026-12-01T10:00:00.000Z"]]);
    expect(await caseFile.monthsToCheck(FIRM_B, "2026-01-01T00:00:00.000Z")).toEqual([]);
  });
  it("an accepted web event with no record is found, and one with a record is not", async () => {
    const { caseFile } = await fresh();
    const { matter } = await caseFile.openMatter(key, NOW.toISOString());
    for (const eventId of ["evt-lost", "evt-kept"]) await caseFile.claimEvent({ eventId, ...key, exportRef: "x" }, "h");
    await caseFile.append(FIRM_A, { matterId: matter.id, kind: "claim", source: "document", occurredAt: NOW.toISOString(), idempotencyKey: "event:evt-kept", body: {} });
    const soon = new Date(Date.now() + 60_000).toISOString();
    expect(await caseFile.lostEvents(FIRM_A, soon)).toEqual([{ eventId: "evt-lost", clientId: CLIENT_1, month: MONTH }]);
    expect(await caseFile.lostEvents(FIRM_A, "2026-01-01T00:00:00.000Z")).toEqual([]);
    expect(await caseFile.lostEvents(FIRM_B, soon)).toEqual([]);
  });
});

describe("a mismatch on record", () => {
  it("is written with its announcement in one transaction, once, also when two checks meet", async () => {
    const { db, caseFile } = await fresh();
    const wrote = await Promise.all([caseFile.recordMismatch(FIRM_A, found), caseFile.recordMismatch(FIRM_A, found)]);
    expect(wrote.sort()).toEqual([false, true]);
    expect(await caseFile.mismatches(FIRM_A)).toEqual([{ id: expect.any(String), clientId: CLIENT_1, month: MONTH, what: "workflow_missing", detail: "started", foundAt: expect.any(String) }]);
    const waiting = await caseFile.waitingToSend(FIRM_A);
    expect(waiting).toEqual([{ id: expect.any(String), topic: "month.mismatch", matterId: `close:${FIRM_A}:${CLIENT_1}:${MONTH}`, clientId: CLIENT_1, month: MONTH, about: { what: "workflow_missing", detail: "started" } }]);
    expect(await caseFile.markSent(FIRM_A, waiting[0]?.id as string)).toBe(true);
    expect(await caseFile.outbox(FIRM_A)).toHaveLength(1);
    // If the announcement cannot be written, neither is the mismatch.
    await db.asOwner("ALTER TABLE outbox ADD CONSTRAINT broken CHECK (topic <> 'month.mismatch') NOT VALID");
    await expect(caseFile.recordMismatch(FIRM_A, { ...found, key: "k2" })).rejects.toThrow(/broken/);
    expect(await caseFile.mismatches(FIRM_A)).toHaveLength(1);
  });
  it("belongs to its firm: another firm neither sees it nor can write one into it", async () => {
    const { db, caseFile } = await fresh();
    await caseFile.recordMismatch(FIRM_A, found);
    expect(await caseFile.mismatches(FIRM_B)).toEqual([]);
    expect(await caseFile.waitingToSend(FIRM_B)).toEqual([]);
    const r = await db.asAppOfFirm("INSERT INTO mismatches (mismatch_id, firm_id, client_id, month, what, detail, key) VALUES ('x', $1, 'c', '2026-11', 'workflow_missing', '', 'k')", [FIRM_A], FIRM_B);
    expect(r.error).toContain("row-level security");
  });
  it("is never changed or removed, by the app or by the owner", async () => {
    const { db, caseFile } = await fresh();
    await caseFile.recordMismatch(FIRM_A, found);
    expect((await db.asAppOfFirm("DELETE FROM mismatches", [], FIRM_A)).error).toContain("permission denied");
    for (const text of ["UPDATE mismatches SET detail = 'x'", "DELETE FROM mismatches", "TRUNCATE mismatches CASCADE"]) await expect(db.asOwner(text), text).rejects.toThrow(/IMMUTABLE/);
  });
  it("an announcement is about a month or about a mismatch, never neither and never both", async () => {
    const { db, caseFile } = await fresh();
    const { matter } = await caseFile.openMatter(key, NOW.toISOString());
    await caseFile.recordMismatch(FIRM_A, found);
    const [m] = await db.asOwner("SELECT mismatch_id FROM mismatches");
    const put = (topic: string, matterId: unknown, mismatch: unknown) => db.asOwner("INSERT INTO outbox (outbox_id, firm_id, topic, matter_id, mismatch_id) VALUES (gen_random_uuid()::text, $1, $2, $3, $4)", [FIRM_A, topic, matterId, mismatch]);
    await expect(put("month.mismatch", null, null)).rejects.toThrow(/about_one_thing/);
    await expect(put("month.finished", null, null)).rejects.toThrow(/about_one_thing/);
    await expect(put("month.finished", matter.id, m?.mismatch_id)).rejects.toThrow(/about_one_thing/);
  });
});

describe("the scheduled run", () => {
  it("queues a check for every firm in the database", async () => {
    const { db } = await fresh();
    const store = postgresStore(db.records);
    await store.seed(firmSeed(FIRM_A));
    await store.seed(firmSeed(FIRM_B));
    await db.asOwner("DROP ROLE IF EXISTS ledger_worker_check");
    for (const statement of WORKER_ROLE_SQL) await db.asOwner(statement.replaceAll("ledger_worker", "ledger_worker_check").replace("$PASSWORD", "'test-only-not-a-real-password'"));
    const connectionString = db.connectionStringFor("ledger_worker_check");
    const sent: unknown[] = [];
    await runCheck({ RECORDS_DB: { connectionString }, MONTH_EVENTS: { sendBatch: async (m: Iterable<{ body: unknown }>) => void sent.push(...m) } } as unknown as Env);
    expect(sent).toEqual([FIRM_A, FIRM_B].sort().map((firmId) => ({ body: { kind: "check-months", firmId } })));
    // The check's own writes go through the app's role as well.
    const sql = recordsOver(connectionString);
    try {
      expect(await postgresCaseFile(sql).recordMismatch(FIRM_A, found)).toBe(true);
    } finally {
      await sql.close();
    }
  });
});
