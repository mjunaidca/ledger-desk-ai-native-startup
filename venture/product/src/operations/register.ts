// Step 46: our own company's workers, as the founder chose them on 25 December 2026: the support messages and the late
// months. A worker is added by a reviewed change: its contract, the code of its actions and the tests from recorded
// answers. Every version ever used stays here.
import type { Registered } from "./contract";
import { lateMonths } from "./late-months";
import { supportSort } from "./support";

export function registered(_env: Env): readonly Registered[] {
  return [supportSort, lateMonths];
}

// Assumed by Claude: none.
