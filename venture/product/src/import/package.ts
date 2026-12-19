// Step 26 (the founder's yes of 20 December 2026): bringing a client's month in, as one package of files.
// This part is pure: it reads the files, checks the whole package, and either refuses all of it with every problem
// it found, or gives back what one database function will load (src/import/schema.sql) and the statements the month
// will prove against. It never decides who may import, which firm, or which client: the door does (src/dsor/door.ts).
//
// The founder's conditions: through the governed door with its evidence (each file's fingerprint, who, when), never an
// edit to the database by hand, and the same file refused a second time. Copperleaf's chart: the client's own, kept as
// "reported" until the reviewer confirms the package (decision log, 20 December 2026).
//
// The layout is Ledger Desk's own simple export (the files `venture/evidence/rehearsals/copperleaf/make-october.mjs`
// writes): a chart, the opening balances at the end of last month, the trial balance and the ledger at the end of this
// month, the receivables and payables lists, and statements.csv, which names each reconciliation's document.
import { parseCsv } from "../dsor/adapters/spreadsheet-export";
import { fromCents, isDecimal, sha256Hex, toCents } from "../dsor/money";
import { type ReconId, SLICE_RECONS, type SourceDocument } from "../prove/types";

/** Kept small on purpose: a package is checked inside one request, and the Worker's plan allows little CPU time (risk e). */
export const IMPORT_LIMITS = { files: 40, bytes: 256_000, ledgerLines: 5_000 } as const;

export interface ImportFile {
  name: string;
  text: string;
}
export type FileKind = "chart" | "opening" | "trial_balance" | "ledger" | "receivables" | "payables" | "statements" | "document";
export interface KeptFile {
  name: string;
  sha256: string;
  bytes: number;
  kind: FileKind;
}
/** The same shape as LedgerRows in src/db/dev-client.ts, so our own ledger takes it the way it takes the sample. */
export interface ImportRows {
  currency: string;
  closed: string;
  open: string;
  accounts: Array<{ code: string; name: string; currency: string; control: "receivable" | "payable" | null }>;
  entries: Array<{ month: string; date: string; memo: string; key: string; lines: Array<{ account: string; amount: string; ref: string | null; memo: string | null; cleared: boolean | null }> }>;
  openItems: Array<{ kind: "receivable" | "payable"; party: string; amount: string; date: string }>;
}
/** A statement as the package names it. Its origin and when it was supplied are set by the server when it is loaded. */
export type ImportedStatement = Omit<SourceDocument, "origin" | "pulledAt">;
export interface CheckedImport {
  month: string;
  /** sha256 of the sorted "name sha256" lines of every file: the package's own fingerprint. */
  packageSha256: string;
  files: KeptFile[];
  rows: ImportRows;
  statements: ImportedStatement[];
  /** Which account each reconciliation proves for this client, from statements.csv. */
  reconAccounts: Record<string, string>;
  /** The chart's notes that begin "Flag:", for the reviewer to read before confirming. */
  flags: string[];
  /** The rulebook's holding account (A2.5.2), when the chart has it. */
  holdingAccounts: string[];
  /** Totals the reviewer sees before confirming: the trial balance's debits (= credits) and the ledger's lines. */
  totals: { trialBalanceDebits: string; ledgerLines: number; entries: number };
}
export type ImportCheck = { ok: true; checked: CheckedImport } | { ok: false; problems: string[] };

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const FILE_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/;
const ACCOUNT = /^\d{3,10}$/;
const LINE_ID = /^([A-Za-z0-9._-]{1,60})-(\d{1,4})$/;
const HOLDING_ACCOUNT = "14900";
const HEADERS: Record<Exclude<FileKind, "document" | "opening">, string> = {
  chart: "Account,Name,Type,Note",
  trial_balance: "Account,Name,Debit,Credit",
  ledger: "Id,Date,Account,Amount,Memo,Vendor,Cleared",
  receivables: "Party,Amount,Age days",
  payables: "Party,Amount,Age days",
  statements: "Recon,Account,As of,Balance,Source file,Items",
};
const NAMES: Record<Exclude<FileKind, "document" | "opening">, string> = {
  chart: "chart-of-accounts.csv",
  trial_balance: "trial-balance.csv",
  ledger: "ledger.csv",
  receivables: "receivables.csv",
  payables: "payables.csv",
  statements: "statements.csv",
};

const lastDay = (month: string) => {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return `${month}-${String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, "0")}`;
};
const previous = (month: string) => {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
};
const daysBefore = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) - days * 86_400_000).toISOString().slice(0, 10);
/** A file's rows without its "#" note lines, header first. */
const rowsOf = (text: string) => parseCsv(text.split(/\r?\n/).filter((l) => !l.startsWith("#")).join("\n"));
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;

/** Reads and checks the whole package. Any problem refuses all of it: nothing is kept or loaded from a refused package. */
export async function checkImport(files: readonly ImportFile[], month: string): Promise<ImportCheck> {
  const problems: string[] = [];
  const say = (p: string) => {
    if (problems.length < 50) problems.push(p);
  };
  // Limits first, before any file is read, so a package too big to check is refused cheaply (risk e).
  if (!MONTH.test(month)) return { ok: false, problems: [`The month must be YYYY-MM; "${String(month).slice(0, 20)}" is not.`] };
  if (!Array.isArray(files) || files.length === 0) return { ok: false, problems: ["No files were sent."] };
  if (files.length > IMPORT_LIMITS.files) return { ok: false, problems: [`${files.length} files were sent; a package holds at most ${IMPORT_LIMITS.files}.`] };
  const bytes = files.reduce((n, f) => n + (typeof f?.text === "string" ? new TextEncoder().encode(f.text).length : 0), 0);
  if (bytes > IMPORT_LIMITS.bytes) return { ok: false, problems: [`The package is ${bytes} bytes; at most ${IMPORT_LIMITS.bytes} can be checked at once. Send the month in a smaller package.`] };
  const seenNames = new Set<string>();
  for (const f of files) {
    if (typeof f?.name !== "string" || !FILE_NAME.test(f.name)) return { ok: false, problems: [`A file name is not allowed: "${String(f?.name).slice(0, 80)}". Use letters, digits, dots, dashes and underscores.`] };
    if (typeof f.text !== "string") return { ok: false, problems: [`${f.name} has no text.`] };
    if (seenNames.has(f.name)) return { ok: false, problems: [`${f.name} was sent twice in one package.`] };
    seenNames.add(f.name);
  }
  const ledgerFile = files.find((f) => f.name === NAMES.ledger);
  if (ledgerFile && ledgerFile.text.split("\n").length - 1 > IMPORT_LIMITS.ledgerLines + 2) {
    return { ok: false, problems: [`ledger.csv has more than ${IMPORT_LIMITS.ledgerLines} lines; send the month in a smaller package.`] };
  }

  const prev = previous(month);
  const end = lastDay(month);
  const openingName = `opening-balances-${lastDay(prev)}.csv`;
  const byName = new Map(files.map((f) => [f.name, f]));
  const kindOf = (name: string): FileKind =>
    name === openingName ? "opening" : ((Object.entries(NAMES).find(([, n]) => n === name)?.[0] as FileKind | undefined) ?? "document");
  for (const [kind, name] of [...Object.entries(NAMES), ["opening", openingName]] as Array<[string, string]>) {
    if (!byName.has(name)) say(`${name} is missing (the ${kind.replace("_", " ")}).`);
  }
  if (problems.length) return { ok: false, problems };

  const table = (kind: Exclude<FileKind, "document" | "opening">, header = HEADERS[kind], name = NAMES[kind]): string[][] => {
    const rows = rowsOf(byName.get(name)!.text);
    if (rows[0]?.join(",") !== header) {
      say(`${name}: its first row must be "${header}".`);
      return [];
    }
    return rows.slice(1);
  };
  const money = (file: string, row: number, what: string, v: string | undefined): bigint | null => {
    if (!isDecimal(v)) {
      say(`${file} row ${row}: ${what} "${String(v).slice(0, 20)}" is not an amount like 1234.56.`);
      return null;
    }
    return toCents(v);
  };

  // The chart: the client's own, kept as reported until the reviewer confirms the package.
  const chart = new Map<string, { name: string; type: string; note: string }>();
  table("chart").forEach((r, i) => {
    const [code = "", name = "", type = "", note = ""] = r;
    if (!ACCOUNT.test(code)) say(`chart-of-accounts.csv row ${i + 2}: "${code.slice(0, 20)}" is not an account number.`);
    else if (chart.has(code)) say(`chart-of-accounts.csv row ${i + 2}: account ${code} is listed twice.`);
    else if (!name.trim()) say(`chart-of-accounts.csv row ${i + 2}: account ${code} has no name.`);
    else chart.set(code, { name: name.trim(), type: type.trim(), note: note.trim() });
  });
  if (chart.size === 0) say("chart-of-accounts.csv lists no accounts.");
  const onChart = (file: string, row: number, code: string) => {
    if (!chart.has(code)) {
      say(`${file} row ${row}: account ${code.slice(0, 20)} is not on the chart of accounts.`);
      return false;
    }
    return true;
  };

  // Opening balances, at the end of last month: they must balance.
  const opening = new Map<string, bigint>();
  table("chart", "Account,Name,Balance", openingName).forEach((r, i) => {
    const [code = "", , balance] = r;
    const c = money(openingName, i + 2, "the balance", balance);
    if (onChart(openingName, i + 2, code) && c !== null) opening.set(code, (opening.get(code) ?? 0n) + c);
  });
  const openingTotal = [...opening.values()].reduce((s, c) => s + c, 0n);
  if (openingTotal !== 0n) say(`${openingName}: the balances add up to ${fromCents(openingTotal)}, not 0.00.`);

  // The trial balance at the end of this month: debits equal credits.
  const closing = new Map<string, bigint>();
  let debits = 0n;
  let credits = 0n;
  let stated: { debits: bigint | null; credits: bigint | null } | null = null;
  table("trial_balance").forEach((r, i, all) => {
    const [code = "", , d, c] = r;
    // The export's own last row may give its totals; they are checked, not read as an account.
    if (code === "Total" && i === all.length - 1) {
      stated = { debits: money(NAMES.trial_balance, i + 2, "the total debit", d), credits: money(NAMES.trial_balance, i + 2, "the total credit", c) };
      return;
    }
    const dc = money(NAMES.trial_balance, i + 2, "the debit", d);
    const cc = money(NAMES.trial_balance, i + 2, "the credit", c);
    if (dc !== null && dc < 0n) say(`trial-balance.csv row ${i + 2}: a debit cannot be negative.`);
    if (cc !== null && cc < 0n) say(`trial-balance.csv row ${i + 2}: a credit cannot be negative.`);
    if (closing.has(code)) say(`trial-balance.csv row ${i + 2}: account ${code} is listed twice.`);
    if (onChart(NAMES.trial_balance, i + 2, code) && dc !== null && cc !== null) {
      closing.set(code, dc - cc);
      debits += dc;
      credits += cc;
    }
  });
  const totals = stated as { debits: bigint | null; credits: bigint | null } | null;
  if (totals && (totals.debits !== debits || totals.credits !== credits)) say(`trial-balance.csv: its Total row says ${fromCents(totals.debits ?? 0n)} and ${fromCents(totals.credits ?? 0n)}, but its rows add up to ${fromCents(debits)} and ${fromCents(credits)}.`);
  if (debits !== credits) say(`trial-balance.csv: the debits (${fromCents(debits)}) and credits (${fromCents(credits)}) differ by ${fromCents(debits - credits)}.`);

  // The ledger: every line in the month, on the chart, and every entry balances.
  type Line = ImportRows["entries"][number]["lines"][number] & { date: string };
  const entries = new Map<string, Line[]>();
  const activity = new Map<string, bigint>();
  const ledgerRows = table("ledger");
  ledgerRows.forEach((r, i) => {
    const [id = "", date = "", code = "", amount, memo = "", vendor = "", cleared = ""] = r;
    const row = i + 2;
    const m = LINE_ID.exec(id);
    if (!m) say(`ledger.csv row ${row}: "${id.slice(0, 40)}" is not a line ID like CL-1001-1.`);
    if (!isDate(date) || date.slice(0, 7) !== month) say(`ledger.csv row ${row}: the date "${date.slice(0, 12)}" is not in ${month}.`);
    const c = money(NAMES.ledger, row, "the amount", amount);
    if (c === 0n) say(`ledger.csv row ${row}: a line of 0.00 says nothing.`);
    if (!["", "true", "false"].includes(cleared)) say(`ledger.csv row ${row}: Cleared must be true, false or empty.`);
    if (!onChart(NAMES.ledger, row, code) || !m || c === null) return;
    const key = m[1]!;
    const list = entries.get(key) ?? [];
    list.push({ account: code, amount: fromCents(c), ref: id, memo: [memo, vendor].filter(Boolean).join(" | ") || null, cleared: cleared === "" ? null : cleared === "true", date });
    entries.set(key, list);
    activity.set(code, (activity.get(code) ?? 0n) + c);
  });
  if (ledgerRows.length === 0) say("ledger.csv has no lines for the month.");
  for (const [key, lines] of entries) {
    const sum = lines.reduce((s, l) => s + toCents(l.amount), 0n);
    if (sum !== 0n) say(`ledger.csv entry ${key}: its lines add up to ${fromCents(sum)}, not 0.00. Nothing is balanced for you: fix the entry and send the package again.`);
    if (new Set(lines.map((l) => l.date)).size > 1) say(`ledger.csv entry ${key}: its lines carry different dates.`);
  }

  // The books must agree with themselves: last month's balance plus this month's lines is this month's trial balance.
  for (const code of chart.keys()) {
    const expected = (opening.get(code) ?? 0n) + (activity.get(code) ?? 0n);
    const tb = closing.get(code) ?? 0n;
    if (expected !== tb) say(`Account ${code}: the opening balance ${fromCents(opening.get(code) ?? 0n)} plus the ledger's ${fromCents(activity.get(code) ?? 0n)} is ${fromCents(expected)}, but the trial balance says ${fromCents(tb)}.`);
  }

  // The receivables and payables lists: the open items, invoice by party.
  const openItems: ImportRows["openItems"] = [];
  for (const kind of ["receivables", "payables"] as const) {
    table(kind).forEach((r, i) => {
      const [party = "", amount, age = ""] = r;
      const c = money(NAMES[kind], i + 2, "the amount", amount);
      if (!party.trim()) say(`${NAMES[kind]} row ${i + 2}: no party is named.`);
      if (!/^\d{1,5}$/.test(age)) say(`${NAMES[kind]} row ${i + 2}: the age "${age.slice(0, 10)}" is not a number of days.`);
      if (c !== null && party.trim() && /^\d{1,5}$/.test(age)) openItems.push({ kind: kind === "receivables" ? "receivable" : "payable", party: party.trim(), amount: fromCents(c), date: daysBefore(end, Number(age)) });
    });
  }

  // statements.csv: one row per reconciliation, each naming a document in the package.
  const statements: ImportedStatement[] = [];
  const reconAccounts: Record<string, string> = {};
  const fileSha = new Map<string, string>();
  for (const f of files) fileSha.set(f.name, await sha256Hex(f.text));
  table("statements").forEach((r, i) => {
    const [recon = "", account = "", asOf = "", balance, source = "", itemsText = "[]"] = r;
    const row = i + 2;
    if (!(SLICE_RECONS as readonly string[]).includes(recon)) return say(`statements.csv row ${row}: "${recon.slice(0, 10)}" is not one of the twelve reconciliations.`);
    if (reconAccounts[recon]) return say(`statements.csv row ${row}: ${recon} is listed twice.`);
    if (recon === "R27" ? account !== "journal-register" : !onChart("statements.csv", row, account)) {
      if (recon === "R27") say(`statements.csv row ${row}: R27 proves the journal register, so its account must be "journal-register".`);
      return;
    }
    if (asOf !== end) return say(`statements.csv row ${row}: ${recon} is as of "${asOf.slice(0, 12)}", not ${end}.`);
    const c = money("statements.csv", row, `${recon}'s balance`, balance);
    if (!byName.has(source)) return say(`statements.csv row ${row}: ${recon}'s document "${source.slice(0, 80)}" is not in the package.`);
    let items: SourceDocument["items"] = [];
    try {
      const parsed: unknown = JSON.parse(itemsText || "[]");
      if (!Array.isArray(parsed)) throw new Error("not a list");
      items = parsed.map((x: unknown) => {
        const it = x as { date?: unknown; amount?: unknown; memo?: unknown; ageDays?: unknown };
        if (typeof it.date !== "string" || !isDate(it.date) || !isDecimal(it.amount) || typeof it.memo !== "string" || typeof it.ageDays !== "number") throw new Error("bad item");
        return { date: it.date, amount: it.amount, memo: it.memo.slice(0, 200), ageDays: it.ageDays };
      });
    } catch {
      return say(`statements.csv row ${row}: ${recon}'s reconciling items are not a list of {date, amount, memo, ageDays}.`);
    }
    if (c === null) return;
    reconAccounts[recon] = account;
    statements.push({ id: `import-${recon}`, recon: recon as ReconId, account, asOf, balance: fromCents(c), fingerprint: `sha256:${fileSha.get(source)}`, items });
  });

  if (problems.length) return { ok: false, problems };

  const kept: KeptFile[] = files.map((f) => ({ name: f.name, sha256: fileSha.get(f.name)!, bytes: new TextEncoder().encode(f.text).length, kind: kindOf(f.name) }));
  const packageSha256 = await sha256Hex(
    kept
      .map((f) => `${f.name} ${f.sha256}`)
      .sort()
      .join("\n"),
  );
  const control = (type: string): "receivable" | "payable" | null => (/accounts receivable/i.test(type) ? "receivable" : /accounts payable/i.test(type) ? "payable" : null);
  const rows: ImportRows = {
    currency: "USD",
    closed: prev,
    open: month,
    accounts: [...chart].map(([code, a]) => ({ code, name: a.name, currency: "USD", control: control(a.type) })),
    entries: [
      { month: prev, date: lastDay(prev), memo: `Opening balances, from ${openingName}`, key: "import-opening", lines: [...opening].filter(([, c]) => c !== 0n).map(([account, c]) => ({ account, amount: fromCents(c), ref: null, memo: null, cleared: null })) },
      ...[...entries].map(([key, lines]) => ({ month, date: lines[0]!.date, memo: lines[0]!.memo ?? key, key: `import-${key}`, lines: lines.map(({ date: _date, ...l }) => l) })),
    ],
    openItems,
  };
  return {
    ok: true,
    checked: {
      month,
      packageSha256,
      files: kept,
      rows,
      statements,
      reconAccounts,
      flags: [...chart].filter(([, a]) => /^flag:/i.test(a.note)).map(([code, a]) => `${code} ${a.name}: ${a.note}`),
      holdingAccounts: chart.has(HOLDING_ACCOUNT) ? [HOLDING_ACCOUNT] : [],
      totals: { trialBalanceDebits: fromCents(debits), ledgerLines: ledgerRows.length, entries: entries.size },
    },
  };
}

// Assumed by Claude:
// - Amounts are US dollars: Copperleaf's files name no currency and the rulebook is written for QuickBooks Online in
//   the US (the generator's assumption A3). A package in another currency needs a currency column first.
// - The receivables and payables lists are not tied to the trial balance here: that is the month's own proof (R10, R11),
//   and a difference there is a break to find, not a reason to refuse the package.
// - The rulebook's holding account is 14900 (A2.5.2); a client whose chart has it gets the same "ask the owner" treatment.
