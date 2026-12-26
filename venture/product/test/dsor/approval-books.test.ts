// Step 19, from the second independent review: an approval is for one client's entry in the books it was drafted
// for. If the client's settings name other books by the time it goes out, nothing is sent and the reviewer is
// asked again. Everything is made up.
import { describe, expect, it } from "vitest";
import { chooseAdapter, exportFileFrom, fakeAdapter, spreadsheetExportAdapter } from "../../src/dsor/adapters";
import { createDoor } from "../../src/dsor/door";
import { type DoorStore, memoryStore } from "../../src/dsor/store";
import type { AdapterName, EntryInput, Proposal } from "../../src/dsor/types";
import { AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, REVIEWER, RULES, routineEntry } from "../kit";

const seedWith = (adapter: AdapterName) => {
  const seed = firmSeed(FIRM_A);
  return { ...seed, clients: seed.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, adapter } : c)) };
};

async function desk(from: AdapterName, wrap: (s: DoorStore) => DoorStore = (s) => s) {
  const kept = memoryStore();
  await kept.seed(seedWith(from));
  const store = wrap(kept);
  const own = { firmId: FIRM_A, clientId: CLIENT_1 };
  const ledger = fakeAdapter([booksSeed(own)]);
  const sheet = spreadsheetExportAdapter([exportFileFrom(booksSeed(own))]);
  const asked: string[] = [];
  const choose = chooseAdapter({ fake: () => ledger, "spreadsheet-export": () => sheet });
  const door = createDoor({ store, adapterFor: (b, name) => (asked.push(name), choose(b, name)), rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
  const propose = async (key: string, entry: EntryInput = routineEntry()) => {
    const r = await door.propose(AI, { entry, idempotencyKey: key });
    if (!r.ok) throw new Error(r.message);
    return r.value;
  };
  const approve = async (p: Proposal) => {
    const channel = { kind: "screen" as const };
    const r = p.lane === "batch" ? await door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [p.id]: p.payloadHash }, channel }) : await door.decideException(REVIEWER, { proposalId: p.id, payloadHash: p.payloadHash, decision: "approve", channel });
    if (!r.ok) throw new Error(r.message);
  };
  const stateOf = async (p: Proposal) => (await kept.proposal(FIRM_A, p.id))?.state;
  return { store: kept, ledger, asked, door, propose, approve, stateOf, moveTo: (adapter: AdapterName) => kept.seed(seedWith(adapter)) };
}

describe("an approval is for the books the entry was drafted for", () => {
  it("approved for an export, which would have come back as a file: it is not posted in a ledger the client moved to", async () => {
    const d = await desk("spreadsheet-export");
    const p = await d.propose("k");
    await d.approve(p);
    await d.moveTo("fake");
    expect(await d.door.execute(AI, { proposalId: p.id })).toMatchObject({ ok: false, code: "STALE_STATE" });
    expect(await d.stateOf(p)).toBe("INVALIDATED");
    expect(d.ledger.posted()).toEqual([]);
    expect(await d.store.intentFor(FIRM_A, p.id)).toBeNull();
    expect((await d.store.decisions()).at(-1)).toMatchObject({ operation: "execute", outcome: "DENY", code: "STALE_STATE", clientId: CLIENT_1, payloadHash: p.payloadHash });
  });

  it("approved for a ledger: it is not handed over as a file when the client moved to an export", async () => {
    const d = await desk("fake");
    const p = await d.propose("k");
    await d.approve(p);
    await d.moveTo("spreadsheet-export");
    expect(await d.door.execute(AI, { proposalId: p.id })).toMatchObject({ ok: false, code: "STALE_STATE" });
    expect(await d.stateOf(p)).toBe("INVALIDATED");
  });

  it("moved between the draft and the approval: the approval still does not reach the other books", async () => {
    const d = await desk("spreadsheet-export");
    const p = await d.propose("k");
    await d.moveTo("fake");
    await d.approve(p);
    expect(await d.door.execute(AI, { proposalId: p.id })).toMatchObject({ ok: false, code: "STALE_STATE" });
    expect(d.ledger.posted()).toEqual([]);
  });

  it("proposed and approved again for the new books, it posts there once", async () => {
    const d = await desk("spreadsheet-export");
    const p = await d.propose("k");
    await d.approve(p);
    await d.moveTo("fake");
    await d.door.execute(AI, { proposalId: p.id });
    const again = await d.propose("again");
    expect(again.id).not.toBe(p.id);
    await d.approve(again);
    expect(await d.door.execute(AI, { proposalId: again.id })).toMatchObject({ ok: true, outcome: "COMMITTED" });
    expect(d.ledger.posted()).toHaveLength(1);
  });

  it("moved while the entry is going out: it goes to the books it was approved for or nowhere, never to the new ones", async () => {
    // The settings are read more than once on the way. The move comes right after each of those reads in turn.
    const ends: string[] = [];
    for (let nth = 1; ends.at(-1) !== "COMMITTED"; nth++) {
      let reads = -Infinity;
      const d = await desk("fake", (s) => new Proxy(s, {
        get: (t, prop) => prop === "client" ? async (...a: Parameters<DoorStore["client"]>) => {
          const c = await t.client(...a);
          if (++reads === nth) await d.moveTo("spreadsheet-export");
          return c;
        } : Reflect.get(t, prop),
      }));
      const p = await d.propose("k");
      await d.approve(p);
      d.asked.length = 0;
      reads = 0;
      const r = await d.door.execute(AI, { proposalId: p.id });
      ends.push(r.ok ? r.outcome : r.code);
      expect(d.asked).toEqual(["fake"]);
      expect(d.ledger.posted()).toHaveLength(r.ok ? 1 : 0);
      expect(await d.stateOf(p)).toBe(r.ok ? "COMMITTED" : "INVALIDATED");
    }
    // Only a move after the last look, just before the post, still finds the entry going to the old books.
    expect(ends).toEqual([...ends.slice(0, -1).map(() => "STALE_STATE"), "COMMITTED"]);
    expect(ends.length).toBeGreaterThan(1);
  });

  it("an entry on record that does not say which books it is for is not sent", async () => {
    const d = await desk("fake", (s) => new Proxy(s, {
      get: (t, prop) => prop === "proposal" ? async (...a: Parameters<DoorStore["proposal"]>) => {
        const p = await t.proposal(...a);
        if (p) delete (p as { books?: string }).books;
        return p;
      } : Reflect.get(t, prop),
    }));
    const p = await d.propose("k");
    await d.approve(p);
    expect(await d.door.execute(AI, { proposalId: p.id })).toMatchObject({ ok: false, code: "STALE_STATE" });
    expect(d.ledger.posted()).toEqual([]);
  });

  it("an entry about one ledger line can be proposed again once its first one no longer counts, and not before", async () => {
    const d = await desk("spreadsheet-export");
    const about = routineEntry({ subject: "reclassify:2026-11:line-1" });
    const p = await d.propose("k", about);
    expect((await d.propose("too-early", about)).id).toBe(p.id);
    await d.approve(p);
    await d.moveTo("fake");
    await d.door.execute(AI, { proposalId: p.id });
    const again = await d.propose("again", about);
    expect(again.id).not.toBe(p.id);
    expect(again.state).toBe("PENDING_APPROVAL");
  });

  it("the same for an entry the books refused", async () => {
    const d = await desk("fake");
    const about = routineEntry({ subject: "reclassify:2026-11:line-2" });
    const p = await d.propose("k", about);
    await d.approve(p);
    d.ledger.failBeforeNextPost();
    await d.door.execute(AI, { proposalId: p.id });
    expect((await d.propose("while-unknown", about)).id).toBe(p.id);
    await d.door.reconcileUnknown(REVIEWER, { proposalId: p.id });
    expect(await d.stateOf(p)).toBe("FAILED");
    expect((await d.propose("again", about)).id).not.toBe(p.id);
  });
});
