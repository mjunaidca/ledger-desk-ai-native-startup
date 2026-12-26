// Step 29: the register of models (docs/platform-policy.md section 3): price, size, which data it may see and which
// jobs' tests it has passed. A model gets a job by a reviewed change here, with the test result that supports it.
import { PRICES_PER_MTOK } from "../prices";
import type { DataClass, ModelRow } from "./types";

const ALL: readonly DataClass[] = ["public", "customer-financial", "personal"];
const price = (id: string) => ({ priceIn: PRICES_PER_MTOK[id]!.input, priceOut: PRICES_PER_MTOK[id]!.output });

export const MODEL_REGISTRY: readonly ModelRow[] = [
  { id: "claude-sonnet-5-5", host: "anthropic", status: "active", contextLimit: 1_000_000, ...price("claude-sonnet-5-5"), dataClasses: ALL, passed: ["chat", "prepare_month", "judge_lesson"] },
  // Step 43: Haiku proposes lessons and Sonnet judges them (the founder's choice, 24 December 2026). On made-up firms both found every
  // lesson and stopped every bad one, and Sonnet passed 8 of 9 sound ones (step-43-the-worker-that-learns/evidence/model-trial-1144utc.json).
  // Step 32: Haiku for the search's second check. Passed on 22 December 2026: 28 of 29 lines found, silent on 15 of 15 (evals/retrieval-checks.json).
  // Step 46: Haiku sorts our own firm's support messages. Passed on 25 December 2026: 0 of 78 serious ones filed, 48 of 48 severity 1 named,
  // 36 of 36 ordinary ones filed, 119 of 120 answers usable (step-46-the-company-runs-on-workers/evidence/support-sort-haiku.json).
  { id: "claude-haiku-5-5", host: "anthropic", status: "active", contextLimit: 100_000, ...price("claude-haiku-5-5"), dataClasses: ALL, passed: ["check_answer", "dream", "sort_support"] },
  // Priced by the minute of sound, not by tokens, so it has no token price here. The only model for its job.
  { id: "@cf/openai/whisper-large-v3-turbo", host: "cloudflare", status: "active", contextLimit: 1_000_000, priceIn: 0, priceOut: 0, dataClasses: ALL, passed: ["voice_to_words"] },
];

// Assumed by Claude: Haiku's limit is set to 100,000 tokens because its recorded price holds only up to there (src/prices.ts).
