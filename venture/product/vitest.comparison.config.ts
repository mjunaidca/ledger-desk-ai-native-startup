import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

// Step 16's comparison workers only. `npm test` uses vitest.config.ts and does not run these.
export default defineConfig({
  plugins: [cloudflareTest({ config: true })],
  test: { include: ["test/comparison/**/*.compare.ts"] },
});
