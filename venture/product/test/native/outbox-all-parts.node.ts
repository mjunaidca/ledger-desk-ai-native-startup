// Production fault of 25 December 2026: a firm's notices were delivered on every try and never marked as sent.
// test/native/outbox.node.ts has only the case file's own SQL, where marking works. This file has every database
// part, as staging and production do, and the Worker's own login. Made-up data only.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { recordsOver, WORKER_ROLE_SQL } from "../../src/db/records-connection";
import type { Announcement } from "../../src/month/contract";
import { deliverWaitingIn } from "../../src/month/outbox";
import { postgresCaseFile } from "../../src/ssor/postgres-case-file";
import { CLIENT_1, FIRM_A, FIRM_B, MONTH } from "../kit";
import { freshLedger } from "./harness.mjs";

const read = (p: string) => readFileSync(decodeURIComponent(new URL(`../../${p}`, import.meta.url).pathname), "utf8");
const WORKER = `t_ow_${process.pid}`;
const open: Array<() => Promise<void>> = [];
afterEach(async () => {
  for (const close of open.splice(0)) await close();
});

/** Every part, and firm A with three mismatches waiting, written through the Worker's own login. */
async function world(readPart = read) {
  const d = await freshLedger();
  const q = (t: string, p?: unknown[]) => d.ownerPool.query(t, p).then((r: { rows: Record<string, unknown>[] }) => r.rows);
  await setUpDatabase(q, readPart, {}, { worker: WORKER, auth: `${WORKER}_a` });
  for (const x of WORKER_ROLE_SQL) await q(x.replaceAll("ledger_worker", WORKER).replace("$PASSWORD", "'test-only-not-a-real-password'"));
  const url = d.connectionStringFor(WORKER);
  const sql = recordsOver(url);
  open.push(async () => {
    await sql.close();
    await q(`DROP ROLE IF EXISTS ${WORKER}`);
    await d.close();
  });
  const caseFile = postgresCaseFile(sql);
  for (const key of ["k1", "k2", "k3"]) await caseFile.recordMismatch(FIRM_A, { clientId: CLIENT_1, month: MONTH, what: "workflow_missing", detail: "started", key });
  const told: string[] = [];
  const env = {
    RECORDS_DB: { connectionString: url },
    COORDINATOR: { idFromName: (n: string) => n, get: () => ({ notify: async (_f: string, row: Announcement) => void told.push(row.id) }) },
  } as unknown as Env;
  return { q, caseFile, env, told };
}

describe("the outbox with every database part in place", () => {
  it("three waiting mismatches are delivered once, marked as sent, and then nothing waits", async () => {
    const { caseFile, env, told } = await world();
    const ids = (await caseFile.waitingToSend(FIRM_A)).map((r) => r.id);
    expect(ids).toHaveLength(3);
    await deliverWaitingIn(env, FIRM_A);
    expect(told).toEqual(ids);
    expect(await caseFile.waitingToSend(FIRM_A)).toEqual([]);
    await deliverWaitingIn(env, FIRM_A);
    expect(told).toHaveLength(3);
  });

  it("a database that already has the fault: the rows that waited are marked once the new part is added, and only that part is added", async () => {
    // As production stood on 25 December 2026: every part but the mend.
    const { q, caseFile, env, told } = await world((p) => (p === "src/deletion/outbox-mark.sql" ? "SELECT 1" : read(p)));
    await expect(deliverWaitingIn(env, FIRM_A)).rejects.toMatchObject({ name: "NotMarkedSent", code: "42883" });
    expect(told).toHaveLength(3);
    expect(await caseFile.waitingToSend(FIRM_A)).toHaveLength(3);
    const report = await setUpDatabase(q, read, {}, { worker: WORKER, auth: `${WORKER}_a` });
    expect(report.filter((line) => line.endsWith(": added"))).toEqual(["marking an announcement as sent, mended (25 December 2026): added"]);
    await deliverWaitingIn(env, FIRM_A);
    expect(await caseFile.waitingToSend(FIRM_A)).toEqual([]);
  });

  it("the guard still refuses everything else: another firm's mark, a second mark, an unsend, a change and a delete", async () => {
    const { q, caseFile } = await world();
    const [row] = await caseFile.waitingToSend(FIRM_A);
    if (!row) throw new Error("nothing waits");
    expect(await caseFile.markSent(FIRM_B, row.id)).toBe(false);
    expect(await caseFile.markSent(FIRM_A, row.id)).toBe(true);
    expect(await caseFile.markSent(FIRM_A, row.id)).toBe(false);
    for (const text of ["UPDATE outbox SET sent_at = NULL", "UPDATE outbox SET firm_id = 'x', sent_at = now()", "DELETE FROM outbox"]) {
      await expect(q(text), text).rejects.toThrow(/IMMUTABLE/);
    }
  });
});

// Assumed by Claude: production's database has every part up to step 43 and nothing changed by hand, as the release
// evidence says. Production itself was not read.
