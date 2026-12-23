// Step 21, job one: the AI sees the document and drafts the whole entry; code checks it and decides nothing about
// what the cost was. Written before src/draft/. Everything is made up; no model runs here.
import { testClean } from "./privacy/kit";
import { beforeEach, describe, expect, it } from "vitest";
import { createDoor } from "../src/dsor/door";
import { fakeAdapter } from "../src/dsor/adapters";
import { memoryStore } from "../src/dsor/store";
import { draftEntry, type DraftRequest } from "../src/draft/entry";
import { openDocument } from "../src/draft/open";
import { admittedRules } from "../src/rules/admitted";
import { PURCHASE_RULES } from "../src/rules/purchase-rules.generated";
import { documentBlocks } from "../src/worker/document-blocks";
import { AI, booksSeed, CLIENT_1, CLIENT_2, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW } from "./kit";

const CHART = [["10400", "Petty cash"], ["20000", "Accounts payable"], ["21100", "Business credit card"], ["51100", "Job materials"], ["64200", "Shop supplies"], ["62100", "Vehicle fuel"]] as const;
const SHA = "a".repeat(64);
const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
const PDF = new TextEncoder().encode("%PDF-1.7 made up");

async function setUp() {
  const store = memoryStore();
  const seed = firmSeed(FIRM_A);
  await store.seed({ ...seed, clients: seed.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, rulebookSettings: { S16: "500.00" }, knownFacts: ["Open jobs: 1187"] } : c)) });
  const books = booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 });
  const fake = fakeAdapter([{ ...books, accounts: CHART.map(([account, name]) => ({ account, name, balance: "0.00", currency: "USD" })), lines: [] }]);
  const door = createDoor({ store, adapterFor: () => fake, rules: admittedRules(), linkSecret: LINK_SECRET, now: () => NOW });
  await store.saveDocument(FIRM_A, CLIENT_1, { name: "bill.pdf", mediaType: "application/pdf", sha256: SHA });
  return { store, door, fake, deps: { door, store, rulebookVersion: admittedRules().version } };
}
const bill = (over: Partial<DraftRequest> = {}): DraftRequest => ({
  clientId: CLIENT_1, month: MONTH, sha256: SHA, vendor: "Sample Supply Co", date: "2026-11-19", total: "356.50", currency: "USD",
  costs: [{ account: "51100", amount: "310.00" }, { account: "64200", amount: "46.50" }],
  paidFrom: "20000", ruleId: "C2.8", reason: "Line set for job 1187, rags for the shop", confidence: 0.97, idempotencyKey: "k1", ...over,
});

let t: Awaited<ReturnType<typeof setUp>>;
beforeEach(async () => { t = await setUp(); });

describe("draft_entry: the AI says what it is, code checks that it holds together", () => {
  it("his bill with two kinds of cost becomes one entry with both costs, credited where the AI said", async () => {
    const r = await draftEntry(t.deps, AI, bill());
    if (!r.ok) throw new Error(r.say);
    expect(r.proposal.entry.lines).toEqual([{ account: "51100", amount: "310.00" }, { account: "64200", amount: "46.50" }, { account: "20000", amount: "-356.50" }]);
    expect(r.proposal.entry).toMatchObject({ ruleId: "C2.8", vendor: "Sample Supply Co", date: "2026-11-19" });
    expect(r.proposal.entry.evidenceIds).toHaveLength(1);
    expect(r.proposal.state).toBe("PENDING_APPROVAL");
    expect(t.fake.posted()).toEqual([]);
  });

  it.each<[string, Partial<DraftRequest>, RegExp]>([
    ["costs that do not add up to the printed total", { total: "356.00" }, /add up to 356\.50.*356\.00/],
    ["an account the client does not have", { costs: [{ account: "99999", amount: "356.50" }] }, /99999/],
    ["a paying account the client does not have", { paidFrom: "10999" }, /10999/],
    ["the same account on both sides", { paidFrom: "51100" }, /both sides/],
    ["a date outside the month", { date: "2026-10-28" }, /2026-10-28.*2026-11/],
    ["a rule that is not admitted", { ruleId: "Z9.9" }, /rule/],
    ["a document we never received", { sha256: "c".repeat(64) }, /No document/],
    ["less confidence than the rulebook asks (A2.6, S18)", { confidence: 0.8 }, /0\.95/],
    ["a cost of zero", { costs: [{ account: "51100", amount: "356.50" }, { account: "64200", amount: "0.00" }] }, /more than zero/],
  ])("refuses %s, says what to do, and proposes nothing", async (_n, over, say) => {
    const r = await draftEntry(t.deps, AI, bill(over));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.say).toMatch(say);
    expect(await t.store.proposals()).toEqual([]);
  });

  it("a document of another client of the same firm does not back this client's entry", async () => {
    await t.store.saveDocument(FIRM_A, CLIENT_2, { name: "x", mediaType: "image/png", sha256: "d".repeat(64) });
    expect((await draftEntry(t.deps, AI, bill({ sha256: "d".repeat(64) }))).ok).toBe(false);
  });

  it("a client the caller is not assigned to: the door's refusal, the same whether or not the document exists", async () => {
    await t.store.saveDocument(FIRM_A, CLIENT_2, { name: "x", mediaType: "image/png", sha256: "d".repeat(64) });
    const refusal = await t.door.read(AI, { clientId: CLIENT_2, month: MONTH, what: "trial_balance" });
    if (refusal.ok) throw new Error("the AI should not reach this client");
    for (const sha256 of ["d".repeat(64), "e".repeat(64)]) {
      expect(await draftEntry(t.deps, AI, bill({ clientId: CLIENT_2, sha256 }))).toEqual({ ok: false, say: refusal.message });
    }
  });

  it("a question the rule leaves open without holding the entry travels with it to the reviewer (C5.1, S33 blank)", async () => {
    const r = await draftEntry(t.deps, AI, bill({ openQuestion: "What share of the van's use is business?" }));
    if (!r.ok) throw new Error(r.say);
    expect(r.proposal.entry.memo).toContain("Open question: What share of the van's use is business?");
  });

  it("the same call arriving twice gives one entry", async () => {
    const [a, b] = [await draftEntry(t.deps, AI, bill()), await draftEntry(t.deps, AI, bill())];
    expect(a.ok && b.ok && a.proposal.id === b.proposal.id).toBe(true);
    expect(await t.store.proposals()).toHaveLength(1);
  });

  it("a second photo of the same bill is marked as a possible duplicate for the reviewer", async () => {
    await t.store.saveDocument(FIRM_A, CLIENT_1, { name: "again", mediaType: "image/png", sha256: "e".repeat(64) });
    await draftEntry(t.deps, AI, bill());
    const r = await draftEntry(t.deps, AI, bill({ sha256: "e".repeat(64), idempotencyKey: "k2" }));
    if (!r.ok) throw new Error(r.say);
    expect(r.proposal.lane).toBe("exception");
    expect(r.proposal.possibleDuplicates).toHaveLength(1);
  });
});

describe("open_document: the AI sees the file, the client's accounts and the approved rules", () => {
  const open = (caller = AI, clientId = CLIENT_1, sha256 = SHA, bytes: Uint8Array | null = PNG) =>
    openDocument({ by: "u-test", ...t.deps, clean: testClean, file: async () => bytes }, caller, { clientId, month: MONTH, sha256 });

  it("gives the picture, the chart, the settings and each rule with its ID", async () => {
    const r = await open();
    if (!r.ok) throw new Error(r.say);
    expect(r.file).toMatchObject({ mimeType: "image/png" });
    expect(atob(r.file?.data ?? "").length).toBe(PNG.length);
    for (const words of ["62100 Vehicle fuel", "S16: 500.00", "Open jobs: 1187", "Rule C5.1", "Rule A2"]) expect(r.text).toContain(words);
  });
  it("knows a PDF by its bytes, not by what the sender called it", async () => {
    const r = await open(AI, CLIENT_1, SHA, PDF);
    expect(r.ok && r.file?.mimeType).toBe("application/pdf");
  });
  it.each<[string, () => ReturnType<typeof open>]>([
    ["a client the caller is not assigned to", () => open(AI, CLIENT_2)],
    ["a document this client never sent", () => open(AI, CLIENT_1, "c".repeat(64))],
    ["a file that is gone", () => open(AI, CLIENT_1, SHA, null)],
    // 19 December 2026 (the founder's item 3): this was the bytes of "hello". Plain text now opens as a text receipt
    // (test/sample-receipt.test.ts), so the refusal is shown with bytes that are no picture, PDF, text or voice note.
    ["a file that is no picture, PDF or text", () => open(AI, CLIENT_1, SHA, Uint8Array.from([0x50, 0x4b, 0x03, 0x04, 0x00, 0xff]))],
  ])("refuses %s", async (_n, run) => {
    expect((await run()).ok).toBe(false);
  });
  it("refuses a real photo too large to show, and says so", async () => {
    const big = new Uint8Array(1_400_001);
    big.set(PNG);
    const r = await open(AI, CLIENT_1, SHA, big);
    expect(r.ok ? "" : r.say).toContain("too large");
  });
  it("says who opened it, once, whether that is a person or the AI on its own (step 33)", async () => {
    const by: unknown[] = [];
    await openDocument({ by: "u-ana", ...t.deps, clean: testClean, file: async (_c, name, who) => { by.push([name, who]); return new Uint8Array([0x4f, 0x67, 0x67, 0x53, 0]); } }, AI, { clientId: CLIENT_1, month: MONTH, sha256: SHA });
    expect(by).toEqual([[SHA, "u-ana"], [`${SHA}.txt`, null]]);
  });
  it("never fetches the file of a client outside the caller's reach", async () => {
    let asked = 0;
    await openDocument({ by: "u-test", ...t.deps, clean: testClean, file: async () => { asked++; return PNG; } }, AI, { clientId: CLIENT_2, month: MONTH, sha256: SHA });
    expect(asked).toBe(0);
  });
});

describe("the rules the AI reads are the admitted build's own", () => {
  it("each carries the fingerprint the build lists for it", () => {
    const admitted = admittedRules().admitted;
    expect(PURCHASE_RULES.buildId).toBe(admittedRules().version);
    for (const r of PURCHASE_RULES.rules) expect(admitted.has(r.id) || r.id === "A2").toBe(true);
  });
});

describe("a PDF reaches Claude as a document, a photo as a picture", () => {
  it("changes only PDF blocks, inside tool results too", () => {
    const img = (media_type: string) => ({ type: "image", source: { type: "base64", media_type, data: "AA==" } });
    const out = documentBlocks({ model: "m", messages: [{ role: "user", content: [{ type: "tool_result", tool_use_id: "1", content: [img("application/pdf"), img("image/png")] }] }] }) as { messages: Array<{ content: Array<{ content: Array<{ type: string }> }> }> };
    expect(out.messages[0]?.content[0]?.content.map((c) => c.type)).toEqual(["document", "image"]);
  });
});

// Assumed by Claude:
// - A client with no S18 of its own uses the rulebook's default, 0.95.
