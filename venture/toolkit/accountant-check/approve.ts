// "Would you approve it?": the items and answers behind the approve page.
// Written by Claude on 11 December 2026, as the founder's developer, after the founder chose one page, our rules
// only, ten items and answers copied to send. Each item is a worked example of draft Rulebook v1, taken whole
// from book.ts (sources.test.ts checks it against the rulebook's file). The two plain-words lines of each item,
// what happened and what the AI would record, are Claude's wording; approve.test.ts checks their amounts and words.
// Money is held in cents. Changed the same day after Codex's review (one fix round): the plain words of examples 1, 6,
// 7, 9, 14, 16, 18 and 19 now say what each entry means, and answers a browser kept are checked here, by cleanAnswers.

import { EXAMPLES } from "./book.ts";
import type { Line } from "./book.ts";

// The page shows each entry's accounts and amounts the rulebook's way; it imports only this file.
export { ACCOUNTS, money } from "./book.ts";

/** The five rules Codex's review of 10 December 2026 disputed, left for the founder and the expert. */
export const DISPUTED = [1, 6, 9, 14, 19];

const PLAIN: Record<number, { happened: string; recorded: string }> = {
  1: {
    happened: "On 3 November a technician repaired a customer's system, and the business billed $385 for it. The bill shows no sales tax.",
    recorded: "$385 of repair income for that job in November, and $385 the customer now owes, both on the day of the bill.",
  },
  6: {
    happened: "On 6 November the business billed $20,000 for a finished stage of a commercial job. The contract lets the customer hold back 10%, $2,000, until a condition in the contract is met.",
    recorded: "The full $20,000 as income. Of what the customer owes, $18,000 is owed on the bill as usual, and the $2,000 held back is kept apart until it can be released.",
  },
  7: {
    happened: "On 2 November a customer paid $240 by card for a maintenance plan, with two visits still to come.",
    recorded: "$240 as two visits the business still owes, not as income until the visits are done. Until the card company pays it out, the $240 is counted as money on its way.",
  },
  9: {
    happened: "On 18 November, after a complaint, the owner agreed to take $150 off a customer's bill. The part of the bill being reduced had no sales tax.",
    recorded: "$150 less owed by the customer, through a correction linked to their bill, and $150 as a reduction of sales, not as a business expense. It carries no sales tax, as that part of the bill had none.",
  },
  10: {
    happened: "On 23 November a technician went back to an earlier job to replace a failed part for free: a $42 part from stock and 2 hours of work.",
    recorded: "The $42 part moved out of stock into warranty costs on the original job, in November. The 2 hours go to warranty labor on the same job when payroll is recorded.",
  },
  11: {
    happened: "On 1 November $1,260 of materials, tax included, was bought at a supply house on the business card. The receipt is marked with a job number.",
    recorded: "The full $1,260, tax included, as materials for that job, and $1,260 owed on the business card.",
  },
  14: {
    happened: "On 12 November a supplier sent a $2,340 bill, dated that day, for ductwork for a commercial job.",
    recorded: "$2,340 as a cost of that job and $2,340 owed to the supplier, entered once, on the bill's date. Paying it later only settles what is owed; it is never a second cost.",
  },
  16: {
    happened: "In the payroll week to 20 November a technician earned $1,120 before deductions, 40 hours at $28: 32 hours on one job, 6 on another and 2 in the shop.",
    recorded: "The $1,120 of wages payroll already recorded, shared out by the timesheet: $896 to the first job, $168 to the second and $56 to shop time with no job. The parts add up to the wages exactly.",
  },
  18: {
    happened: "On 5 November a $15.99 streaming subscription was charged to the business card. The owner had already listed that service as personal.",
    recorded: "$15.99 as the owner's personal spending, not a business cost, and $15.99 owed on the business card. It counts in the month's total of personal charges.",
  },
  19: {
    happened: "On 17 November the owner paid a $96 permit fee for a job with a personal card and handed in the receipt.",
    recorded: "$96 as a permit cost of that job, and $96 the business owes the owner. Paying the owner back later clears that debt; it is not a second cost, and not the owner's personal spending.",
  },
};

export interface Item { n: number; rule: string; event: string; entry: string; check: string; lines: Line[]; memo?: string; happened: string; recorded: string }

/** The ten items, in the rulebook's order. What the AI recorded is always the rulebook's own entry. */
export const ITEMS: Item[] = EXAMPLES.filter((e) => PLAIN[e.n]).map((e) => {
  const entry = e.options[e.right]!;
  return { n: e.n, rule: e.rule, event: e.event, entry: e.entry, check: e.check, lines: entry.lines, memo: entry.memo, ...PLAIN[e.n]! };
});

export type Verdict = "approve" | "send" | "unsure";
export const VERDICTS: Record<Verdict, string> = { approve: "Approve", send: "Send back", unsure: "Not sure" };
export const REASONS = ["Wrong account", "Wrong amount or date", "Needs more evidence", "The rule itself is wrong", "Something else"];
export const ROLES = ["Accountant", "Bookkeeper", "Business owner", "Something else"];

export interface Answer { verdict: Verdict; reason?: string; note?: string }
export type Answers = Record<number, Answer>;

/** One of the page's three verdicts, never a name every object has, such as "toString". */
export const isVerdict = (v: unknown): v is Verdict => typeof v === "string" && Object.hasOwn(VERDICTS, v);

/** An answer counts once it has a verdict; a send back also needs one of the page's reasons. */
export function complete(a: Answer | undefined): boolean {
  if (!a || !isVerdict(a.verdict)) return false;
  return a.verdict !== "send" || REASONS.includes(a.reason ?? "");
}

/** What a browser kept, checked before use: only this page's items, verdicts and reasons, and notes as written. */
export function cleanAnswers(raw: unknown): Answers {
  const out: Answers = {};
  if (!raw || typeof raw !== "object") return out;
  for (const item of ITEMS) {
    const a = (raw as Record<number, unknown>)[item.n] as Record<string, unknown> | undefined;
    if (!a || typeof a !== "object" || !isVerdict(a.verdict)) continue;
    const kept: Answer = { verdict: a.verdict };
    if (a.verdict === "send" && typeof a.reason === "string" && REASONS.includes(a.reason)) kept.reason = a.reason;
    if (typeof a.note === "string" && a.note.trim()) kept.note = a.note.slice(0, 400);
    out[item.n] = kept;
  }
  return out;
}

export function tally(answers: Answers): Record<Verdict | "open", number> {
  const out = { approve: 0, send: 0, unsure: 0, open: 0 };
  for (const item of ITEMS) {
    const a = answers[item.n];
    if (complete(a)) out[a!.verdict] += 1; else out.open += 1;
  }
  return out;
}

/** A reader's note: trimmed, on one line, at most 400 characters. */
export const cleanNote = (s: string): string => s.replace(/\s+/g, " ").trim().slice(0, 400);

/** The plain text a reader copies to send. It asks for no name; a role is kept only if the page offers it. */
export function answerText(answers: Answers, role?: string): string {
  const t = tally(answers);
  const lines = ["Would you approve it? My answers on Ledger Desk's draft Rulebook v1 (ten worked examples, a made-up heating firm)"];
  if (role && ROLES.includes(role)) lines.push(`I am: ${role}`);
  lines.push(`Approved ${t.approve}, sent back ${t.send}, not sure ${t.unsure}, not answered ${t.open}.`, "");
  for (const item of ITEMS) {
    const a = answers[item.n];
    if (!complete(a)) { lines.push(`${item.n}. ${item.rule}: not answered`); continue; }
    const note = cleanNote(a!.note ?? "");
    lines.push(`${item.n}. ${item.rule}: ${VERDICTS[a!.verdict]}${a!.verdict === "send" ? ` (${a!.reason})` : ""}${note ? `. Note: ${note}` : ""}`);
  }
  lines.push("", "One reader's view of a draft: these answers approve nothing.");
  return lines.join("\n");
}
