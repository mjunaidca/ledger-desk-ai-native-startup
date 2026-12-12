// The three adapters of the slice, behind the ledger port.
// Step 18, stage 3 (tests first): stubs. Nothing here works yet.
import { NotBuiltYet } from "../contract";
import type { AccountBalance, AgingRow, BooksRef, LedgerLine, LedgerPort, PostedEntry } from "./types";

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

export function fakeAdapter(_seeds: BooksSeed[]): LedgerPort & FakeControls {
  throw new NotBuiltYet("fakeAdapter");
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
  /** The trial balance as CSV text, exactly as the firm supplied it. */
  trialBalanceCsv: string;
  /** The month's lines as CSV text. */
  ledgerCsv: string;
  mapping: ExportMapping;
}

/** Reads an export of a client's books (a spreadsheet, or a report exported from QuickBooks). Never writes. */
export function spreadsheetExportAdapter(_files: ExportFile[]): LedgerPort {
  throw new NotBuiltYet("spreadsheetExportAdapter");
}

/** Turns a books seed into the export files a firm would upload. Test helper, so one client loads every way. */
export function exportFileFrom(_seed: BooksSeed): ExportFile {
  throw new NotBuiltYet("exportFileFrom");
}

/** Our own ledger in Postgres, for a client with no books system. Posted entries are never changed. */
export interface NativeControls {
  /** Test-only: tries to edit or delete a posted entry as the app's own database role. Must be refused. */
  tryToChange(entryId: string, how: "update" | "delete"): Promise<"refused" | "changed">;
  close(): Promise<void>;
}

/** Test-only: a native adapter on a throwaway database, loaded with the seeds. */
export async function nativeAdapterForTests(_seeds: BooksSeed[]): Promise<LedgerPort & NativeControls> {
  throw new NotBuiltYet("nativeAdapterForTests");
}
