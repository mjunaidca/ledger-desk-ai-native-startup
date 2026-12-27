// Step 20, stage 8: the real WhatsApp, Telegram, R2 and speech-to-text adapters, behind the ports the
// handler already uses. No network: `fetch`, the bucket and the AI binding are stand-ins that record
// each call, so the tests check what would be sent. Written before the adapters. All tokens are made up.
// Platform facts read on 14 December 2026: Meta's media page (GET /<version>/<MEDIA_ID>, URL valid
// 5 minutes, the token is required on the download, response has url, mime_type, sha256, file_size);
// Meta's get-started page (POST /<version>/<PHONE_NUMBER_ID>/messages, messaging_product "whatsapp",
// type "text", text.body); Telegram Bot API (getFile, 20 MB, https://api.telegram.org/file/bot<token>/<file_path>,
// sendMessage chat_id + text); Cloudflare's Whisper tutorial (env.AI.run with { audio: base64 }, result .text).
import { describe, expect, it } from "vitest";
import { NotSent } from "../../src/channels/not-sent";
import { telegramConnect, telegramMedia, telegramSend, whatsappMedia, whatsappSend, whisperTranscribe } from "../../src/dsor/adapters/channels/messaging";

const WA = { token: "test-only-wa-token", phoneNumberId: "pn-1", version: "v27.0" };
const TG = { token: "123:test-only-tg-token" };
type Call = { url: string; method: string; headers: Record<string, string>; body?: string };

function fakeFetch(routes: Record<string, (c: Call) => Response>) {
  const calls: Call[] = [];
  // As strict as Cloudflare's own fetch, which refuses to run as a method of another object ("Illegal invocation",
  // seen on staging, 14 December 2026, 14:24 UTC).
  const f = async function (this: unknown, input: RequestInfo | URL, init?: RequestInit) {
    if (this !== undefined && this !== globalThis) throw new TypeError("Illegal invocation: function called with incorrect `this` reference.");
    const url = String(input instanceof Request ? input.url : input);
    const c: Call = { url, method: init?.method ?? "GET", headers: Object.fromEntries(new Headers(init?.headers).entries()), ...(typeof init?.body === "string" ? { body: init.body } : {}) };
    calls.push(c);
    const hit = Object.entries(routes).find(([prefix]) => url.startsWith(prefix));
    return hit ? hit[1](c) : new Response("not found", { status: 404 });
  };
  return { fetch: f as typeof fetch, calls };
}
const bytes = (s: string) => new TextEncoder().encode(s);
async function sha(b: Uint8Array) {
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].map((x) => x.toString(16).padStart(2, "0")).join("");
}

describe("WhatsApp", () => {
  it("sends a text reply to the number, with the token in the header only", async () => {
    const f = fakeFetch({ "https://graph.facebook.com/v27.0/pn-1/messages": () => Response.json({ messages: [{ id: "wamid.out" }] }) });
    await whatsappSend({ ...WA, fetch: f.fetch })("15550001111", "Hello");
    expect(f.calls).toHaveLength(1);
    expect(f.calls[0]?.method).toBe("POST");
    expect(f.calls[0]?.headers.authorization).toBe("Bearer test-only-wa-token");
    expect(JSON.parse(f.calls[0]?.body ?? "{}")).toEqual({ messaging_product: "whatsapp", recipient_type: "individual", to: "15550001111", type: "text", text: { body: "Hello" } });
    expect(f.calls[0]?.url).not.toContain("test-only-wa-token");
  });

  it("a refused send is an error that does not carry the token", async () => {
    const f = fakeFetch({ "https://graph.facebook.com/": () => new Response("bad", { status: 401 }) });
    const err = await whatsappSend({ ...WA, fetch: f.fetch })("1555", "x").catch((e: Error) => e.message);
    expect(err).toMatch(/401/);
    expect(err).not.toContain("test-only-wa-token");
  });

  it("downloads media in two steps, and checks the file against Meta's own fingerprint", async () => {
    const file = bytes("made-up receipt");
    const right = await sha(file);
    const routes = fakeFetch({
      "https://graph.facebook.com/v27.0/media-1": () => Response.json({ url: "https://lookaside.fbsbx.com/whatsapp_business/attachments/?mid=1", mime_type: "image/jpeg", sha256: right, file_size: file.byteLength, id: "media-1" }),
      "https://lookaside.fbsbx.com/": () => new Response(file),
    });
    const got = await whatsappMedia({ ...WA, fetch: routes.fetch })("media-1");
    expect(new TextDecoder().decode(got.bytes)).toBe("made-up receipt");
    expect(got.mimeType).toBe("image/jpeg");
    expect(routes.calls.map((c) => c.headers.authorization)).toEqual(["Bearer test-only-wa-token", "Bearer test-only-wa-token"]);
    expect(routes.calls[0]?.url).toBe("https://graph.facebook.com/v27.0/media-1?phone_number_id=pn-1");
  });

  it("a file that does not match Meta's fingerprint is refused", async () => {
    const f = fakeFetch({
      "https://graph.facebook.com/v27.0/media-2": () => Response.json({ url: "https://lookaside.fbsbx.com/x", mime_type: "image/jpeg", sha256: "0".repeat(64), file_size: 3, id: "media-2" }),
      "https://lookaside.fbsbx.com/": () => new Response(bytes("abc")),
    });
    await expect(whatsappMedia({ ...WA, fetch: f.fetch })("media-2")).rejects.toThrow(/fingerprint/);
  });

  it("the token is never sent to a download address outside Meta's, or over plain http", async () => {
    for (const url of ["https://attacker.example/steal", "http://lookaside.fbsbx.com/x", "https://fbsbx.com.attacker.example/x"]) {
      const f = fakeFetch({ "https://graph.facebook.com/v27.0/media-3": () => Response.json({ url, mime_type: "image/jpeg", sha256: "", file_size: 3, id: "media-3" }) });
      await expect(whatsappMedia({ ...WA, fetch: f.fetch })("media-3")).rejects.toThrow(/address/);
      expect(f.calls).toHaveLength(1);
    }
  });

  it("a file over 20 MB is refused before it is downloaded", async () => {
    const f = fakeFetch({ "https://graph.facebook.com/v27.0/media-4": () => Response.json({ url: "https://lookaside.fbsbx.com/x", mime_type: "application/pdf", sha256: "", file_size: 21 * 1024 * 1024, id: "media-4" }) });
    await expect(whatsappMedia({ ...WA, fetch: f.fetch })("media-4")).rejects.toThrow(/too large/);
    expect(f.calls).toHaveLength(1);
  });

  it("a media ID with anything but letters, digits and . _ - is refused without a call", async () => {
    const f = fakeFetch({});
    await expect(whatsappMedia({ ...WA, fetch: f.fetch })("../me/accounts")).rejects.toThrow(/media ID/);
    expect(f.calls).toHaveLength(0);
  });
});

describe("Telegram", () => {
  it("sends a text reply to the chat", async () => {
    const f = fakeFetch({ "https://api.telegram.org/bot123:test-only-tg-token/sendMessage": () => Response.json({ ok: true, result: {} }) });
    await telegramSend({ ...TG, fetch: f.fetch })("4242", "Hello");
    expect(f.calls[0]?.method).toBe("POST");
    expect(JSON.parse(f.calls[0]?.body ?? "{}")).toEqual({ chat_id: "4242", text: "Hello" });
  });

  it("an answer of ok:false is an error that does not carry the token", async () => {
    const f = fakeFetch({ "https://api.telegram.org/": () => Response.json({ ok: false, description: "Forbidden: bot was blocked by the user" }, { status: 403 }) });
    const err = await telegramSend({ ...TG, fetch: f.fetch })("4242", "x").catch((e: Error) => e.message);
    expect(err).toMatch(/403|blocked/);
    expect(err).not.toContain("test-only-tg-token");
  });

  it("connecting the bot sets the webhook to our address with our secret, then reads back what Telegram holds, without the token", async () => {
    const f = fakeFetch({
      "https://api.telegram.org/bot123:test-only-tg-token/setWebhook": () => Response.json({ ok: true, result: true }),
      "https://api.telegram.org/bot123:test-only-tg-token/getWebhookInfo": () => Response.json({ ok: true, result: { url: "https://ledger.test/channels/telegram", pending_update_count: 0 } }),
      "https://api.telegram.org/bot123:test-only-tg-token/getMe": () => Response.json({ ok: true, result: { username: "made_up_bot" } }),
    });
    const r = await telegramConnect({ ...TG, fetch: f.fetch })("https://ledger.test/channels/telegram", "test-only-secret");
    expect(JSON.parse(f.calls[0]?.body ?? "{}")).toEqual({ url: "https://ledger.test/channels/telegram", secret_token: "test-only-secret", allowed_updates: ["message"], drop_pending_updates: true });
    expect(r).toEqual({ bot: "made_up_bot", url: "https://ledger.test/channels/telegram", pending: 0, lastError: null });
    expect(JSON.stringify(r)).not.toContain("test-only-tg-token");
  });

  it("downloads a file through getFile", async () => {
    const f = fakeFetch({
      "https://api.telegram.org/bot123:test-only-tg-token/getFile": () => Response.json({ ok: true, result: { file_id: "f1", file_path: "photos/file_7.jpg", file_size: 15 } }),
      "https://api.telegram.org/file/bot123:test-only-tg-token/photos/file_7.jpg": () => new Response(bytes("made-up receipt")),
    });
    const got = await telegramMedia({ ...TG, fetch: f.fetch })("f1");
    expect(new TextDecoder().decode(got.bytes)).toBe("made-up receipt");
    // Telegram may not keep the type: the handler falls back to the message's own.
    expect(got.mimeType).toBe("");
    expect(JSON.parse(f.calls[0]?.body ?? "{}")).toEqual({ file_id: "f1" });
  });

  it("a file path that climbs out of the file area is refused", async () => {
    const f = fakeFetch({ "https://api.telegram.org/bot123:test-only-tg-token/getFile": () => Response.json({ ok: true, result: { file_id: "f2", file_path: "../bot123:x/getMe", file_size: 3 } }) });
    await expect(telegramMedia({ ...TG, fetch: f.fetch })("f2")).rejects.toThrow(/file path/);
    expect(f.calls).toHaveLength(1);
  });

  it("a file over 20 MB is refused before it is downloaded", async () => {
    const f = fakeFetch({ "https://api.telegram.org/bot123:test-only-tg-token/getFile": () => Response.json({ ok: true, result: { file_id: "f3", file_path: "documents/x.pdf", file_size: 21 * 1024 * 1024 } }) });
    await expect(telegramMedia({ ...TG, fetch: f.fetch })("f3")).rejects.toThrow(/too large/);
  });

  it("a download bigger than it said is cut off at 20 MB and refused", async () => {
    const big = new Uint8Array(20 * 1024 * 1024 + 1);
    const f = fakeFetch({
      "https://api.telegram.org/bot123:test-only-tg-token/getFile": () => Response.json({ ok: true, result: { file_id: "f4", file_path: "documents/x.pdf", file_size: 10 } }),
      "https://api.telegram.org/file/": () => new Response(big),
    });
    await expect(telegramMedia({ ...TG, fetch: f.fetch })("f4")).rejects.toThrow(/too large/);
  });
});

describe("a send that failed: refused, or nobody knows", () => {
  const sends = {
    WhatsApp: (f: typeof fetch) => whatsappSend({ ...WA, fetch: f })("1555", "x"),
    Telegram: (f: typeof fetch) => telegramSend({ ...TG, fetch: f })("4242", "x"),
  };
  const why = (run: Promise<void>) => run.then(() => "sent", (e: unknown) => (e instanceof NotSent ? "refused" : "unknown"));
  for (const [name, send] of Object.entries(sends)) {
    it(`${name}: only the platform's own no counts as not sent`, async () => {
      const says = (status: number, body: unknown = { ok: false }) => (async () => Response.json(body, { status })) as unknown as typeof fetch;
      for (const status of [400, 401, 403, 404, 429]) expect(await why(send(says(status))), String(status)).toBe("refused");
      // The platform may have sent it before it failed, or before we stopped waiting.
      for (const status of [408, 500, 502, 503, 504]) expect(await why(send(says(status))), String(status)).toBe("unknown");
      expect(await why(send((async () => { throw new TypeError("network connection lost"); }) as unknown as typeof fetch))).toBe("unknown");
    });
  }
  it("Telegram: a yes that can't be read is not a no", async () => {
    expect(await why(sends.Telegram((async () => new Response("<html>")) as unknown as typeof fetch))).toBe("unknown");
  });
});

describe("the file store and speech to text", () => {
  it("Whisper is given the audio as base64 and its text is returned", async () => {
    const runs: Array<{ model: string; input: { audio: string } }> = [];
    const ai = { run: async (model: string, input: { audio: string }) => (runs.push({ model, input }), { text: " Fuel for the van. " }) } as unknown as Ai;
    expect(await whisperTranscribe(ai)(bytes("abc"), "audio/ogg")).toBe("Fuel for the van.");
    expect(runs).toEqual([{ model: "@cf/openai/whisper-large-v3-turbo", input: { audio: "YWJj" } }]);
  });
});

// Assumed by Claude:
// - WhatsApp media is downloaded only from https hosts ending in fbsbx.com, whatsapp.net or facebook.com; Meta's page shows the URL but not a list of hosts, so this list is Claude's.
// - The Graph API version is a setting (WHATSAPP_GRAPH_VERSION). Meta's pages showed v27.0 (media) and v23.0 (get started) on 14 December 2026; v27.0 is used in the tests.
