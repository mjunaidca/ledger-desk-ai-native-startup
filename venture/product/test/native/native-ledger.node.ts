// Our own ledger, tested against a real Postgres (a throwaway one: see global-setup.mjs).
// The first block is the same contract the fake and the export reader pass. The rest tests the
// guards in the database itself, by going around the adapter with plain SQL.
import { describe, expect, it } from "vitest";
import { exportFileFrom, fakeAdapter, nativeLedgerAdapter, spreadsheetExportAdapter } from "../../src/dsor/adapters";
import { AdapterError } from "../../src/dsor/types";
import { BOOKS_1, BOOKS_2, contractSeeds, ledgerPortContract } from "../contract/contract.shared";
import { MONTH, routineEntry } from "../kit";
import { freshLedger } from "./harness.mjs";

ledgerPortContract("native-postgres", async (seeds) => nativeLedgerAdapter((await freshLedger(seeds)).sql));

async function ledger() {
  const db = await freshLedger(contractSeeds());
  return { db, port: nativeLedgerAdapter(db.sql) };
}
async function codeOf(run: () => Promise<unknown>): Promise<string> {
  try {
    await run();
    return "no error";
  } catch (e) {
    return e instanceof AdapterError ? e.code : `not an AdapterError: ${String(e)}`;
  }
}
const reversalOf = (entryId: string) =>
  routineEntry({ memo: "Reverses the entry of 20 November", lines: [{ account: "51000", amount: "-125.50" }, { account: "20000", amount: "125.50" }], ruleId: "D3.17", reverses: entryId });

describe("the same made-up client gives the same figures through every adapter", () => {
  it("fake, spreadsheet export and our own ledger return the same trial balance", async () => {
    const seeds = contractSeeds();
    const { db, port } = await ledger();
    const ports = [fakeAdapter(seeds), spreadsheetExportAdapter(seeds.map(exportFileFrom)), port];
    const balances = await Promise.all(ports.map(async (p) => (await p.trialBalance(BOOKS_1, MONTH)).data.map((a) => `${a.account}=${a.balance}`).sort()));
    expect(balances[1]).toEqual(balances[0]);
    expect(balances[2]).toEqual(balances[0]);
    await db.close();
  });
});

describe("spec case 15: a posted entry on our own ledger is never changed", () => {
  it("an update is refused by the database, for the app's role and for the owner", async () => {
    const { db, port } = await ledger();
    const posted = await port.postEntry(BOOKS_1, routineEntry(), "native-1");
    expect(await db.tryToChange(posted.entryId, "update", BOOKS_1)).toBe("refused");
    await db.close();
  });

  it("a delete is refused by the database, and the entry is still there unchanged", async () => {
    const { db, port } = await ledger();
    const posted = await port.postEntry(BOOKS_1, routineEntry(), "native-1");
    expect(await db.tryToChange(posted.entryId, "delete", BOOKS_1)).toBe("refused");
    expect((await port.findByKey(BOOKS_1, "native-1"))?.lines).toEqual(routineEntry().lines);
    await db.close();
  });

  it("the owner's refusal comes from the never-change rule itself, not from a missing permission", async () => {
    const { db, port } = await ledger();
    const posted = await port.postEntry(BOOKS_1, routineEntry(), "native-1");
    const err = await db.asOwner("DELETE FROM ledger_lines WHERE entry_id = $1::uuid", [posted.entryId]).then(() => "deleted", (e) => String(e.message));
    expect(err).toContain("IMMUTABLE");
    const wipe = await db.asOwner("TRUNCATE ledger_lines, ledger_entries CASCADE").then(() => "truncated", (e) => String(e.message));
    expect(wipe).toContain("IMMUTABLE");
    await db.close();
  });

  it("a correction is a new entry that reverses the old one; both stay on the ledger", async () => {
    const { db, port } = await ledger();
    const first = await port.postEntry(BOOKS_1, routineEntry(), "native-1");
    const second = await port.postEntry(BOOKS_1, reversalOf(first.entryId), "native-1-reversal");
    expect(second.entryId).not.toBe(first.entryId);
    expect(second.reverses).toBe(first.entryId);
    expect((await port.findByKey(BOOKS_1, "native-1"))?.lines).toEqual(routineEntry().lines);
    const ap = (await port.trialBalance(BOOKS_1, MONTH)).data.find((a) => a.account === "20000");
    expect(ap?.balance).toBe("-2150.00");
    await db.close();
  });

  it("an entry can be reversed only once, and only by its exact opposite", async () => {
    const { db, port } = await ledger();
    const first = await port.postEntry(BOOKS_1, routineEntry(), "native-1");
    const partial = routineEntry({ lines: [{ account: "51000", amount: "-100.00" }, { account: "20000", amount: "100.00" }], ruleId: "D3.17", reverses: first.entryId });
    expect(await codeOf(() => port.postEntry(BOOKS_1, partial, "rev-partial"))).toBe("IMMUTABLE");
    await port.postEntry(BOOKS_1, reversalOf(first.entryId), "rev-1");
    expect(await codeOf(() => port.postEntry(BOOKS_1, { ...reversalOf(first.entryId), memo: "A second reversal" }, "rev-2"))).toBe("IMMUTABLE");
    const ap = (await port.trialBalance(BOOKS_1, MONTH)).data.find((a) => a.account === "20000");
    expect(ap?.balance).toBe("-2150.00");
    await db.close();
  });
});

describe("periods", () => {
  it("a post into a month that does not exist or has been closed is refused as PERIOD_CLOSED", async () => {
    const { db, port } = await ledger();
    expect(await codeOf(() => port.postEntry(BOOKS_1, routineEntry({ month: "2026-01", date: "2026-01-15" }), "old-1"))).toBe("PERIOD_CLOSED");
    expect(await codeOf(() => port.postEntry(BOOKS_1, routineEntry({ month: "2026-10", date: "2026-10-15" }), "old-2"))).toBe("PERIOD_CLOSED");
    await db.closeMonth(BOOKS_1, MONTH);
    expect(await codeOf(() => port.postEntry(BOOKS_1, routineEntry(), "late-1"))).toBe("PERIOD_CLOSED");
    expect(await port.findByKey(BOOKS_1, "late-1")).toBeNull();
    await db.close();
  });

  it("the app's role cannot reopen a closed month or close an open one", async () => {
    const { db } = await ledger();
    const r = await db.asApp("UPDATE ledger_periods SET status = 'open' WHERE month = '2026-10'", [], BOOKS_1);
    expect(r.ok).toBe(false);
    expect(r.error).toContain("permission denied");
    await db.close();
  });
});

describe("idempotency in the database", () => {
  it("the same key with a different entry is refused and nothing more is posted", async () => {
    const { db, port } = await ledger();
    await port.postEntry(BOOKS_1, routineEntry(), "k-1");
    expect(await codeOf(() => port.postEntry(BOOKS_1, routineEntry({ memo: "Something else" }), "k-1"))).toBe("IMMUTABLE");
    const [{ n }] = (await db.asOwner("SELECT count(*)::int AS n FROM ledger_entries WHERE idempotency_key = 'k-1'")) as [{ n: number }];
    expect(n).toBe(1);
    await db.close();
  });

  it("two posts with one key at the same moment make one entry, and both callers get it", async () => {
    const { db, port } = await ledger();
    const [a, b] = await Promise.all([port.postEntry(BOOKS_1, routineEntry(), "race"), port.postEntry(BOOKS_1, routineEntry(), "race")]);
    expect(b.entryId).toBe(a.entryId);
    const ap = (await port.trialBalance(BOOKS_1, MONTH)).data.find((x) => x.account === "20000");
    expect(ap?.balance).toBe("-2275.50");
    await db.close();
  });
});

describe("the guards hold when the adapter is bypassed with plain SQL", () => {
  const insertEntry = `INSERT INTO ledger_entries (firm_id, client_id, month, entry_date, memo, currency, idempotency_key, payload_hash, rule_id, rulebook_version)
    VALUES ($1, $2, '2026-11', '2026-11-21', 'raw', 'USD', $3, 'raw', 'C2.1', '1.0.0') RETURNING entry_id::text`;

  it("an entry with no lines, one line, or lines that do not sum to zero cannot be committed", async () => {
    const { db } = await ledger();
    const none = await db.asApp(insertEntry, [BOOKS_1.firmId, BOOKS_1.clientId, "raw-0"], BOOKS_1);
    expect(none.ok).toBe(false);
    expect(none.error).toContain("UNBALANCED");
    const lopsided = await db.asApp(
      `WITH e AS (${insertEntry}) INSERT INTO ledger_lines (entry_id, line_no, firm_id, client_id, account, amount)
       SELECT entry_id::uuid, n, $1, $2, acct, amt FROM e, (VALUES (1, '51000', 10.00), (2, '20000', -9.99)) AS v(n, acct, amt)`,
      [BOOKS_1.firmId, BOOKS_1.clientId, "raw-1"],
      BOOKS_1,
    );
    expect(lopsided.ok).toBe(false);
    expect(lopsided.error).toContain("UNBALANCED");
    expect(await db.asOwner("SELECT 1 FROM ledger_entries WHERE memo = 'raw'")).toEqual([]);
    await db.close();
  });

  it("one key cannot be used twice for a client, even when the adapter's own check is skipped", async () => {
    const { db } = await ledger();
    const balanced = `WITH e AS (${insertEntry}) INSERT INTO ledger_lines (entry_id, line_no, firm_id, client_id, account, amount)
       SELECT entry_id::uuid, n, $1, $2, acct, amt FROM e, (VALUES (1, '51000', 10.00), (2, '20000', -10.00)) AS v(n, acct, amt)`;
    const first = await db.asApp(balanced, [BOOKS_1.firmId, BOOKS_1.clientId, "raw-key"], BOOKS_1);
    expect(first.ok).toBe(true);
    const second = await db.asApp(balanced, [BOOKS_1.firmId, BOOKS_1.clientId, "raw-key"], BOOKS_1);
    expect(second.ok).toBe(false);
    expect(second.error).toContain("duplicate key");
    // The same key is free for another client: the key is walled too.
    const other = await db.asApp(balanced, [BOOKS_2.firmId, BOOKS_2.clientId, "raw-key"], BOOKS_2);
    expect(other.ok).toBe(true);
    await db.close();
  });

  it("with no firm and client set, the app's role sees nothing and can insert nothing", async () => {
    const { db } = await ledger();
    const seen = await db.asApp("SELECT count(*)::int AS n FROM ledger_accounts");
    expect(seen.rows).toEqual([{ n: 0 }]);
    const put = await db.asApp(insertEntry, [BOOKS_1.firmId, BOOKS_1.clientId, "raw-2"]);
    expect(put.ok).toBe(false);
    await db.close();
  });

  it("set to client one, the app's role cannot read or write client two's rows, even by naming them", async () => {
    const { db } = await ledger();
    const seen = await db.asApp("SELECT count(*)::int AS n FROM ledger_lines WHERE client_id = $1", [BOOKS_2.clientId], BOOKS_1);
    expect(seen.rows).toEqual([{ n: 0 }]);
    const put = await db.asApp(insertEntry, [BOOKS_2.firmId, BOOKS_2.clientId, "raw-3"], BOOKS_1);
    expect(put.ok).toBe(false);
    expect(put.error).toContain("row-level security");
    await db.close();
  });

  it("the app's role owns no table and cannot switch the walls off", async () => {
    const { db } = await ledger();
    const off = await db.asApp("ALTER TABLE ledger_entries DISABLE ROW LEVEL SECURITY", [], BOOKS_1);
    expect(off.ok).toBe(false);
    const role = (await db.asOwner("SELECT rolbypassrls, rolsuper FROM pg_roles WHERE rolname = 'ledger_app'")) as Array<{ rolbypassrls: boolean; rolsuper: boolean }>;
    expect(role).toEqual([{ rolbypassrls: false, rolsuper: false }]);
    const forced = (await db.asOwner("SELECT count(*)::int AS n FROM pg_class WHERE relname LIKE 'ledger\\_%' AND relkind = 'r' AND relrowsecurity AND relforcerowsecurity")) as Array<{ n: number }>;
    expect(forced[0]?.n).toBe(6);
    await db.close();
  });
});
