// Build settings for the Worker (cloudflare.config.ts holds the Worker's own settings). Experimental in Wrangler;
// read 14 December 2026 from node_modules/wrangler/wrangler-dist/experimental-config.d.mts.
// In staging and production (step 26) the sign-in screens (web/, React + Vite + shadcn, the founder's pick G = c) are built first and
// served by the same Worker as static files. Other modes (local dev, the tests) have no screens.
import { defineWranglerConfig } from "wrangler/experimental-config";

export default defineWranglerConfig(({ mode }) =>
  mode === "staging" || mode === "production" ? { build: { command: "npm --prefix web run build && node scripts/build-stamp.mjs web/dist/build.txt" }, assetsDirectory: "./web/dist" } : {},
);

// Assumed by Claude:
// - Wrangler runs build.command before it bundles the Worker, so the screens are fresh on every staging deploy.
