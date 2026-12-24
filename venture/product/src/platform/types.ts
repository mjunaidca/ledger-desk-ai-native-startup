// Step 29: the words of the platform policy (docs/platform-policy.md) as types. The policy decides; this only names.
export type DataClass = "public" | "customer-financial" | "personal";
/** One kind of work a model does. Each has its own tests a model must pass before it may do it. */
export type Activity = "chat" | "prepare_month" | "voice_to_words" | "categorize_bank_line" | "check_answer" | "embed" | "dream" | "judge_lesson";
/** Where the one worker is working: with a person, or alone in a month. */
export type Place = "chat" | "month";
export type Lifecycle = "active" | "suspended" | "retired";

export interface WorkerDefinition {
  worker: string;
  version: number;
  places: Record<Place, { tools: readonly string[]; processes: readonly string[]; /** The most tokens one model request may hold in this place. */ contextTokens: number }>;
}
/** One piece of work: always one firm, one worker, one version and one correlation ID. */
export interface Assignment {
  id: string;
  firmId: string;
  worker: string;
  version: number;
  place: Place;
  clientId: string | null;
  month: string | null;
  correlationId: string;
}
export type Decision = { allow: true } | { allow: false; reason: string };

export interface ModelRow {
  id: string;
  host: "anthropic" | "cloudflare" | "other";
  status: "active" | "withdrawn";
  /** The most tokens one request may hold. */
  contextLimit: number;
  /** US dollars per million tokens, as in src/prices.ts. */
  priceIn: number;
  priceOut: number;
  dataClasses: readonly DataClass[];
  /** The activities whose tests this model has passed. */
  passed: readonly Activity[];
}
export type Route = { kind: "route"; models: string[] } | { kind: "wait"; reason: string };

// Assumed by Claude: the first four activities. "check_answer" (step 32) is the search's second check and "embed" its embeddings model, which no register row chooses: stored numbers fit one model only. "categorize_bank_line" is the open model trial's; nothing in the product asks for it yet.
