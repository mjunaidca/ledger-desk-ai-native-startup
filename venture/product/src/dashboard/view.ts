// Step 38: what a dashboard shows, as fields. The screen (web/screens/dashboard) and the text answer (say.ts) are both
// made from this one object, so they cannot differ. No server code here: the screens import it.
import type { Counts, MonthView } from "../needs/view";

export interface BoardRow {
  clientId: string;
  /** Null when the month could not be read; `problem` says why. */
  stage: string | null;
  next: string | null;
  counts: Counts | null;
  /** Everything in `counts`, added in code. */
  left: number | null;
  /** Step 23: the started month's job, in the words get_job_status gives this person. Null when it has not started. */
  job: { taskId: string; status: string; message: string } | null;
  problem: string | null;
}
export interface Item { clientId: string; kind: ItemKind; text: string; amount: string | null }
export type ItemKind = "check" | "question" | "approve" | "apart" | "document" | "sign";
export interface AmountRow {
  clientId: string;
  /** The client, the period, the supplier or the cost. */
  label: string;
  amount: string | null;
  currency: string | null;
  /** How long to draw the row's bar, 0 to 100, against the largest. Null: draw none. */
  share: number | null;
  problem: string | null;
  notes: string[];
}
export type DashboardPart =
  | { part: "status_board"; heading: string; month: string; rows: BoardRow[]; notes: string[] }
  | { part: "action_list"; heading: string; month: string; /** Null: no client could be read. */ total: number | null; /** False: a client was left out of the count. */ whole: boolean; items: Item[]; notes: string[] }
  | { part: "comparison"; heading: string; by: "clients" | "periods"; month: string; rows: AmountRow[]; change: string | null; notes: string[] }
  | { part: "figure"; heading: string; clientId: string; month: string; amount: string | null; currency: string | null; problem: string | null; notes: string[] }
  | { part: "trend"; heading: string; clientId: string; month: string; rows: AmountRow[]; notes: string[] }
  | { part: "ranking"; heading: string; clientId: string; month: string; rows: AmountRow[]; total: string | null; currency: string | null; problem: string | null; notes: string[] };
export interface DashboardView { view: "dashboard"; asOf: string; parts: DashboardPart[] }

export const KIND_WORDS: Record<ItemKind, string> = {
  check: "Being checked", question: "Question to answer", approve: "Waits for the reviewer's approval", apart: "Balance apart", document: "New document", sign: "Waits for the signature",
};
export const leftOf = (c: Counts) => c.questions + c.untouched + c.waiting + c.breaks + c.toSign + c.unsure;
export const cut = (s: string, most = 300) => (s.length > most ? `${s.slice(0, most - 1)}…` : s);
/** The count of a list, never called complete when a client is missing from it. */
export const totalWords = (p: { total: number | null; whole: boolean }) => (p.total === null ? "How many are open is not known." : p.whole ? `${p.total} open in all.` : `${p.total} open among the clients that were read.`);
/** The counts that are not zero, in words. */
export function countWords(c: Counts): string[] {
  const n = (k: number, one: string, more: string) => (k ? [`${k} ${k === 1 ? one : more}`] : []);
  return [
    ...n(c.unsure, "entry being checked", "entries being checked"), ...n(c.questions, "question", "questions"), ...n(c.waiting, "entry to approve", "entries to approve"),
    ...n(c.breaks, "balance apart", "balances apart"), ...n(c.untouched, "new document", "new documents"), ...n(c.toSign, "balance to sign", "balances to sign"),
  ];
}
export const monthWords = (m: string) => {
  const [y, mo] = m.split("-").map(Number);
  return y && mo ? new Date(Date.UTC(y, mo - 1, 1)).toLocaleString("en", { month: "long", year: "numeric", timeZone: "UTC" }) : m;
};
export const periodWords = (p: { from: string; to: string }) => (p.from === p.to ? monthWords(p.from) : `${monthWords(p.from)} to ${monthWords(p.to)}`);

/** The open items of one month, what blocks first. A person who may see counts only has none here. */
export function itemsOf(m: MonthView): Item[] {
  const of = (kind: Item["kind"], text: string, amount: string | null = null): Item => ({ clientId: m.clientId, kind, text: cut(text, 200), amount });
  const c = m.counts;
  return [
    ...(c.unsure ? [of("check", `${c.unsure} ${c.unsure === 1 ? "entry" : "entries"}: not known yet whether ${c.unsure === 1 ? "it" : "they"} reached the books. Do not post again.`)] : []),
    ...m.questions.map((q) => of("question", q.ask)),
    ...m.entries.map((e) => of("approve", `${e.date}, ${e.vendor ? `${e.vendor}, ` : ""}${e.memo}`, `${e.amount} ${e.currency}`)),
    ...m.breaks.map((b) => of("apart", `${b.recon}, account ${b.account}. ${b.note}`, b.difference)),
    ...m.untouched.map((d) => of("document", d.name)),
    ...(c.toSign ? [of("sign", `${c.toSign} ${c.toSign === 1 ? "balance agrees and waits" : "balances agree and wait"} for the reviewer's signature.`)] : []),
  ];
}
export const rowOf = (m: MonthView, job: BoardRow["job"]): BoardRow => ({ clientId: m.clientId, stage: m.stage, next: m.next ?? null, counts: m.counts, left: leftOf(m.counts), job, problem: null });
