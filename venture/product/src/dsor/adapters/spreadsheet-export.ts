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

/** "November 1-30, 2026" as its first and last day. Anything else is not a period we know. */
function periodOf(text: string): { from: string; to: string } | null {
  const m = /^([A-Za-z]+)\.? (\d{1,2})-(\d{1,2}), (\d{4})$/.exec(text.trim());
  if (!m) return null;
  const month = MONTHS.indexOf((m[1] as string).slice(0, 3).toLowerCase());
  if (month < 0) return null;
  const day = (d: string) => `${m[4]}-${String(month + 1).padStart(2, "0")}-${d.padStart(2, "0")}`;
  return { from: day(m[2] as string), to: day(m[3] as string) };
}

// The General Ledger writes each amount in its account's own sign: an increase is positive.
// The account's type, from the chart of accounts, says whether an increase is a debit or a credit.
const DEBIT_TYPES = new Set(["Bank", "Accounts receivable (A/R)", "Other Current Assets", "Fixed Assets", "Other Assets", "Expenses", "Cost of Goods Sold", "Other Expense"]);
const CREDIT_TYPES = new Set(["Accounts payable (A/P)", "Credit Card", "Other Current Liabilities", "Long Term Liabilities", "Equity", "Income", "Other Income"]);

/** The chart of accounts export: each account's full name ("Parent:Child") and its type. */
function readChart(text: string): Map<string, string> {
  const bad = (why: string) => new AdapterError("MAPPING_MISMATCH", `The chart of accounts export cannot be read: ${why}.`);
  const [header, ...rows] = parseCsv(text.replace(/^﻿/, ""));
  const [name, type] = [header?.indexOf("Account name") ?? -1, header?.indexOf("Account type") ?? -1];
  if (name < 0 || type < 0) throw bad('there is no header row with "Account name" and "Account type"');
  const chart = new Map<string, string>();
  for (const row of rows) {
    const full = (row[name] ?? "").trim();
    if (!full) throw bad("a row names no account");
    if (chart.has(full)) throw bad(`two rows are both named "${full}"`);
    chart.set(full, (row[type] ?? "").trim());
  }
  return chart;
}

/**
 * A QuickBooks General Ledger report for one whole month. Each account is a group: a row with its
 * name, an optional "Beginning Balance" row, its lines with a running balance, and "Total for".
 * A sub-account's group follows its parent's and is named by its short name only, and the parent
 * closes with "Total for <parent> with sub-accounts". Nothing is used until every group ties to its
 * own totals, the month's debits equal its credits, and each ending balance equals the Trial Balance.
 */
function readGeneralLedger(file: ExportFile, trialBalance: AccountBalance[]): LedgerLine[] {
  const bad = (why: string) => new AdapterError("MAPPING_MISMATCH", `The General Ledger report does not tie: ${why}.`);
  if (!file.chartOfAccountsCsv) throw wrongExport("The General Ledger report cannot be read without this client's chart of accounts export, which gives each account's full name and type. Export the chart of accounts from QuickBooks and add it.");
  const chart = readChart(file.chartOfAccountsCsv);
  const all = parseCsv(file.ledgerCsv);
  const at = all.findIndex((r) => r.includes("Distribution account") && r.includes("Transaction date") && r.includes("Amount") && r.includes("Balance"));
  const header = all[at];
  if (!header) throw bad(all.length ? 'there is no header row with "Distribution account", "Transaction date", "Amount" and "Balance"' : "the file is empty");
  const wanted = { from: `${file.month}-01`, to: lastDayOf(file.month) };
  const period = all.slice(0, at).map((r) => periodOf(r[0] ?? "")).find((x) => x !== null);
  const again = `Export the General Ledger again for ${wanted.from} to ${wanted.to}.`;
  if (!period) throw wrongExport(`This General Ledger report does not say which days it covers. ${again}`);
  if (period.from !== wanted.from || period.to !== wanted.to) throw wrongExport(`This General Ledger report covers ${period.from} to ${period.to}, not the whole month. ${again}`);
  const col = (n: string) => header.indexOf(n);
  const [acct, date, type, num, party, desc, amount, balance] = [col("Distribution account"), col("Transaction date"), col("Transaction type"), col("Num"), col("Name"), col("Description"), col("Amount"), col("Balance")];
  const money = (text: string) => {
    const cents = signedReportAmount(text.replace(/^-\$/, "-"));
    if (cents === null) throw bad(`"${text}" is not an amount in a shape we read`);
    return cents;
  };

  interface Group { full: string; leaf: string; sign: bigint; net: bigint; under: bigint; running?: bigint; rows: number; totalled: boolean; children: number }
  const stack: Group[] = [];
  const ending = new Map<string, bigint>();
  const lines: LedgerLine[] = [];
  let monthSum = 0n;
  // A group leaves the stack only once it is finished: its own lines totalled, and its sub-accounts closed.
  const leave = (g: Group, by: string) => {
    if (g.rows > 0 && !g.totalled) throw bad(`"${g.full}" has lines and no "Total for ${g.leaf}" row before ${by}`);
    if (g.children > 0) throw bad(`"${g.full}" has sub-accounts and no "Total for ${g.leaf} with sub-accounts" row before ${by}`);
    stack.pop();
    const parent = stack.at(-1);
    if (parent) parent.under += g.net + g.under;
  };
  for (const row of all.slice(at + 1)) {
    const label = (row[0] ?? "").trim();
    const top = stack.at(-1);
    if (/^(Accrual|Cash) Basis /.test(label)) continue; // the footer line
    if (label.startsWith("Total for ")) {
      const name = label.slice("Total for ".length);
      const total = money((row[amount] ?? "").trim());
      if (name.endsWith(" with sub-accounts")) {
        const leaf = name.slice(0, -" with sub-accounts".length);
        while (stack.length && stack.at(-1)?.leaf !== leaf) leave(stack.at(-1) as Group, `"${label}"`);
        const g = stack.at(-1);
        if (!g) throw bad(`"${label}" closes a group that is not open`);
        if (g.rows > 0 && !g.totalled) throw bad(`"${g.full}" has lines and no "Total for ${g.leaf}" row before "${label}"`);
        if (g.net + g.under !== total) throw bad(`"${g.full}" and its sub-accounts do not add up to "${label}"`);
        g.children = 0;
        leave(g, `"${label}"`);
        continue;
      }
      if (!top || top.leaf !== name || top.totalled) throw bad(`"${label}" does not close the group it sits in`);
      if (top.net !== total) throw bad(`the lines of "${top.full}" do not add up to "${label}"`);
      top.totalled = true;
      continue;
    }
    if (label !== "") {
      // A new group. It is a sub-account of the open group if the chart of accounts lists it there.
      while (stack.length && !chart.has(`${stack.at(-1)?.full}:${label}`)) leave(stack.at(-1) as Group, `the group "${label}"`);
      const parent = stack.at(-1);
      const full = parent ? `${parent.full}:${label}` : label;
      const kind = chart.get(full);
      if (kind === undefined) throw bad(`the account "${label}" is not in the chart of accounts export`);
      if (!DEBIT_TYPES.has(kind) && !CREDIT_TYPES.has(kind)) throw bad(`the account "${full}" has the type "${kind}", and we do not know whether that type grows by a debit or a credit`);
      if (ending.has(full)) throw bad(`the account "${full}" has two groups`);
      ending.set(full, 0n);
      if (parent) parent.children++;
      stack.push({ full, leaf: label, sign: DEBIT_TYPES.has(kind) ? 1n : -1n, net: 0n, under: 0n, rows: 0, totalled: false, children: 0 });
      continue;
    }
    const where = (row[acct] ?? "").trim();
    const balanceText = (row[balance] ?? "").trim();
    const amountText = (row[amount] ?? "").trim();
    if (!where && !amountText && !balanceText) continue;
    if (!top || top.totalled) throw bad(`a line for "${where}" sits outside any account's group`);
    if (where === "Beginning Balance") {
      if (top.rows > 0) throw bad(`"${top.full}" has a Beginning Balance row after its lines`);
      top.running = money(balanceText);
      top.rows++;
      ending.set(top.full, top.sign * top.running);
      continue;
    }
    if (where !== top.leaf) throw bad(`a line for "${where}" sits under the group "${top.full}"`);
    top.rows++;
    const cents = amountText === "" ? 0n : money(amountText);
    const on = usDate(row[date] ?? "");
    if (!on) throw bad(`"${row[date] ?? ""}" is not a date in a shape we read`);
    if (on < wanted.from || on > wanted.to) throw bad(`a line dated ${on} is outside ${wanted.from} to ${wanted.to}`);
    if (balanceText !== "") {
      const after = money(balanceText);
      if (after !== (top.running ?? 0n) + cents) throw bad(`the running balance of "${top.full}" on ${on} does not follow from the line before it`);
      top.running = after;
    } else if (cents !== 0n) throw bad(`a line of "${top.full}" on ${on} has an amount and no running balance`);
    ending.set(top.full, top.sign * (top.running ?? 0n));
    if (cents === 0n) continue; // a line that moves nothing
    top.net += cents;
    monthSum += top.sign * cents;
    const said = [[row[type], row[num]].map((v) => (v ?? "").trim()).filter(Boolean).join(" "), (row[party] ?? "").trim(), (row[desc] ?? "").trim()].filter(Boolean);
    lines.push({ id: `gl:${file.month}:${top.full}:${lines.filter((l) => l.account === top.full).length + 1}`, date: on, account: top.full, amount: fromCents(top.sign * cents), memo: said.join(" · ") });
  }
  while (stack.length) leave(stack.at(-1) as Group, "the end of the report");
  if (monthSum !== 0n) throw bad("across all accounts the month's debits do not equal credits");
  // The ledger and the Trial Balance are two reports of the same books. Each account must end where the Trial Balance says.
  const onTb = new Map(trialBalance.map((a) => [a.account, toCents(a.balance)]));
  for (const [account, cents] of onTb) {
    if ((ending.get(account) ?? 0n) !== cents) throw bad(`"${account}" ends the month at ${fromCents(ending.get(account) ?? 0n)} in the ledger and ${fromCents(cents)} on the Trial Balance`);
  }
  for (const [account, cents] of ending) {
    if (cents !== 0n && !onTb.has(account)) throw bad(`"${account}" ends the month at ${fromCents(cents)} in the ledger and is not on the Trial Balance`);
  }
  return lines;
}

export function buildSpreadsheetExportAdapter(files: ExportFile[]): LedgerPort {
  const byBooks = new Map(files.map((f) => [`${f.books.firmId}/${f.books.clientId}`, f]));
  const open = (books: BooksRef, month?: string) => {
    const f = byBooks.get(`${books.firmId}/${books.clientId}`);
    if (!f) throw new AdapterError("NOT_FOUND", "No such books.");
    // An export is one month's figures. It never answers for another month.
    if (month !== undefined && f.month !== month.slice(0, 7)) throw new AdapterError("WRONG_EXPORT", `The export on file is for ${f.month}, not ${month.slice(0, 7)}.`);
    return f;
  };
  async function read<T>(data: T, file: ExportFile): Promise<ReadResult<T>> {
    // An export is what someone handed us, so its figures are reported until the reviewer confirms the source.
    return { data, meta: { adapter: "spreadsheet-export", observedAt: new Date().toISOString(), fingerprint: await fingerprintOf(data), origin: "reported", mappingFingerprint: await fingerprintOf(file.mapping), sourceFingerprint: await fingerprintOf([file.month, file.currency, file.format ?? "simple", file.trialBalanceCsv, file.ledgerCsv, file.chartOfAccountsCsv ?? "", file.receivablesCsv, file.payablesCsv, file.mapping]) } };
  }
  const readOnly = () => new AdapterError("READ_ONLY", "These books are an export. Nothing is written to them.");
  return {
    name: "spreadsheet-export",
    canPost: false,
    landsWithinMs: 0,
    async trialBalance(books, month) {
      const file = open(books, month);
      return read(readTrialBalance(file), file);
    },
    async ledgerLines(books, month, account) {
      const file = open(books, month);
      const trialBalance = readTrialBalance(file); // a mapping that does not tie stops every read
      if (file.format === "quickbooks-report") {
        return read(readGeneralLedger(file, trialBalance).filter((l) => !account || l.account === account), file);
      }
      const [, ...rows] = parseCsv(file.ledgerCsv);
      const lines: LedgerLine[] = rows.map((r) => {
        const line: LedgerLine = { id: r[0] ?? "", date: r[1] ?? "", account: r[2] ?? "", amount: r[3] ?? "", memo: r[4] ?? "" };
        if (r[5]) line.vendor = r[5];
        if (r[6]) line.cleared = r[6] === "true";
        return line;
      });
      return read(lines.filter((l) => !account || l.account === account), file);
    },
    async agingList(books, kind, asOf) {
      const file = open(books, asOf);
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
