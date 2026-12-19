import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [cloudflareTest({ config: true })],
  // 18 December 2026: with 1254 tests, three month tests passed alone but went over vitest's default 5 seconds in
  // the full run on a busy machine. 15 seconds still fails a test that hangs. Assumed by Claude.
  test: { testTimeout: 15_000 },
});
