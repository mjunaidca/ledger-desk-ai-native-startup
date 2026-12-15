// The door's cross-client suite, unchanged, with nothing made up underneath: the door's records in
// Postgres and each client's books on our own ledger, both behind forced row-level security.
// (The same suite runs over the memory store and the fake adapter in the Workers run.)
import { afterEach, describe, expect, it } from "vitest";
import { nativeLedgerAdapter } from "../../src/dsor/adapters";
import type { FakeControls } from "../../src/dsor/adapters";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { AI, CLIENT_1, CLIENT_2, FIRM_A, MONTH, proposed, REVIEWER, type TestBackends, world } from "../kit";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
let last: Db | undefined;
const notHere = () => { throw new Error("Our own ledger has no test switches: a real database cannot be told to fail."); };
(globalThis as { __ledgerTestBackends?: TestBackends }).__ledgerTestBackends = {
  store: async () => {
    last = await freshLedger();
    open.push(last);
    return postgresStore(last.records);
  },
  port: async (seeds) => {
    const db = last as Db;
    await db.load(seeds);
    const controls: FakeControls = { posted: notHere, failAfterNextPost: notHere, failBeforeNextPost: notHere, changeBalance: notHere, revokeAccess: notHere } as unknown as FakeControls;
    return Object.assign(nativeLedgerAdapter(db.sql), controls);
  },
};
afterEach(async () => {
  await Promise.all(open.splice(0).map((d) => d.close()));
});

await import("../cross-client.test");

describe("what customers owe and what is owed, on our own ledger", () => {
  it("is read as of the month's last day, through the door", async () => {
    const w = await world();
    const total = async (what: "aging_receivable" | "aging_payable") => {
      const r = await w.door.read(AI, { clientId: CLIENT_1, month: MONTH, what });
      if (!r.ok) throw new Error(`${r.code} ${r.message}`);
      return (r.value.data as Array<{ amount: string; ageDays: number }>).map((x) => `${x.amount}/${x.ageDays}`);
    };
    expect(await total("aging_receivable")).toEqual(["4400.00/12", "2000.00/41"]);
    expect(await total("aging_payable")).toEqual(["2150.00/9"]);
  });
});

describe("both walls, end to end on Postgres", () => {
  it("an approved entry posts once to the client's own ledger, and the other client's ledger has no line of it", async () => {
    const w = await world();
    const db = last as Db;
    const p = await proposed(w);
    const approved = await w.door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [p.id]: p.payloadHash }, channel: { kind: "screen" } });
    if (!approved.ok) throw new Error(`approval refused: ${approved.code} ${approved.message}`);
    const first = await w.door.execute(AI, { proposalId: p.id });
    const again = await w.door.execute(AI, { proposalId: p.id });
    expect(first.ok).toBe(true);
    expect(again.ok && again.outcome).toBe(first.ok && first.outcome === "COMMITTED" ? "COMMITTED" : "never");
    const count = async (clientId: string) => Number((await db.asOwner("SELECT count(*)::int AS n FROM ledger_entries WHERE firm_id = $1 AND client_id = $2 AND idempotency_key = $3", [FIRM_A, clientId, `post:${p.id}`]))[0]?.n);
    expect(await count(CLIENT_1)).toBe(1);
    expect(await count(CLIENT_2)).toBe(0);
    expect((await w.store.proposals()).find((x) => x.id === p.id)?.state).toBe("COMMITTED");
  });
});
