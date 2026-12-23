// Step 29: the one door to every model: Cloudflare AI Gateway, over the Worker's own AI binding, so no extra token exists.
// The gateway keeps the model, cost, time and the job number, and never the question or the answer (platform-policy.md).
// Pi docs read first (21 December 2026): @earendil-works/pi-ai, api/cloudflare-ai-binding.
import { type AiBinding, CLOUDFLARE_GATEWAY_BINDING_AUTH_SENTINEL, createAiBindingFetch } from "@earendil-works/pi-ai/api/cloudflare-ai-binding";
import { anthropicProvider } from "@earendil-works/pi-ai/providers/anthropic";
import { whisperTranscribe } from "../dsor/adapters/channels/messaging";
import type { Provider } from "@earendil-works/pi-ai/models";
import { BGE_THRESHOLD, bgeM3, type Embedder } from "../search/embed";

/** What the gateway may keep beside a call. Never a firm's or a person's name, or anything they said. */
export interface AboutCall {
  job?: string;
  worker?: string;
}
export const GATEWAY_ROOT = "https://workers-binding.ai/ai-gateway/gateways/";
/** Sent with every call: keep no copy of what was asked or answered. */
const NO_COPIES = { "cf-aig-collect-log-payload": "false", "cf-aig-skip-cache": "true" };
const headersFor = (about: AboutCall) => ({ ...NO_COPIES, "cf-aig-metadata": JSON.stringify(about) });

export function gatewayFetch(ai: AiBinding, about: () => AboutCall): typeof fetch {
  const send = createAiBindingFetch(ai);
  return async (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (!url.startsWith(GATEWAY_ROOT)) throw new Error("A model call must go through our gateway. This one was not sent.");
    const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
    for (const [k, v] of Object.entries(headersFor(about()))) headers.set(k, v);
    return send(input, { ...init, headers });
  };
}

/** Claude through the gateway. Our own key goes with the call, as before; the gateway stores none. */
export function throughGateway(o: { ai: AiBinding; gateway: string; about: () => AboutCall }): Provider {
  const claude = anthropicProvider();
  const fetch = gatewayFetch(o.ai, o.about);
  const baseUrl = `${GATEWAY_ROOT}${o.gateway}/anthropic`;
  const auth = { "cf-aig-authorization": `Bearer ${CLOUDFLARE_GATEWAY_BINDING_AUTH_SENTINEL}` };
  const there = <M extends { baseUrl: string }>(m: M): M => ({ ...m, baseUrl });
  return {
    id: claude.id,
    name: claude.name,
    auth: claude.auth,
    getModels: () => claude.getModels().map(there),
    stream: (model, context, options) => claude.stream(there(model) as never, context, { ...options, fetch, headers: { ...options?.headers, ...auth } } as never),
    streamSimple: (model, context, options) => claude.streamSimple(there(model) as never, context, { ...options, fetch, headers: { ...options?.headers, ...auth } }),
  };
}

/** The same rules for a call made with env.AI.run (Whisper). */
export function runOptions(gateway: string, about: AboutCall): AiOptions {
  return { gateway: { id: gateway, skipCache: true, metadata: { ...about } }, extraHeaders: { ...NO_COPIES } };
}

/** A voice note's words. Without the gateway the sound goes nowhere: it is a client's data like any other. */
export function voiceToWords(env: Pick<Env, "AI" | "AI_GATEWAY">): (bytes: Uint8Array, mimeType: string) => Promise<string> {
  const { AI: ai, AI_GATEWAY: gateway } = env;
  if (!ai || !gateway) return async () => { throw new Error("There is no AI gateway, so the voice note was not sent to a model."); };
  return whisperTranscribe(ai, runOptions(gateway, { worker: "close" }));
}

/** Step 32: the embeddings model, under the same rules. None without the gateway: a client's words go to no model around it. */
export function embeddingsThroughGateway(env: Pick<Env, "AI" | "AI_GATEWAY">): Embedder | undefined {
  const { AI: ai, AI_GATEWAY: gateway } = env;
  if (!ai || !gateway) return undefined;
  return bgeM3((model, input) => ai.run(model as Parameters<Ai["run"]>[0], input as never, runOptions(gateway, { worker: "search" })), BGE_THRESHOLD);
}

// Assumed by Claude:
// - The gateway takes "cf-aig-collect-log-payload: false" as keeping the numbers and not the text. Read in Cloudflare's
//   documentation, and to be seen on a real call before any real client's data goes through.
