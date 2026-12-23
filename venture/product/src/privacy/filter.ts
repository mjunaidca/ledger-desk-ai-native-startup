// The only place that calls the privacy filter (privacy-filter/, its own small service). It says what it found or throws:
// a filter that is missing, late, broken or answering nonsense is never read as "nothing found".
import { z } from "zod";
import type { Span } from "./mask";

/** The filter's own limit on one text (privacy-filter/src/contract.ts). A longer one is refused, never cut. */
export const MAX_CHARS = 20_000;
/**
 * How long a text may wait: for its turn, for a sleeping filter to wake, and for its own length. The filter takes one text
 * at a time, about two seconds each, so 15 seconds refused 4 of 10 questions asked at one moment (step 35's load test).
 * A phone message still waits 15: its work runs after our answer to the phone company, where Cloudflare stops it after 30
 * seconds, and the person would hear nothing at all.
 */
const waitMs = (text: string, phone: boolean) => (phone ? 15_000 : 40_000) + 20 * text.length;

const Answer = z.strictObject({
  spans: z.array(z.object({
    label: z.enum(["account_number", "private_address", "private_date", "private_email", "private_person", "private_phone", "private_url", "secret"]),
    start: z.number().int().min(0),
    end: z.number().int().min(1),
    score: z.number(),
  })),
});
export type Detect = (text: string) => Promise<Span[]>;
interface Reached { fetch(url: string, init: RequestInit): Promise<Response> }
export interface FilterEnv {
  PRIVACY_FILTER?: Reached;
  /** One container for every firm, reached by its fixed name. */
  PRIVACY_FILTER_CONTAINER?: { getByName(name: string): Reached };
  PRIVACY_FILTER_URL?: string;
}

/** Only this computer: a text to be checked never travels over the open internet to a filter. */
const onThisComputer = (url: string) => {
  const u = new URL(url);
  if (u.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(u.hostname)) throw new Error("The filter's address must be on this computer.");
  return u.origin;
};

/** Whether any filter is set up here. */
export const hasFilter = (env: FilterEnv) => Boolean(env.PRIVACY_FILTER || env.PRIVACY_FILTER_CONTAINER || env.PRIVACY_FILTER_URL);

export function filterFrom(env: FilterEnv, { phone = false }: { phone?: boolean } = {}): Detect {
  return async (text) => {
    if (text.length > MAX_CHARS) throw new Error("The text is longer than the filter takes.");
    // A redirect is never followed: it could carry the words to another address.
    const init = { method: "POST", redirect: "manual" as const, headers: { "content-type": "application/json" }, body: JSON.stringify({ text, strictness: 0 }), signal: AbortSignal.timeout(Math.min(waitMs(text, phone), 120_000)) };
    const beside = env.PRIVACY_FILTER ?? env.PRIVACY_FILTER_CONTAINER?.getByName("filter");
    const r = beside
      ? await beside.fetch("http://privacy-filter/detect", init)
      : env.PRIVACY_FILTER_URL
        ? await fetch(`${onThisComputer(env.PRIVACY_FILTER_URL)}/detect`, init)
        : undefined;
    if (!r?.ok) {
      await r?.body?.cancel();
      throw new Error("The filter did not answer.");
    }
    const { spans } = Answer.parse(await r.json());
    if (spans.some((s) => s.end <= s.start || s.end > text.length)) throw new Error("The filter answered for a different text.");
    return spans;
  };
}

// Assumed by Claude:
// - Forty seconds covers about 18 texts in line, or one start from sleep (about 35 to 45 seconds were seen, so a slow start is still refused, and the person is asked to send the text again).
// - A person would rather wait half a minute for an answer than be told to ask again.
