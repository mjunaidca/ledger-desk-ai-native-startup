// Step 37: the billing flow against Stripe's own test mode. `npm test` never runs it. It needs the founder's test key in
// .dev.vars (scripts/stripe-test-key.sh) and a person, or an agent, to pay one bill on Stripe's page with a test card:
//   npx vitest run --config vitest.stripe.config.ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { include: ["test/billing/**/*.stripe.ts"], globalSetup: ["test/native/global-setup.mjs"], testTimeout: 1_200_000, hookTimeout: 60_000 },
});

// Assumed by Claude: None.
