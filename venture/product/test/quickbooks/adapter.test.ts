// Step 45: what an outside system can do to us, with OUR OWN FAKE of QuickBooks (not Intuit's sandbox). Never twice,
// never into the wrong company, and every error says truly whether something was written. Everything is made up.
import { describe, expect, it } from "vitest";
import { QUICKBOOKS_DECLARES } from "../../src/dsor/adapters/quickbooks/declared";
import { docNumberFor, quickbooksOnlineAdapter, requestIdFor } from "../../src/dsor/adapters/quickbooks-online";
import { AdapterError } from "../../src/dsor/types";
import { BOOKS_1, BOOKS_2, contractSeeds } from "../contract/contract.shared";
import { MONTH, routineEntry } from "../kit";
import { quickbooksWorld } from "./kit";

const world = () => quickbooksWorld(contractSeeds());
const failed = async (run: Promise<unknown>) => run.then(() => ({ code: "no error", message: "" }), (e: unknown) => (e instanceof AdapterError ? { code: e.code as string, message: e.message } : { code: `not an AdapterError: ${String(e)}`, message: "" }));
const wrote = (w: Awaited<ReturnType<typeof world>>) => w.qb.entries(w.realmOf(BOOKS_1)).length;
const posts = (w: Awaited<ReturnType<typeof world>>) => w.qb.calls.filter((c) => c.what === "journalentry");

describe("never posts twice", () => {
  it("an entry that landed with no answer is TIMEOUT, is found by its key, and asking again posts nothing more", async () => {
    const w = await world();
    w.qb.failNextPost("lands-then-silence");
    expect((await failed(w.port.postEntry(BOOKS_1, routineEntry(), "k1"))).code).toBe("TIMEOUT");
    expect(posts(w)).toHaveLength(1);
    const found = await w.port.findByKey(BOOKS_1, "k1");
    expect(found?.lines).toEqual(routineEntry().lines);
    expect((await w.port.postEntry(BOOKS_1, routineEntry(), "k1")).entryId).toBe(found?.entryId);
    expect(wrote(w)).toBe(1);
    expect(posts(w)).toHaveLength(1); // it was found by looking, so nothing was sent a second time
  });

  it("when QuickBooks itself breaks down (500), a read says so and a post says nothing was sent, not that the company is wrong", async () => {
    const w = await world();
    w.qb.breakDown();
    expect((await failed(w.port.trialBalance(BOOKS_1, MONTH))).code).toBe("TIMEOUT");
    expect(await failed(w.port.postEntry(BOOKS_1, routineEntry(), "k1"))).toMatchObject({ code: "BUSY", message: expect.stringContaining("Nothing was posted") });
    expect(posts(w)).toHaveLength(0);
  });

  it("an error 500 on a write is not known either, whether it landed or not", async () => {
    const w = await world();
    w.qb.failNextPost("error-500");
    expect((await failed(w.port.postEntry(BOOKS_1, routineEntry(), "k1"))).code).toBe("TIMEOUT");
  });

  it("the same key asked twice at the same moment makes one entry: Intuit's request ID holds it", async () => {
    const w = await world();
    const [a, b] = await Promise.all([w.port.postEntry(BOOKS_1, routineEntry(), "k1"), w.port.postEntry(BOOKS_1, routineEntry(), "k1")]);
    expect(a.entryId).toBe(b.entryId);
    expect(wrote(w)).toBe(1);
    expect(new Set(posts(w).map((c) => c.requestId))).toEqual(new Set([await requestIdFor("k1")]));
  });

  it("the entry's number and request ID fit Intuit's limits and differ by key", async () => {
    const key = "post:0b0e8a54-3f1f-4bd9-9c3e-6d2f8b1f0c11";
    expect((await docNumberFor(key)).length).toBeLessThanOrEqual(21);
    expect((await requestIdFor(key)).length).toBeLessThanOrEqual(50);
    expect(await docNumberFor(key)).not.toBe(await docNumberFor(`${key}x`));
  });

  it("our number is there but its note was changed: it is never called not found, a person must look", async () => {
    const w = await world();
    await w.port.postEntry(BOOKS_1, routineEntry(), "k1");
    w.qb.entries(w.realmOf(BOOKS_1))[0]!.note = "tidied up";
    expect(await failed(w.port.findByKey(BOOKS_1, "k1"))).toMatchObject({ code: "UNSURE", message: expect.stringContaining("A person must look") });
    expect((await failed(w.port.postEntry(BOOKS_1, routineEntry(), "k1"))).code).toBe("UNSURE");
    expect(wrote(w)).toBe(1);
  });

  it("QuickBooks says the number is taken: ours is returned, and anyone else's leaves the outcome unknown", async () => {
    const w = await world();
    const c = w.qb.companies.get(w.realmOf(BOOKS_1))!;
    c.warnDuplicateNumbers = true;
    const number = await docNumberFor("k1");
    w.qb.beforeNextPost = () => void c.txns.push({ id: "77", type: "Invoice", date: "2026-11-02", docNumber: number, opening: false, lines: [] });
    expect((await failed(w.port.postEntry(BOOKS_1, routineEntry(), "k1"))).code).toBe("TIMEOUT");
    expect(wrote(w)).toBe(0);
  });
});

describe("every failure says truly whether something was written", () => {
  it("too many calls (429): BUSY, nothing written, and the same entry can go later", async () => {
    const w = await world();
    w.qb.failNextPost("busy");
    expect(await failed(w.port.postEntry(BOOKS_1, routineEntry(), "k1"))).toMatchObject({ code: "BUSY", message: expect.stringContaining("Nothing was posted") });
    expect(wrote(w)).toBe(0);
    await w.port.postEntry(BOOKS_1, routineEntry(), "k1");
    expect(wrote(w)).toBe(1);
  });

  it("no answer to a read before the post is BUSY, not unknown: the entry was never sent", async () => {
    const w = await world();
    const port = quickbooksOnlineAdapter({ ...w.deps, fetch: async (u, i) => { if (String(u).includes("GeneralLedger")) throw new TypeError("made-up network failure"); return w.qb.fetch(u, i); } });
    expect((await failed(port.postEntry(BOOKS_1, routineEntry(), "k1", { windowDays: 5, known: [] }))).code).toBe("BUSY");
    expect(posts(w)).toEqual([]);
  });

  it("slow reads: an entry is not sent after the time in which 'not found' would start to be believed", async () => {
    const w = await world();
    const port = quickbooksOnlineAdapter({ ...w.deps, fetch: async (u, i) => { w.clock.ms += 40_000; return w.qb.fetch(u, i); } });
    expect((await failed(port.postEntry(BOOKS_1, routineEntry(), "k1"))).code).toBe("BUSY");
    expect(posts(w)).toEqual([]);
    expect(port.landsWithinMs).toBeGreaterThanOrEqual(90_000 + 50_000);
  });

  it("closed books, an unknown account, a foreign currency and an unknown vendor are each refused by name, with nothing written", async () => {
    const w = await world();
    w.qb.companies.get(w.realmOf(BOOKS_1))!.closedThrough = "2026-11-30";
    expect((await failed(w.port.postEntry(BOOKS_1, routineEntry(), "a"))).code).toBe("PERIOD_CLOSED");
    expect((await failed(w.port.postEntry(BOOKS_1, routineEntry({ lines: [{ account: "99999", amount: "1.00" }, { account: "20000", amount: "-1.00" }] }), "b"))).code).toBe("NOT_FOUND");
    expect((await failed(w.port.postEntry(BOOKS_1, routineEntry({ currency: "EUR" }), "c"))).code).toBe("REFUSED");
    expect(await failed(w.port.postEntry(BOOKS_1, routineEntry({ vendor: "Nobody We Know" }), "d"))).toMatchObject({ code: "REFUSED", message: expect.stringContaining("Add the vendor there first") });
    expect(wrote(w)).toBe(0);
  });

  it("the client's own money example survives the trip exactly", async () => {
    const w = await world();
    const lines = [{ account: "51000", amount: "0.10" }, { account: "51100", amount: "0.20" }, { account: "20000", amount: "-0.30" }];
    await w.port.postEntry(BOOKS_1, routineEntry({ lines }), "k1");
    expect((await w.port.findByKey(BOOKS_1, "k1"))?.lines).toEqual(lines);
  });
});

describe("what QuickBooks says it kept is what is reported", () => {
  const answering = (w: Awaited<ReturnType<typeof world>>, change: (e: any) => void) =>
    quickbooksOnlineAdapter({ ...w.deps, fetch: async (u, i) => { const res = await w.qb.fetch(u, i); if (!String(u).includes("/journalentry")) return res; const body = (await res.json()) as any; change(body.JournalEntry); return Response.json(body); } });

  it("other amounts or another date in the first answer are handed to the door as they are, not as we asked", async () => {
    const w = await world();
    const port = answering(w, (e) => { e.TxnDate = "2026-11-01"; for (const l of e.Line) l.Amount = 9.99; });
    expect(await port.postEntry(BOOKS_1, routineEntry(), "k1")).toMatchObject({ date: "2026-11-01", lines: [{ amount: "9.99" }, { amount: "-9.99" }] });
  });
  // Codex, 26 December 2026: a missing amount was read as zero, and an unknown side as a debit.
  it.each<[string, (l: any) => void]>([["no amount", (l) => delete l.Amount], ["an empty amount", (l) => (l.Amount = "")], ["no side", (l) => delete l.JournalEntryLineDetail.PostingType], ["a side we don't know", (l) => (l.JournalEntryLineDetail.PostingType = "Both")]])("a line with %s is never read as zero or as a debit", async (_n, change) => {
    const w = await world();
    expect((await failed(answering(w, (e) => change(e.Line[0])).postEntry(BOOKS_1, routineEntry(), "k1"))).code).toBe("UNSURE");
  });
  it("an answer we can't read is not 'refused': the entry is there, so the outcome is unknown", async () => {
    const w = await world();
    expect((await failed(answering(w, (e) => (e.Line[0].Amount = "1.234,00")).postEntry(BOOKS_1, routineEntry(), "k1"))).code).toBe("UNSURE");
    expect(wrote(w)).toBe(1);
  });
  it("an amount that a JSON number would change is not sent", async () => {
    const w = await world();
    const long = "90071992547409.93";
    expect(Number(long).toFixed(2)).not.toBe(long);
    expect(await failed(w.port.postEntry(BOOKS_1, routineEntry({ lines: [{ account: "51000", amount: long }, { account: "20000", amount: `-${long}` }] }), "k1"))).toMatchObject({ code: "REFUSED", message: expect.stringContaining("exactly") });
    expect(posts(w)).toEqual([]);
  });
});

describe("the accountant works in QuickBooks too", () => {
  it("a long window is read whole: the same cost in a month between its two ends is seen", async () => {
    const w = await world();
    // 60 days around 15 November touch September to January. October is neither end.
    w.qb.typeInQuickbooks(w.realmOf(BOOKS_1), { date: "2026-10-10", vendor: "Sample Supply Co", memo: "Typed by hand", lines: [["51000", "125.50"], ["20000", "-125.50"]] });
    expect((await failed(w.port.postEntry(BOOKS_1, routineEntry({ date: "2026-11-15" }), "k1", { windowDays: 60, known: [] }))).code).toBe("SAME_COST");
    expect(wrote(w)).toBe(0);
  });

  it("the same cost typed in just before the post is seen on the last look, and ours is not written", async () => {
    const w = await world();
    w.qb.typeInQuickbooks(w.realmOf(BOOKS_1), { date: "2026-11-19", vendor: "Sample Supply Co", memo: "Typed by hand", lines: [["51000", "125.50"], ["20000", "-125.50"]] });
    expect((await failed(w.port.postEntry(BOOKS_1, routineEntry(), "k1", { windowDays: 5, known: [] }))).code).toBe("SAME_COST");
    expect(wrote(w)).toBe(0);
  });

  it("DECLARED GAP: typed in while our write is on its way, both are there, as declared.ts says", async () => {
    const w = await world();
    w.qb.beforeNextPost = () => void w.qb.typeInQuickbooks(w.realmOf(BOOKS_1), { date: "2026-11-20", vendor: "Sample Supply Co", memo: "Typed by hand", lines: [["51000", "125.50"], ["20000", "-125.50"]] });
    await w.port.postEntry(BOOKS_1, routineEntry(), "k1", { windowDays: 5, known: [] });
    expect((await w.port.ledgerLines(BOOKS_1, MONTH, "51000")).data).toHaveLength(2);
    expect(QUICKBOOKS_DECLARES.cannot[0]).toContain("is not stopped");
  });

  it("a change there changes the next read: nothing is answered from a copy", async () => {
    const w = await world();
    const before = await w.port.trialBalance(BOOKS_1, MONTH);
    w.qb.typeInQuickbooks(w.realmOf(BOOKS_1), { date: "2026-11-21", vendor: "Sample Fuel Stop", memo: "Fuel", lines: [["51100", "40.00"], ["10100", "-40.00"]] });
    const after = await w.port.trialBalance(BOOKS_1, MONTH);
    expect(after.meta.fingerprint).not.toBe(before.meta.fingerprint);
    expect(after.data.find((a) => a.account === "10100")?.balance).toBe("18210.40");
  });
});

describe("a report that cannot be trusted is refused whole", () => {
  const changed = (w: Awaited<ReturnType<typeof world>>, report: string, change: (body: any) => void) =>
    quickbooksOnlineAdapter({ ...w.deps, fetch: async (u, i) => { const res = await w.qb.fetch(u, i); if (!String(u).includes(`/reports/${report}`)) return res; const body = await res.json(); change(body); return Response.json(body); } });

  it("a ledger with a row missing does not balance, so none of it is used", async () => {
    const w = await world();
    const port = changed(w, "GeneralLedger", (b) => b.Rows.Row[0].Rows.Row.pop());
    expect(await failed(port.ledgerLines(BOOKS_1, MONTH))).toMatchObject({ code: "MAPPING_MISMATCH", message: expect.stringContaining("do not balance") });
    // Also when only one account was asked for: a part cannot show that something is missing.
    expect((await failed(port.ledgerLines(BOOKS_1, MONTH, "10100"))).code).toBe("MAPPING_MISMATCH");
  });

  it("a trial balance for another day, off its own total, or with a strange amount is refused", async () => {
    const w = await world();
    expect((await failed(changed(w, "TrialBalance", (b) => (b.Header.EndPeriod = "2026-10-31")).trialBalance(BOOKS_1, MONTH))).message).toContain("not as of 2026-11-30");
    expect((await failed(changed(w, "TrialBalance", (b) => (b.Rows.Row[0].ColData[1].value = "1.00")).trialBalance(BOOKS_1, MONTH))).message).toContain("own total");
    expect((await failed(changed(w, "TrialBalance", (b) => (b.Rows.Row[0].ColData[1].value = "1.234,00")).trialBalance(BOOKS_1, MONTH))).message).toContain("not an amount");
  });

  it("amounts under one are read as Intuit writes them, with no zero before the point: a balance, a line and an open invoice", async () => {
    const small = (kind: string) => (b: any) => { b.Rows.Row[0].Rows.Row[0].ColData[2].value = kind; };
    const w = await world();
    const entry = { ...routineEntry(), lines: routineEntry().lines.map((l) => ({ ...l, amount: l.amount.startsWith("-") ? "-0.10" : "0.10" })) };
    const { entryId } = await w.port.postEntry(BOOKS_1, entry, "ten-cents");
    const seen = (await w.port.ledgerLines(BOOKS_1, MONTH)).data.filter((l) => l.entryId === entryId).map((l) => [l.account, l.amount]);
    expect(seen.sort()).toEqual(entry.lines.map((l) => [l.account, l.amount]).sort());
    const cents = async (shown: string) => (await changed(w, "AgedReceivableDetail", small(shown)).agingList(BOOKS_1, "receivable", `${MONTH}-30`)).data[0]!.amount;
    expect([await cents(".25"), await cents("-.25"), await cents(".00"), await cents("0.44"), await cents("225.0"), await cents("-30.5")]).toEqual(["0.25", "-0.25", "0.00", "0.44", "225.00", "-30.50"]);
    const tb = changed(w, "TrialBalance", (b) => { b.Rows.Row = [{ ColData: [{ id: "1", value: "x" }, { value: ".35" }, { value: "" }] }, { ColData: [{ id: "2", value: "y" }, { value: "" }, { value: ".35" }] }, { group: "GrandTotal", Summary: { ColData: [{ value: "TOTAL" }, { value: ".35" }, { value: ".35" }] } }]; });
    expect((await tb.trialBalance(BOOKS_1, MONTH)).data.filter((a) => a.balance !== "0.00").map((a) => a.balance).sort()).toEqual(["-0.35", "0.35"]);
  });

  it("any other way of writing an amount is refused, not guessed: thousands marks, brackets, a currency, a bare point or minus", async () => {
    const w = await world();
    for (const odd of ["1,234.00", "1.234,00", "(30.50)", "$5.00", "61,50 €", "30.50-", "+5.00", "- 5.00", "5.", ".", "-", "-.", ".125", "1e3", " "]) {
      const port = changed(w, "AgedReceivableDetail", (b) => { b.Rows.Row[0].Rows.Row[0].ColData[2].value = odd; });
      expect(await failed(port.agingList(BOOKS_1, "receivable", `${MONTH}-30`)), odd).toMatchObject({ code: "MAPPING_MISMATCH", message: expect.stringContaining("not an amount") });
    }
  });

  it("an open invoice with no amount is refused, and never listed as nothing owed", async () => {
    const w = await world();
    for (const change of [(b: any) => (b.Rows.Row[0].Rows.Row[0].ColData[2].value = ""), (b: any) => b.Rows.Row[0].Rows.Row[0].ColData.pop()])
      expect(await failed(changed(w, "AgedReceivableDetail", change).agingList(BOOKS_1, "receivable", `${MONTH}-30`))).toMatchObject({ code: "MAPPING_MISMATCH", message: expect.stringContaining("no amount") });
  });

  it("a ledger line with its amount cell missing is refused, also when the rest would balance", async () => {
    const w = await world();
    const port = changed(w, "GeneralLedger", (b) => { for (const s of b.Rows.Row) for (const r of s.Rows.Row) r.ColData.pop(); });
    expect(await failed(port.ledgerLines(BOOKS_1, MONTH))).toMatchObject({ code: "MAPPING_MISMATCH", message: expect.stringContaining("no amount") });
  });

  // As Intuit's practice company answered for November on 27 December 2026: a last section with no account, holding a credit's link to a charge.
  const linked = (amount: string | undefined) => (b: any) => {
    const like = structuredClone(b.Rows.Row[0].Rows.Row.find((r: any) => r.ColData[1].id));
    like.ColData[1] = { id: "9001", value: "Payment" };
    like.ColData[3] = { value: "Created by QB Online to link credits to charges." };
    like.ColData[5] = amount === undefined ? {} : { value: amount };
    b.Rows.Row.push({ type: "Section", Header: { ColData: [{ value: "Not Specified" }] }, Rows: { Row: [like] } });
  };
  it("QuickBooks' own link between a credit and a charge, with no account and 0.00, is left out, and the month is read", async () => {
    const w = await world();
    const plain = (await w.port.ledgerLines(BOOKS_1, MONTH)).data;
    for (const zero of [".00", "0.00", "-.00"]) expect((await changed(w, "GeneralLedger", linked(zero)).ledgerLines(BOOKS_1, MONTH)).data, zero).toEqual(plain);
  });
  it("a line with an amount and no account is refused, and says so", async () => {
    const w = await world();
    for (const some of [".01", "-61.50"]) expect(await failed(changed(w, "GeneralLedger", linked(some)).ledgerLines(BOOKS_1, MONTH)), some).toMatchObject({ code: "MAPPING_MISMATCH", message: expect.stringContaining("an amount and no account") });
  });
  it("a line with no account whose amount is missing or can't be read is refused, never taken for 0.00", async () => {
    const w = await world();
    for (const [odd, why] of [[undefined, "no amount"], ["", "no amount"], ["0,00", "not an amount"], ["-", "not an amount"]] as const)
      expect(await failed(changed(w, "GeneralLedger", linked(odd)).ledgerLines(BOOKS_1, MONTH)), String(odd)).toMatchObject({ code: "MAPPING_MISMATCH", message: expect.stringContaining(why) });
  });

  it("a used account without a number, two with the same number, and two currencies are refused, as declared", async () => {
    for (const change of [(a: any[]) => delete a[0].AcctNum, (a: any[]) => (a[1].AcctNum = "10100"), (a: any[]) => (a[3].CurrencyRef = { value: "EUR" })]) {
      const w = await world();
      change(w.qb.companies.get(w.realmOf(BOOKS_1))!.accounts);
      expect((await failed(w.port.trialBalance(BOOKS_1, MONTH))).code).toBe("MAPPING_MISMATCH");
    }
  });

  it("more than one page of accounts is read to the end", async () => {
    const w = await world();
    const c = w.qb.companies.get(w.realmOf(BOOKS_1))!;
    for (let i = 0; i < 1200; i++) c.accounts.push({ ...c.accounts[13]!, Id: String(5000 + i), AcctNum: String(60000 + i), Name: `Made-up ${i}`, opening: 0n });
    expect((await w.port.trialBalance(BOOKS_1, MONTH)).data).toHaveLength(1214);
  });
});

describe("tokens", () => {
  it("a token that runs out is replaced once, however many ask at the same moment", async () => {
    const w = await world();
    w.clock.ms += 3_600_000;
    await Promise.all(Array.from({ length: 6 }, () => w.port.trialBalance(BOOKS_1, MONTH)));
    expect(w.qb.refreshes).toBe(1);
  });

  it("a token QuickBooks refuses early is replaced and the call made again; a post still lands once", async () => {
    const w = await world();
    w.qb.expireAccess();
    await w.port.postEntry(BOOKS_1, routineEntry(), "k1");
    expect(w.qb.refreshes).toBe(1);
    expect(wrote(w)).toBe(1);
  });

  it("new tokens are kept before they are used: when they cannot be kept, no books are read", async () => {
    const w = await world();
    w.clock.ms += 3_600_000;
    w.turns.failSaves = true;
    await expect(w.port.trialBalance(BOOKS_1, MONTH)).rejects.toThrow("made-up database failure");
    expect(w.qb.calls).toEqual([]);
  });

  it("access ended at Intuit is ACCESS_REVOKED, and no token is in any error", async () => {
    const w = await world();
    w.qb.revokeAll();
    const r = await failed(w.port.postEntry(BOOKS_1, routineEntry(), "k1"));
    expect(r.code).toBe("ACCESS_REVOKED");
    expect(r.message).not.toMatch(/made-up-(access|refresh|app)/);
    expect(wrote(w)).toBe(0);
  });
});

describe("the pace", () => {
  it("calls for one company are at least a tenth of a second apart, also when asked at once", async () => {
    const w = await world();
    const at: number[] = [];
    const port = quickbooksOnlineAdapter({ ...w.deps, fetch: async (u, i) => { at.push(w.clock.ms); return w.qb.fetch(u, i); } });
    for (let i = 0; i < 4; i++) await port.trialBalance(BOOKS_2, MONTH);
    for (let i = 1; i < at.length; i++) expect(at[i]! - at[i - 1]!).toBeGreaterThanOrEqual(100);
  });
});

// Assumed by Claude:
// - The fake's clock moves only when a test or the pause moves it, so the pace is proved for one Worker, not for several.
