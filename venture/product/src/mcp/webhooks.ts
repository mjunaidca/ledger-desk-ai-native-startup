// Step 23: Events by webhook, for AI apps that cannot poll (ChatGPT, per the client matrix of 16 December 2026).
// The app gives a callback URL and its own signing secret; we keep the subscription in the firm's coordinator,
// check the endpoint before the first event, and post each event signed in the Standard Webhooks way.
// Read 16 December 2026: ext-events specification (beta), "Webhook-Based Delivery" and "Webhook security".
import type { FirmRole } from "../auth/roles";
import { encodeCursor, type EventArgs, type EventName, forPerson, mayHear, occurrence, type Position, positionOf, type Transition } from "./events";
import { besideUs, plainHost, publicHost } from "../net/public-host";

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
  /** Holds a subscription for one delivery round until a moment, or holds it longer for the same round. False while another round has it. */
  claim(firmId: string, id: string, holder: string, now: number, until: number): Promise<boolean>;
  release(firmId: string, id: string, holder: string): Promise<void>;
}

/**
 * Step 45: the one switch for every webhook we send, to an AI app (this file) and to a firm's own software or an accountant
 * (src/platform/webhook.ts). Anything but "on" is off: nothing is posted and no address is taken. What is kept stays kept,
 * so an address can still be seen and removed.
 */
export const webhooksOn = (env: { WEBHOOKS?: string }) => env.WEBHOOKS === "on";
export const WEBHOOKS_OFF = "Ledger Desk's webhooks are not switched on yet, so this address was not added and nothing will be sent to it.";

/** Ends every subscription made in one person's name (step 24, F-21: they disconnected their AI apps). */
export async function dropHooksOf(hooks: Pick<HookStore, "list" | "drop">, firmId: string, userId: string): Promise<void> {
  for (const h of await hooks.list(firmId)) if (h.userId === userId) await hooks.drop(firmId, h.id);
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
 * private network, is refused, so a subscription cannot make us call something inside a network. So is any name
 * beside ours (step 24, F-12). What a public name points at is not known here: the endpoint must also echo a challenge.
 */
export function validUrl(u: unknown, own: string): u is string {
  if (typeof u !== "string" || u.length > 2000) return false;
  let url: URL;
  try {
    url = new URL(u);
  } catch {
    return false;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return false;
  // Endings kept for examples and tests never name a real receiver.
  if (/\.(test|example|invalid)$/.test(plainHost(url.hostname))) return false;
  return publicHost(url.hostname) && !besideUs(url.hostname, own);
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

/** A receiver that does not answer in this time is tried again later. */
const POST_MS = 10_000;
/** Longer than one post, so a round that is still running keeps its hold; one that died loses it. */
const HOLD_MS = 30_000;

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
      signal: AbortSignal.timeout(POST_MS),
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
  /** The person's roles and clients, read from our records now. Null: no longer in the firm. */
  person(userId: string): Promise<{ roles: FirmRole[]; clients: string[] } | null>;
}

/**
 * Posts each live subscription its new events, in order, and moves its position only past what was accepted.
 * A person who left the firm, or lost the role, ends their subscriptions: each is told, then removed.
 * Run again after a failure, it posts the unaccepted events again with the same webhook-id, so the app drops repeats.
 */
export async function deliverHooks(firmId: string, d: DeliverDeps): Promise<{ posted: number; failed: number; ended: number; busy: number }> {
  const n = { posted: 0, failed: 0, ended: 0, busy: 0 };
  const holder = crypto.randomUUID();
  for (const { id, verified } of await d.hooks.list(firmId)) {
    if (!verified) continue;
    // Step 24 (F-15): one round at a time for each subscription. The other is tried again, so nothing waits unheard.
    const hold = () => d.hooks.claim(firmId, id, holder, d.now(), d.now() + HOLD_MS);
    if (!(await hold())) {
      n.busy += 1;
      continue;
    }
    try {
      // Read again now it is ours: another round may have moved or ended it since the list.
      const hook = await d.hooks.get(firmId, id);
      if (hook) await deliverOne(firmId, hook, d, n, hold);
    } finally {
      await d.hooks.release(firmId, id, holder);
    }
  }
  return n;
}

async function deliverOne(firmId: string, hook: Hook, d: DeliverDeps, n: { posted: number; failed: number; ended: number; busy: number }, hold: () => Promise<boolean>): Promise<void> {
  if (hook.refreshBefore <= d.now()) return d.hooks.drop(firmId, hook.id);
  const allowed = async () => {
    const who = await d.person(hook.userId);
    return who && mayHear(hook.name, who.roles) ? who : null;
  };
  const end = async () => {
    await post(d.fetch, hook, `end_${hook.id}`, { type: "terminated", error: { code: -32003, message: "Forbidden: you may no longer hear this event.", data: { reason: "access_revoked" } } }, d.now());
    await d.hooks.drop(firmId, hook.id);
    n.ended += 1;
  };
  let who = await allowed();
  if (!who) return end();
  const rows = await d.transitions(hook.after);
  const mine = forPerson(hook.name, who.roles, who.clients, hook.args, rows);
  let after = hook.after;
  for (const t of rows) {
    if (mine.includes(t)) {
      if (!(await hold())) {
        n.busy += 1;
        break;
      }
      // A round can take minutes. The person is read again before each post, so one removed meanwhile hears nothing more.
      who = await allowed();
      if (!who) return end();
      if (!forPerson(hook.name, who.roles, who.clients, hook.args, [t]).length) {
        after = positionOf(t);
        continue;
      }
      const o = occurrence(hook.name, t);
      const res = await post(d.fetch, hook, o.eventId, { ...o, cursor: encodeCursor(positionOf(t)) }, d.now());
      if (!res || res.status < 200 || res.status >= 300) {
        n.failed += 1;
        break;
      }
      n.posted += 1;
    }
    after = positionOf(t);
  }
  if (after !== hook.after && after) await d.hooks.advance(firmId, hook.id, hook.after, after);
}

/** A position for "from now": the newest transition there is, or none. */
export const startingPoint = (rows: Transition[]): Position | null => (rows.length ? positionOf(rows[rows.length - 1]!) : null);

// Assumed by Claude:
// - Subscriptions live in the firm's coordinator, which already exists: no new Durable Object class, so no remote migration.
// - Each delivery round stops at the first refused post and tries again on the next nudge or scheduled run, so
//   events arrive in order; the specification allows either.
// - A refused or failed endpoint check refuses the subscription; we never post to an endpoint that did not echo.
// - Reading the person again before each post costs one small database read a post, and a round posts few events.
