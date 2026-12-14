// Step 16's comparison: the same five tests on a foundation that was not chosen.
// Expected: Claude Managed Agents 5 of 5. The OpenAI Agents SDK got 4 of 5 (it lost the run when killed, test 3);
// its worker was removed on 14 December 2026 and can be rerun from the tag step-16-done.
// Not part of `npm test`. Run with `npm run test:comparison`.
import { contractSuite } from "../worker-contract.shared";

contractSuite(["Claude Managed Agents"]);
