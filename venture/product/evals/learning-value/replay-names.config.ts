// Step 44: the saved names reports tried again under the rule for one-word lessons. No model, no database. Never part of npm test.
import { defineConfig } from "vitest/config";
export default defineConfig({ test: { root: new URL("../..", import.meta.url).pathname, include: ["evals/learning-value/replay-names.node.ts"], testTimeout: 3_600_000, hookTimeout: 120_000 } });

// Assumed by Claude:
// - None.
