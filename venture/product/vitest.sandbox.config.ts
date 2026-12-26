// Step 45: runs against Intuit's own sandbox, by hand only. They are in neither `npm test` nor the CI workflow.
// Which file: the 8 checks, or with QUICKBOOKS_SANDBOX_STEP=setup the one that numbers the practice company's accounts
// (setup-second: the second company's), or
// with QUICKBOOKS_SANDBOX_STEP=whole the shared contract of every ledger adapter.
import { defineConfig } from "vitest/config";

const step = process.env.QUICKBOOKS_SANDBOX_STEP;
const file = step === "setup" || step === "setup-second" ? "sandbox.setup.ts" : step === "whole" ? "sandbox.whole.ts" : "sandbox.contract.ts";
// One at a time and never again after a failure. Nothing runs after the first failure either, except in the whole contract:
// there the reads go on, nothing new is posted after a failure that writing depends on, and an entry that was posted is still taken back.
export default defineConfig({ test: { include: [`test/quickbooks/${file}`], testTimeout: 180_000, hookTimeout: 60_000, bail: step === "whole" ? 0 : 1, retry: 0, fileParallelism: false } });

// Assumed by Claude: None.
