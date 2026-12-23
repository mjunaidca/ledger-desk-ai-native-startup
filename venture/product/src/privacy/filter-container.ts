// The privacy filter's own container beside the Worker (privacy-filter/Dockerfile). This object starts it, waits until its
// model is loaded, and passes a text on. It keeps nothing and logs no text. Any failure is an error to the caller, never "nothing found".
import { DurableObject } from "cloudflare:workers";

const PORT = 8080;
/** It sleeps after ten quiet minutes, so it costs only while people are sending texts. */
export const SLEEP_AFTER_MS = 10 * 60_000;
const TRIES = 180;

/** What this object uses of Cloudflare's container, so a test can stand in for it. */
export interface FilterBox {
  readonly running: boolean;
  readonly images: Record<string, string>;
  start(options: { image: string; instance: "standard-1"; enableInternet: false }): void;
  setInactivityTimeout(ms: number): Promise<void>;
  getTcpPort(port: number): { fetch(url: string, init?: RequestInit): Promise<Response> };
}

/** Starts the container if it is asleep and returns once its model is loaded. Throws if it never is. */
export async function wake(box: FilterBox, wait: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms)), tries = TRIES): Promise<void> {
  if (!box.running) {
    const image = box.images.filter;
    if (!image) throw new Error("The filter's image is not deployed.");
    // No internet: a text it is given can go nowhere but back to us.
    box.start({ image, instance: "standard-1", enableInternet: false });
  }
  await box.setInactivityTimeout(SLEEP_AFTER_MS);
  for (let i = 0; i < tries; i++) {
    try {
      const r = await box.getTcpPort(PORT).fetch("http://filter/health", { signal: AbortSignal.timeout(2_000) });
      await r.body?.cancel();
      if (r.ok) return;
    } catch { /* not listening yet */ }
    await wait(1_000);
  }
  throw new Error("The filter did not start.");
}

export class PrivacyFilter extends DurableObject<Env> {
  private waking: Promise<void> | undefined;

  override async fetch(request: Request): Promise<Response> {
    const box = this.ctx.container as unknown as FilterBox | undefined;
    if (request.method !== "POST" || new URL(request.url).pathname !== "/detect") return new Response(null, { status: 404 });
    if (!box) return new Response(null, { status: 503 });
    const body = await request.text();
    // Texts that arrive together wait for the same start.
    this.waking ??= wake(box).finally(() => { this.waking = undefined; });
    try {
      await this.waking;
      return await box.getTcpPort(PORT).fetch("http://filter/detect", { method: "POST", redirect: "manual", headers: { "content-type": "application/json" }, body });
    } catch (e) {
      console.error(JSON.stringify({ event: "privacy_filter_failed", error: e instanceof Error ? e.name : "unknown" }));
      return new Response(null, { status: 503 });
    }
  }
}

// Assumed by Claude:
// - One container for all firms is enough for now: it takes one text at a time, and there is no real firm yet.
// - Three minutes is long enough for a first start; the person's own wait is shorter (filter.ts), and then they are asked to send the text again.
