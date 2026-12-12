// Reads an export of a client's books: a spreadsheet, or a report exported from QuickBooks.
// It never writes. Every read is checked against the export's own totals before it is used.
import type { BooksSeed, ExportFile } from "../adapters";
import { fingerprintOf, fromCents, isDecimal, toCents } from "../money";
import { AdapterError, type AccountBalance, type AgingRow, type BooksRef, type LedgerLine, type LedgerPort, type ReadResult } from "../types";

/** A small CSV reader: commas, double quotes, and a doubled quote inside a quoted field. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') (field += '"'), i++;
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") (row.push(field), (field = ""));
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      if (row.some((f) => f !== "")) rows.push(row);
      (row = []), (field = "");
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f !== "")) rows.push(row);
  return rows;
}

const cell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const csv = (rows: string[][]) => rows.map((r) => r.map(cell).join(",")).join("\n") + "\n";

/** Turns a books seed into the files a firm would upload. Used by tests so one client loads every way. */
export function buildExportFile(seed: BooksSeed): ExportFile {
  let debits = 0n;
  let credits = 0n;
  const tb: string[][] = [["Account", "Name", "Debit", "Credit"]];
  for (const a of seed.accounts) {
    const cents = toCents(a.balance);
    if (cents >= 0n) debits += cents;
    else credits += -cents;
    tb.push([a.account, a.name, fromCents(cents >= 0n ? cents : 0n), fromCents(cents < 0n ? -cents : 0n)]);
  }
  tb.push(["Total", "", fromCents(debits), fromCents(credits)]);
  const ledger = [["Id", "Date", "Account", "Amount", "Memo", "Vendor", "Cleared"], ...seed.lines.map((l) => [l.id, l.date, l.account, l.amount, l.memo, l.vendor ?? "", l.cleared === undefined ? "" : String(l.cleared)])];
  const aging = (rows: AgingRow[]) => csv([["Party", "Amount", "Age days"], ...rows.map((r) => [r.party, r.amount, String(r.ageDays)])]);
  return {
    books: seed.books,
    month: seed.month,
    currency: seed.currency,
    trialBalanceCsv: csv(tb),
    ledgerCsv: csv(ledger),
    receivablesCsv: aging(seed.receivables),
    payablesCsv: aging(seed.payables),
    mapping: { account: "Account", name: "Name", debit: "Debit", credit: "Credit", totalRowLabel: "Total" },
  };
}

const mismatch = (why: string) => new AdapterError("MAPPING_MISMATCH", `The export does not tie to its own totals: ${why}. Check the column mapping.`);

function readTrialBalance(file: ExportFile): AccountBalance[] {
  const [header, ...rows] = parseCsv(file.trialBalanceCsv);
  if (!header) throw mismatch("the file is empty");
  const col = (name: string) => {
    const i = header.indexOf(name);
    if (i < 0) throw mismatch(`there is no column named "${name}"`);
    return i;
  };
  const m = file.mapping;
  const [acct, name, debit, credit] = [col(m.account), col(m.name), col(m.debit), col(m.credit)];
  const amount = (row: string[], i: number) => {
    const v = (row[i] ?? "").trim() || "0.00";
    if (!isDecimal(v)) throw mismatch(`"${v}" in a money column is not an amount`);
    return toCents(v);
  };
  const out: AccountBalance[] = [];
  let debits = 0n;
  let credits = 0n;
  let total: { debit: bigint; credit: bigint } | undefined;
  for (const row of rows) {
    if ((row[acct] ?? "").trim() === m.totalRowLabel) {
      total = { debit: amount(row, debit), credit: amount(row, credit) };
      continue;
    }
    const d = amount(row, debit);
    const c = amount(row, credit);
    debits += d;
    credits += c;
    out.push({ account: (row[acct] ?? "").trim(), name: (row[name] ?? "").trim(), balance: fromCents(d - c), currency: file.currency });
  }
  if (!total) throw mismatch(`there is no "${m.totalRowLabel}" row`);
  if (debits !== total.debit || credits !== total.credit) throw mismatch("the rows do not add up to the total row");
  if (debits !== credits) throw mismatch("debits do not equal credits");
  return out;
}

export function buildSpreadsheetExportAdapter(files: ExportFile[]): LedgerPort {
  const byBooks = new Map(files.map((f) => [`${f.books.firmId}/${f.books.clientId}`, f]));
  const open = (books: BooksRef) => {
    const f = byBooks.get(`${books.firmId}/${books.clientId}`);
    if (!f) throw new AdapterError("NOT_FOUND", "No such books.");
    return f;
  };
  async function read<T>(data: T, file: ExportFile): Promise<ReadResult<T>> {
    // An export is what someone handed us, so its figures are reported until the reviewer confirms the source.
    return { data, meta: { adapter: "spreadsheet-export", observedAt: new Date().toISOString(), fingerprint: await fingerprintOf(data), origin: "reported", mappingFingerprint: await fingerprintOf(file.mapping) } };
  }
  const readOnly = () => new AdapterError("READ_ONLY", "These books are an export. Nothing is written to them.");
  return {
    name: "spreadsheet-export",
    canPost: false,
    async trialBalance(books) {
      const file = open(books);
      return read(readTrialBalance(file), file);
    },
    async ledgerLines(books, _month, account) {
      const file = open(books);
      readTrialBalance(file); // a mapping that does not tie stops every read
      const [, ...rows] = parseCsv(file.ledgerCsv);
      const lines: LedgerLine[] = rows.map((r) => {
        const line: LedgerLine = { id: r[0] ?? "", date: r[1] ?? "", account: r[2] ?? "", amount: r[3] ?? "", memo: r[4] ?? "" };
        if (r[5]) line.vendor = r[5];
        if (r[6]) line.cleared = r[6] === "true";
        return line;
      });
      return read(lines.filter((l) => !account || l.account === account), file);
    },
    async agingList(books, kind) {
      const file = open(books);
      readTrialBalance(file);
      const [, ...rows] = parseCsv(kind === "receivable" ? file.receivablesCsv : file.payablesCsv);
      return read(rows.map((r) => ({ party: r[0] ?? "", amount: r[1] ?? "", ageDays: Number(r[2]) })), file);
    },
    async postEntry(books) {
      open(books);
      throw readOnly();
    },
    async findByKey(books) {
      open(books);
      return null;
    },
    async attachDocument(books) {
      open(books);
      throw readOnly();
    },
  };
}
