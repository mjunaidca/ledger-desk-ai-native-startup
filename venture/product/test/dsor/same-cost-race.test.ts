// Step 19, from the third independent review: someone enters the same cost in the moment between the door's last
// look at the books and its own post. The books look again in the same step that writes. Everything is made up.
import { describe, expect, it } from "vitest";
import { createDoor } from "../../src/dsor/door";
import type { LedgerPort } from "../../src/dsor/types";
import { AI, approved, CLIENT_1, FIRM_A, LINK_SECRET, MONTH, REVIEWER, routineEntry, RULES, world } from "../kit";

const books = { firmId: FIRM_A, clientId: CLIENT_1 };
type W = Awaited<ReturnType<typeof world>>;

/** The same door, with something that happens after its last look and just before its post reaches the books. */
function doorWith(w: W, before: () => Promise<unknown>) {
  let once = true;
  const port = new Proxy(w.fake, {
    get: (t, prop) => (prop === "postEntry" ? async (...a: Parameters<LedgerPort["postEntry"]>) => {
      if (once) { once = false; await before(); }
      return t.postEntry(...a);
    } : Reflect.get(t, prop)),
  }) as LedgerPort;
  return createDoor({ store: w.store, adapterFor: () => port, rules: RULES, linkSecret: LINK_SECRET, now: w.now });
}
const byHand = (w: W, over: Parameters<typeof routineEntry>[0] = {}, key = "typed-by-hand") => w.fake.postEntry(books, routineEntry({ memo: "Typed in by the bookkeeper", ...over }), key);
const stateOf = async (w: W, id: string) => (await w.store.proposal(FIRM_A, id))?.state;

describe("the same cost entered between the last look and the post", () => {
  it("ours is not written, the approval counts no more, and the record says so", async () => {
    const w = await world();
    const p = await approved(w);
    const r = await doorWith(w, () => byHand(w)).execute(AI, { proposalId: p.id });
    expect(r).toMatchObject({ ok: false, code: "STALE_STATE" });
    expect(w.fake.posted().map((x) => x.idempotencyKey)).toEqual(["typed-by-hand"]);
    expect(await stateOf(w, p.id)).toBe("INVALIDATED");
    // It was asked of the books and refused there: that is known, so nothing is left to settle.
    expect(await w.store.intents()).toMatchObject([{ proposalId: p.id, outcome: "FAILED" }]);
  });

  it("the reviewer is shown it, and if it is another cost it posts, once", async () => {
    const w = await world();
    const p = await approved(w);
    await doorWith(w, () => byHand(w)).execute(AI, { proposalId: p.id });
    const again = await w.door.propose(AI, { entry: p.entry, idempotencyKey: `again:${p.id}` });
    if (!again.ok) throw new Error(again.message);
    expect(again.value.possibleDuplicates).toMatchObject([{ where: "books", memo: "Typed in by the bookkeeper" }]);
    await w.door.decideException(REVIEWER, { proposalId: again.value.id, payloadHash: again.value.payloadHash, decision: "approve", channel: { kind: "screen" } });
    expect(await w.door.execute(AI, { proposalId: again.value.id })).toMatchObject({ ok: true, outcome: "COMMITTED" });
    expect(w.fake.posted()).toHaveLength(2);
  });

  it("another cost entered in that moment stops nothing: another vendor, another amount, or a day outside the window", async () => {
    for (const other of [{ vendor: "Sample Fuel Stop" }, { lines: [{ account: "51000", amount: "125.51" }, { account: "20000", amount: "-125.51" }] }, { date: "2026-11-14" }]) {
      const w = await world();
      const p = await approved(w);
      expect(await doorWith(w, () => byHand(w, other)).execute(AI, { proposalId: p.id }), JSON.stringify(other)).toMatchObject({ ok: true, outcome: "COMMITTED" });
    }
  });

  it("our own entry that the reviewer was shown, posted just before, does not stop it", async () => {
    const w = await world();
    const first = await approved(w, routineEntry({ memo: "First load" }));
    const second = await approved(w, routineEntry({ memo: "Second load" }));
    expect(second.possibleDuplicates).toMatchObject([{ where: "waiting", ref: first.id }]);
    expect(await w.door.execute(AI, { proposalId: first.id })).toMatchObject({ ok: true });
    expect(await w.door.execute(AI, { proposalId: second.id })).toMatchObject({ ok: true, outcome: "COMMITTED" });
    const m = await w.door.month(AI, { clientId: CLIENT_1, month: MONTH });
    expect(m.ok && m.value.proposals.map((p) => p.state)).toEqual(["COMMITTED", "COMMITTED"]);
  });
});
