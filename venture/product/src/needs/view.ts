// The month screen's data (step 22, his pick B, 15 December 2026): the same month what_needs_me says in text,
// as fields, and the view the person lands on. Decided here in code, never by the screen or the model.

import { type FirmRole, hasRole } from "../auth/roles";
import { fromCents, sumCents } from "../dsor/money";
import type { Proposal } from "../dsor/types";

export type View = "progress" | "tasks" | "review";

/** A kept document the reviewer can open. `from` is the member who sent it, or null when that was not kept. */
export interface EntryDocument { name: string; sha256: string; from: string | null }

export type EntryItem = MonthView["entries"][number];

/** One entry as the screens show it, in the chat and on the approval page alike. The debits are added in code, never by the model. */
export function entryItem(p: Proposal): EntryItem {
  const first = p.possibleDuplicates?.[0];
  return {
    id: p.id, date: p.entry.date, memo: p.entry.memo, vendor: p.entry.vendor ?? null, currency: p.entry.currency, rule: p.entry.ruleId,
    amount: fromCents(sumCents(p.entry.lines.map((l) => l.amount).filter((a) => !a.startsWith("-")))),
    lane: p.lane, reasons: p.exceptionReasons.map((r) => r.replace(/_/g, " ")),
    duplicateOf: first ? (first.where === "waiting" ? first.ref : `a line in the books, ${first.date}`) : null,
    // Every account line the reviewer is asked to approve (Codex review, 15 December 2026: a total alone let two
    // entries with the same vendor and total but different accounts look the same).
    lines: p.entry.lines.map((l) => ({ account: l.account, amount: l.amount })),
  };
}

export interface Counts {
  /** Questions not answered yet, and lines in a holding account. */
  questions: number;
  /** Documents that arrived and nobody looked at. */
  untouched: number;
  /** Entries waiting for the reviewer's approval. */
  waiting: number;
  /** Balances that do not agree. */
  breaks: number;
  /** Balances that agree and wait to be signed. */
  toSign: number;
  /** Entries nobody is sure reached the books. */
  unsure: number;
}

export interface MonthView {
  view: "month";
  clientId: string;
  month: string;
  stage: string;
  /** Step 24: one true sentence about who acts next and when, when entries wait. Absent where it cannot be known. */
  next?: string;
  land: View;
  /**
   * The person's roles in the firm, for what the screen says; the server checks them again on every click.
   * Step 24 (founder's decision, 18 December 2026): roles are a list.
   */
  roles: FirmRole[];
  /** The person may see how many, not what they say. */
  totalsOnly: boolean;
  /** When Ledger Desk read the month. */
  asOf: string;
  /** How many approval or signing links are open. */
  links: number;
  counts: Counts;
  /** Empty when the person may see counts only. */
  questions: Array<{ id: string; ask: string; seen: string; suggestion: string | null }>;
  entries: Array<{ id: string; date: string; memo: string; vendor: string | null; amount: string; currency: string; lane: "batch" | "exception"; reasons: string[]; duplicateOf: string | null; rule: string; lines: Array<{ account: string; amount: string; /** On the approval page (step 24). */ name?: string }>; /** On the approval page (step 24): the documents kept as this entry's evidence. */ documents?: EntryDocument[]; /** On the approval page: the other category this vendor was under last time, when it changed (25 December 2026). */ lastTime?: { date: string; memo: string; accounts: string[] } }>;
  breaks: Array<{ recon: string; account: string; difference: string | null; note: string }>;
  untouched: Array<{ name: string; sha256: string }>;
  /** The person's own marks from an earlier visit (step 22), for entries that still wait. Absent: none kept. */
  marks?: Record<string, "ok" | "q">;
}

/** The most questions and entries one result sends; the counts stay true (Codex review, 15 December 2026). */
export const LIST_MAX = 100;
export function capLists(m: MonthView): MonthView {
  return { ...m, questions: m.questions.slice(0, LIST_MAX), entries: m.entries.slice(0, LIST_MAX), breaks: m.breaks.slice(0, LIST_MAX), untouched: m.untouched.slice(0, LIST_MAX) };
}

/**
 * Whether the screen may take a free-text answer to this question. A line in a holding account (`line:<id>`) needs
 * an account and its document to move, which the screen cannot give, so it is asked in the chat instead.
 */
export function answerHere(q: { id: string }): boolean {
  return !q.id.startsWith("line:");
}

/**
 * Step 24, the founder's pick (18 December 2026): one way to answer. Where the app takes messages from the
 * screen, every question is answered in the chat; the box shows only where it cannot.
 */
export function answerWay(q: { id: string }, chatWorks: boolean): "chat" | "box" {
  return chatWorks || !answerHere(q) ? "chat" : "box";
}

/**
 * The view that holds the person's next decision. Something nobody is sure reached the books comes first for
 * everyone; then what only a preparer or reviewer can answer; then, for a reviewer, what waits for approval.
 * Every other role sees where the month stands.
 */
export function landOn(roles: readonly FirmRole[], c: Counts): View {
  if (c.unsure > 0) return "progress";
  const answers = hasRole(roles, "preparer") || hasRole(roles, "reviewer");
  if (answers && c.questions + c.untouched > 0) return "tasks";
  if (hasRole(roles, "reviewer") && c.waiting + c.toSign > 0) return "review";
  return "progress";
}

const n = (k: number, one: string, more: string) => `${k} ${k === 1 ? one : more}`;
const when = (iso: string) => {
  const d = new Date(iso);
  return `${d.toISOString().slice(11, 16)} UTC on ${d.getUTCDate()} ${d.toLocaleString("en", { month: "long", timeZone: "UTC" })} ${d.getUTCFullYear()}`;
};

/**
 * The lines a view shows above its list (step 22 scenarios S1 to S9, test/month-view.test.ts). Each says only what the
 * counts and lists show, so the screen never says "nothing" when something is there and the person may not see it.
 */
export function notesFor(view: View, m: MonthView): string[] {
  const c = m.counts;
  const out: string[] = m.next ? [m.next] : [];
  if (c.unsure) out.push(`${n(c.unsure, "entry", "entries")}: it is not known yet whether ${c.unsure === 1 ? "it" : "they"} reached the books. Ledger Desk is checking. Do not post ${c.unsure === 1 ? "it" : "them"} again.`);
  const toAnswer = c.questions + c.untouched;
  if (view === "tasks") {
    if (!m.totalsOnly && m.questions.length < c.questions) out.push(`Showing the first ${m.questions.length} of ${c.questions} questions.`);
    if (!toAnswer) out.push("Nothing to answer. Every document has an entry or an answer.");
    else if (m.totalsOnly) out.push(`${n(toAnswer, "thing waits", "things wait")} for an answer. You may see how many, not what they say; a preparer or reviewer answers them.`);
  }
  if (view === "review") {
    if (toAnswer) out.push(`${n(toAnswer, "thing still waits", "things still wait")} for an answer. An entry drafted from it will join this list.`);
    if (!c.waiting && !c.toSign) out.push("Nothing waits for approval or a signature.");
    else if (m.totalsOnly && c.waiting) out.push(`${n(c.waiting, "entry waits", "entries wait")} for approval. You may see how many, not what they say.`);
    if (c.waiting && !hasRole(m.roles, "reviewer")) out.push("Only a reviewer who prepared nothing this month approves. You can see what waits.");
    if (c.breaks) out.push(`${n(c.breaks, "balance is", "balances are")} apart. A balance that is apart cannot be signed until its difference is explained; the others can.`);
    if (!m.totalsOnly && m.entries.length < c.waiting) out.push(`Showing the first ${m.entries.length} of ${c.waiting} entries. Approve the rest on the approval page, where every one is listed.`);
    if (c.waiting && !m.links && !m.next) out.push("The reviewer has not been asked yet. When the month asks, the approval page link appears here; you approve and sign there, with your passkey.");
  }
  if (view === "progress") {
    if (m.stage === "not started") out.push("The month has not started: nothing has been read or proved yet.");
    else if (!c.breaks) out.push("No balance is apart.");
  }
  out.push(`As Ledger Desk saw it at ${when(m.asOf)}.`);
  return out;
}

// Assumed by Claude:
// - Times are in UTC: the server does not know the person's time zone.
// - 100 items per list keeps a month well under 128 KB; the approval page lists every entry of its own link.
// - A reviewer may answer questions (answer_question is open to reviewers), so open questions come before review for them too.
