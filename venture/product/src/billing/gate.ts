// Step 37: the paid check. It is asked in the one place every new month starts (src/month/start.ts), so a person, an
// AI app, a firm's own software and the schedule all meet it. Reading, and finishing a month already started, never do.
// Step 40: drafting an entry for a month that never started meets it too (src/month/coordinator.ts, takesEntries).
import { SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID } from "../sample/template";
import type { BillingAnswer } from "./rules";
import type { BillingStore } from "./store";

export async function billingGate(
  d: { on: boolean; store: Pick<BillingStore, "standing" | "takeFreeStart">; now(): Date },
  key: { firmId: string; clientId: string; month: string },
  /** "start": the month starts right after a yes, so the free start is taken. "ask": only to know. "draft": an entry before the month starts, which the free month doesn't cover. */
  why: "start" | "ask" | "draft" = "start",
  /** Whether a bill can be made at all. Asked only for a month that would be new, and before the free start is taken. */
  canBill: () => Promise<boolean> = async () => true,
): Promise<BillingAnswer> {
  if (!d.on || key.clientId === SAMPLE_CLIENT_ID || key.clientId === SAMPLE_WORK_CLIENT_ID) return { ok: true };
  const s = await d.store.standing(key.firmId, key.clientId, key.month, d.now().toISOString());
  if (s.thisStarted) return { ok: true };
  if (s.late) return { ok: false, reason: "unpaid" };
  if (!(await canBill())) return { ok: false, reason: "cannot_bill" };
  if (s.plan) return { ok: true };
  const free = why !== "draft" && !s.anyStarted && (why === "ask" || (await d.store.takeFreeStart(key.firmId, key.clientId, key.month)));
  return free ? { ok: true } : { ok: false, reason: "needs_plan" };
}

/** The same words in the chat, an AI app, the API and the screens. */
export const NOT_PAID: Record<"unpaid" | "needs_plan", string> = {
  unpaid: "A bill is more than 14 days past its due date, so no new month starts. Everything can still be read, and months already started can be finished and signed. The firm's owner pays on Ledger Desk's billing page, never in a chat.",
  needs_plan: "The firm's free client month is taken, so the next one starts once the firm's owner agrees to the price on Ledger Desk's billing page. Nothing is paid in a chat.",
};
/** Our own fault, never the firm's: nobody there can pay it away, so no page is named. */
export const CANNOT_BILL = "Ledger Desk can't make bills right now, so no new month starts. This is a fault on our side, not a bill of yours, and we have to put it right. Everything can still be read, and months already started can be finished and signed.";
/** Step 40: ChatGPT's rules (5.1, read 24 December 2026) let an app say a plan doesn't cover something, but not send the person to a page that sells. No price, page or address here. */
export const NOT_IN_PLAN = "This firm's plan does not cover a new month right now, so it did not start. Everything can still be read, and months already started can be finished and signed. The firm's owner can look at the plan in Ledger Desk.";
/** Step 40: the same check for an entry in a month that has not started. No address in the words, so they are right in every app. */
export const NOT_RECORDED = "Not recorded: this month has not started. Start the month first; if the firm's plan does not cover it, the start says so. Everything can still be read.";
export const paidEntries = (bill: BillingAnswer): { ok: true } | { ok: false; say: string } => (bill.ok ? { ok: true } : { ok: false, say: NOT_RECORDED });
export const billingPage = (origin: string, firm: string) => `${origin}/billing?${new URLSearchParams({ firm })}`;

// Assumed by Claude:
// - A free start stays with its client month even when that start then fails, so the firm tries that same month again.
