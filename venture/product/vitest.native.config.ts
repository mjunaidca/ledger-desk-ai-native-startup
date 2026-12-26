// The ledger's own tests. They need a real Postgres, which the Workers test runtime cannot
// reach, so they run in Node against a throwaway database (test/native/global-setup.mjs).
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/native/**/*.node.ts", "test/cross-tenant/**/*.node.ts", "test/search/**/*.node.ts", "test/controls/**/*.node.ts", "test/billing/**/*.node.ts", "test/skills-db/**/*.node.ts", "test/learning/**/*.node.ts", "test/privacy/**/*.node.ts"],
    globalSetup: ["test/native/global-setup.mjs"],
    // On a running Postgres far away (a Neon branch) each test builds its own database, about 20 seconds.
    testTimeout: process.env.LEDGER_TEST_DATABASE_URL ? 180_000 : 30_000,
    hookTimeout: 60_000,
  },
});

// Assumed by Claude:
// - Step 30: the cross-tenant suite's database tests run with the other native tests, against the same throwaway Postgres.
