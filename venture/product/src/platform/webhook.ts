// Step 29: "close.ready", the one message a firm's own software may subscribe to (docs/platform-policy.md section 6).
// Signed the Standard Webhooks way, with the code step 23 already has. The ID comes from the firm, client and month, so
// a message sent again carries the same ID and the receiver drops the repeat.
import { type Position, positionOf, type Transition } from "../mcp/events";
import { sign } from "../mcp/webhooks";

export interface CloseReady {
  firmId: string;
  clientId: string;
  month: string;
  /** The firm's address and signing secret, from its own subscription. */
  url: string;
  secret: string;
}
type Fetch = (url: string, init: RequestInit) => Promise<Response>;
const POST_MS = 10_000;

/**
 * Step 45: tells one client's accountant that a month waits for a signature (docs/platform-policy.md section 6). Its body
 * carries a version: a change that would break a reader gets a new number, and an address keeps the one it was added for.
 */
export const READY_TO_SIGN = "month.ready_to_sign";
export const READY_TO_SIGN_VERSION = 1;
export const MOST_CLIENTS_TOLD = 200;

async function idOf(parts: unknown[]): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(parts))));
  return `msg_${[...d.slice(0, 16)].map((b) => b.toString(16).padStart(2, "0")).join("")}`;
}
export const closeReadyId = (e: Pick<CloseReady, "firmId" | "clientId" | "month">) => idOf(["close.ready", e.firmId, e.clientId, e.month]);
const linkTo = (clientId: string, month: string) => `/api/v1/months/${encodeURIComponent(clientId)}/${month}`;

/** True only when the receiver took it. Anything else is sent again later, with the same ID. */
async function post(fetch: Fetch, to: { url: string; secret: string }, id: string, message: object, now: number): Promise<boolean> {
  const ts = Math.floor(now / 1000);
  const body = JSON.stringify(message);
  try {
    const res = await fetch(to.url, {
      method: "POST",
      headers: { "content-type": "application/json", "webhook-id": id, "webhook-timestamp": String(ts), "webhook-signature": await sign(to.secret, id, ts, body) },
      body,
      redirect: "manual",
      signal: AbortSignal.timeout(POST_MS),
    });
    return res.status >= 200 && res.status < 300;
  } catch {
    return false;
  }
}
export async function deliverCloseReady(fetch: Fetch, e: CloseReady, now: number): Promise<boolean> {
  return post(fetch, e, await closeReadyId(e), { type: "close.ready", data: { clientId: e.clientId, month: e.month, link: linkTo(e.clientId, e.month) } }, now);
}

/** What this address is told about one change, or null when the change is none of its business. */
async function messageFor(hook: ReadyHook, firmId: string, t: Transition): Promise<{ id: string; body: object } | null> {
  const data = { clientId: t.clientId, month: t.month };
  if (!hook.tells) return t.toState === "finished" ? { id: await closeReadyId({ firmId, ...data }), body: { type: "close.ready", data: { ...data, link: linkTo(t.clientId, t.month) } } } : null;
  // Step 45: only the clients the owner named for this address. The firm's other clients are not told of, or hinted at.
  if (!hook.tells.clientIds.includes(t.clientId)) return null;
  if (t.toState !== "waiting_signature") return null;
  // The step is in the ID: a month that waits for a signature a second time needs a person a second time.
  return { id: await idOf([READY_TO_SIGN, firmId, t.clientId, t.month, t.matterId, t.step]), body: { type: READY_TO_SIGN, version: READY_TO_SIGN_VERSION, data: { ...data, at: t.at, link: linkTo(t.clientId, t.month) } } };
}

/** One address the firm's owner added, with the secret we made for it. Kept in the firm's own coordinator. */
/** One address and one event, however the address is written. */
export const addressOf = (h: Pick<ReadyHook, "url" | "tells">) => {
  const url = new URL(h.url);
  url.hash = "";
  return `${h.tells?.event ?? ""} ${url.href}`;
};
export interface ReadyHook {
  id: string;
  url: string;
  secret: string;
  by: string;
  madeAt: string;
  /** Where delivery stands in the firm's month changes. */
  after: Position | null;
  /** Where it began to listen: nothing before this is ever told. */
  start?: Position | null;
  /** The newest messages the receiver took, so a look back over the same changes tells none of them twice. */
  sent?: string[];
  /** Step 45: what it is told and for which clients. Left out for the firm's own address: close.ready, every client. */
  tells?: { event: typeof READY_TO_SIGN; clientIds: string[] };
}
export interface ReadyStore {
  list(firmId: string): Promise<ReadyHook[]>;
  /** False, and nothing kept, when the firm already tells this address of this event: two would each send every message. */
  put(firmId: string, hook: ReadyHook): Promise<boolean>;
  drop(firmId: string, id: string): Promise<void>;
  /** Moves the position only if the address is still there and still where this round found it. */
  advance(firmId: string, id: string, from: Position | null, to: Position, sent: string[]): Promise<boolean>;
  /** One round at a time for each address, as for the AI apps' webhooks (src/mcp/webhooks.ts). */
  claim(firmId: string, id: string, holder: string, now: number, until: number): Promise<boolean>;
  release(firmId: string, id: string, holder: string): Promise<void>;
}
const HOLD_MS = 30_000;
/** Changes read at a time. A full page means there may be more, and the next one is read in the same round. */
export const READY_PAGE = 200;
/**
 * Two months can be saved in another order than their times, so each round looks back this far behind its position. It is
 * far longer than one save takes.
 */
const LOOK_BACK_MS = 10 * 60_000;
const SENT_KEPT = 1000;
const order = (a: Position, b: Position) => Date.parse(a.at) - Date.parse(b.at) || (a.matterId < b.matterId ? -1 : a.matterId > b.matterId ? 1 : a.step - b.step);
function readFrom(hook: ReadyHook): Position | null {
  if (!hook.after) return null;
  const back = { at: new Date(Date.parse(hook.after.at) - LOOK_BACK_MS).toISOString(), matterId: "", step: 0 };
  return hook.start && order(hook.start, back) > 0 ? hook.start : back;
}

/**
 * Posts what each address is told about the months changed since it last heard, oldest first: close.ready for a month
 * signed and handed over, or month.ready_to_sign for a named client's month that waits for a signature. The position
 * moves only past what the receiver took, so a failed post is sent again on the next round with the same ID.
 */
export async function deliverReady(
  firmId: string,
  d: { hooks: ReadyStore; fetch: (url: string, init: RequestInit) => Promise<Response>; now(): number; transitions(after: Position | null): Promise<Transition[]> },
): Promise<{ posted: number; failed: number; busy: number }> {
  const n = { posted: 0, failed: 0, busy: 0 };
  const holder = crypto.randomUUID();
  for (const { id } of await d.hooks.list(firmId)) {
    const hold = () => d.hooks.claim(firmId, id, holder, d.now(), d.now() + HOLD_MS);
    if (!(await hold())) {
      n.busy += 1;
      continue;
    }
    try {
      // Read again now it is ours: another round may have moved or removed it since the list.
      const hook = (await d.hooks.list(firmId)).find((h) => h.id === id);
      if (!hook) continue;
      let after = hook.after;
      const sent = [...(hook.sent ?? [])];
      let read = readFrom(hook);
      for (let more = true; more; ) {
        const page = await d.transitions(read);
        more = page.length >= READY_PAGE;
        for (const t of page) {
          const msg = await messageFor(hook, firmId, t);
          if (msg && !sent.includes(msg.id)) {
            if (!(await hold())) {
              n.busy += 1;
              more = false;
              break;
            }
            // Looked at again before every message: an owner who removed the address hears nothing more there. One that is
            // already on its way at that moment can't be called back.
            if (!(await d.hooks.list(firmId)).some((h) => h.id === id)) {
              more = false;
              break;
            }
            if (!(await post(d.fetch, hook, msg.id, msg.body, d.now()))) {
              n.failed += 1;
              more = false;
              break;
            }
            n.posted += 1;
            sent.push(msg.id);
          }
          read = positionOf(t);
          if (!after || order(read, after) > 0) after = read;
        }
      }
      if (after && (after !== hook.after || sent.length !== (hook.sent?.length ?? 0))) await d.hooks.advance(firmId, id, hook.after, after, sent.slice(-SENT_KEPT));
    } finally {
      await d.hooks.release(firmId, id, holder);
    }
  }
  return n;
}

// Assumed by Claude:
// - The firm is not named in the message; the address and secret are the firm's own.
// - "finished" is the case file's state after the signature and the hand-over. A month signed again after a new start
//   would carry the same ID, and is not told a second time.
// - Ten minutes is longer than any save of a month's change takes to finish.
// - A month may be signed before a late "ready to sign" arrives. The message says when it was true, and its link says how
//   the month stands now, so the receiver asks before it acts.
