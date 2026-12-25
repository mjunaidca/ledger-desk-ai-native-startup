// Step 44: old instructions against new, on ordinary names: no database, so no Postgres is started. Never part of npm test.
import { defineConfig } from "vitest/config";
export default defineConfig({ test: { root: new URL("../..", import.meta.url).pathname, include: ["evals/learning-value/names.node.ts"], testTimeout: 3_600_000, hookTimeout: 120_000 } });

// Assumed by Claude:
// - None.
