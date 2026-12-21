// Step 29: the register of models (docs/platform-policy.md section 3): price, size, which data it may see and which
// jobs' tests it has passed. A model gets a job by a reviewed change here, with the test result that supports it.
import { PRICES_PER_MTOK } from "../prices";
import type { DataClass, ModelRow } from "./types";

const ALL: readonly DataClass[] = ["public", "customer-financial", "personal"];
const price = (id: string) => ({ priceIn: PRICES_PER_MTOK[id]!.input, priceOut: PRICES_PER_MTOK[id]!.output });

export const MODEL_REGISTRY: readonly ModelRow[] = [
  { id: "claude-sonnet-5-5", host: "anthropic", status: "active", contextLimit: 1_000_000, ...price("claude-sonnet-5-5"), dataClasses: ALL, passed: ["chat", "prepare_month"] },
  // Its cost was measured in step 16 and its answers were not, so it has no job.
  { id: "claude-haiku-5-5", host: "anthropic", status: "active", contextLimit: 100_000, ...price("claude-haiku-5-5"), dataClasses: ALL, passed: [] },
  // Priced by the minute of sound, not by tokens, so it has no token price here. The only model for its job.
  { id: "@cf/openai/whisper-large-v3-turbo", host: "cloudflare", status: "active", contextLimit: 1_000_000, priceIn: 0, priceOut: 0, dataClasses: ALL, passed: ["voice_to_words"] },
];

// Assumed by Claude: Haiku's limit is set to 100,000 tokens because its recorded price holds only up to there (src/prices.ts).
