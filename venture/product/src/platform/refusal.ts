// Why the Claude API refused a call, in words that are safe to log. Its message can repeat a piece of what was sent, and
// that is a client's data. So nothing of the answer is copied unless it is on a list here: the kinds and codes Anthropic
// documents, the openings of the messages we know, a date and the request's number.
// Shapes and words: Anthropic's pages on errors and on rate limits, read 25 December 2026.

const TYPES = ["invalid_request_error", "authentication_error", "billing_error", "permission_error", "not_found_error", "conflict_error", "request_too_large", "rate_limit_error", "api_error", "timeout_error", "overloaded_error"];
const CODES = ["enforced_spend_limit_reached", "ramp_limit_exceeded"];
const OPENINGS = ["You have reached your specified workspace API usage limits", "You have reached your specified API usage limits", "You have reached your API usage limits", "Your credit balance is too low to access the Anthropic API"];
const AGAIN = /You will regain access on (\d{4}-\d{2}-\d{2} at \d{2}:\d{2} UTC)\./;

export interface Refusal { status: number; type: string; message: string; code?: string; request?: string }

interface Said { error?: { type?: unknown; message?: unknown; details?: { error_code?: unknown } | null } | null; request_id?: unknown }
/** Nothing when it is not the API's own answer, such as a page from something in between: its status is all we keep then. */
function parsed(body: string): Said | null {
  try {
    return JSON.parse(body) as Said | null;
  } catch {
    return null;
  }
}
export function whyRefused(status: number, body: string): Refusal {
  const said = parsed(body);
  const { type, message, details } = said?.error ?? {};
  const code = CODES.find((c) => c === details?.error_code);
  const request = typeof said?.request_id === "string" && /^req_[A-Za-z0-9]{10,40}$/.test(said.request_id) ? said.request_id : undefined;
  return { status, type: TYPES.find((t) => t === type) ?? "unknown", message: known(message), ...(code && { code }), ...(request && { request }) };
}
/** Our own copy of a message we know, with the day it ends. Of any other message only its length. */
function known(message: unknown): string {
  if (typeof message !== "string") return "none in the form we know";
  const opening = OPENINGS.find((o) => message.startsWith(o));
  if (!opening) return `not kept: a message we don't know, ${message.length} characters`;
  const until = AGAIN.exec(message)?.[1];
  return `${opening}.${until ? ` You will regain access on ${until}.` : ""}`;
}

/**
 * A refusal that is about our own account with the model's maker, not about this call: asking again in a few minutes
 * can't help, and until 27 December 2026 people were told to do just that. Undefined for every other refusal.
 */
export type AccountFault = { kind: "spent"; until?: string } | { kind: "key" };
export function accountFault(r: Refusal): AccountFault | undefined {
  if (r.code === "enforced_spend_limit_reached" || r.type === "billing_error" || OPENINGS.some((o) => r.message.startsWith(o))) {
    const until = AGAIN.exec(r.message)?.[1];
    return { kind: "spent", ...(until && { until }) };
  }
  return r.type === "authentication_error" || r.type === "permission_error" ? { kind: "key" } : undefined;
}
/** What a person is told: whose fault it is, and when it can work again. `so` is what did not happen because of it. */
export function sayAccountFault(f: AccountFault, so: string): string {
  const what = f.kind === "spent" ? "Ledger Desk's own account with the company that runs its AI model has used up what it may spend" : "The company that runs Ledger Desk's AI model did not accept our key";
  return `${what}, so ${so}. Trying again won't help until we put that right${f.kind === "spent" && f.until ? `, or until ${f.until}` : ""}. It is ours to fix, and has nothing to do with your firm's own budget.`;
}
/** Thrown where the refusal has to travel to the person's answer. */
export class AccountRefused extends Error {
  override name = "AccountRefused";
  constructor(readonly fault: AccountFault, message: string) { super(message); }
}

// Assumed by Claude:
// - The credit balance opening is from memory, not from the two pages. If its real words differ, only its length is logged.
// - With the request's number, the full message can be asked of Anthropic, so an unknown one need not be logged.
// - A prepaid balance that ran out is told as a spent limit: for the person who asked, the two are the same.
