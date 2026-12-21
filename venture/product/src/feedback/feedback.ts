// Step 26, item 3 of the founder's brief (19 December 2026): the feedback intake. "Columns: firm ID, kind (bug, request,
// praise, confusion), job correlation ID, short description, created at. No names or contact details. Forced row-level
// security. The tenant comes from the sign-in."
//
// What an item is, where it is kept (FeedbackStore, in Postgres: src/feedback/postgres-feedback.ts and schema.sql) and
// the one rule a database cannot keep well: no contact details in the words. The tool that sends one is
// src/tools/feedback.ts; the founder's weekly read is scripts/feedback-week.sh.

export const FEEDBACK_KINDS = ["bug", "request", "praise", "confusion"] as const;
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number];

/** The same shape as usage_jobs.correlation_id (src/usage/schema.sql). */
export const CORRELATION_ID = /^[A-Za-z0-9_.:-]{1,200}$/;
/** The longest description, in characters. The database refuses a longer one too. */
export const DESCRIPTION_MAX = 500;

/** Step 28 (A9): the most items a list returns, so a screen reads a bounded number of rows. */
export const FEEDBACK_LIST_MOST = 200;

export interface FeedbackItem {
  /** Made by the database. */
  id: string;
  /** The firm of the transaction that kept it: the signed-in person's own. */
  firmId: string;
  kind: FeedbackKind;
  correlationId: string | null;
  description: string;
  /** The database's own time, as an ISO string. */
  createdAt: string;
}

export interface FeedbackStore {
  /**
   * One of the firm's jobs (a usage_jobs row), read inside the firm's own wall: its client, or null when the job names
   * none. Null when the firm has no job with that ID, which is also what another firm's job looks like from here.
   */
  job(firmId: string, correlationId: string): Promise<{ clientId: string | null } | null>;
  /** Keeps one item in the firm's name. The firm is the transaction's; the ID and the time are the database's. */
  add(firmId: string, item: { kind: FeedbackKind; correlationId: string | null; description: string }): Promise<{ id: string; createdAt: string }>;
  /** The firm's own items, newest first, at most `most` of them (step 28, A9). Never another firm's. */
  list(firmId: string, most?: number): Promise<FeedbackItem[]>;
}

// ----- contact details -----

// The same pattern as the database's check (src/feedback/schema.sql, feedback_no_email), so whatever the database would
// refuse is refused here first, with a reason.
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/;
/**
 * A run of digits with the marks phone numbers are written with (spaces, dashes, dots, brackets, a leading plus). Never
 * starting or ending inside a word or an ID joined by dashes, so the digits in a UUID, an account code like "R01" or a
 * job ID like "mcp-1234567890" are not read as one.
 */
const NUMBERISH = /(?<![\w-])(?:\+\s?)?\(?\d[\d\s().-]*\d(?![\w-])/g;
/** North American: 555-010-0199, (555) 010-0199, 1-555-010-0199, 5550100199. */
const NANP = /^(?:1[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}$/;
const DATE = /(?<!\d)\d{4}-\d{2}-\d{2}(?!\d)/;

/** True when one run of digits is written the way a phone number is. */
function phoneShaped(run: string): boolean {
  const digits = run.replace(/\D/g, "").length;
  // International, with + or 00 in front: +44 20 7946 0958, +923001234567, 0044 20 7946 0958.
  if (/^(?:\+|00)/.test(run)) return digits >= 8 && digits <= 15;
  if (NANP.test(run)) return true;
  // A national number with its leading 0: 0300 1234567, 020 7946 0958, 07700 900123. Not a date.
  return run.startsWith("0") && digits >= 9 && digits <= 12 && !DATE.test(run);
}

/**
 * "email" or "phone" when the words hold contact details, else null. A run of numbers is also tried a few words at a
 * time, so "on 555 010 0199 2" is still found. Names cannot be found reliably, so the tool's description asks the model
 * to leave them out; nothing here claims to catch them. Seven-digit local numbers with no area code are not caught,
 * because "100-2000" is as often a range of lines.
 */
export function contactIn(text: string): "email" | "phone" | null {
  if (EMAIL.test(text)) return "email";
  for (const m of text.matchAll(NUMBERISH)) {
    const words = m[0].trim().split(/\s+/);
    for (let i = 0; i < words.length; i++) {
      for (let j = i + 1; j <= Math.min(words.length, i + 5); j++) if (phoneShaped(words.slice(i, j).join(" "))) return "phone";
    }
  }
  return null;
}

// ----- the stand-in -----

/**
 * Items kept in memory, for the Workers tests and for a chat with no database bound (the development stand-in). It
 * refuses what the database refuses, so a test cannot pass here and fail there. `jobs` stands for the firms' usage rows.
 */
export function memoryFeedback(o: { jobs?: Array<{ firmId: string; correlationId: string; clientId: string | null }>; now?: () => Date } = {}): FeedbackStore & { all(): FeedbackItem[] } {
  const items: FeedbackItem[] = [];
  const jobs = o.jobs ?? [];
  const now = o.now ?? (() => new Date());
  const copy = (i: FeedbackItem): FeedbackItem => ({ ...i });
  return {
    async job(firmId, correlationId) {
      const j = jobs.find((x) => x.firmId === firmId && x.correlationId === correlationId);
      return j ? { clientId: j.clientId } : null;
    },
    async add(firmId, item) {
      if (!/^[A-Za-z0-9_-]{1,64}$/.test(firmId)) throw new Error("feedback_items: no firm is set for this transaction.");
      if (!(FEEDBACK_KINDS as readonly string[]).includes(item.kind)) throw new Error("feedback_items: violates check constraint on kind.");
      if (item.correlationId !== null && !CORRELATION_ID.test(item.correlationId)) throw new Error("feedback_items: violates check constraint on correlation_id.");
      if ([...item.description].length < 1 || [...item.description].length > DESCRIPTION_MAX || !/\S/.test(item.description)) throw new Error("feedback_items: violates check constraint on description.");
      if (EMAIL.test(item.description)) throw new Error("feedback_items: violates check constraint feedback_no_email.");
      const kept: FeedbackItem = { id: crypto.randomUUID(), firmId, kind: item.kind, correlationId: item.correlationId, description: item.description, createdAt: now().toISOString() };
      items.push(kept);
      return { id: kept.id, createdAt: kept.createdAt };
    },
    async list(firmId, most = FEEDBACK_LIST_MOST) {
      return items.filter((i) => i.firmId === firmId).reverse().slice(0, most).map(copy);
    },
    all: () => items.map(copy),
  };
}

// Assumed by Claude:
// - A phone number is looked for in a few common ways of writing one: with + or 00 in front, North American, or a
//   national number with its leading 0. It is a check for honest mistakes, not a guarantee; a determined person can
//   write one any way they like.
// - An invoice or reference number of exactly ten digits may be taken for a phone number; the person is told why and
//   can send it again without it.
