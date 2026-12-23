// List prices used to turn measured tokens into dollars, the same way for every foundation.
// Read on https://claude.com/pricing on 8 December 2026 (the fetch tool served its copy of the page taken at 04:06 UTC; cache-write rates read from it at 07:58 UTC) by Claude.
// US dollars per million tokens. Haiku 5.5 rates are for prompts up to 100K tokens (ours are far smaller).
// cacheWrite is the 5-minute cache write rate (the page shows no 1-hour rate for these models).
export const PRICES_PER_MTOK: Record<string, { input: number; output: number; cacheRead: number; cacheWrite: number }> = {
  "claude-sonnet-5-5": { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 },
  // Step 32's embeddings model: https://developers.cloudflare.com/workers-ai/platform/pricing/, read 22 December 2026.
  "@cf/baai/bge-m3": { input: 0.012, output: 0, cacheRead: 0, cacheWrite: 0 },
};
/** Claude Managed Agents session runtime, US dollars per active session-hour (same page, same check). */
export const MANAGED_SESSION_HOUR_USD = 0.08;

export function costUsd(model: string, t: { input: number; output: number; cacheRead?: number; cacheWrite?: number }): number {
  const p = PRICES_PER_MTOK[model];
  if (!p) throw new Error(`no price recorded for ${model}`);
  return (t.input * p.input + t.output * p.output + (t.cacheRead ?? 0) * p.cacheRead + (t.cacheWrite ?? 0) * p.cacheWrite) / 1_000_000;
}

/** The models a live run may ask for: only ones with a price recorded above. */
export function checkLiveModel(id: string): string {
  if (!(id in PRICES_PER_MTOK)) throw new Error(`model ${id} has no recorded price; add it to src/prices.ts first`);
  return id;
}
