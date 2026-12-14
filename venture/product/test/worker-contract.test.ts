// The product's worker runs on Pi Durable (chosen in step 16). These are its five contract tests.
// Claude Managed Agents, also built for step 16's comparison, is in test/comparison/ (npm run test:comparison).
// The OpenAI Agents SDK worker failed test 3 there, which is the evidence for the choice. It was removed on
// 14 December 2026; the tag step-16-done keeps its code and that test.
import { contractSuite } from "./worker-contract.shared";

contractSuite(["Pi Durable"]);
