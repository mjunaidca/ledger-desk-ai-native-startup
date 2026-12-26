// Step 19, the talk-it-through, my decision of 13 December 2026: before a batch is approved the reviewer sees the
// review contract's sample (section 4: 10% of the ordinary entries, at least 20, or all when there are fewer) and
// every entry whose vendor was under another category last time. The approval records which entries were on that list.
import { describe, expect, it } from "vitest";
import { reviewList, sampleSize } from "../../src/approval/sample";
import type { EntryInput, Proposal } from "../../src/dsor/types";
import { openApproval, type ToolContext } from "../../src/tools/index";
import { AI, CLIENT_1, CLIENT_2, CLIENT_B, CLIENT_SHEET, FIRM_A, FIRM_B, LINK_SECRET, MONTH, proposed, REVIEWER, routineEntry, RULES, world } from "../kit";

const books = { firmId: FIRM_A, clientId: CLIENT_1 };
type W = Awaited<ReturnType<typeof world>>;
const cost = (account: string, amount: string, paidFrom = "20000") => [{ account, amount }, { account: paidFrom, amount: `-${amount}` }];
/** An entry somebody at the client made in the books. Its amount is never one of ours, so it is no possible duplicate. */
const inBooks = (w: W, over: Partial<EntryInput>, key: string = crypto.randomUUID()) => w.fake.postEntry(books, routineEntry({ memo: "By hand", date: "2026-11-05", lines: cost("51100", "77.00"), ...over }), key);
/** `n` entries in the batch, each another cost, all under the category this vendor always had. */
const ordinary = async (w: W, n: number, from = 0) => {
  const all: Proposal[] = [];
  for (let i = from; i < from + n; i++) all.push(await proposed(w, routineEntry({ memo: `Ordinary ${i}`, lines: cost("51000", `${200 + i}.10`) })));
  return all;
};
const approve = async (w: W, ps: Proposal[]) => {
  const r = await w.door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: Object.fromEntries(ps.map((p) => [p.id, p.payloadHash])), channel: { kind: "screen" } });
  if (!r.ok) throw new Error(r.message);
  return r.value.approved;
};
const asked = async (w: W) => {
  const open: Array<Record<string, unknown>> = [];
  const approvals = { latest: async () => undefined, forProposal: async () => undefined, open: async (r: Record<string, unknown>) => void open.push(r) } as unknown as ToolContext["approvals"];
  const ctx: ToolContext = { door: w.door, store: w.store, caller: AI, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: w.now, documents: async () => [], approvals, attempt: { id: "a1", resumed: false } };
  return (await openApproval.run(ctx, { clientId: CLIENT_1, month: MONTH })).text;
};

describe("the review contract's sample", () => {
  it.each([[0, 0], [5, 5], [19, 19], [20, 20], [21, 20], [200, 20], [201, 21], [300, 30]])("of %i ordinary entries the reviewer reads %i", (n, size) => {
    expect(sampleSize(n)).toBe(size);
  });

  it("an entry with a changed category is read beside the sample, and takes no place in it", () => {
    const p = (i: number, changed: boolean) => ({ id: `p${i}`, payloadHash: `h${String(i).padStart(3, "0")}`, ...(changed ? { categoryChange: {} } : {}) }) as unknown as Proposal;
    const list = reviewList([...Array.from({ length: 30 }, (_, i) => p(i, false)), p(100, true), p(101, true)]);
    expect(list.changed.map((x) => x.id)).toEqual(["p100", "p101"]);
    expect(list.sample).toHaveLength(20);
    expect(list.sample.some((x) => x.categoryChange)).toBe(false);
    expect(list.rest).toHaveLength(10);
  });
});

describe("the category the vendor had last time", () => {
  it("a van repair filed under fuel stays in the batch, and says what the vendor was under before", async () => {
    const w = await world();
    await inBooks(w, { lines: cost("51000", "640.00"), memo: "Brakes" });
    const p = await proposed(w, routineEntry({ lines: cost("51100", "900.00") }));
    expect(p.lane).toBe("batch");
    expect(p.categoryChange).toMatchObject({ from: ["51000"], to: ["51100"], date: "2026-11-05", where: "books", memo: "Brakes" });
  });

  it.each([
    ["the same category", [{ lines: cost("51000", "77.00") }], false],
    ["the same category, paid by card and not on account", [{ lines: cost("51000", "77.00", "21100") }], false],
    ["only a payment of the vendor's bill, which has no category", [{ lines: cost("20000", "77.00", "10100") }], false],
    ["another category, and since then a payment of that bill", [{}, { date: "2026-11-09", lines: cost("20000", "77.00", "10100") }], true],
    ["another category once, and this one since", [{}, { date: "2026-11-09", lines: cost("51000", "78.00") }], false],
    ["this category once, and another one since", [{ lines: cost("51000", "78.00") }, { date: "2026-11-09" }], true],
    ["another category, for another vendor", [{ vendor: "Sample Fuel Stop" }], false],
    ["another category, the name typed another way", [{ vendor: " sample SUPPLY  co " }], true],
    ["this category and one more, on one bill", [{ lines: [{ account: "51000", amount: "50.00" }, { account: "51100", amount: "27.00" }, { account: "20000", amount: "-77.00" }] }], true],
    ["a credit for the same category", [{ lines: [{ account: "20000", amount: "77.00" }, { account: "51000", amount: "-77.00" }] }], false],
    ["nothing", [], false],
  ] as Array<[string, Array<Partial<EntryInput>>, boolean]>)("last time: %s", async (_what, before, changed) => {
    const w = await world();
    for (const b of before) await inBooks(w, b);
    expect(Boolean((await proposed(w)).categoryChange)).toBe(changed);
  });

  it("our own entry that still waits counts as last time, and a rejected one does not", async () => {
    const w = await world();
    const first = await proposed(w, routineEntry({ lines: cost("51100", "77.00") }));
    expect((await proposed(w)).categoryChange).toMatchObject({ where: "waiting", ref: first.id, from: ["51100"] });
    const v = await world();
    const gone = await proposed(v, routineEntry({ lines: cost("51100", "77.00") }));
    await v.door.rejectBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [gone.id]: gone.payloadHash }, channel: { kind: "screen" } });
    expect((await proposed(v)).categoryChange).toBeUndefined();
  });

  it("another client's books, or another firm's, are never a last time, though the vendor has the same name", async () => {
    const w = await world();
    for (const other of [{ firmId: FIRM_A, clientId: CLIENT_2 }, { firmId: FIRM_B, clientId: CLIENT_B }]) {
      await w.fake.postEntry(other, routineEntry({ clientId: other.clientId, memo: "By hand", date: "2026-11-05", lines: cost("51100", "77.00") }), crypto.randomUUID());
    }
    w.portCalls.length = 0;
    expect((await proposed(w)).categoryChange).toBeUndefined();
    expect(w.portCalls.filter((c) => !c.endsWith(`:${FIRM_A}/${CLIENT_1}`))).toEqual([]);
    // The same line in this client's own books is a last time, so the test above can fail.
    await inBooks(w, { date: "2026-11-25" });
    expect((await proposed(w, routineEntry({ memo: "Another" }))).categoryChange).toMatchObject({ from: ["51100"] });
  });

  it("an entry with no vendor has no last time", async () => {
    const w = await world();
    await inBooks(w, {});
    const { vendor: _v, ...noVendor } = routineEntry();
    expect((await proposed(w, noVendor)).categoryChange).toBeUndefined();
  });

  it("an export holds one month: the months before it are not on file, and the entry is still drafted", async () => {
    const w = await world();
    const r = await w.door.propose({ ...AI, userId: REVIEWER.userId, roles: ["reviewer"], kind: "human" }, { entry: routineEntry({ clientId: CLIENT_SHEET }), idempotencyKey: "k" });
    expect(r).toMatchObject({ ok: true });
  });
});

describe("what the reviewer is shown, and what the approval says of it", () => {
  it("the text names every changed category with what it was before, and the sample beside it", async () => {
    const w = await world();
    await ordinary(w, 25);
    const odd = await proposed(w, routineEntry({ memo: "Van repair", lines: cost("51100", "900.00") }));
    const text = await asked(w);
    expect(text).toContain(odd.id);
    expect(text).toMatch(/Van repair.*last time.*51000/i);
    expect(text.match(/Ordinary \d+,/g)).toHaveLength(20);
    expect(text).toContain("20 of the other 25");
  });

  it("entries approved before are not in the next batch's sample", async () => {
    const w = await world();
    await approve(w, await ordinary(w, 22));
    const later = await ordinary(w, 3, 50);
    const text = await asked(w);
    expect(text.match(/Ordinary \d+,/g)).toHaveLength(3);
    for (const p of later) expect(text).toContain(p.id);
  });

  it("each approval says whether its entry was on the reviewer's list", async () => {
    const w = await world();
    const many = await ordinary(w, 22);
    const odd = await proposed(w, routineEntry({ memo: "Van repair", lines: cost("51100", "900.00") }));
    await approve(w, [...many, odd]);
    const shown = await Promise.all([...many, odd].map(async (p) => (await w.store.approval(FIRM_A, p.id))?.shown));
    expect(shown.at(-1)).toBe("category_changed");
    expect(shown.filter((s) => s === "sample")).toHaveLength(20);
    expect(shown.filter((s) => s === "not_in_sample")).toHaveLength(2);
  });

  it("on the screen the reviewer can refuse the one wrong entry and approve the rest", async () => {
    const w = await world();
    const many = await ordinary(w, 3);
    const odd = await proposed(w, routineEntry({ memo: "Van repair", lines: cost("51100", "900.00") }));
    expect(await w.door.decideException(REVIEWER, { proposalId: odd.id, payloadHash: odd.payloadHash, decision: "reject", channel: { kind: "screen" } })).toMatchObject({ ok: true });
    expect((await approve(w, [...many, odd])).sort()).toEqual(many.map((p) => p.id).sort());
    expect((await w.store.proposals()).find((p) => p.id === odd.id)?.state).toBe("REJECTED");
  });
});
