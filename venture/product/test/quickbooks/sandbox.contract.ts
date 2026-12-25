// Step 45: the one test that can prove the adapter: against a company in INTUIT'S OWN SANDBOX. Run by hand, or nightly
// later, and never on a push: it needs the network and counts against Intuit's limits. It stops at the first failure.
//   QUICKBOOKS_VARS=<the real .dev.vars> npx vitest run --config vitest.sandbox.config.ts --reporter=verbose
// Without the four settings it says so and proves nothing. It uses the sandbox's own accounts, because Intuit's company
// holds Intuit's sample books and not ours. It leaves two journal entries of 0.10 that cancel out.
// A run that stopped between the two leaves one. The next run in that month finds it by our mark, sends the same entry
// again with the same key (which must make nothing new) and takes it back, so it writes one entry and not two.
import { describe, expect, it } from "vitest";
import { sumCents, toCents } from "../../src/dsor/money";
import { docNumberFor } from "../../src/dsor/adapters/quickbooks-online";
import type { EntryInput } from "../../src/dsor/types";
import { accountsIn, BOOKS, MONTH, REHEARSAL, sandbox, THERE } from "./sandbox-kit";

const before = (month: string) => new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)) - 1, 0)).toISOString().slice(0, 7);
const lastDay = (month: string) => new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)).toISOString().slice(0, 10);
let key = `sandbox:${crypto.randomUUID()}`;
/** The key and number of an entry an earlier run left and nobody took back. More than one is for a person to look at. */
async function leftOver(): Promise<{ key: string; id: string } | null> {
  const day = await (await sandbox()).api.query<{ Id: string; PrivateNote?: string }>("JournalEntry", `WHERE TxnDate = '${MONTH}-01'`);
  const said = (note: string | undefined, start: string) => note?.split("\n").find((l) => l.startsWith(start))?.slice(start.length);
  const takenBack = new Set(day.flatMap((e) => said(e.PrivateNote, "Reverses entry: ") ?? []));
  const left = day.flatMap((e) => {
    const k = said(e.PrivateNote, "Ledger Desk key: ");
    return k?.startsWith("sandbox:") && !k.endsWith(":back") && !takenBack.has(e.Id) ? [{ key: k, id: e.Id }] : [];
  });
  if (left.length > 1) throw new Error(`Earlier runs left ${left.length} entries that were not taken back. Nothing was sent. A person must look at them in the practice company.`);
  return left[0] ?? null;
}
const found: Record<string, unknown> = { rehearsal: REHEARSAL, month: MONTH };

/** The bank and the expense account the test writes to: the first of each that has a number. */
async function pair(): Promise<[string, string]> {
  const all = (await accountsIn()).filter((a) => a.AcctNum && a.Active !== false);
  const [expense, bank] = ["Expense", "Bank"].map((t) => all.find((a) => a.AccountType === t)?.AcctNum);
  if (!expense || !bank) throw new Error("The practice company has no numbered bank account, or no numbered expense account.");
  return [expense, bank];
}
const entryOf = (expense: string, bank: string, sign: "" | "-" = "", reverses?: string): EntryInput => ({
  clientId: BOOKS.clientId, month: MONTH, date: `${MONTH}-01`, memo: `Ledger Desk sandbox test${reverses ? ", reversed" : ""}`, currency: "USD", ruleId: "sandbox", rulebookVersion: "sandbox", ...(reverses ? { reverses } : {}),
  lines: [{ account: expense, amount: `${sign}0.10` }, { account: bank, amount: sign ? "0.10" : "-0.10" }],
});

describe.skipIf(!THERE)("against Intuit's sandbox", () => {
  it("1. signs in, and every active account has a number of its own", async () => {
    const { name } = await sandbox();
    const accounts = await accountsIn();
    found.company = name;
    found.accounts = accounts.length;
    expect(accounts.length).toBeGreaterThan(1);
    expect(accounts.filter((a) => !a.AcctNum && a.Active !== false).map((a) => a.Name), "run the setup first").toEqual([]);
    const numbers = accounts.flatMap((a) => (a.AcctNum ? [a.AcctNum] : []));
    expect(new Set(numbers).size).toBe(numbers.length);
  });
  it("2. reads a trial balance and the month's lines that balance, and that agree with each other", async () => {
    const { port } = await sandbox();
    // Each read refuses itself when it does not balance. Then two separate reports must tell the same story.
    const [then, now] = [await port.trialBalance(BOOKS, before(MONTH)), await port.trialBalance(BOOKS, MONTH)];
    const lines = (await port.ledgerLines(BOOKS, MONTH)).data;
    found.linesInMonth = lines.length;
    expect(now.data.some((a) => toCents(a.balance) !== 0n), "an empty company tests nothing").toBe(true);
    expect(lines.length, "a month with no lines tests nothing").toBeGreaterThan(0);
    // In January profit and loss accounts start again from nothing, so the two can't be compared this way.
    if (MONTH.endsWith("-01")) return;
    const off = now.data.flatMap((a) => {
      const moved = toCents(a.balance) - toCents(then.data.find((x) => x.account === a.account)?.balance ?? "0.00");
      const said = sumCents(lines.filter((l) => l.account === a.account).map((l) => l.amount));
      return moved === said ? [] : [`${a.account} ${a.name}: the balance moved ${moved} cents, the lines say ${said}`];
    });
    expect(off).toEqual([]);
  });
  it("3. refuses an account that is not there, and posts nothing", async () => {
    const { port } = await sandbox();
    const [, bank] = await pair();
    const wrong = `sandbox-wrong:${crypto.randomUUID()}`;
    await expect(port.postEntry(BOOKS, entryOf("99999999", bank), wrong)).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(await port.findByKey(BOOKS, wrong)).toBeNull();
  });
  it("4. posts once when the same entry is sent twice at the same moment, and a third time later", async () => {
    const { port, api } = await sandbox();
    const left = await leftOver();
    if (left) key = left.key;
    found.leftByAnEarlierRun = left?.id ?? null;
    const entry = entryOf(...(await pair()));
    const [a, b] = await Promise.all([port.postEntry(BOOKS, entry, key), port.postEntry(BOOKS, entry, key)]);
    const c = await port.postEntry(BOOKS, entry, key);
    expect([b.entryId, c.entryId]).toEqual([a.entryId, a.entryId]);
    if (left) expect(a.entryId, "the entry the earlier run left, and not a new one").toBe(left.id);
    expect(await api.query("JournalEntry", `WHERE DocNumber = '${await docNumberFor(key)}'`)).toHaveLength(1);
    found.entry = a.entryId;
  });
  it("5. finds the entry by its key, as it was sent, and sees it in the month's lines", async () => {
    const { port } = await sandbox();
    const [expense, bank] = await pair();
    const there = await port.findByKey(BOOKS, key);
    expect(there).toMatchObject({ date: `${MONTH}-01`, month: MONTH, lines: entryOf(expense, bank).lines });
    const seen = (await port.ledgerLines(BOOKS, MONTH)).data.filter((l) => l.entryId === there!.entryId).map((l) => [l.account, l.amount]).sort();
    expect(seen).toEqual([[bank, "-0.10"], [expense, "0.10"]].sort());
  });
  it("6. takes it back with a second entry that names the first, so the books end where they began", async () => {
    const { port } = await sandbox();
    const [expense, bank] = await pair();
    const back = await port.postEntry(BOOKS, entryOf(expense, bank, "-", found.entry as string), `${key}:back`);
    found.takenBackBy = back.entryId;
    expect(back.entryId).not.toBe(found.entry);
    expect(back.reverses).toBe(found.entry);
    const ours = (await port.ledgerLines(BOOKS, MONTH)).data.filter((l) => l.entryId === found.entry || l.entryId === back.entryId);
    expect(ours).toHaveLength(4);
    expect(await leftOver(), "nothing of ours is left standing").toBeNull();
    for (const account of [expense, bank]) expect(sumCents(ours.filter((l) => l.account === account).map((l) => l.amount))).toBe(0n);
  });
  it("7. reads who owes and who is owed, and each list adds up to its account", async () => {
    const { port } = await sandbox();
    const [accounts, tb] = [await accountsIn(), (await port.trialBalance(BOOKS, MONTH)).data];
    for (const [kind, type, sign] of [["receivable", "Accounts Receivable", 1n], ["payable", "Accounts Payable", -1n]] as const) {
      const rows = (await port.agingList(BOOKS, kind, lastDay(MONTH))).data;
      const theirs = new Set(accounts.filter((a) => a.AccountType === type).map((a) => a.AcctNum));
      const balance = sumCents(tb.filter((a) => theirs.has(a.account)).map((a) => a.balance)) * sign;
      found[kind] = { rows: rows.length };
      expect(`${kind}: ${sumCents(rows.map((r) => r.amount))} cents`).toBe(`${kind}: ${balance} cents`);
    }
  });
  it("says what was seen", () => console.log(`SANDBOXRESULT ${JSON.stringify(found)}`));
});

// Assumed by Claude:
// - The shared contract file loads its own made-up books, which Intuit's sandbox does not hold. This proves the reads and the never-twice rule on the sandbox's own accounts. The whole shared contract, also on the sandbox's own books, is sandbox.whole.ts.
// - An aging list adds up to its account's balance on the same day. If only test 7 fails, this may be what is wrong, and not the adapter.
