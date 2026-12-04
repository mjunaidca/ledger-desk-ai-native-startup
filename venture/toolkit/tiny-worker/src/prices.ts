// Published prices, in US dollars per million tokens, for prompts under 100K tokens (standard tier, no caching).
// Source: https://platform.claude.com/docs/en/about-claude/pricing, checked by the founder on 4 December 2026
// (screenshot: step-06-measure-an-ai-worker/evidence/pricing-page-2026-12-04.png). All three rows match.
// Thinking tokens are billed as output tokens. Check the page again before relying on these numbers.
export type Price = { inputPerMillion: number; outputPerMillion: number };

export const PRICES_READ_ON = "2026-12-04, checked on the live pricing page";

export const PRICES: Record<string, Price> = {
  "claude-haiku-5-5": { inputPerMillion: 0.1, outputPerMillion: 0.5 },
  "claude-sonnet-5-5": { inputPerMillion: 2, outputPerMillion: 10 },
  "claude-opus-5-5": { inputPerMillion: 4, outputPerMillion: 20 },
};

export function costUsd(model: string, inputTokens: number, outputTokens: number): number {
  const price = PRICES[model];
  if (!price) throw new Error(`No price for ${model} in src/prices.ts`);
  return (inputTokens * price.inputPerMillion + outputTokens * price.outputPerMillion) / 1_000_000;
}
