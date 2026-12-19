// Proving a month: workpapers and breaks. Types only (step 18, stage 3, tests first).
// What a workpaper shows follows the rulebook's D2.1.1; the reconciliation IDs are rows of D2.2.
import type { Decimal, Origin, ReadMeta } from "../dsor/types";

/** The twelve reconciliations of the slice (rulebook D2.2). */
export const SLICE_RECONS = ["R01", "R03", "R04", "R05", "R06", "R07", "R08", "R09", "R10", "R11", "R18", "R27"] as const;
export type ReconId = (typeof SLICE_RECONS)[number];

/**
 * The account each reconciliation proves when no document names one. In the slice there is one
 * account for each; a client with two bank accounts needs this per client (not built yet).
 * R27 checks the journal register, which is not an account on the trial balance.
 */
export const RECON_ACCOUNT: Record<ReconId, string> = {
  R01: "10100", R03: "21100", R04: "26100", R05: "14100", R06: "14200", R07: "14000",
  R08: "23100", R09: "24100", R10: "11000", R11: "20000", R18: "39000", R27: "journal-register",
};

/**
 * What a reconciliation proves when it is not an account on the trial balance, by the name a person reads. Shown in
 * place of an account code and name (the founder on staging, 19 December 2026: "R27 says 'journal-register name not
 * found'. It needs a proper name, such as 'Journal register'.").
 */
export const NOT_AN_ACCOUNT: Record<string, string> = { "journal-register": "Journal register" };

/** The outside side of a reconciliation: a statement, a report or a list, with where it came from. */
export interface SourceDocument {
  id: string;
  recon: ReconId;
  account: string;
  /** The date the document speaks for, as YYYY-MM-DD. */
  asOf: string;
  /** When it was pulled or supplied, as an ISO time. */
  pulledAt: string;
  balance: Decimal;
  fingerprint: string;
  /** Assigned by the server from how the document arrived. Never taken from the caller. */
  origin: Origin;
  /** Items the document shows that explain a difference, such as an uncleared cheque. */
  items?: ReconcilingItem[];
}

export interface ReconcilingItem {
  date: string;
  amount: Decimal;
  memo: string;
  ageDays: number;
}

export interface Workpaper {
  id: string;
  clientId: string;
  month: string;
  recon: ReconId;
  account: string;
  /** The balance per the books at the month's last day, with the read it came from. */
  bookBalance: Decimal;
  bookRead: ReadMeta;
  /** The document compared with. Absent when it is missing. */
  document?: { id: string; asOf: string; pulledAt: string; balance: Decimal; fingerprint: string; origin: Origin };
  reconcilingItems: ReconcilingItem[];
  /** Books less document less reconciling items. "0.00" when the balance is proved. */
  difference: Decimal;
  status: "proved" | "break" | "missing_document";
  /** True while any figure is only reported. A draft cannot be signed. */
  draft: boolean;
  /** True when a later read shows the books no longer match what this workpaper read. */
  booksMoved: boolean;
  ruleIds: string[];
  rulebookVersion: string;
  preparedBy: string;
  signedBy?: string;
  signedAt?: string;
}

/** The date of the workpaper's document when it is of another month: such a document proves nothing about this one. */
export const otherMonth = (w: Pick<Workpaper, "month" | "document">): string | null => (w.document && w.document.asOf.slice(0, 7) !== w.month ? w.document.asOf : null);

export interface Break {
  id: string;
  workpaperId: string;
  recon: ReconId;
  account: string;
  amount: Decimal;
  /** Days since the month's last day. */
  ageDays: number;
}

export interface ProveResult {
  workpapers: Workpaper[];
  breaks: Break[];
  /** What the worker still needs from a person, in plain words. */
  questions: string[];
  /** Set when the month could not go on (access revoked, a mapping that does not tie). Nothing is guessed. */
  stopped?: { code: string; reason: string };
}
