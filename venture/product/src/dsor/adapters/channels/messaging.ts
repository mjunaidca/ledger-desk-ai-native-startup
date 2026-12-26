// The real WhatsApp, Telegram, R2 and speech-to-text adapters (step 20, stage 8), behind the ports
// src/channels/handle.ts uses. They live under src/dsor/adapters/ by the founder's pick E (14 December
// 2026, 03:25 UTC), so architecture rule B3 stays as written: only adapters call a vendor's API.
// They are message channels, not the door to a client's books; nothing here reads or writes the books. `fetch` is passed in, so the tests check every call without a network.
// Tokens go only in a header (WhatsApp) or in Telegram's own URL path, and never into an error message.
// Platform facts read on 14 December 2026 are listed at the top of test/channels/adapters.test.ts.

export const MEDIA_LIMIT = 20 * 1024 * 1024;
type Fetch = typeof fetch;
type Media = { bytes: Uint8Array; mimeType: string };

export interface WhatsAppConfig {
  token: string;
  phoneNumberId: string;
  /** The Graph API version, a setting (WHATSAPP_GRAPH_VERSION), such as "v27.0". */
  version: string;
  fetch: Fetch;
}
export interface TelegramConfig {
  token: string;
  fetch: Fetch;
}

const GRAPH = "https://graph.facebook.com";
const TELEGRAM = "https://api.telegram.org";
/** Where Meta serves media from. Only these get the token. */
const META_HOSTS = ["fbsbx.com", "whatsapp.net", "facebook.com"];

/** Cloudflare's fetch refuses to run as a method (`c.fetch(...)`): taken out of the settings object first, it runs. */
const unbound = (f: Fetch): Fetch => (input, init) => f(input, init);

const tooLarge = () => new Error("The file is too large to keep (20 MB at most).");

/** Reads a body, refusing it as soon as it passes the limit, whatever its header said. */
async function readCapped(res: Response): Promise<Uint8Array> {
  if (!res.body) return new Uint8Array(await res.arrayBuffer());
  const reader = res.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MEDIA_LIMIT) {
      await reader.cancel().catch(() => undefined);
      throw tooLarge();
    }
    parts.push(value);
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const p of parts) (out.set(p, at), (at += p.byteLength));
  return out;
}
async function sha256hex(bytes: Uint8Array): Promise<string> {
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
/** An error that names the platform and status only. */
const failed = (what: string, status: number, detail = "") => new Error(`${what} failed with status ${status}${detail ? `: ${detail.slice(0, 200)}` : ""}.`);

export function whatsappSend(c: WhatsAppConfig) {
  return async (to: string, text: string): Promise<void> => {
    const res = await unbound(c.fetch)(`${GRAPH}/${encodeURIComponent(c.version)}/${encodeURIComponent(c.phoneNumberId)}/messages`, {
      method: "POST",
      headers: { authorization: `Bearer ${c.token}`, "content-type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", recipient_type: "individual", to, type: "text", text: { body: text.slice(0, 4096) } }),
    });
    if (!res.ok) throw failed("WhatsApp send", res.status);
  };
}

export function whatsappMedia(c: WhatsAppConfig) {
  return async (mediaId: string): Promise<Media> => {
    if (!/^[A-Za-z0-9._-]{1,128}$/.test(mediaId)) throw new Error("That media ID is not one WhatsApp gives.");
    const auth = { authorization: `Bearer ${c.token}` };
    const info = await unbound(c.fetch)(`${GRAPH}/${encodeURIComponent(c.version)}/${mediaId}?phone_number_id=${encodeURIComponent(c.phoneNumberId)}`, { headers: auth });
    if (!info.ok) throw failed("WhatsApp media lookup", info.status);
    const m = (await info.json()) as { url?: unknown; mime_type?: unknown; sha256?: unknown; file_size?: unknown };
    let where: URL;
    try {
      where = new URL(String(m.url));
    } catch {
      throw new Error("WhatsApp gave no download address.");
    }
    const meta = where.protocol === "https:" && META_HOSTS.some((h) => where.hostname === h || where.hostname.endsWith(`.${h}`));
    if (!meta) throw new Error("WhatsApp's download address is not one of Meta's, so the token was not sent to it.");
    if (typeof m.file_size === "number" && m.file_size > MEDIA_LIMIT) throw tooLarge();
    const file = await unbound(c.fetch)(where.toString(), { headers: auth });
    if (!file.ok) throw failed("WhatsApp media download", file.status);
    const bytes = await readCapped(file);
    if (typeof m.sha256 === "string" && m.sha256 !== "" && m.sha256.toLowerCase() !== (await sha256hex(bytes))) throw new Error("The downloaded file does not match WhatsApp's fingerprint for it.");
    return { bytes, mimeType: typeof m.mime_type === "string" ? m.mime_type : "" };
  };
}

async function telegramCall(c: TelegramConfig, method: string, body: unknown): Promise<unknown> {
  const res = await unbound(c.fetch)(`${TELEGRAM}/bot${c.token}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const out = (await res.json().catch(() => ({}))) as { ok?: boolean; result?: unknown; description?: unknown };
  if (!res.ok || out.ok !== true) throw failed(`Telegram ${method}`, res.status, typeof out.description === "string" ? out.description : "");
  return out.result;
}

export function telegramSend(c: TelegramConfig) {
  return async (chatId: string, text: string): Promise<void> => {
    await telegramCall(c, "sendMessage", { chat_id: chatId, text: text.slice(0, 4096) });
  };
}

/**
 * Points the bot at this Worker (step 20, 14 December 2026): run from Cloudflare because the founder's network
 * cannot reach Telegram. The address and secret come from this Worker's own settings, never from a request.
 * Returns what Telegram says, without the token.
 */
export function telegramConnect(c: TelegramConfig) {
  return async (url: string, secret: string): Promise<{ bot: string; url: string; pending: number; lastError: string | null }> => {
    await telegramCall(c, "setWebhook", { url, secret_token: secret, allowed_updates: ["message"], drop_pending_updates: true });
    const info = (await telegramCall(c, "getWebhookInfo", {})) as { url?: unknown; pending_update_count?: unknown; last_error_message?: unknown };
    const me = (await telegramCall(c, "getMe", {})) as { username?: unknown };
    return { bot: String(me.username ?? ""), url: String(info.url ?? ""), pending: Number(info.pending_update_count ?? 0), lastError: typeof info.last_error_message === "string" ? info.last_error_message : null };
  };
}

export function telegramMedia(c: TelegramConfig) {
  return async (fileId: string): Promise<Media> => {
    const f = (await telegramCall(c, "getFile", { file_id: fileId })) as { file_path?: unknown; file_size?: unknown };
    const path = typeof f.file_path === "string" ? f.file_path : "";
    if (!/^[A-Za-z0-9_-]+(\/[A-Za-z0-9_.-]+)*$/.test(path) || path.split("/").some((p) => p === "." || p === "..")) throw new Error("Telegram gave a file path that is not a plain one.");
    if (typeof f.file_size === "number" && f.file_size > MEDIA_LIMIT) throw tooLarge();
    const res = await unbound(c.fetch)(`${TELEGRAM}/file/bot${c.token}/${path}`);
    if (!res.ok) throw failed("Telegram file download", res.status);
    // Telegram may not keep a file's type; the handler uses the type the message gave.
    return { bytes: await readCapped(res), mimeType: "" };
  };
}

/** Keeps a file under its key once. The key holds the file's fingerprint, so a second put would be the same file. */
export function r2Keep(bucket: Pick<R2Bucket, "head" | "put">) {
  return async (key: string, bytes: Uint8Array, mimeType: string): Promise<void> => {
    if (await bucket.head(key)) return;
    await bucket.put(key, bytes, { httpMetadata: { contentType: mimeType } });
  };
}

export const WHISPER = "@cf/openai/whisper-large-v3-turbo";
export function whisperTranscribe(ai: Ai, options?: AiOptions) {
  return async (bytes: Uint8Array, _mimeType: string): Promise<string> => {
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    const out = (await (ai as unknown as { run(m: string, i: { audio: string }, o?: AiOptions): Promise<{ text?: unknown }> }).run(WHISPER, { audio: btoa(bin) }, options)) as { text?: unknown };
    return typeof out.text === "string" ? out.text.trim() : "";
  };
}

// Assumed by Claude:
// - Meta serves media only from hosts ending in fbsbx.com, whatsapp.net or facebook.com; Meta's page does not list them.
// - A key under evidence/ always holds the same bytes (it ends in their fingerprint), so the race between head and put cannot change a kept file. A voice note's words (<key>.txt) come from one transcription; a second, racing message would write the same words or nothing.
// - Workers AI's Whisper accepts the audio formats WhatsApp and Telegram send (OGG/Opus); not run against Workers AI yet.
