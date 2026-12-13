// Step 19, the talk-it-through, my decision of 13 December 2026: look for the same cost twice, when an entry is
// drafted and again just before it posts. The rule is the rulebook's: A2.3 step 1 (same amount and same party within
// S22 days, 5 by default), and one or more matches means no new entry unless the reviewer says it is another cost.
import { describe, expect, it } from "vitest";
import type { EntryInput } from "../../src/dsor/types";
import { approved, CLIENT_1, CLIENT_2, FIRM_A, lastDecision, MONTH, proposed, REVIEWER, AI, routineEntry, world } from "../kit";

const books = { firmId: FIRM_A, clientId: CLIENT_1 };
type W = Awaited<ReturnType<typeof world>>;
/** The client's own bookkeeper enters the same bill, to another expense account and with their own words. */
const bookkeeper = (w: W, over: Partial<EntryInput> = {}, key = "typed-by-hand") =>
  w.fake.postEntry(books, routineEntry({ memo: "Bill 88", lines: [{ account: "51100", amount: "125.50" }, { account: "10100", amount: "-125.50" }], ...over }), key);
const stateOf = async (w: W, id: string) => (await w.store.proposals()).find((p) => p.id === id)?.state;
const decide = (w: W, p: { id: string; payloadHash: string }) => w.door.decideException(REVIEWER, { proposalId: p.id, payloadHash: p.payloadHash, decision: "approve", channel: { kind: "screen" } });

describe("when the entry is drafted", () => {
  it("a cost the books already show is kept out of the batch, and the reviewer is told what it looks like", async () => {
    const w = await world();
    await bookkeeper(w);
    const p = await proposed(w);
    expect(p.lane).toBe("exception");
    expect(p.exceptionReasons).toContain("possible_duplicate");
    expect(p.possibleDuplicates).toHaveLength(1);
    expect(p.possibleDuplicates?.[0]).toMatchObject({ where: "books", date: "2026-11-20", amount: "125.50", memo: "Bill 88" });
  });

  it("a second photo of the same receipt is seen too, while the first entry still waits", async () => {
    const w = await world();
    const first = await proposed(w);
    const second = await proposed(w, routineEntry({ memo: "The same receipt, another photo" }));
    expect(first.lane).toBe("batch");
    expect(second.possibleDuplicates).toMatchObject([{ where: "waiting", ref: first.id }]);
  });

  it("an entry the reviewer rejected is not a match", async () => {
    const w = await world();
    const first = await proposed(w);
    await w.door.rejectBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [first.id]: first.payloadHash }, channel: { kind: "screen" } });
    expect((await proposed(w, routineEntry({ memo: "Again" }))).lane).toBe("batch");
  });

  it.each([
    ["five days away", { date: "2026-11-25" }, true],
    ["six days away", { date: "2026-11-26" }, false],
    ["another amount", { lines: [{ account: "51100", amount: "125.51" }, { account: "10100", amount: "-125.51" }] }, false],
    ["another vendor", { vendor: "Sample Fuel Stop" }, false],
    ["the vendor's name typed another way", { vendor: "  sample SUPPLY   co" }, true],
    ["a bill split over two accounts", { lines: [{ account: "51100", amount: "100.00" }, { account: "51000", amount: "25.50" }, { account: "10100", amount: "-125.50" }] }, true],
  ] as Array<[string, Partial<EntryInput>, boolean]>)("%s", async (_what, over, match) => {
    const w = await world();
    await bookkeeper(w, over);
    expect(((await proposed(w)).possibleDuplicates ?? []).length > 0).toBe(match);
  });

  it("the window reaches into the month before", async () => {
    const w = await world();
    await bookkeeper(w, { month: "2026-10", date: "2026-10-30" });
    expect((await proposed(w, routineEntry({ date: "2026-11-02" }))).possibleDuplicates).toHaveLength(1);
  });

  it("an entry with no vendor has no party to match, so nothing is said of it", async () => {
    const w = await world();
    await bookkeeper(w);
    const { vendor: _v, ...noVendor } = routineEntry();
    expect((await proposed(w, noVendor)).possibleDuplicates).toBeUndefined();
  });

  it("if the books cannot be read nothing is drafted: not looking is not the same as not found", async () => {
    const w = await world();
    w.fake.revokeAccess();
    const r = await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    expect(!r.ok && r.code).toBe("CONNECTOR_UNAVAILABLE");
    expect(await w.store.proposals()).toEqual([]);
  });

  it("another client's books are never looked in", async () => {
    const w = await world();
    await w.fake.postEntry({ firmId: FIRM_A, clientId: CLIENT_2 }, routineEntry({ clientId: CLIENT_2 }), "other").catch(() => undefined);
    const before = w.portCalls.length;
    await proposed(w);
    expect(w.portCalls.slice(before).some((c) => c.includes(CLIENT_2))).toBe(false);
  });
});

describe("just before it posts", () => {
  it("a cost that came into the books after the approval stops the post, and the approval counts no more", async () => {
    const w = await world();
    const p = await approved(w);
    await bookkeeper(w);
    const before = w.fake.posted().length;
    const r = await w.door.execute(AI, { proposalId: p.id });
    expect(!r.ok && r.code).toBe("STALE_STATE");
    expect(w.fake.posted()).toHaveLength(before);
    expect(await stateOf(w, p.id)).toBe("INVALIDATED");
    expect(await lastDecision(w)).toMatchObject({ operation: "execute", outcome: "DENY", code: "STALE_STATE", clientId: CLIENT_1 });
    expect(await w.store.intents()).toEqual([]);
  });

  it("one the reviewer saw and approved as another cost posts, once", async () => {
    const w = await world();
    await bookkeeper(w);
    const p = await proposed(w);
    await decide(w, p);
    expect((await w.door.execute(AI, { proposalId: p.id })).ok).toBe(true);
    expect(w.fake.posted()).toHaveLength(2);
  });

  it("but a second one that comes after that is news again", async () => {
    const w = await world();
    await bookkeeper(w);
    const p = await proposed(w);
    await decide(w, p);
    await bookkeeper(w, { memo: "Bill 88 once more", date: "2026-11-21" }, "typed-again");
    const r = await w.door.execute(AI, { proposalId: p.id });
    expect(!r.ok && r.code).toBe("STALE_STATE");
  });

  it("two of our own that the reviewer approved knowing of each other both post", async () => {
    const w = await world();
    const a = await approved(w);
    const b = await proposed(w, routineEntry({ memo: "Another load, same day, same price" }));
    await decide(w, b);
    expect((await w.door.execute(AI, { proposalId: a.id })).ok).toBe(true);
    expect((await w.door.execute(AI, { proposalId: b.id })).ok).toBe(true);
    expect(w.fake.posted()).toHaveLength(2);
  });

  it("if the books cannot be read, nothing posts and the entry stays approved", async () => {
    const w = await world();
    const p = await approved(w);
    w.fake.revokeAccess();
    expect((await w.door.execute(AI, { proposalId: p.id })).ok).toBe(false);
    expect(w.fake.posted()).toEqual([]);
    expect(await stateOf(w, p.id)).toBe("APPROVED");
  });
});
