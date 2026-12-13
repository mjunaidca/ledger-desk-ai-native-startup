// Step 19, my decision of 13 December 2026, against a real Postgres: the vendor's category last time is looked for
// month by month in our own ledger, and what the reviewer was given is kept with the approval.
import { afterEach, describe, expect, it } from "vitest";
import { nativeLedgerAdapter } from "../../src/dsor/adapters";
import type { LedgerSql } from "../../src/dsor/adapters/native-postgres";
import { createDoor } from "../../src/dsor/door";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, REVIEWER, routineEntry, RULES } from "../kit";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((d) => d.close()));
});
const books = { firmId: FIRM_A, clientId: CLIENT_1 };
const fuel = [{ account: "51100", amount: "77.00" }, { account: "20000", amount: "-77.00" }];

async function ready() {
  const db = await freshLedger([booksSeed(books)]);
  open.push(db);
  const store = postgresStore(db.records);
  await store.seed(firmSeed(FIRM_A));
  const ledger = nativeLedgerAdapter(db.sql as LedgerSql);
  const door = createDoor({ store, adapterFor: () => ledger, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
  const inBooks = async (month: string) => {
    await db.asOwner(`INSERT INTO ledger_periods (firm_id, client_id, month) VALUES ('${FIRM_A}', '${CLIENT_1}', '${month}') ON CONFLICT DO NOTHING`);
    await db.asOwner(`UPDATE ledger_periods SET status = 'open' WHERE month = '${month}'`);
    await ledger.postEntry(books, routineEntry({ memo: `Fuel in ${month}`, month, date: `${month}-05`, lines: fuel }), `by-hand-${month}`);
  };
  const propose = async (over = {}) => {
    const r = await door.propose(AI, { entry: routineEntry(over), idempotencyKey: crypto.randomUUID() });
    if (!r.ok) throw new Error(r.message);
    return r.value;
  };
  return { store, door, inBooks, propose };
}

describe("the category a vendor had last time, on our own ledger", () => {
  it("is found a year back, and not thirteen months back", async () => {
    const near = await ready();
    await near.inBooks("2025-11");
    expect((await near.propose()).categoryChange).toMatchObject({ where: "books", date: "2025-11-05", from: ["51100"], to: ["51000"] });
    const far = await ready();
    await far.inBooks("2025-10");
    expect((await far.propose()).categoryChange).toBeUndefined();
  });

  it("the change is kept with the entry, and the approval keeps that the reviewer was given it", async () => {
    const r = await ready();
    await r.inBooks("2026-10");
    const p = await r.propose();
    expect((await r.store.proposals()).find((x) => x.id === p.id)?.categoryChange).toMatchObject({ memo: "Fuel in 2026-10" });
    const ok = await r.door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [p.id]: p.payloadHash }, channel: { kind: "screen" } });
    expect(ok).toMatchObject({ ok: true });
    expect(await r.store.approval(FIRM_A, p.id)).toMatchObject({ shown: "category_changed", approverId: REVIEWER.userId });
  });
});
