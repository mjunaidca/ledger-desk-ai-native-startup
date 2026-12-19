// Step 19, my decision of 13 December 2026, against a real Postgres: code settles a cut-off post under the
// system's own name, and the database keeps anyone from being a member under such a name.
import { afterEach, describe, expect, it } from "vitest";
import { fakeAdapter } from "../../src/dsor/adapters";
import { createDoorAndSettler, SETTLING } from "../../src/dsor/door";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, REVIEWER, routineEntry, RULES } from "../kit";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((d) => d.close()));
});

describe("the system's own name in the records", () => {
  it("stands on the decision and on the entry's last move, and the reviewer's only on the approval", async () => {
    const db = await freshLedger();
    open.push(db);
    const store = postgresStore(db.records);
    await store.seed(firmSeed(FIRM_A));
    const fake = fakeAdapter([booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 })]);
    const { door, settler } = createDoorAndSettler({ store, adapterFor: () => fake, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
    const p = await door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    if (!p.ok) throw new Error(p.message);
    await door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [p.value.id]: p.value.payloadHash }, channel: { kind: "screen" } });
    fake.failAfterNextPost();
    await door.execute(AI, { proposalId: p.value.id });
    expect(await settler.settleUnknown({ firmId: FIRM_A, clientId: CLIENT_1, proposalId: p.value.id })).toMatchObject({ ok: true, value: { state: "COMMITTED" } });
    expect(fake.posted()).toHaveLength(1);
    const by = async (op: string) => (await store.decisions()).filter((d) => d.operation === op).map((d) => d.callerId);
    expect(await by("reconcile_unknown")).toEqual([SETTLING]);
    expect(await by("approve_batch")).toEqual([REVIEWER.userId]);
    const [last] = (await db.asOwner("SELECT to_state, actor FROM door_transitions ORDER BY step DESC LIMIT 1")) as Array<{ to_state: string; actor: string }>;
    expect(last).toEqual({ to_state: "COMMITTED", actor: SETTLING });
  });

  it("the database refuses a member under such a name", async () => {
    const db = await freshLedger();
    open.push(db);
    const firm = firmSeed(FIRM_A);
    await expect(postgresStore(db.records).seed({ ...firm, members: [...firm.members, { userId: SETTLING, roles: ["reviewer"], kind: "human" }] })).rejects.toThrow(/not_a_system_name/);
  });
});
