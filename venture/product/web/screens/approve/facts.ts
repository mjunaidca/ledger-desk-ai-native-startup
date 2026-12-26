// What the approval page says about its entries, worked out from what the server sent (design round 2, 25 December
// 2026). Pure, so the rules run in a test without a browser. It decides nothing: the passkey does, and the server
// checks that by itself (src/approval/page.ts).
import { fromCents, isDecimal, sumCents } from "../../../src/dsor/money";
import type { EntryItem } from "../../../src/needs/view";

/** Where an entry's document opens. */
export const DOCUMENT_PAGE = "/approve/document?";
/** The one link the O key presses: a document, never a button beside it, such as "Reject only this entry" (Codex, 25 December 2026). */
export const DOCUMENT_LINK = `article a[href^="${DOCUMENT_PAGE}"]`;
/** The short name for a vendor whose category changed; the card says the whole sentence. */
export const CATEGORY = "another category last time";

/** What the entry itself shows to be unusual, in a few words. The server's own reasons are among them. */
export function unusual(e: EntryItem): string[] {
  const out = [...e.reasons];
  if (e.duplicateOf && !out.includes("possible duplicate")) out.push("possible duplicate");
  if (e.lastTime) out.push(CATEGORY);
  if (e.documents?.length === 0) out.push("no document");
  if (e.lines.some((l) => l.name === "name not found")) out.push("account name not found");
  return out;
}
/** Entries with something unusual come first; otherwise the month's own order. */
export const inOrder = (entries: readonly EntryItem[]): EntryItem[] => [...entries.filter((e) => unusual(e).length), ...entries.filter((e) => !unusual(e).length)];

/** The entries with something unusual, counted and named in one sentence; empty when there are none. */
export function oddOnes(entries: readonly EntryItem[]): string {
  const odd = entries.map(unusual).filter((u) => u.length);
  return odd.length ? `Look closely at ${odd.length} of them: ${[...new Set(odd.flat())].join(", ")}.` : "";
}

/** True when any entry is not as the reviewer last saw it, or one came or went. The order does not count. */
export function changedSince(before: readonly EntryItem[], now: readonly EntryItem[]): boolean {
  const all = (list: readonly EntryItem[]) => list.map((e) => JSON.stringify(e)).sort().join("\n");
  return all(before) !== all(now);
}

/** Where this vendor was last time, for an entry whose category changed; empty when it did not. */
export const lastTimeSays = (e: EntryItem): string => (e.lastTime ? `Last time this vendor was under ${e.lastTime.accounts.join(" and ")} (${e.lastTime.date}, "${e.lastTime.memo}").` : "");

/** What rejecting does, said before the passkey. It is what the month does (src/month/monthly-close.ts), not a warning. */
export function rejecting(entries: readonly EntryItem[], alone?: { others: number }): string[] {
  if (!entries.length) return [];
  if (alone) return ["Only this entry is rejected. It is not posted, and it cannot be approved afterwards.", alone.others ? `The other ${alone.others === 1 ? "entry is" : `${alone.others} entries are`} not approved by this. You approve ${alone.others === 1 ? "it" : "them"} next, on a new page.` : "No other entry waits in this batch, and the month goes on without it."];
  if (entries[0]!.lane === "exception") return ["Only this entry is rejected. It is not posted, and the month goes on without it."];
  return [
    entries.length === 1 ? "The entry is rejected and is not posted." : `All ${entries.length} entries are rejected together, the right ones too, and none is posted. To reject only a wrong one, go back and use the button on that entry.`,
    "Unless an earlier batch of this month was approved, the month ends here and cannot be started again.",
    "Ledger Desk does not ask why here, so tell the person who prepares this client what was wrong.",
  ];
}

/** An amount as people read it: 12840.5 is 12,840.5. The digits are never changed. */
export const grouped = (amount: string) => amount.replace(/^(-?\d+)/, (whole) => whole.replace(/\B(?=(\d{3})+$)/g, ","));
/** The debits added up, one figure for each currency; empty when an amount cannot be read exactly. */
export function totals(entries: readonly EntryItem[]): string {
  if (entries.some((e) => !isDecimal(e.amount))) return "";
  return [...new Set(entries.map((e) => e.currency))].map((c) => `${grouped(fromCents(sumCents(entries.filter((e) => e.currency === c).map((e) => e.amount))))} ${c}`).join(" and ");
}

const WHY: Record<string, string> = {
  break: "it is tied to a balance that does not agree",
  new_vendor: "the vendor is not on this client's list of known vendors",
  over_limit: "it is over this client's limit for a batch",
  rule_not_batchable: "its rule always needs its own approval",
  possible_duplicate: "it may already be recorded",
  accounting_judgement: "it is the AI's own accounting, so it needs its own decision",
};
const HELD = "Held back because: ";
/** The server's "Held back because" line with its codes in words. A code we do not know is shown as it came. */
export const inWords = (line: string) => (line.startsWith(HELD) ? `${HELD}${line.slice(HELD.length).replace(/\.$/, "").split(", ").map((c) => WHY[c] ?? c).join("; ")}.` : line);

/** What a failed press says. A cancelled passkey never reached the server; a dropped connection may have. */
export function whyFailed(e: { name?: string; message?: string; status?: number }, sent: boolean): string {
  if (e.status !== undefined) return e.message || "Refused.";
  if (sent) return "The connection dropped while your decision was being sent. It may or may not have arrived.";
  if (e.name === "NotAllowedError") return "The passkey was cancelled or took too long. Nothing was sent.";
  return `${e.message || "The passkey did not work."} Nothing was sent.`;
}

// Assumed by Claude:
// - One passkey press approves a whole batch, with no check of each entry first (the founder's choice, 25 December 2026).
// - The reviewer goes on to the other entries on a new page, because the old link named the rejected entry too.
