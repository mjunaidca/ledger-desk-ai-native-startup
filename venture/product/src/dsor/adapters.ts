// The three adapters of the slice, behind the ledger port.
// The three adapters of the slice.
import { buildFakeAdapter } from "./adapters/fake";
import { buildExportFile, buildSpreadsheetExportAdapter } from "./adapters/spreadsheet-export";
import { AdapterError, type AccountBalance, type AdapterName, type AgingRow, type BooksRef, type LedgerLine, type LedgerPort, type PostedEntry } from "./types";

/** One made-up client's books for one month: what every adapter is loaded with in tests. */
export interface BooksSeed {
  books: BooksRef;
  month: string;
  currency: string;
  accounts: AccountBalance[];
  lines: LedgerLine[];
  receivables: AgingRow[];
  payables: AgingRow[];
}

/** Test controls on the fake adapter: the failures an outside system can produce. */
export interface FakeControls {
  /** The next post lands in the books, then the call throws TIMEOUT before answering. */
  failAfterNextPost(): void;
  /** The next post throws TIMEOUT and nothing lands. */
  failBeforeNextPost(): void;
  /** Every later call throws ACCESS_REVOKED. */
  revokeAccess(): void;
  /** Changes the books behind the door's back, as another writer would. */
  changeBalance(account: string, balance: string): void;
  /** Every entry that actually landed, in order. */
  posted(): PostedEntry[];
}

export function fakeAdapter(seeds: BooksSeed[], saved?: unknown): LedgerPort & FakeControls & { dump(): unknown } {
  return buildFakeAdapter(seeds, saved);
}

/** A column mapping for one client's export, confirmed once by the reviewer and reused each month. */
export interface ExportMapping {
  account: string;
  name: string;
  debit: string;
  credit: string;
  /** The label of the export's own total row, used to check the read. */
  totalRowLabel: string;
}

export interface ExportFile {
  books: BooksRef;
  month: string;
  currency: string;
  /**
   * "simple" (the default) is our own plain layout. "quickbooks-report" is a Trial Balance report
   * exported from QuickBooks Online as CSV: title rows, an "As of" row, a TOTAL row and a footer.
   */
  format?: "simple" | "quickbooks-report";
  /** The trial balance as CSV text, exactly as the firm supplied it. */
  trialBalanceCsv: string;
  /** The month's lines as CSV text. For "quickbooks-report" this is the General Ledger report for the whole month. */
  ledgerCsv: string;
  /**
   * For "quickbooks-report": the chart of accounts export. The General Ledger names a sub-account
   * by its short name and writes amounts in each account's own sign, so its lines cannot be read
   * without each account's full name and type.
   */
  chartOfAccountsCsv?: string;
  /** The receivables and payables aging lists as CSV text. */
  receivablesCsv: string;
  payablesCsv: string;
  mapping: ExportMapping;
}

/** Reads an export of a client's books (a spreadsheet, or a report exported from QuickBooks). Never writes. */
export function spreadsheetExportAdapter(files: ExportFile[]): LedgerPort {
  return buildSpreadsheetExportAdapter(files);
}

/** Turns a books seed into the export files a firm would upload. Test helper, so one client loads every way. */
export function exportFileFrom(seed: BooksSeed): ExportFile {
  return buildExportFile(seed);
}

/**
 * Opens the books a client's settings name, out of those this Worker is connected to. There is no
 * fallback: books that are not connected are refused, never replaced by others.
 */
export function chooseAdapter(connected: Partial<Record<AdapterName, (books: BooksRef) => LedgerPort>>): (books: BooksRef, adapter: AdapterName) => LedgerPort {
  return (books, adapter) => {
    const open = Object.hasOwn(connected, adapter) ? connected[adapter] : undefined;
    // An export lives with its month, so only that month's own chat can open it.
    if (!open) throw new AdapterError("NOT_CONNECTED", `This client's books are not connected here. Nothing was read or posted.${adapter === "spreadsheet-export" ? " They are a spreadsheet export, which opens only inside its month: ask in Ledger Desk's own chat about that month." : ""}`);
    return open(books);
  };
}

// Our own ledger is `nativeLedgerAdapter` in adapters/native-postgres.ts. Its tests need a real
// Postgres, so they run in Node (test/native/), not in the Workers test runtime.
export { nativeLedgerAdapter } from "./adapters/native-postgres";
