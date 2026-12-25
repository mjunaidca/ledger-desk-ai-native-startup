// Step 45: the SHARED CONTRACT of every ledger adapter (test/contract/contract.shared.ts), against the practice company in
// Intuit's own sandbox. By hand only:
//   QUICKBOOKS_SANDBOX_STEP=whole QUICKBOOKS_VARS=<the real .dev.vars> npx vitest run --config vitest.sandbox.config.ts --reporter=verbose
// The shared file loads our own made-up books, which can't be put in Intuit's company without leaving them there. So each
// of its checks is made here on Intuit's sample books, and what the shared file knows from our seed is read from Intuit a
// second way: its accounts, invoices, bills and journal entries, past the adapter. A check that needs a second client's
// company is made when the second practice company's settings are there (its setup first), and else skipped, with the reason. The titles are read from the shared file, so a new check there fails here until it is answered.
// It writes two journal entries of 125.50 that cancel out: a cost still to be paid, as in the shared file, and its reversal.
import { readFileSync } from "node:fs";
import { afterAll, afterEach, describe, expect, it } from "vitest";
import { docNumberFor } from "../../src/dsor/adapters/quickbooks-online";
import { sumCents, toCents } from "../../src/dsor/money";
import { type AccountBalance, AdapterError, type EntryInput, type PostedEntry } from "../../src/dsor/types";
import { accountsIn, BOOKS, BOOKS_2, MARK, MONTH, REHEARSAL, sandbox, SECOND, secondCompany, THERE } from "./sandbox-kit";

const source = readFileSync("test/contract/contract.shared.ts", "utf8");
/** Every check of the shared file but the one for an adapter that can't post. */
const TITLES = [...source.matchAll(/^\s*it\("(.+)", async \(\) => \{$/gm)].map((m) => m[1]!).filter((t) => !t.startsWith("READ ONLY:"));
const MONTH_END = new Date(Date.UTC(Number(MONTH.slice(0, 4)), Number(MONTH.slice(5)), 0)).toISOString().slice(0, 10);
const FIRST_DAY = `${MONTH}-01`;
const NEVER_LOADED = { firmId: BOOKS.firmId, clientId: "client-missing" };
const OTHER_FIRM = { firmId: "firm-other", clientId: BOOKS.clientId };
const key = `sandbox-whole:${crypto.randomUUID()}`;
const found: Record<string, unknown> = { rehearsal: REHEARSAL, month: MONTH };
let posted: PostedEntry | undefined;
let standing = false;
let before: { data: AccountBalance[]; fingerprint: string } | undefined;
let failed = false;

async function codeOf(run: () => Promise<unknown>): Promise<string> {
  try { await run(); return "no error"; } catch (e) { return e instanceof AdapterError ? e.code : `not an AdapterError: ${String(e)}`; }
}
/** Intuit's own number for an amount, in cents. Its JSON has no more than two decimals. */
const fromJson = (n: number | undefined) => toCents((n ?? 0).toFixed(2));
const balances = async () => { const tb = await (await sandbox()).port.trialBalance(BOOKS, MONTH); return { data: tb.data, fingerprint: tb.meta.fingerprint }; };
const balanceOf = (rows: AccountBalance[], account: string) => toCents(rows.find((a) => a.account === account)!.balance);

interface Journal { Id: string; PrivateNote?: string; Line?: Array<{ DetailType?: string; Amount?: number; JournalEntryLineDetail?: { PostingType?: string; AccountRef?: { value?: string } } }> }
const journals = async () => (await sandbox()).api.query<Journal>("JournalEntry", `WHERE TxnDate = '${FIRST_DAY}'`);
const said = (e: Journal, start: string) => e.PrivateNote?.split("\n").find((l) => l.startsWith(start))?.slice(start.length);

/** The accounts and the vendor the test entry names: the first expense account, the payables account and a vendor with a plain name. */
async function names(): Promise<{ expense: string; payable: string; vendor: string }> {
  const accounts = (await accountsIn()).filter((a) => a.AcctNum && a.Active !== false);
  const [expense, payable] = ["Expense", "Accounts Payable"].map((t) => accounts.find((a) => a.AccountType === t)?.AcctNum);
  const vendors = await (await sandbox()).api.query<{ DisplayName?: string }>("Vendor", "WHERE Active = true");
  const vendor = vendors.map((v) => v.DisplayName ?? "").filter((n) => /^[A-Za-z][A-Za-z ]+$/.test(n)).sort()[0];
  if (!expense || !payable || !vendor) throw new Error("The practice company has no numbered expense account, no numbered payables account or no vendor with a plain name.");
  return { expense, payable, vendor };
}
async function entryOf(lines?: EntryInput["lines"], reverses?: string): Promise<EntryInput> {
  const { expense, payable, vendor } = await names();
  return {
    clientId: BOOKS.clientId, month: MONTH, date: FIRST_DAY, memo: `Ledger Desk sandbox test${reverses ? ", reversed" : ""}`, currency: "USD", ruleId: "sandbox", rulebookVersion: "sandbox", vendor,
    lines: lines ?? [{ account: expense, amount: "125.50" }, { account: payable, amount: "-125.50" }], ...(reverses ? { reverses } : {}),
  };
}
const opposite = (lines: EntryInput["lines"]) => lines.map((l) => ({ account: l.account, amount: l.amount.startsWith("-") ? l.amount.slice(1) : `-${l.amount}` }));
async function takeBack(e: PostedEntry, itsKey: string): Promise<PostedEntry> {
  return (await sandbox()).port.postEntry(BOOKS, await entryOf(opposite(e.lines), e.entryId), `${itsKey}:back`);
}
/** Takes back what an earlier run of this file left. More than one is for a person to look at. */
async function clearLeftOver(): Promise<string | null> {
  const day = await journals();
  const takenBack = new Set(day.flatMap((e) => said(e, "Reverses entry: ") ?? []));
  const left = day.flatMap((e) => { const k = said(e, "Ledger Desk key: "); return k?.startsWith("sandbox-whole:") && !k.endsWith(":back") && !takenBack.has(e.Id) ? [k] : []; });
  if (left.length > 1) throw new Error(`Earlier runs left ${left.length} entries that were not taken back. Nothing was sent. A person must look at them in the practice company.`);
  if (!left[0]) return null;
  const there = (await (await sandbox()).port.findByKey(BOOKS, left[0]))!;
  await takeBack(there, left[0]);
  return there.entryId;
}
/** Writing needs a known company and reads that hold still. After a check that writes has failed, nothing new is written either. */
const WRITES = ["a balanced entry posts, can be found by its key, and moves the balances it names", "the same key again returns the first entry and posts nothing more"];
const NEEDED = ["answers every check of the shared contract, and no other", "says its own name and whether it can post", "the same books read twice give the same fingerprint", ...WRITES];
const mayWrite = () => { if (failed) throw new Error("Not tried: a check that writing depends on failed, so nothing new is posted."); };

const ONE_COMPANY = "needs two clients with a QuickBooks company each, and only one company's settings are there";
type Check = (() => Promise<void>) | { cannot: string };
/** A check that needs the second company. */
const withTwo = (run: () => Promise<void>): Check => (SECOND ? run : { cannot: ONE_COMPANY });
const linesOf = async (books: typeof BOOKS) => (await (await sandbox()).port.ledgerLines(books, MONTH)).data;
const booksOfTheSecond = async () => { const tb = await (await sandbox()).port.trialBalance(BOOKS_2, MONTH); return { data: tb.data, fingerprint: tb.meta.fingerprint, lines: await linesOf(BOOKS_2) }; };
let secondBefore: Awaited<ReturnType<typeof booksOfTheSecond>> | undefined;
const CHECKS: Record<string, Check> = {
  "says its own name and whether it can post": async () => {
    const { port, name } = await sandbox();
    found.company = name;
    expect(port.name).toBe("quickbooks-online");
    expect(port.canPost).toBe(true);
  },
  "the trial balance returns every account with exact decimals and sums to zero": async () => {
    const accounts = await accountsIn();
    const { data } = await balances();
    found.accounts = data.length;
    expect(accounts.filter((a) => a.Active !== false && !data.some((x) => x.account === a.AcctNum)).map((a) => a.Name), "active accounts it left out").toEqual([]);
    expect(data.filter((a) => a.currency !== "USD" || !/^-?\d+\.\d{2}$/.test(a.balance))).toEqual([]);
    expect(sumCents(data.map((a) => a.balance))).toBe(0n);
    // Second source: what each asset account says of itself. Other kinds are written there with another sign or for another period.
    const assets = accounts.filter((a) => a.Classification === "Asset" && a.AcctNum && a.CurrentBalance !== undefined && data.some((x) => x.account === a.AcctNum));
    found.assetAccountsCompared = assets.length;
    expect(assets.some((a) => a.CurrentBalance !== 0), "accounts with nothing in them test nothing").toBe(true);
    expect(assets.flatMap((a) => (balanceOf(data, a.AcctNum!) === fromJson(a.CurrentBalance) ? [] : [`${a.Name}: the trial balance says ${balanceOf(data, a.AcctNum!)} cents, the account ${fromJson(a.CurrentBalance)}`]))).toEqual([]);
  },
  "every read carries the adapter's name, the time observed and a fingerprint": async () => {
    const { port } = await sandbox();
    for (const r of [await port.trialBalance(BOOKS, MONTH), await port.ledgerLines(BOOKS, MONTH), await port.agingList(BOOKS, "payable", MONTH_END)]) {
      expect(r.meta.adapter).toBe("quickbooks-online");
      expect(Math.abs(Date.now() - Date.parse(r.meta.observedAt))).toBeLessThan(300_000);
      expect(r.meta.fingerprint).toMatch(/^sha256:[0-9a-f]{64}$/);
    }
  },
  "the same books read twice give the same fingerprint": async () => {
    expect((await balances()).fingerprint).toBe((await balances()).fingerprint);
  },
  "different books give a different fingerprint": withTwo(async () => {
    const { port } = await sandbox();
    found.secondCompany = (await secondCompany()).name;
    if (!(await port.findByKey(BOOKS_2, MARK.key))) throw new Error("The second company doesn't hold its own entry for this month. Run QUICKBOOKS_SANDBOX_STEP=setup-second first.");
    expect((await booksOfTheSecond()).fingerprint).not.toBe((await balances()).fingerprint);
  }),
  "ledger lines can be read for the month and narrowed to one account": async () => {
    const { port } = await sandbox();
    const accounts = await accountsIn();
    const all = (await port.ledgerLines(BOOKS, MONTH)).data;
    found.linesInMonth = all.length;
    // Second source: the journal entries Intuit has for the first of the month, line by line.
    const theirs = (await journals()).flatMap((e) => (e.Line ?? []).filter((l) => l.DetailType === "JournalEntryLineDetail").map((l) => ({ entry: e.Id, account: accounts.find((a) => a.Id === l.JournalEntryLineDetail?.AccountRef?.value)?.AcctNum, cents: fromJson(l.Amount) * (l.JournalEntryLineDetail?.PostingType === "Credit" ? -1n : 1n) })));
    found.journalLinesCompared = theirs.length;
    expect(theirs.length, "no journal entry on the first of the month, so there is nothing to compare").toBeGreaterThan(0);
    const mark = (entry: string | undefined, account: string | undefined, cents: bigint) => `${entry} ${account} ${cents}`;
    const ids = new Set(theirs.map((l) => l.entry));
    expect(all.filter((l) => ids.has(l.entryId!)).map((l) => mark(l.entryId, l.account, toCents(l.amount))).sort()).toEqual(theirs.map((l) => mark(l.entry, l.account, l.cents)).sort());
    const one = theirs[0]!.account!;
    const narrowed = (await port.ledgerLines(BOOKS, MONTH, one)).data;
    expect(narrowed.length).toBeGreaterThan(0);
    expect(narrowed).toEqual(all.filter((l) => l.account === one));
    const quiet = accounts.find((a) => a.AcctNum && a.Active !== false && !all.some((l) => l.account === a.AcctNum))!;
    expect((await port.ledgerLines(BOOKS, MONTH, quiet.AcctNum)).data).toEqual([]);
  },
  "the aging lists return each party with an exact amount and an age in days": async () => {
    const { port, api } = await sandbox();
    for (const [kind, entity] of [["receivable", "Invoice"], ["payable", "Bill"]] as const) {
      const rows = (await port.agingList(BOOKS, kind, MONTH_END)).data;
      // Second source: Intuit's own open invoices and bills. The list may hold more (credits, unmatched payments), never fewer.
      const open = (await api.query<{ TxnDate: string; Balance?: number; CustomerRef?: { name?: string }; VendorRef?: { name?: string } }>(entity, "WHERE Balance > '0'")).filter((d) => d.TxnDate <= MONTH_END);
      found[kind] = { rows: rows.length, openDocuments: open.length };
      expect(open.length, `no open ${kind}, so there is nothing to compare`).toBeGreaterThan(0);
      // A customer of a customer is written with both names in the list, and may have only its own on the document.
      const mark = (party: string, cents: bigint, age: number) => `${party.split(":").at(-1)} ${cents} ${age}`;
      const left = rows.map((r) => mark(r.party, toCents(r.amount), r.ageDays));
      const missing = open.map((d) => mark((d.CustomerRef ?? d.VendorRef)?.name ?? "", fromJson(d.Balance), Math.round((Date.parse(MONTH_END) - Date.parse(d.TxnDate)) / 86_400_000))).filter((m) => { const at = left.indexOf(m); if (at >= 0) left.splice(at, 1); return at < 0; });
      expect(missing, `${kind}: open documents the list does not show with the same name, amount and age`).toEqual([]);
    }
  },
  "books that were never loaded are NOT_FOUND, with nothing about any other books in the message": async () => {
    const { port, name, calls } = await sandbox();
    const asked = calls();
    let message = "";
    expect(await codeOf(() => port.trialBalance(NEVER_LOADED, MONTH).catch((e: unknown) => { message = String(e); throw e; }))).toBe("NOT_FOUND");
    expect(message).not.toContain(BOOKS.clientId);
    expect(message).not.toContain(name);
    expect(calls(), "Intuit was asked nothing").toBe(asked);
  },
  "TENANT: one client's read never returns another client's lines": withTwo(async () => {
    // Intuit fills every practice company with the same sample, so equal lines prove nothing. Each company's own mark does.
    const [one, two] = [await linesOf(BOOKS), await linesOf(BOOKS_2)];
    const marks = (lines: typeof one) => lines.filter((l) => l.amount.replace("-", "") === MARK.amount).map((l) => l.amount).sort();
    expect(marks(two), "the second company's own entry").toEqual([`-${MARK.amount}`, MARK.amount]);
    expect(marks(one), "in the first company's lines").toEqual([]);
  }),
  "TENANT: the same client ID under another firm reaches nothing": async () => {
    const { port, calls } = await sandbox();
    const entry = await entryOf();
    const asked = calls();
    expect(await codeOf(() => port.trialBalance(OTHER_FIRM, MONTH))).toBe("NOT_FOUND");
    expect(await codeOf(() => port.postEntry(OTHER_FIRM, entry, "sandbox-whole-tenant"))).toBe("NOT_FOUND");
    expect(calls(), "Intuit was asked nothing").toBe(asked);
  },
  "a balanced entry posts, can be found by its key, and moves the balances it names": async () => {
    mayWrite();
    const { port } = await sandbox();
    found.leftByAnEarlierRun = await clearLeftOver();
    const entry = await entryOf();
    before = await balances();
    if (SECOND) secondBefore = await booksOfTheSecond();
    // Set before the call: an answer that is lost may still have posted.
    standing = true;
    posted = await port.postEntry(BOOKS, entry, key);
    found.entry = posted.entryId;
    expect(posted.entryId).toBeTruthy();
    expect(posted.lines).toEqual(entry.lines);
    expect((await port.findByKey(BOOKS, key))?.entryId).toBe(posted.entryId);
    const after = (await balances()).data;
    // Every account, not only the two: nothing else may have moved.
    const moved = after.flatMap((a) => { const by = toCents(a.balance) - balanceOf(before!.data, a.account); return by === 0n ? [] : [`${a.account} ${by}`]; });
    expect(moved.sort()).toEqual(entry.lines.map((l) => `${l.account} ${toCents(l.amount)}`).sort());
  },
  "the same key again returns the first entry and posts nothing more": async () => {
    mayWrite();
    const { port, api } = await sandbox();
    const now = (await balances()).fingerprint;
    expect((await port.postEntry(BOOKS, await entryOf(), key)).entryId).toBe(posted!.entryId);
    expect(await api.query("JournalEntry", `WHERE DocNumber = '${await docNumberFor(key)}'`)).toHaveLength(1);
    expect((await balances()).fingerprint).toBe(now);
  },
  "an entry whose lines do not sum to zero is refused as UNBALANCED and changes nothing": async () => {
    mayWrite();
    const { port } = await sandbox();
    const good = await entryOf();
    const now = (await balances()).fingerprint;
    const bad = { ...good, lines: [{ account: good.lines[0]!.account, amount: "10.00" }, { account: good.lines[1]!.account, amount: "-9.99" }] };
    expect(await codeOf(() => port.postEntry(BOOKS, bad, `${key}:bad`))).toBe("UNBALANCED");
    expect(await port.findByKey(BOOKS, `${key}:bad`)).toBeNull();
    expect((await balances()).fingerprint).toBe(now);
  },
  "a key that was never used finds nothing": async () => {
    expect(await (await sandbox()).port.findByKey(BOOKS, `${key}:never-used`)).toBeNull();
  },
  "TENANT: a key used for one client finds nothing when asked through another client": withTwo(async () => {
    const { port } = await sandbox();
    if (!posted) throw new Error("Nothing was posted, so there is no key to try.");
    expect((await port.findByKey(BOOKS, key))?.entryId).toBe(posted.entryId);
    expect(await port.findByKey(BOOKS_2, key)).toBeNull();
    expect((await port.findByKey(BOOKS_2, MARK.key))?.entryId).toBeTruthy();
    expect(await port.findByKey(BOOKS, MARK.key)).toBeNull();
  }),
  "TENANT: a post to one client leaves the other client's books untouched": withTwo(async () => {
    if (!posted || !secondBefore) throw new Error("Nothing was posted, so there is nothing to compare.");
    expect((await linesOf(BOOKS)).filter((l) => l.entryId === posted!.entryId), "the entry stands in the first company").toHaveLength(2);
    const after = await booksOfTheSecond();
    expect(after.fingerprint).toBe(secondBefore.fingerprint);
    expect(after.lines).toEqual(secondBefore.lines);
    // Asked past the adapter too: Intuit has no entry with our number in the second company.
    expect(await (await secondCompany()).api.query("JournalEntry", `WHERE DocNumber = '${await docNumberFor(key)}'`)).toEqual([]);
  }),
  "a document can be attached and gets an ID": async () => {
    // Our adapter keeps the document itself and sends nothing to QuickBooks, so this shows the connection and our ID, no more.
    const { port } = await sandbox();
    expect((await port.attachDocument(BOOKS, { name: "receipt.pdf", mediaType: "application/pdf", sha256: "a".repeat(64) })).documentId).toBeTruthy();
  },
};

describe.skipIf(!THERE)("the shared ledger contract, against Intuit's sandbox", () => {
  afterEach(({ task }) => { if (task.result?.state === "fail" && NEEDED.includes(task.name)) failed = true; });

  it("answers every check of the shared contract, and no other", () => {
    expect([...source.matchAll(/\bit(\.\w+)*\(/g)].length, "a check in the shared file whose title was not read").toBe(TITLES.length + 1);
    expect(TITLES.filter((t) => !(t in CHECKS)), "checks with no answer here").toEqual([]);
    expect(Object.keys(CHECKS).filter((t) => !TITLES.includes(t)), "answers to no check").toEqual([]);
  });
  for (const title of TITLES) {
    const check = CHECKS[title];
    if (!check) continue;
    it(title, async (t) => ("cannot" in check ? t.skip(`NOT SHOWN: ${check.cannot}`) : check()));
  }
  it("afterwards: the entry is taken back, and every balance is what it was", async () => {
    if (!standing) throw new Error("Nothing was posted, so there is nothing to take back.");
    const { port } = await sandbox();
    // After a lost answer the key says whether it landed.
    const there = posted ?? (await port.findByKey(BOOKS, key));
    if (!there) { found.takenBackBy = "nothing landed"; return; }
    const back = await takeBack(there, key);
    found.takenBackBy = back.entryId;
    expect(back.reverses).toBe(there.entryId);
    expect((await balances()).fingerprint).toBe(before!.fingerprint);
    const rows = (await port.agingList(BOOKS, "payable", MONTH_END)).data;
    const theirs = (await accountsIn()).filter((a) => a.AccountType === "Accounts Payable").map((a) => a.AcctNum);
    expect(sumCents(rows.map((r) => r.amount)), "the list of who is owed still adds up to its account").toBe(-sumCents(before!.data.filter((a) => theirs.includes(a.account)).map((a) => a.balance)));
    // Not a mark, only seen: does a reversed cost leave its two rows open in the list of who is owed?
    found.ourRowsStillInWhoIsOwed = rows.filter((r) => ["125.50", "-125.50"].includes(r.amount)).length;
  });
  afterAll(() => console.log(`SANDBOXWHOLE ${JSON.stringify({ ...found, checks: TITLES.length, notShown: TITLES.filter((t) => { const c = CHECKS[t]; return c && "cannot" in c; }).length })}`));
});

// Assumed by Claude:
// - An asset account's own CurrentBalance is its balance at the month's end. It counts entries dated later too, so an entry after this month would make the two differ with nothing wrong in the adapter.
// - The list of who owes shows an invoice under the customer's name as the invoice has it, or the last part of it.
// - Nobody else works in the practice company while this runs. If someone does, the balances move and a check fails.
