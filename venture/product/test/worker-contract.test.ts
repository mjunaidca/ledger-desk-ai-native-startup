// The product's worker runs on Pi Durable (chosen in step 16). These are its five contract tests.
// The other two foundations built for step 16's comparison are in test/comparison/ (npm run test:comparison);
// the OpenAI Agents SDK fails test 3 there on purpose: that failure is the evidence for the choice.
import { contractSuite } from "./worker-contract.shared";

contractSuite(["Pi Durable"]);
