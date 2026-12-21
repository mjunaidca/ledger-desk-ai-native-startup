// Step 29: made-up firms, one worker definition and a small model registry for the platform's tests.
import type { Caller } from "../../src/dsor/types";
import { MONTH_TOOLS, PERSON_TOOLS } from "../../src/tools/index";
import type { ModelRow, WorkerDefinition } from "../../src/platform/types";

export const FIRM_A = "firm-a";
export const FIRM_B = "firm-b";
export const person = (firmId: string, ...roles: Caller["roles"][number][]): Caller => ({ userId: `u-${firmId}`, firmId, roles, kind: "human" });

export const CLOSE_V1: WorkerDefinition = {
  worker: "close",
  version: 1,
  places: {
    chat: { tools: PERSON_TOOLS.map((t) => t.name), processes: ["monthly-close"], contextTokens: 10_000 },
    month: { tools: MONTH_TOOLS.map((t) => t.name), processes: [], contextTokens: 10_000 },
  },
};
const ALL = ["public", "customer-financial", "personal"] as const;
export const REGISTRY: ModelRow[] = [
  { id: "claude-sonnet", host: "anthropic", status: "active", contextLimit: 200_000, priceIn: 2, priceOut: 10, dataClasses: ALL, passed: ["chat", "prepare_month", "categorize_bank_line"] },
  { id: "open-tested", host: "cloudflare", status: "active", contextLimit: 32_000, priceIn: 0.2, priceOut: 0.6, dataClasses: ALL, passed: ["categorize_bank_line"] },
  { id: "open-withdrawn", host: "cloudflare", status: "withdrawn", contextLimit: 200_000, priceIn: 0.1, priceOut: 0.1, dataClasses: ALL, passed: ["chat", "prepare_month", "categorize_bank_line"] },
  // Cheapest, and good at the work, but its company's terms were never read: public data only.
  { id: "other-company", host: "other", status: "active", contextLimit: 200_000, priceIn: 0.01, priceOut: 0.01, dataClasses: ["public"], passed: ["chat", "prepare_month", "categorize_bank_line"] },
];
// Assumed by Claude: every price, limit and passed test here is made up for the tests.
