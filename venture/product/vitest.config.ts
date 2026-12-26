import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { configDefaults, defineConfig } from "vitest/config";
import { standInSpans } from "./test/privacy/kit";

export default defineConfig({
  plugins: [
    cloudflareTest({
      config: true,
      // Step 31: a stand-in for the privacy filter, so no test needs the real model.
      // R2_FOR_TESTS: Cloudflare's own store, running on this computer and empty.
      miniflare: { r2Buckets: ["R2_FOR_TESTS"], serviceBindings: { PRIVACY_FILTER: async (request: Request) => Response.json({ spans: standInSpans(((await request.json()) as { text: string }).text).map((s) => ({ ...s, score: 1 })) }) } } as never,
    }),
  ],
  // 18 December 2026: with 1254 tests, three month tests passed alone but went over vitest's default 5 seconds in
  // the full run on a busy machine. 15 seconds still fails a test that hangs. Assumed by Claude.
  // Step 31: privacy-filter/ is its own small Node service with its own tests (npm test there).
  test: { testTimeout: 15_000, exclude: [...configDefaults.exclude, "privacy-filter/**"] },
});
