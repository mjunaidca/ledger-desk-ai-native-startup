// Step 37: the paid check. It is asked in the one place every new month starts (src/month/start.ts), so a person, an
// AI app, a firm's own software and the schedule all meet it. Reading, and finishing a month already started, never do.
import { SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID } from "../sample/template";
import type { BillingAnswer } from "./rules";
import type { BillingStore } from "./store";

export async function billingGate(
  d: { on: boolean; store: Pick<BillingStore, "standing" | "takeFreeStart">; now(): Date },
  key: { firmId: string; clientId: string; month: string },
  /** "start": the month starts right after a yes, so the free start is taken. "ask": only to know. */
  why: "start" | "ask" = "start",
): Promise<BillingAnswer> {
  if (!d.on || key.clientId === SAMPLE_CLIENT_ID || key.clientId === SAMPLE_WORK_CLIENT_ID) return { ok: true };
  const s = await d.store.standing(key.firmId, key.clientId, key.month, d.now().toISOString());
  if (s.thisStarted) return { ok: true };
  if (s.late) return { ok: false, reason: "unpaid" };
  if (s.plan) return { ok: true };
  const free = !s.anyStarted && (why === "ask" || (await d.store.takeFreeStart(key.firmId, key.clientId, key.month)));
  return free ? { ok: true } : { ok: false, reason: "needs_plan" };
}

/** The same words in the chat, an AI app, the API and the screens. */
export const NOT_PAID: Record<"unpaid" | "needs_plan", string> = {
  unpaid: "A bill is more than 14 days past its due date, so no new month starts. Everything can still be read, and months already started can be finished and signed. The firm's owner pays on Ledger Desk's billing page, never in a chat.",
  needs_plan: "The firm's free client month is taken, so the next one starts once the firm's owner agrees to the price on Ledger Desk's billing page. Nothing is paid in a chat.",
};
export const billingPage = (origin: string, firm: string) => `${origin}/billing?${new URLSearchParams({ firm })}`;

// Assumed by Claude:
// - A free start stays with its client month even when that start then fails, so the firm tries that same month again.
