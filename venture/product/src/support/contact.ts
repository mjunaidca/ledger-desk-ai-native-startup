// Step 40: the contact form on the public support page. A stranger sends it without signing in, so it asks no model,
// touches no firm's data and does only one thing: keeps the message in our private bucket for the founder to read
// (scripts/support-inbox.mjs). Each day has a fixed number of places, taken one by one, so nobody can fill the store.
// The bucket's own rule deletes messages after KEPT_DAYS days (docs/deploy.md).
import { type Marks, marksIn, READ_UP_TO } from "./read-mark";

export const CONTACT_PATH = "/contact";
export const PLACES_A_DAY = 50;
export const KEPT_DAYS = 90;
const MOST = { reply: 200, firm: 200, message: 4000 };
const MOST_BYTES = 20_000;
const DAY = 24 * 60 * 60_000;

export const contactKey = (day: string, n: number) => `support/${day}/${String(n).padStart(2, "0")}.json`;
type Store = Pick<R2Bucket, "get" | "put">;
type Sent = Record<"reply" | "firm" | "message", string>;
/** Takes the first free place of a day that is over, so that no message can come after it there. It holds no message. */
const CLOSED = JSON.stringify({ closed: true });
/** What a place holds, or null when that was read and is no JSON. A read that breaks off throws: then nobody knows what is there. */
const held = async (place: R2ObjectBody): Promise<unknown> => {
  const text = await place.text();
  try { return JSON.parse(text) as unknown; } catch { return null; }
};

/**
 * Puts `text` in the day's first free place, unless a place before it already holds this message. Places are taken in order
 * and never given back, and a place that was taken meanwhile is read before the next one is tried. So of the same message sent twice, at
 * the same moment too, the second always meets the first.
 */
async function putOnce(store: Store, at: number, text: string, sent: Sent): Promise<"kept" | "here" | "closed" | "full"> {
  const day = new Date(at).toISOString().slice(0, 10);
  for (let n = 1; n <= PLACES_A_DAY; n++) {
    const key = contactKey(day, n);
    let taken = await store.get(key);
    if (!taken) {
      // Written only if nobody has this place, so two messages at the same moment never overwrite each other.
      if (await store.put(key, text, { onlyIf: new Headers({ "if-none-match": "*" }), httpMetadata: { contentType: "application/json" } })) return "kept";
      taken = await store.get(key);
      if (!taken) throw new Error("A place that is taken could not be read.");
    }
    const was = (await held(taken)) as (Partial<Sent> & { closed?: unknown }) | null;
    if (was?.closed) return "closed";
    if (was?.reply === sent.reply && was.firm === sent.firm && was.message === sent.message) return "here";
  }
  return "full";
}

/** What the founder has marked as read. When nobody has said so, or the store is down, nothing counts as read. */
export const markedRead = async (store: Pick<R2Bucket, "get"> | undefined, now: number): Promise<Marks> =>
  marksIn((await store?.get(READ_UP_TO).then((o) => o?.text()).catch(() => undefined)) ?? "", now);

/** One message as our support worker may see it: when it came and what it says. Never who sent it, or their firm. */
export interface Said { at: string; message: string }
export type ReadMessage = (day: string, n: number) => Promise<Said | "unreadable" | null>;
/** The one way for the support worker to read a message. The rest of what was kept stays in here. */
export const messagesIn = (store: Pick<R2Bucket, "get">): ReadMessage => async (day, n) => {
  const found = await store.get(contactKey(day, n));
  if (!found) return null;
  const kept = (await held(found)) as { at?: unknown; message?: unknown; closed?: unknown } | null;
  if (kept?.closed) return null;
  return typeof kept?.at === "string" && typeof kept.message === "string" ? { at: kept.at, message: kept.message } : "unreadable";
};

const page = (status: number, title: string, words: string) =>
  new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | Ledger Desk</title><link rel="stylesheet" href="/public-pages.css"></head><body><main><h1>${title}</h1><p>${words}</p><p><a href="/support">Back to support</a></p></main></body></html>`, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'; style-src 'self'; frame-ancestors 'none'" },
  });

/** At most `most` bytes of the body, or null when it is longer. The length header is only what the sender says. */
async function readUpTo(request: Request, most: number): Promise<string | null> {
  const parts: Uint8Array[] = [];
  let size = 0;
  for await (const part of (request.body ?? new Blob([]).stream()) as unknown as AsyncIterable<Uint8Array>) {
    if ((size += part.byteLength) > most) return null;
    parts.push(part);
  }
  return new Blob(parts as unknown as string[]).text();
}

export async function receiveContact(request: Request, store: Store | undefined, now = Date.now()): Promise<Response> {
  const url = new URL(request.url);
  if (request.method !== "POST") return new Response(null, { status: 303, headers: { location: "/support" } });
  if (request.headers.get("origin") !== url.origin) return page(403, "Not sent", "Please use the form on our support page. Nothing was kept.");
  const body = await readUpTo(request, MOST_BYTES);
  if (body === null) return page(413, "Too long", "Please keep it under 4,000 characters. Nothing was kept.");
  const said = new URLSearchParams(body);
  const field = (name: string) => (said.get(name) ?? "").trim();
  // People never see this field. A program that fills in every field gives itself away, and is told nothing useful.
  if (field("website")) return page(400, "Not sent", "Please leave the hidden field empty. Nothing was kept.");
  const message = { reply: field("reply"), firm: field("firm"), message: field("message") };
  if (!message.reply || !message.message) return page(400, "Something is missing", "Please fill in how to reach you and your message. Nothing was kept.");
  for (const k of ["reply", "firm", "message"] as const) if (message[k].length > MOST[k]) return page(413, "Too long", `Please keep the message under ${MOST.message} characters and the other boxes under ${MOST.reply}. Nothing was kept.`);
  if (!store) return page(503, "Not sent", "We can't take messages right now. Nothing was kept. Please try again later.");
  const text = JSON.stringify({ at: new Date(now).toISOString(), ...message });
  try {
    // Yesterday is looked through and closed first, so a message sent again after midnight, or on both sides of it at once, meets itself there.
    let how = await putOnce(store, now - DAY, CLOSED, message);
    if (how !== "here") how = await putOnce(store, now, text, message);
    // Somebody whose clock was past midnight closed our day just now: it goes to the next one.
    if (how === "closed") how = await putOnce(store, now + DAY, text, message);
    if (how === "kept" || how === "here") return page(200, "Thank you", "We have your message, and a person will read it. If you wrote before and the same trouble is back, please say so in new words: the same words sent again soon after count as one message.");
  } catch (e) {
    console.error("contact form: the message could not be kept", e instanceof Error ? e.name : "unknown");
    return page(503, "We are not sure it arrived", "Something went wrong while keeping your message. Please send the same message again in a few minutes. If the first one did arrive, we keep it only once.");
  }
  return page(429, "Not sent", "We can't take any more messages right now. Nothing was kept. Please try again tomorrow.");
}

// Assumed by Claude:
// - The same message is the same reply address, firm and words, letter for letter. It counts once on its own day and the next
//   (UTC); after that it is a new message, because the trouble may be back.
//   A message that went to the next day because its own was closed counts from there, so for one day more.
// - 50 messages a day is plenty while we have no customers. Someone could fill a day's places on purpose; the page then takes no more.
// - What is typed isn't checked for private details: the page asks people not to send them.
