// Step 44: one word or the whole name, from the same answers: no database, so no Postgres is started. Never part of npm test.
import { defineConfig } from "vitest/config";
export default defineConfig({ test: { root: new URL("../..", import.meta.url).pathname, include: ["evals/learning-value/rule.node.ts"], testTimeout: 3_600_000, hookTimeout: 120_000 } });

// Assumed by Claude:
// - None.
