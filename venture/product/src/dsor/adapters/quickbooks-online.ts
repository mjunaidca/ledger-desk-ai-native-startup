// Step 45: a client's own QuickBooks Online company behind the ledger port. QuickBooks is the truth and is read live,
// before every write too, because the client's accountant works in it directly. What it cannot do: quickbooks/declared.ts.
import { party, refuseIfRecorded, monthsToRead } from "../duplicates";
import { fingerprintOf, fromCents, sha256Hex, sumCents, toCents } from "../money";
import { AdapterError, type AccountBalance, type AgingRow, type BooksRef, type EntryInput, type LedgerLine, type LedgerPort, type PostedEntry, type ReadResult } from "../types";
import { type Api, type QuickbooksDeps, quickbooksApi, quoted, type Report, type Row } from "./quickbooks/api";
import { LANDS_WITHIN_MS, SEND_WITHIN_MS } from "./quickbooks/declared";

interface Account { Id: string; Name: string; FullyQualifiedName?: string; AcctNum?: string; Active?: boolean; AccountType?: string; Classification?: string; CurrencyRef?: { value?: string } }
interface JournalLine { DetailType?: string; Amount?: number; Description?: string; JournalEntryLineDetail?: { PostingType?: string; AccountRef?: { value?: string } } }
interface JournalEntry { Id: string; TxnDate: string; DocNumber?: string; PrivateNote?: string; Line?: JournalLine[] }

const bad = (why: string) => new AdapterError("MAPPING_MISMATCH", `QuickBooks' answer cannot be used: ${why}. Nothing was taken from it.`);
const lastDay = (month: string) => { const [y, m] = month.split("-").map(Number) as [number, number]; return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10); };
const DAY_MS = 86_400_000;

/**
 * An amount in a report: "225.0", "-30.5", "1250.00", ".25", "-.10" or nothing. Those are the shapes in Intuit's own report
 * samples and its sandbox (25 December 2026). Any other, such as "1,250.00" or "(30.50)", is refused, never guessed.
 */
function cents(text: string | undefined): bigint {
  if (text === undefined || text === "") return 0n;
  const m = /^(-?)(?=\.?\d)(\d*)(?:\.(\d{1,2})0*)?$/.exec(text);
  if (!m) throw bad(`"${text}" is not an amount in a shape we read`);
  const v = BigInt(m[2] || "0") * 100n + BigInt((m[3] ?? "").padEnd(2, "0"));
  return m[1] ? -v : v;
}

/** An amount that must be there: nothing in its place is not zero. */
function centsThere(text: string | undefined, where: string): bigint {
  if (!text) throw bad(`${where} has no amount`);
  return cents(text);
}

const survives = (amount: string) => { try { return cents(String(Number(amount))) === toCents(amount); } catch { return false; } };

/** Every data row of a report, at any depth, with the heading it stands under. */
function dataRows(rows: Row[] | undefined, under: string[] = []): Array<{ row: Row; under: string[] }> {
  return (rows ?? []).flatMap((row) => {
    if (row.Rows?.Row) return dataRows(row.Rows.Row, [...under, row.Header?.ColData?.[0]?.id ?? ""]);
    return row.ColData && row.group === undefined && row.type !== "Section" ? [{ row, under }] : [];
  });
}

/** Where each column is, by the key we asked for. A report without one of them is refused. */
function columns<K extends string>(r: Report, wanted: readonly K[]): Record<K, number> {
  const cols = r.Columns?.Column ?? [];
  const keys = cols.map((c) => c.MetaData?.find((m) => m.Name === "ColKey")?.Value ?? c.ColType ?? "");
  return Object.fromEntries(wanted.map((k) => {
    const at = keys.indexOf(k);
    if (at < 0) throw bad(`its report has no "${k}" column`);
    return [k, at];
  })) as Record<K, number>;
}

const isEmpty = (r: Report) => r.Header?.Option?.some((o) => o.Name === "NoReportData" && o.Value === "true") ?? false;

/** The number an entry carries in QuickBooks: made from the key, so it can be looked up. At most 21 characters there. */
export const docNumberFor = async (key: string) => `LD-${(await sha256Hex(`ledger-desk/doc-number/v1|${key}`)).slice(0, 18).toUpperCase()}`;
/** Intuit's own guard against the same request twice: at most 50 characters, unique in a company. */
export const requestIdFor = async (key: string) => `ld-${(await sha256Hex(`ledger-desk/request-id/v1|${key}`)).slice(0, 44)}`;
const KEY_LINE = "Ledger Desk key: ";
const REVERSES_LINE = "Reverses entry: ";

export function quickbooksOnlineAdapter(d: QuickbooksDeps): LedgerPort {
  async function read<T>(data: T): Promise<ReadResult<T>> {
    return { data, meta: { adapter: "quickbooks-online", observedAt: new Date(d.now()).toISOString(), fingerprint: await fingerprintOf(data), origin: "observed" } };
  }

  /** Opens the client's own connection and checks which company answers, before anything else is asked of it. */
  async function open(books: BooksRef): Promise<{ api: Api; fiscalYearStart: number }> {
    const api = quickbooksApi(d, books);
    return { api, ...(await api.company()) };
  }

  async function chart(api: Api) {
    const accounts = await api.query<Account>("Account", "WHERE Active IN (true, false)");
    const byId = new Map(accounts.map((a) => [a.Id, a]));
    const byNumber = new Map<string, Account>();
    for (const a of accounts) {
      if (!a.AcctNum) continue;
      if (byNumber.has(a.AcctNum)) throw bad(`two accounts have the number ${a.AcctNum}`);
      byNumber.set(a.AcctNum, a);
    }
    if (new Set(accounts.map((a) => a.CurrencyRef?.value).filter(Boolean)).size > 1) throw bad("the books are kept in more than one currency, which is not supported");
    return { byId, byNumber };
  }
  type Chart = Awaited<ReturnType<typeof chart>>;
  const numbered = (c: Chart, id: string | undefined) => {
    const a = c.byId.get(id ?? "");
    if (!a) throw bad("it names an account that is not in the chart of accounts");
    if (!a.AcctNum) throw bad(`the account "${a.Name}" has no account number. Number the accounts in QuickBooks first`);
    return a as Account & { AcctNum: string };
  };

  /** The month's lines, from the General Ledger report. Read whole every time, so its own balance can be checked. */
  async function monthLines(api: Api, c: Chart, month: string): Promise<LedgerLine[]> {
    const COLS = ["tx_date", "txn_type", "name", "memo", "is_cleared", "subt_nat_amount"] as const;
    const from = `${month}-01`;
    const to = lastDay(month);
    const r = await api.report("GeneralLedger", { start_date: from, end_date: to, accounting_method: "Accrual", columns: COLS.join(",") });
    if (r.Header?.StartPeriod !== from || r.Header?.EndPeriod !== to) throw bad("its ledger report is for other dates than we asked for");
    if (isEmpty(r)) return [];
    const at = columns(r, COLS);
    const lines: Array<LedgerLine & { entryId: string }> = [];
    let sum = 0n;
    for (const { row, under } of dataRows(r.Rows?.Row)) {
      const cell = (k: (typeof COLS)[number]) => row.ColData![at[k]];
      const date = cell("tx_date")?.value ?? "";
      const entryId = cell("txn_type")?.id;
      if (!entryId && /^beginning balance$/i.test(date)) continue;
      if (!entryId || date < from || date > to || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw bad("its ledger report has a row we cannot place");
      const heading = [...under].reverse().find((id) => id !== "");
      const shown = cell("subt_nat_amount")?.value;
      if (!heading) {
        // QuickBooks lists its own link between a credit and a charge with no account and 0.00 (seen 27 December 2026). It moves no money.
        if (centsThere(shown, "a line of its ledger report") !== 0n) throw bad("a line of its ledger report has an amount and no account");
        continue;
      }
      const account = numbered(c, heading);
      if (shown === undefined) throw bad("a line of its ledger report has no amount");
      const natural = cents(shown);
      if (!["Asset", "Expense", "Liability", "Equity", "Revenue"].includes(account.Classification ?? "")) throw bad(`the account "${account.Name}" is of a kind we do not know`);
      // The report writes each amount in its account's own sign. Ours is always debit positive.
      const amount = account.Classification === "Asset" || account.Classification === "Expense" ? natural : -natural;
      sum += amount;
      const [name, cleared] = [cell("name")?.value, cell("is_cleared")?.value];
      lines.push({ id: "", entryId, date, account: account.AcctNum, amount: fromCents(amount), memo: cell("memo")?.value ?? "", ...(name ? { vendor: name } : {}), ...(cleared ? { cleared: /^(c|r|cleared|reconciled)$/i.test(cleared) } : {}) });
    }
    // Every entry balances, so a month that does not was cut short or read wrongly. It is refused whole.
    if (sum !== 0n) throw bad(`the month's lines do not balance (they are ${fromCents(sum)} apart), so some are missing or were read wrongly`);
    // QuickBooks numbers entries, not report lines: an entry's first line has its number, and the others follow it.
    const nth = new Map<string, number>();
    return lines
      .map((l, i) => ({ l, i }))
      .sort((a, b) => (a.l.account < b.l.account ? -1 : a.l.account > b.l.account ? 1 : a.i - b.i))
      .map(({ l }) => {
        const n = (nth.get(l.entryId) ?? 0) + 1;
        nth.set(l.entryId, n);
        return { ...l, id: n === 1 ? l.entryId : `${l.entryId}.${n}` };
      });
  }

  async function find(api: Api, books: BooksRef, key: string, c?: Chart): Promise<PostedEntry | null> {
    const found = await api.query<JournalEntry>("JournalEntry", `WHERE DocNumber = ${quoted(await docNumberFor(key))}`);
    const ours = found.filter((e) => e.PrivateNote?.split("\n").includes(`${KEY_LINE}${key}`));
    if (ours.length > 1) throw new AdapterError("UNSURE", "QuickBooks has this entry more than once. A person must look at it there.");
    const e = ours[0];
    if (!e) {
      // Our number without our key: someone edited the note, or this is another entry. Neither proves "not posted".
      if (found.length) throw new AdapterError("UNSURE", "QuickBooks has an entry with this entry's number, but its note was changed. A person must look at it there.");
      return null;
    }
    return held(e, books, key, c ?? (await chart(api)));
  }

  /** An entry as QuickBooks tells it. One we cannot read is there all the same, so it is never "refused" or "not posted". */
  function held(e: JournalEntry, books: BooksRef, key: string, c: Chart): PostedEntry {
    try {
      return readEntry(e, books, key, c);
    } catch {
      throw new AdapterError("UNSURE", "QuickBooks has this entry, but not in a shape we can read. A person must look at it there.");
    }
  }
  function readEntry(e: JournalEntry, books: BooksRef, key: string, c: Chart): PostedEntry {
    const reverses = e.PrivateNote?.split("\n").find((l) => l.startsWith(REVERSES_LINE))?.slice(REVERSES_LINE.length);
    return {
      entryId: e.Id, idempotencyKey: key, clientId: books.clientId, month: e.TxnDate.slice(0, 7), date: e.TxnDate,
      lines: (e.Line ?? []).filter((l) => l.DetailType === "JournalEntryLineDetail").map((l) => {
        const amount = centsThere(l.Amount === undefined || l.Amount === null ? undefined : String(l.Amount), "a line of its journal entry");
        const side = l.JournalEntryLineDetail?.PostingType;
        if (side !== "Debit" && side !== "Credit") throw bad("a line of its journal entry is neither a debit nor a credit");
        return { account: numbered(c, l.JournalEntryLineDetail?.AccountRef?.value).AcctNum, amount: fromCents(side === "Credit" ? -amount : amount) };
      }),
      ...(reverses ? { reverses } : {}),
    };
  }

  /** The vendor QuickBooks has under this name, if it has one. */
  async function vendorId(api: Api, name: string): Promise<string | undefined> {
    const all = await api.query<{ Id: string; DisplayName?: string }>("Vendor", `WHERE DisplayName = ${quoted(name.trim().replace(/\s+/g, " "))}`);
    return all.find((v) => party(v.DisplayName) === party(name))?.Id;
  }

  return {
    name: "quickbooks-online",
    canPost: true,
    landsWithinMs: LANDS_WITHIN_MS,
    // An accountant can renumber or delete our entry, and QuickBooks can't be asked for one by its note.
    missProvesNothing: true,

    async whichBooks(books) {
      return (await open(books)).api.which();
    },

    async trialBalance(books, month) {
      const { api, fiscalYearStart } = await open(books);
      const c = await chart(api);
      const end = lastDay(month);
      const [y, m] = month.split("-").map(Number) as [number, number];
      const start = `${m >= fiscalYearStart ? y : y - 1}-${String(fiscalYearStart).padStart(2, "0")}-01`;
      const r = await api.report("TrialBalance", { start_date: start, end_date: end, accounting_method: "Accrual" });
      if (r.Header?.EndPeriod !== end) throw bad(`its trial balance is not as of ${end}`);
      if (r.Header.ReportBasis !== "Accrual") throw bad("its trial balance is not on the accrual basis");
      const currency = r.Header.Currency ?? "";
      const balances = new Map<string, bigint>();
      let [debits, credits] = [0n, 0n];
      for (const { row } of isEmpty(r) ? [] : dataRows(r.Rows?.Row)) {
        const [who, debit, credit] = row.ColData!;
        const [dr, cr] = [cents(debit?.value), cents(credit?.value)];
        if (dr === 0n && cr === 0n) continue;
        const a = numbered(c, who?.id);
        balances.set(a.AcctNum, (balances.get(a.AcctNum) ?? 0n) + dr - cr);
        debits += dr;
        credits += cr;
      }
      const total = (r.Rows?.Row ?? []).find((x) => x.group === "GrandTotal")?.Summary?.ColData;
      if (!isEmpty(r) && (!total || cents(total[1]?.value) !== debits || cents(total[2]?.value) !== credits)) throw bad("its trial balance does not add up to its own total");
      if (debits !== credits) throw bad("its debits and credits are not equal");
      // The report leaves out accounts that stand at nothing; the chart has them.
      const data: AccountBalance[] = [...c.byNumber.values()]
        .filter((a) => a.Active !== false || balances.has(a.AcctNum!))
        .map((a) => ({ account: a.AcctNum!, name: a.FullyQualifiedName ?? a.Name, balance: fromCents(balances.get(a.AcctNum!) ?? 0n), currency }))
        .sort((a, b) => (a.account < b.account ? -1 : 1));
      return read(data);
    },

    async ledgerLines(books, month, account) {
      const { api } = await open(books);
      const lines = await monthLines(api, await chart(api), month);
      return read(lines.filter((l) => !account || l.account === account));
    },

    async agingList(books, kind, asOf) {
      const { api } = await open(books);
      const who = kind === "receivable" ? "cust_name" : "vend_name";
      const COLS = ["tx_date", who, "subt_open_bal"] as const;
      const r = await api.report(kind === "receivable" ? "AgedReceivableDetail" : "AgedPayableDetail", { report_date: asOf, columns: COLS.join(",") });
      if (r.Header?.EndPeriod !== asOf) throw bad(`its aging list is not as of ${asOf}`);
      if (isEmpty(r)) return read<AgingRow[]>([]);
      const at = columns(r, COLS);
      return read(dataRows(r.Rows?.Row).map(({ row }) => {
        const date = row.ColData![at.tx_date]?.value ?? "";
        const name = row.ColData![at[who]]?.value ?? "";
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !name) throw bad("its aging list has a row we cannot place");
        return { party: name, amount: fromCents(centsThere(row.ColData![at.subt_open_bal]?.value, "a row of its aging list")), ageDays: Math.round((Date.parse(asOf) - Date.parse(date)) / DAY_MS) };
      }));
    },

    async postEntry(books, entry: EntryInput, idempotencyKey, unless, mayStillPost) {
      const notAfter = d.now() + SEND_WITHIN_MS;
      let ready: { api: Api; c: Chart; body: unknown };
      try {
        if (entry.lines.length < 2 || sumCents(entry.lines.map((l) => l.amount)) !== 0n) throw new AdapterError("UNBALANCED", "The entry's lines do not sum to zero.");
        // Intuit's API takes a JSON number, which cannot hold every long amount. One it would change is not sent.
        if (entry.lines.some((l) => !survives(l.amount))) throw new AdapterError("REFUSED", "An amount in this entry is too long to send to QuickBooks exactly.");
        const { api } = await open(books);
        const c = await chart(api);
        const earlier = await find(api, books, idempotencyKey, c);
        if (earlier) return earlier;
        const accounts = entry.lines.map((l) => {
          const a = c.byNumber.get(l.account);
          if (!a || a.Active === false) throw new AdapterError("NOT_FOUND", `The entry names an account the chart does not have (${l.account}).`);
          return a;
        });
        const currency = accounts.find((a) => a.CurrencyRef?.value)?.CurrencyRef?.value;
        if (currency && currency !== entry.currency) throw new AdapterError("REFUSED", `The entry is in ${entry.currency} and these books are in ${currency}.`);
        const vendor = entry.vendor ? await vendorId(api, entry.vendor) : undefined;
        if (!vendor && accounts.some((a) => a.AccountType === "Accounts Payable")) throw new AdapterError("REFUSED", "QuickBooks needs a vendor it already has for an entry to accounts payable. Add the vendor there first.");
        if (accounts.some((a) => a.AccountType === "Accounts Receivable")) throw new AdapterError("REFUSED", "QuickBooks needs a customer for an entry to accounts receivable, and our entries do not name one yet.");
        // The last look before the write: someone may have entered the same cost in QuickBooks since the door looked.
        if (unless) {
          const lines: LedgerLine[] = [];
          for (const month of monthsToRead(entry, unless.windowDays)) lines.push(...(await monthLines(api, c, month)));
          refuseIfRecorded(entry, lines, unless);
        }
        ready = {
          api, c,
          body: {
            TxnDate: entry.date,
            DocNumber: await docNumberFor(idempotencyKey),
            PrivateNote: [entry.memo.replace(/\s*\n\s*/g, " ").slice(0, 1000), `Rule ${entry.ruleId}, rulebook ${entry.rulebookVersion}`, ...(entry.reverses ? [`${REVERSES_LINE}${entry.reverses}`] : []), `${KEY_LINE}${idempotencyKey}`].join("\n"),
            Line: entry.lines.map((l, i) => ({
              // Each amount was checked above to survive as a JSON number, and the answer is read back in cents.
              Id: String(i), Amount: Number(l.amount.replace(/^-/, "")), Description: entry.memo.slice(0, 4000), DetailType: "JournalEntryLineDetail",
              JournalEntryLineDetail: { PostingType: toCents(l.amount) < 0n ? "Credit" : "Debit", AccountRef: { value: accounts[i]!.Id }, ...(vendor ? { Entity: { Type: "Vendor", EntityRef: { value: vendor } } } : {}) },
            })),
          },
        };
      } catch (e) {
        // Nothing was sent yet, so no answer here is known to have changed nothing.
        if (e instanceof AdapterError && e.code === "TIMEOUT") throw new AdapterError("BUSY", "QuickBooks did not answer, so the entry was not sent. Nothing was posted.");
        throw e;
      }

      let made: JournalEntry | undefined;
      try {
        made = (await ready.api.create("journalentry", ready.body, await requestIdFor(idempotencyKey), notAfter, mayStillPost)).JournalEntry as JournalEntry | undefined;
      } catch (e) {
        // "Duplicate document number": an entry with our number is there. If it is ours, it is the one that was asked for.
        if ((e as { intuitCode?: string }).intuitCode === "6140") {
          const there = await find(ready.api, books, idempotencyKey, ready.c).catch(() => undefined);
          if (there) return there;
          throw new AdapterError("TIMEOUT", "QuickBooks says this entry's number is taken, and we could not see by which entry.");
        }
        throw e;
      }
      if (!made?.Id || made.DocNumber !== (ready.body as { DocNumber: string }).DocNumber) throw new AdapterError("TIMEOUT", "QuickBooks answered, but not with the entry that was sent.");
      // What QuickBooks says it kept, not what we asked for: the door compares the two.
      return held(made, books, idempotencyKey, ready.c);
    },

    async findByKey(books, idempotencyKey) {
      return find((await open(books)).api, books, idempotencyKey);
    },

    async attachDocument(books, doc) {
      await open(books);
      return { documentId: `ld-doc-${(await sha256Hex(`${books.firmId}/${books.clientId}/${doc.sha256}`)).slice(0, 32)}` };
    },
  };
}

// Assumed by Claude, all to be proven in Intuit's sandbox (test/quickbooks/sandbox.contract.ts):
// - A General Ledger row's txn_type cell carries the transaction's ID, and a row stands under its account's heading. Intuit's sample does not show the first.
// - Without report minor versions, is_cleared reads C or R, and an aging row's open amount is the column subt_open_bal.
// - An entry's number is unique enough to stand for the entry, also between kinds of transaction.
// - An entry to accounts payable needs a vendor, and one to receivable needs a customer. This is how QuickBooks' own screen behaves; the API page read on 24 December does not say it.
// - The age in an aging list is counted from the document's date, as the port says. The export reader counts from the due date: the two should agree before a client moves from one to the other.
