// The ledger's own tests. They need a real Postgres, which the Workers test runtime cannot
// reach, so they run in Node against a throwaway database (test/native/global-setup.mjs).
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/native/**/*.node.ts"],
    globalSetup: ["test/native/global-setup.mjs"],
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
