// Step 45: the QuickBooks Online adapter against the same contract as every other adapter, with OUR OWN FAKE behind it.
// This is not Intuit's sandbox. The runs there are test/quickbooks/sandbox.contract.ts and sandbox.whole.ts, by hand.
import { quickbooksWorld } from "../quickbooks/kit";
import { ledgerPortContract } from "./contract.shared";

ledgerPortContract("quickbooks-online", async (seeds) => (await quickbooksWorld(seeds)).port);

// Assumed by Claude: None.
