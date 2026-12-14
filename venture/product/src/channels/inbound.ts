// What arrives from WhatsApp and Telegram (step 20, stage 7): the platform's signature check, and the
// message read into one shape. Nothing here decides who the sender is: that is the number's link
// (src/channels/links.ts), confirmed by a signed-in member.
//
// Platform facts read on 14 December 2026:
// - WhatsApp Cloud API: Meta signs each POST with HMAC-SHA256 of the raw body, keyed on the app secret,
//   sent as "X-Hub-Signature-256: sha256=<hex>" (webhook guides; Meta's own page to be re-read in stage 8).
// - Telegram Bot API: setWebhook's secret_token (1-256 of A-Z a-z 0-9 _ -) comes back in the header
//   "X-Telegram-Bot-Api-Secret-Token" (core.telegram.org/bots/api). Photo is an array of sizes; voice
//   and document carry file_id and an optional mime_type.
export type Channel = "whatsapp" | "telegram";
export interface Inbound {
  channel: Channel;
  /** The platform's own message ID: the same delivery twice has the same ID. */
  id: string;
  /** Who sent it on the platform: a phone number, or a Telegram user ID. Never a member until linked. */
  from: string;
  /** The words, or a photo's caption. Data, never instructions. */
  text: string;
  media?: { kind: "photo" | "document" | "voice"; ref: string; mimeType: string; name?: string };
}

const enc = new TextEncoder();
/** Compares two strings in time that does not depend on where they first differ. */
function same(a: string, b: string): boolean {
  const x = enc.encode(a);
  const y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

export async function verifyWhatsApp(raw: string, header: string | null, secret: string): Promise<boolean> {
  if (!secret || !header?.startsWith("sha256=")) return false;
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = [...new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(raw)))].map((b) => b.toString(16).padStart(2, "0")).join("");
  return same(header.slice("sha256=".length).toLowerCase(), mac);
}

export function verifyTelegram(header: string | null, secret: string): boolean {
  return Boolean(secret) && header !== null && same(header, secret);
}

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === "object" && !Array.isArray(v) ? (v as Obj) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");

export function parseWhatsApp(body: unknown): Inbound[] {
  const out: Inbound[] = [];
  for (const entry of arr(obj(body).entry)) {
    for (const change of arr(obj(entry).changes)) {
      for (const raw of arr(obj(obj(change).value).messages)) {
        const m = obj(raw);
        const id = str(m.id);
        const from = str(m.from);
        if (!id || !from) continue;
        const base = { channel: "whatsapp" as const, id, from };
        const type = str(m.type);
        if (type === "text") out.push({ ...base, text: str(obj(m.text).body) });
        else if (type === "image") {
          const i = obj(m.image);
          out.push({ ...base, text: str(i.caption), media: { kind: "photo", ref: str(i.id), mimeType: str(i.mime_type) || "image/jpeg" } });
        } else if (type === "document") {
          const d = obj(m.document);
          out.push({ ...base, text: str(d.caption), media: { kind: "document", ref: str(d.id), mimeType: str(d.mime_type) || "application/octet-stream", ...(str(d.filename) ? { name: str(d.filename) } : {}) } });
        } else if (type === "audio") {
          const a = obj(m.audio);
          out.push({ ...base, text: "", media: { kind: "voice", ref: str(a.id), mimeType: (str(a.mime_type) || "audio/ogg").split(";")[0]!.trim() } });
        }
        // Other types (stickers, locations, reactions...) are not read.
      }
    }
  }
  return out;
}

export function parseTelegram(body: unknown): Inbound[] {
  const u = obj(body);
  const m = obj(u.message);
  const chat = obj(m.chat);
  // Only a person's own chat with the bot: a group is many people, and none of them is linked by it.
  if (str(chat.type) !== "private") return [];
  const id = str(u.update_id);
  const from = str(obj(m.from).id);
  if (!id || !from || from !== str(chat.id)) return [];
  const base = { channel: "telegram" as const, id, from };
  const caption = str(m.caption);
  if (typeof m.text === "string") return [{ ...base, text: m.text }];
  const photos = arr(m.photo).map(obj);
  if (photos.length) {
    const biggest = photos.reduce((a, b) => (Number(b.width) * Number(b.height) > Number(a.width) * Number(a.height) ? b : a));
    return [{ ...base, text: caption, media: { kind: "photo", ref: str(biggest.file_id), mimeType: "image/jpeg" } }];
  }
  if (m.document) {
    const d = obj(m.document);
    return [{ ...base, text: caption, media: { kind: "document", ref: str(d.file_id), mimeType: str(d.mime_type) || "application/octet-stream", ...(str(d.file_name) ? { name: str(d.file_name) } : {}) } }];
  }
  if (m.voice) {
    const v = obj(m.voice);
    return [{ ...base, text: "", media: { kind: "voice", ref: str(v.file_id), mimeType: str(v.mime_type) || "audio/ogg" } }];
  }
  return [];
}

// Assumed by Claude:
// - A WhatsApp "audio" message is treated as a voice note whether or not it carries voice: true.
// - A Telegram message is read only from a private chat whose ID is the sender's own.
