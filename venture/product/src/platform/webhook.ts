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
const POST_MS = 10_000;

export async function closeReadyId(e: Pick<CloseReady, "firmId" | "clientId" | "month">): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(["close.ready", e.firmId, e.clientId, e.month]))));
  return `msg_${[...d.slice(0, 16)].map((b) => b.toString(16).padStart(2, "0")).join("")}`;
}
/** True only when the receiver took it. Anything else is sent again later, with the same ID. */
export async function deliverCloseReady(fetch: (url: string, init: RequestInit) => Promise<Response>, e: CloseReady, now: number): Promise<boolean> {
  const id = await closeReadyId(e);
  const ts = Math.floor(now / 1000);
  const body = JSON.stringify({ type: "close.ready", data: { clientId: e.clientId, month: e.month, link: `/api/v1/months/${encodeURIComponent(e.clientId)}/${e.month}` } });
  try {
    const res = await fetch(e.url, {
      method: "POST",
      headers: { "content-type": "application/json", "webhook-id": id, "webhook-timestamp": String(ts), "webhook-signature": await sign(e.secret, id, ts, body) },
      body,
      redirect: "manual",
      signal: AbortSignal.timeout(POST_MS),
    });
    return res.status >= 200 && res.status < 300;
  } catch {
    return false;
  }
}

/** One address the firm's owner added, with the secret we made for it. Kept in the firm's own coordinator. */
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
}
export interface ReadyStore {
  list(firmId: string): Promise<ReadyHook[]>;
  put(firmId: string, hook: ReadyHook): Promise<void>;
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
 * Posts close.ready for each month signed and handed over since the address last heard, oldest first. The position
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
          if (t.toState === "finished") {
            const msg = await closeReadyId({ firmId, clientId: t.clientId, month: t.month });
            if (!sent.includes(msg)) {
              if (!(await hold())) {
                n.busy += 1;
                more = false;
                break;
              }
              if (!(await deliverCloseReady(d.fetch, { firmId, clientId: t.clientId, month: t.month, url: hook.url, secret: hook.secret }, d.now()))) {
                n.failed += 1;
                more = false;
                break;
              }
              n.posted += 1;
              sent.push(msg);
            }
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
