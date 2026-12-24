// Step 43: the two-firm run needs a real Postgres, so it borrows the native tests' throwaway one. Never part of npm test.
import { defineConfig } from "vitest/config";
export default defineConfig({ test: { root: new URL("../..", import.meta.url).pathname, include: ["evals/dream/run.node.ts"], globalSetup: ["test/native/global-setup.mjs"], testTimeout: 600_000, hookTimeout: 120_000 } });
