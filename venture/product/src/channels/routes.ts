// The two webhooks (step 20, stage 7). Each checks the platform's own signature before reading
// anything, then hands each message to handleInbound. A refused call says nothing about why beyond 401.
import { errorKind } from "../privacy/clean";
import { type Inbound, parseTelegram, parseWhatsApp, verifyTelegram, verifyWhatsApp } from "./inbound";

export interface ChannelRouteDeps {
  handle(m: Inbound): Promise<unknown>;
  whatsappAppSecret: string;
  whatsappVerifyToken: string;
  telegramSecret: string;
  /**
   * Points the Telegram bot at this Worker's own /channels/telegram (step 20). Only a call carrying the webhook
   * secret may run it; absent when Telegram is not set up here.
   */
  connectTelegram?(): Promise<unknown>;
  /** Lets the work finish after the answer (ctx.waitUntil); absent in tests, where it is awaited. */
  waitUntil?(p: Promise<unknown>): void;
}

/** An error's words for our log, with a Telegram bot's token taken out of any address in them (step 24, F-09). */
export const withoutToken = (e: unknown) => String((e as Error)?.message ?? e).replace(/\/bot[^/\s]+/g, "/bot[token]");

const MAX_BODY = 256_000;

export function channelRoutes(d: ChannelRouteDeps): { handle(request: Request): Promise<Response | null> } {
  const run = async (messages: Inbound[]) => {
    const all = Promise.all(messages.map((m) => d.handle(m).catch((e) => console.warn("A channel message failed:", errorKind(e)))));
    if (d.waitUntil) d.waitUntil(all);
    else await all;
  };
  return {
    async handle(request) {
      const url = new URL(request.url);
      if (url.pathname === "/channels/whatsapp" && request.method === "GET") {
        const ok = url.searchParams.get("hub.mode") === "subscribe" && Boolean(d.whatsappVerifyToken) && url.searchParams.get("hub.verify_token") === d.whatsappVerifyToken;
        return ok ? new Response(url.searchParams.get("hub.challenge") ?? "", { headers: { "content-type": "text/plain" } }) : new Response("forbidden", { status: 403 });
      }
      if (url.pathname === "/channels/telegram/connect" && request.method === "POST") {
        if (!d.connectTelegram || !verifyTelegram(request.headers.get("x-telegram-bot-api-secret-token"), d.telegramSecret)) return new Response("unauthorized", { status: 401 });
        try {
          return Response.json(await d.connectTelegram(), { headers: { "cache-control": "no-store" } });
        } catch (e) {
          console.warn("Telegram could not be connected:", withoutToken(e));
          return Response.json({ error: "Telegram could not be connected. The Worker's log says why." }, { status: 502 });
        }
      }
      if (request.method !== "POST" || (url.pathname !== "/channels/whatsapp" && url.pathname !== "/channels/telegram")) return null;
      const raw = await request.text();
      if (raw.length > MAX_BODY) return new Response("too large", { status: 413 });
      if (url.pathname === "/channels/whatsapp") {
        if (!(await verifyWhatsApp(raw, request.headers.get("x-hub-signature-256"), d.whatsappAppSecret))) return new Response("unauthorized", { status: 401 });
      } else if (!verifyTelegram(request.headers.get("x-telegram-bot-api-secret-token"), d.telegramSecret)) {
        return new Response("unauthorized", { status: 401 });
      }
      let body: unknown;
      try {
        body = JSON.parse(raw);
      } catch {
        return new Response("bad request", { status: 400 });
      }
      await run(url.pathname === "/channels/whatsapp" ? parseWhatsApp(body) : parseTelegram(body));
      return new Response("ok");
    },
  };
}

// Assumed by Claude:
// - Both platforms retry a call that is not answered with 200 quickly; the work runs after the answer, and duplicates are caught by the message ID.
