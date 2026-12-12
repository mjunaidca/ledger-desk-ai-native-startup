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

const wrongExport = (why: string) => new AdapterError("WRONG_EXPORT", why);

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function lastDayOf(month: string): string {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
}

/** "As of Nov 30, 2026" or "As of November 30, 2026" as 2026-11-30. Anything else is not a date we know. */
function asOfDate(text: string): string | null {
  const m = /^As of ([A-Za-z]+)\.? (\d{1,2}), (\d{4})$/.exec(text.trim());
  if (!m) return null;
  const month = MONTHS.indexOf((m[1] as string).slice(0, 3).toLowerCase());
  const day = Number(m[2]);
  if (month < 0 || day < 1 || day > 31) return null;
  return `${m[3]}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * An amount as QuickBooks writes it in a report: 940.10, "1,201.00" or "$25,460.65". The commas
 * must sit every three digits and there must be two decimals. Any other shape is refused: a
 * bracket, a comma for the decimal point or a letter is never read as "probably this number".
 */
function reportAmount(text: string): bigint | null {
  const m = /^\$?(\d{1,3}(?:,\d{3})*|\d+)\.(\d{2})$/.exec(text);
  return m ? BigInt((m[1] as string).replace(/,/g, "")) * 100n + BigInt(m[2] as string) : null;
}

/** The same, with a minus sign allowed (a credit memo or a vendor credit): -250.00 or "-$1,250.00". */
function signedReportAmount(text: string): bigint | null {
  const negative = text.startsWith("-");
  const cents = reportAmount(negative ? text.slice(1) : text);
  return cents === null ? null : negative ? -cents : cents;
}

/** A report says which day it speaks for. One as of any other day is not this month's. */
function checkAsOf(titleRows: string[][], month: string, report: string): string {
  const dated = titleRows.map((r) => asOfDate(r[0] ?? "")).find((d) => d !== null);
  const wanted = lastDayOf(month);
  if (!dated) throw wrongExport(`This export does not say which day it is as of. Export the ${report} again as of ${wanted}.`);
  if (dated !== wanted) throw wrongExport(`This export is as of ${dated}, not ${wanted}, the last day of ${month}. Export the ${report} again as of ${wanted}.`);
  return wanted;
}

/** MM/DD/YYYY, as QuickBooks writes dates in report rows, as YYYY-MM-DD. A date that does not exist is null. */
function usDate(text: string): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!m) return null;
  const iso = `${m[3]}-${m[1]}-${m[2]}`;
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso ? null : iso;
}

/**
 * A QuickBooks A/R or A/P Aging Detail report: one row per open item, grouped under age bands,
 * with a TOTAL row. The open balances are checked against that TOTAL. Days past due are counted
 * in code to the month's last day; the report's own "Past due" column counts to the export day.
 */
function readAgingReport(file: ExportFile, text: string, partyColumn: string, report: string): AgingRow[] {
  const bad = (why: string) => new AdapterError("MAPPING_MISMATCH", `The ${report} does not tie to its own total: ${why}.`);
  const all = parseCsv(text);
  const at = all.findIndex((r) => r.includes(partyColumn) && r.includes("Due date") && r.includes("Open balance"));
  const header = all[at];
  if (!header) throw bad(all.length ? `there is no header row with "${partyColumn}", "Due date" and "Open balance"` : "the file is empty");
  const asOf = checkAsOf(all.slice(0, at), file.month, report);
  const [party, due, open] = [header.indexOf(partyColumn), header.indexOf("Due date"), header.indexOf("Open balance")];
  const out: AgingRow[] = [];
  let sum = 0n;
  let total: bigint | undefined;
  for (const row of all.slice(at + 1)) {
    const label = (row[0] ?? "").trim();
    const openText = (row[open] ?? "").trim();
    if (total !== undefined) {
      if (openText !== "") throw bad("there is a row with an open balance after the TOTAL row");
      continue;
    }
    if (label === "TOTAL") {
      const t = signedReportAmount(openText);
      if (t === null) throw bad(`"${openText}" in the TOTAL row is not an amount in a shape we read`);
      total = t;
      continue;
    }
    if (label !== "") continue; // an age band's name, or its "Total for" row
    const cents = signedReportAmount(openText);
    if (cents === null) throw bad(`"${openText}" is not an amount in a shape we read`);
    const dueOn = usDate(row[due] ?? "");
    if (!dueOn) throw bad(`"${row[due] ?? ""}" is not a due date in a shape we read`);
    const name = (row[party] ?? "").trim();
    if (!name) throw bad("an open item names no party");
    sum += cents;
    out.push({ party: name, amount: fromCents(cents), ageDays: Math.max(0, Math.round((Date.parse(`${asOf}T00:00:00Z`) - Date.parse(`${dueOn}T00:00:00Z`)) / 86_400_000)) });
  }
  if (total === undefined) throw bad("there is no TOTAL row");
  if (sum !== total) throw bad("the open items do not add up to the TOTAL row");
  return out;
}

function readTrialBalance(file: ExportFile): AccountBalance[] {
  const quickbooks = file.format === "quickbooks-report";
  const all = parseCsv(file.trialBalanceCsv);
  const m = file.mapping;
  // In our own layout the header is the first row. A QuickBooks report has title rows above it.
  const at = quickbooks ? all.findIndex((r) => r.includes(m.account) && r.includes(m.debit) && r.includes(m.credit)) : 0;
  const header = all[at];
  if (!header) throw mismatch(all.length ? `there is no header row with "${m.account}", "${m.debit}" and "${m.credit}"` : "the file is empty");
  if (quickbooks) {
    // The report says which day it speaks for. A trial balance as of any other day is not this month's.
    checkAsOf(all.slice(0, at), file.month, "Trial Balance");
  }
  const rows = all.slice(at + 1);
  const col = (name: string) => {
    const i = header.indexOf(name);
    if (i < 0) throw mismatch(`there is no column named "${name}"`);
    return i;
  };
  const [acct, name, debit, credit] = [col(m.account), col(m.name), col(m.debit), col(m.credit)];
  const amount = (row: string[], i: number) => {
    const v = (row[i] ?? "").trim();
    if (v === "") return 0n;
    const cents = quickbooks ? reportAmount(v) : isDecimal(v) ? toCents(v) : null;
    if (cents === null) throw mismatch(`"${v}" in a money column is not an amount in a shape we read`);
    return cents;
  };
  const out: AccountBalance[] = [];
  const seen = new Set<string>();
  let debits = 0n;
  let credits = 0n;
  let total: { debit: bigint; credit: bigint } | undefined;
  for (const row of rows) {
    const label = (row[acct] ?? "").trim();
    const hasAmount = (row[debit] ?? "").trim() !== "" || (row[credit] ?? "").trim() !== "";
    if (total) {
      // After the total row a report has only blank rows and a footer line. An amount here is a row we would have dropped.
      if (hasAmount) throw mismatch(`there is a row with an amount after the "${m.totalRowLabel}" row ("${label}")`);
      continue;
    }
    if (label === m.totalRowLabel) {
      total = { debit: amount(row, debit), credit: amount(row, credit) };
      continue;
    }
    // QuickBooks names an account by its name alone when account numbers are off, so two rows with one name cannot be told apart.
    if (seen.has(label)) throw mismatch(`two rows are both named "${label}"`);
    seen.add(label);
    const d = amount(row, debit);
    const c = amount(row, credit);
    debits += d;
    credits += c;
    out.push({ account: label, name: (row[name] ?? "").trim(), balance: fromCents(d - c), currency: file.currency });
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
  // The General Ledger report has its own nested layout and is not read yet.
  const notInAReport = (file: ExportFile, what: string) => {
    if (file.format === "quickbooks-report") throw wrongExport(`This client's books came as a QuickBooks Trial Balance report. Its ${what} are not read yet.`);
  };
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
      notInAReport(file, "ledger lines");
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
      if (file.format === "quickbooks-report") {
        return kind === "receivable"
          ? read(readAgingReport(file, file.receivablesCsv, "Customer full name", "A/R Aging Detail report"), file)
          : read(readAgingReport(file, file.payablesCsv, "Vendor display name", "A/P Aging Detail report"), file);
      }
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
