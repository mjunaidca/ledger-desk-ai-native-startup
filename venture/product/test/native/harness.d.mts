import type { BooksSeed } from "../../src/dsor/adapters";
import type { LedgerSql } from "../../src/dsor/adapters/native-neon";
import type { BooksRef } from "../../src/dsor/types";

export interface AppResult {
  ok: boolean;
  rows?: Array<Record<string, unknown>>;
  rowCount?: number | null;
  error?: string;
}
export interface TestLedger {
  sql: LedgerSql;
  asOwner(text: string, params?: unknown[]): Promise<Array<Record<string, unknown>>>;
  asApp(text: string, params?: unknown[], books?: BooksRef): Promise<AppResult>;
  tryToChange(entryId: string, how: "update" | "delete", books: BooksRef): Promise<"refused" | "changed">;
  closeMonth(books: BooksRef, month: string): Promise<unknown>;
  close(): Promise<void>;
}
export function freshLedger(seeds?: BooksSeed[]): Promise<TestLedger>;
