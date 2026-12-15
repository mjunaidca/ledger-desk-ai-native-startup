// Step 21, job three: "why doesn't the bank agree?" Answered with the real line, entry or document, or "I don't know".
// Written before src/prove/explain.ts. Everything is made up; no model runs here.
import { describe, expect, it } from "vitest";
import { costTwice } from "../src/db/dev-client";
import { fakeAdapter } from "../src/dsor/adapters";
import { createDoor } from "../src/dsor/door";
import { memoryStore } from "../src/dsor/store";
import type { LedgerLine } from "../src/dsor/types";
import { whatNeedsMe } from "../src/needs/needs";
import { explainBalance } from "../src/prove/explain";
import { proveMonth } from "../src/prove/prove";
import type { SourceDocument } from "../src/prove/types";
import { runTool, TOOLS, type ToolContext } from "../src/tools/index";
import { agreeingDocuments, AI, booksSeed, CLIENT_1, CLIENT_2, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, REVIEWER, routineEntry, RULES } from "./kit";

const M = { clientId: CLIENT_1, month: MONTH };
/** The kit's bank account agrees at 18,250.40. `balance` moves the books and `lines` adds to them, so each test makes one real mistake. */
async function bank(o: { balance?: string; lines?: LedgerLine[]; doc?: Partial<SourceDocument> | null; prove?: boolean } = {}) {
  const store = memoryStore();
  await store.seed(firmSeed(FIRM_A));
  const seed = booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 });
  const at = (balance: string) => fakeAdapter([{ ...seed, accounts: seed.accounts.map((a) => (a.account === "10100" ? { ...a, balance } : a)), lines: [...seed.lines, ...(o.lines ?? [])] }]);
  let books = at(o.balance ?? "18250.40");
  const door = createDoor({ store, adapterFor: () => books, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
  const documents = agreeingDocuments().flatMap((d) => (d.recon !== "R01" ? [d] : o.doc === null ? [] : [{ ...d, ...o.doc }]));
  if (o.prove !== false) await proveMonth({ door, store, rulebookVersion: RULES.version, now: () => NOW }, AI, { ...M, documents });
  return { store, door, deps: { door, store }, moveBooks: (b: string) => { books = at(b); }, posted: () => books.posted() };
}
const line = (over: Partial<LedgerLine>): LedgerLine => ({ id: "L9", date: "2026-11-20", account: "10100", amount: "-75.00", memo: "Tools", vendor: "Sample Hardware Barn", cleared: true, ...over });
const ask = async (w: Awaited<ReturnType<typeof bank>>, recon: "R01" | null = "R01") => {
  const r = await explainBalance(w.deps, AI, { ...M, recon });
  if (!r.ok) throw new Error(r.say);
  return r;
};

describe("a document of another month (found on staging, 15 December 2026)", () => {
  const later = { asOf: "2026-12-30" };
  it("proves nothing, even when the amount fits, so it cannot be signed", async () => {
    const w = await bank({ doc: later });
    const month = await w.door.month(AI, M);
    const r01 = month.ok ? month.value.workpapers.find((x) => x.recon === "R01") : undefined;
    expect(r01).toMatchObject({ status: "missing_document", document: { asOf: "2026-12-30" } });
  });
  it("the reason given is the date, and the right month's document is asked for", async () => {
    const [b] = (await ask(await bank({ doc: later }))).balances;
    expect(b).toMatchObject({ recon: "R01", known: true, findings: [] });
    expect(b?.say).toMatch(/dated 2026-12-30.*not in 2026-11.*not used.*send the one for 2026-11/s);
  });
  it("a workpaper saved before dates were checked is named for what it is, and no longer waits for a signature", async () => {
    const w = await bank();
    const month = await w.door.month(AI, M);
    if (!month.ok) throw new Error(month.message);
    for (const { id: _id, ...p } of month.value.workpapers.filter((x) => x.recon === "R01" || x.recon === "R03")) await w.store.saveWorkpaper(FIRM_A, { ...p, document: { ...p.document!, asOf: "2026-12-30" } });
    expect((await ask(w)).say).toMatch(/dated 2026-12-30/);
    expect((await ask(w, null)).balances.map((b) => b.recon).sort()).toEqual(["R01", "R03"]);
    const needs = await whatNeedsMe(w.deps, AI, M);
    expect(needs.ok && needs.say).toMatch(/R01, account 10100: the document on file is dated 2026-12-30/);
    expect(needs.ok && needs.say).toMatch(/10 balances agree and wait/);
  });
  it("when documents of two months are on file, the month's own is used", async () => {
    const w = await bank({ prove: false });
    const own = agreeingDocuments();
    const documents = [...own.map((d) => ({ ...d, id: `${d.id}-later`, asOf: "2026-12-30", balance: "1.00" })), ...own];
    const r = await proveMonth({ door: w.door, store: w.store, rulebookVersion: RULES.version, now: () => NOW }, AI, { ...M, documents });
    expect(r.workpapers.filter((x) => x.status !== "proved")).toEqual([]);
  });
});

describe("why doesn't the bank agree?", () => {
  it("a payment in the books that the bank has not cleared, and nobody listed", async () => {
    const w = await bank({ balance: "18175.40", lines: [line({ cleared: false })] });
    const [b] = (await ask(w)).balances;
    expect(b).toMatchObject({ recon: "R01", difference: "-75.00", known: true });
    expect(b?.findings).toEqual([expect.objectContaining({ kind: "not_cleared", refs: ["L9"] })]);
    expect(b?.say).toMatch(/2026-11-20.*-75\.00.*Tools.*L9/s);
  });

  it("several that have not cleared, when together they are the whole difference", async () => {
    const w = await bank({ balance: "18165.40", lines: [line({ cleared: false }), line({ id: "L10", amount: "-10.00", memo: "Parking", cleared: false })] });
    expect((await ask(w)).balances[0]?.findings).toEqual([expect.objectContaining({ kind: "not_cleared", refs: ["L9", "L10"] })]);
  });

  it("a cost that is in the books twice", async () => {
    const w = await bank({ balance: "17830.40", lines: [line({ id: "L9", date: "2026-11-04", amount: "-420.00", memo: "Parts", vendor: "Sample Supply Co" })] });
    const b = (await ask(w)).balances[0];
    expect(b?.findings.map((f) => f.kind)).toContain("twice");
    expect(b?.findings.find((f) => f.kind === "twice")?.refs.sort()).toEqual(["L1", "L9"]);
  });

  it("the made-up client for staging: its books hold one parts cost twice, and both lines are named", async () => {
    const books = costTwice(booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }));
    const w = await bank({ balance: books.accounts.find((a) => a.account === "10100")!.balance, lines: books.lines.filter((l) => l.id === "L1-again") });
    const [b] = (await ask(w)).balances;
    expect(b).toMatchObject({ recon: "R01", difference: "-420.00", known: true });
    expect(b?.findings).toEqual([expect.objectContaining({ kind: "twice" })]);
    expect(b?.findings[0]?.refs.sort()).toEqual(["L1", "L1-again"]);
  });

  it("a line on the wrong side: the difference is twice its amount", async () => {
    const w = await bank({ balance: "18400.40", lines: [line({ amount: "75.00", memo: "Hardware" })] });
    expect((await ask(w)).balances[0]?.findings).toEqual([expect.objectContaining({ kind: "wrong_side", refs: ["L9"] })]);
  });

  it("an entry that is drafted and not posted would close it", async () => {
    const w = await bank({ doc: { balance: "18475.40" } }); // the bank took 75.00 that the books do not have
    const p = await w.door.propose(AI, { entry: routineEntry({ lines: [{ account: "51000", amount: "75.00" }, { account: "10100", amount: "-75.00" }] }), idempotencyKey: "k" });
    if (!p.ok) throw new Error(p.message);
    const b = (await ask(w)).balances[0];
    expect(b?.difference).toBe("75.00");
    expect(b?.findings).toEqual([expect.objectContaining({ kind: "waiting_entry", refs: [p.value.id] })]);
  });

  it("what does not fit is left out: a waiting entry for another amount, and a line of the right amount in another account", async () => {
    const w = await bank({ balance: "18261.77", lines: [line({ account: "21100", amount: "11.37", cleared: false })] });
    const p = await w.door.propose(AI, { entry: routineEntry({ lines: [{ account: "51000", amount: "75.00" }, { account: "10100", amount: "-75.00" }] }), idempotencyKey: "k" });
    if (!p.ok) throw new Error(p.message);
    expect((await ask(w)).balances[0]).toMatchObject({ known: false, findings: [] });
  });

  it("an item listed as outstanding that the bank already took", async () => {
    const w = await bank({ doc: { balance: "18250.40" } });
    expect((await ask(w)).balances[0]?.findings).toContainEqual(expect.objectContaining({ kind: "listed_item", refs: ["doc-R01"] }));
  });

  it("says the books have changed since the balance was checked, and does not explain the old figure", async () => {
    const w = await bank({ balance: "18175.40", lines: [line({ cleared: false })] });
    w.moveBooks("18250.40");
    const b = (await ask(w)).balances[0];
    expect(b).toMatchObject({ known: false, findings: [] });
    expect(b?.say).toMatch(/books have changed/);
  });

  it("I don't know: nothing fits, so it says so, says what it cannot see and what to send", async () => {
    const b = (await ask(await bank({ balance: "18261.77" }))).balances[0];
    expect(b).toMatchObject({ difference: "11.37", known: false, findings: [] });
    expect(b?.say).toMatch(/I don't know/);
    expect(b?.say).toMatch(/statement/);
  });

  it("two lines that fit: it names both and picks neither", async () => {
    const w = await bank({ balance: "18175.40", lines: [line({}), line({ id: "L10", memo: "Ladder", vendor: "Another Made-up Shop" })] });
    const b = (await ask(w)).balances[0];
    expect(b?.known).toBe(false);
    expect(b?.say).toMatch(/L9/);
    expect(b?.say).toMatch(/L10/);
    expect(b?.say).toMatch(/more than one/i);
  });

  it("a missing document: says which, and looks for no cause", async () => {
    const b = (await ask(await bank({ doc: null }))).balances[0];
    expect(b).toMatchObject({ known: false, findings: [] });
    expect(b?.say).toMatch(/no document/i);
  });

  it("a balance that agrees says so, with both figures", async () => {
    const b = (await ask(await bank())).balances[0];
    expect(b?.say).toMatch(/agrees/);
    expect(b?.say).toContain("18250.40");
    expect(b?.say).toContain("18550.40");
  });

  it("with none named, it takes every balance that does not agree and leaves the others out", async () => {
    expect((await ask(await bank({ balance: "18261.77" }), null)).balances.map((b) => b.recon)).toEqual(["R01"]);
    expect((await ask(await bank(), null)).say).toMatch(/Every balance/);
  });

  it("a month not proved yet has nothing to explain, and says so", async () => {
    expect((await ask(await bank({ prove: false }))).say).toMatch(/not been proved/);
  });

  it("never proposes an amount to close the difference (D2.1.2)", async () => {
    const w = await bank({ balance: "18261.77" });
    await ask(w);
    expect(await w.store.proposals()).toEqual([]);
    expect(w.posted()).toEqual([]);
  });

  it("another client's balance is refused at the door", async () => {
    expect((await explainBalance((await bank()).deps, AI, { clientId: CLIENT_2, month: MONTH, recon: "R01" })).ok).toBe(false);
  });

  it("the tool gives the person the same words, as a fact the reply always carries", async () => {
    const w = await bank({ balance: "18175.40", lines: [line({ cleared: false })] });
    const tool = TOOLS.find((t) => t.name === "explain_balance");
    if (!tool) throw new Error("no explain_balance");
    const ctx = { ...w.deps, caller: AI, speaker: REVIEWER, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: () => NOW } as unknown as ToolContext;
    const r = await runTool(tool, ctx, { ...M, recon: "R01" });
    expect(r.facts.map((f) => f.say).join()).toContain("L9");
  });
});

// Assumed by Claude:
// - The six causes here are the common ones Claude knows from bookkeeping. The expert has not reviewed the list.
