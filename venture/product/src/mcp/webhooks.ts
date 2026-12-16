// Step 23: Events by webhook, for AI apps that cannot poll (ChatGPT, per the client matrix of 16 December 2026).
// The app gives a callback URL and its own signing secret; we keep the subscription in the firm's coordinator,
// check the endpoint before the first event, and post each event signed in the Standard Webhooks way.
// Read 16 December 2026: ext-events specification (beta), "Webhook-Based Delivery" and "Webhook security".
import { encodeCursor, type EventArgs, type EventName, forPerson, mayHear, occurrence, type Position, positionOf, type Transition } from "./events";

export interface Hook {
  /** Derived from who, where, what and the arguments: the same subscription always has the same ID. */
  id: string;
  userId: string;
  url: string;
  name: EventName;
  args: EventArgs;
  secret: string;
  /** Epoch milliseconds. Past it, nothing is posted. */
  refreshBefore: number;
  /** Where delivery stands: every transition at or before it was acknowledged or given up. */
  after: Position | null;
  verified: boolean;
}
export interface HookStore {
  put(firmId: string, hook: Hook): Promise<void>;
  get(firmId: string, id: string): Promise<Hook | null>;
  drop(firmId: string, id: string): Promise<void>;
  list(firmId: string): Promise<Hook[]>;
  /**
   * Moves a subscription's position only if it still exists and is still where this delivery found it.
   * An unsubscribe during a post is not undone, and two deliveries racing cannot move it backwards.
   */
  advance(firmId: string, id: string, from: Position | null, to: Position): Promise<boolean>;
}

/** Grants: the app suggests, we decide. A day at most; ten minutes at least. */
export const MOST_TTL_MS = 24 * 60 * 60 * 1000;
export const LEAST_TTL_MS = 10 * 60 * 1000;
export const grant = (suggested: unknown, now: number) => now + Math.min(MOST_TTL_MS, Math.max(LEAST_TTL_MS, typeof suggested === "number" && suggested > 0 ? suggested : MOST_TTL_MS));

const SECRET = /^whsec_([A-Za-z0-9+/]+={0,2})$/;
function secretBytes(secret: string): Uint8Array | null {
  const m = SECRET.exec(secret);
  if (!m) return null;
  try {
    const raw = Uint8Array.from(atob(m[1]!), (c) => c.charCodeAt(0));
    return raw.length >= 24 && raw.length <= 64 ? raw : null;
  } catch {
    return null;
  }
}
export const validSecret = (s: unknown): s is string => typeof s === "string" && secretBytes(s) !== null;

/**
 * Only a public https address with a name. An address that is a number, or a name for this computer or a
 * private network, is refused, so a subscription cannot make us call something inside a network.
 */
export function validUrl(u: unknown, own: string): u is string {
  if (typeof u !== "string" || u.length > 2000) return false;
  let url: URL;
  try {
    url = new URL(u);
  } catch {
    return false;
  }
  const host = url.hostname.toLowerCase();
  if (url.protocol !== "https:" || url.username || url.password || url.port) return false;
  if (/^[\d.]+$/.test(host) || host.includes(":") || host.startsWith("[")) return false;
  if (host === "localhost" || /\.(localhost|local|internal|lan|home|corp|test|example|invalid)$/.test(host) || !host.includes(".")) return false;
  return host !== new URL(own).hostname;
}

async function sha256(text: string): Promise<string> {
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
/** Canonical JSON: keys sorted, so the same arguments in another order are the same subscription. */
const canonical = (v: unknown): string =>
  Array.isArray(v) ? `[${v.map(canonical).join(",")}]` : v && typeof v === "object" ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical((v as Record<string, unknown>)[k])}`).join(",")}}` : JSON.stringify(v);
export const hookId = async (firmId: string, userId: string, url: string, name: string, args: EventArgs) => `sub_${(await sha256(canonical([firmId, userId, url, name, args]))).slice(0, 24)}`;

/** Standard Webhooks: base64 HMAC-SHA256 over "id.timestamp.body" with the secret's bytes. */
export async function sign(secret: string, id: string, timestamp: number, body: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", secretBytes(secret) as BufferSource, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${id}.${timestamp}.${body}`)));
  return `v1,${btoa(String.fromCharCode(...mac))}`;
}

type Fetch = (url: string, init: RequestInit) => Promise<Response>;
async function post(fetch: Fetch, hook: Hook, messageId: string, body: unknown, now: number): Promise<Response | null> {
  const text = JSON.stringify(body);
  const ts = Math.floor(now / 1000);
  try {
    return await fetch(hook.url, {
      method: "POST",
      headers: { "content-type": "application/json", "webhook-id": messageId, "webhook-timestamp": String(ts), "webhook-signature": await sign(hook.secret, messageId, ts, text), "x-mcp-subscription-id": hook.id },
      body: text,
      redirect: "manual",
    });
  } catch {
    return null;
  }
}

/** Before the first event: the endpoint must echo a fresh challenge, which proves it wants these posts. */
export async function verifyEndpoint(fetch: Fetch, hook: Hook, now: number): Promise<boolean> {
  const challenge = crypto.randomUUID();
  const res = await post(fetch, hook, `verify_${challenge}`, { type: "verification", challenge }, now);
  if (!res || res.status < 200 || res.status >= 300) return false;
  try {
    const got = (await res.json()) as { challenge?: unknown };
    return got.challenge === challenge;
  } catch {
    return false;
  }
}

export interface DeliverDeps {
  hooks: HookStore;
  fetch: Fetch;
  now(): number;
  /** The firm's transitions after a position, oldest first. */
  transitions(after: Position | null): Promise<Transition[]>;
  /** The person's role and clients, read from our records now. Null: no longer in the firm. */
  person(userId: string): Promise<{ role: string; clients: string[] } | null>;
}

/**
 * Posts each live subscription its new events, in order, and moves its position only past what was accepted.
 * A person who left the firm, or lost the role, ends their subscriptions: each is told, then removed.
 * Run again after a failure, it posts the unaccepted events again with the same webhook-id, so the app drops repeats.
 */
export async function deliverHooks(firmId: string, d: DeliverDeps): Promise<{ posted: number; failed: number; ended: number }> {
  let posted = 0;
  let failed = 0;
  let ended = 0;
  for (const hook of await d.hooks.list(firmId)) {
    if (!hook.verified) continue;
    if (hook.refreshBefore <= d.now()) {
      await d.hooks.drop(firmId, hook.id);
      continue;
    }
    const who = await d.person(hook.userId);
    if (!who || !mayHear(hook.name, who.role)) {
      await post(d.fetch, hook, `end_${hook.id}`, { type: "terminated", error: { code: -32003, message: "Forbidden: you may no longer hear this event.", data: { reason: "access_revoked" } } }, d.now());
      await d.hooks.drop(firmId, hook.id);
      ended += 1;
      continue;
    }
    const rows = await d.transitions(hook.after);
    const mine = forPerson(hook.name, who.role, who.clients, hook.args, rows);
    let after = hook.after;
    for (const t of rows) {
      if (mine.includes(t)) {
        const o = occurrence(hook.name, t);
        const res = await post(d.fetch, hook, o.eventId, { ...o, cursor: encodeCursor(positionOf(t)) }, d.now());
        if (!res || res.status < 200 || res.status >= 300) {
          failed += 1;
          break;
        }
        posted += 1;
      }
      after = positionOf(t);
    }
    if (after !== hook.after && after) await d.hooks.advance(firmId, hook.id, hook.after, after);
  }
  return { posted, failed, ended };
}

/** A position for "from now": the newest transition there is, or none. */
export const startingPoint = (rows: Transition[]): Position | null => (rows.length ? positionOf(rows[rows.length - 1]!) : null);

// Assumed by Claude:
// - Subscriptions live in the firm's coordinator, which already exists: no new Durable Object class, so no remote migration.
// - Each delivery round stops at the first refused post and tries again on the next nudge or scheduled run, so
//   events arrive in order; the specification allows either.
// - A refused or failed endpoint check refuses the subscription; we never post to an endpoint that did not echo.
