// Step 16's comparison: the same five tests on the two foundations that were not chosen.
// Expected: OpenAI Agents SDK 4 of 5 (it loses the run when killed, test 3); Claude Managed Agents 5 of 5.
// Not part of `npm test`. Run with `npm run test:comparison`.
import { contractSuite } from "../worker-contract.shared";

contractSuite(["OpenAI Agents SDK", "Claude Managed Agents"]);
