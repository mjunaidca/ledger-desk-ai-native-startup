// What a month's worker is asked, and how its answer is read (step 20, stage 8j).
// Found by the first live month on staging (14 December 2026, 08:35 UTC): asked "Prepare this month's
// entries." with no client and no month, Claude asked back which ones, and the month went on to the
// signature as if the work were done. Recorded answers could not show this: they answer any sentence.
import type { MonthKey } from "./contract";

/**
 * The words the month's worker gets. Only the client ID and the month go in, and both were checked
 * when the month was started (an ID and YYYY-MM): nothing from a document or a person is put in here.
 */
export const prepareFor = (key: Pick<MonthKey, "clientId" | "month">): string =>
  `Prepare the entries for client ${key.clientId} for the month ${key.month}. Read the books and the documents with your tools, draft what is missing, and say what you drafted.`;

/** Step 29: put before the answer when the worker could not work at all, so the month stops instead of going on unprepared. */
export const NOT_PREPARED = "Not prepared: ";
/** How a stopped month says it to people (work.ts); the health check of step 35 counts these. */
export const NOT_PREPARED_SAY = "The month was not prepared.";
export const ASKED_SAY = "The month's worker asked a question instead of preparing the month";

/**
 * True when the worker ended its answer with a question. Nobody is there to answer it inside a month,
 * so the month stops and shows the question to a person rather than going on as if the work were done.
 */
export const askedInstead = (said: string): boolean => /\?\s*$/.test(said.trim());
