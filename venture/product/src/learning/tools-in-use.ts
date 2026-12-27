// Step 44: which typed tools a Worker uses. The list in contract.ts is what every Worker uses, and it is empty. COUNT_FILINGS adds
// the counting tool to one deploy, so that it can be shown on staging while production stays without it.
import { TYPED_TOOLS } from "../typed-tools/contract";
import { countFilings } from "../typed-tools/count-filings";

export type ToolsInUse = typeof TYPED_TOOLS;
/** Only the exact word "on" adds it. */
export const toolsIn = (env: { COUNT_FILINGS?: string }): ToolsInUse => (env.COUNT_FILINGS === "on" ? [...TYPED_TOOLS, countFilings] : TYPED_TOOLS);
export const countsFilings = (tools: ToolsInUse): boolean => tools.some((t) => t.name === countFilings.name);

// Assumed by Claude:
// - None.
