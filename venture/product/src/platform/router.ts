// Step 29: which model does this piece of work (docs/platform-policy.md section 3). The filter comes first and the
// order second, and the fallbacks come from the same filtered list: a model that may not see the data is never on it.
import type { Activity, DataClass, ModelRow, Route } from "./types";

const STRICTNESS: Record<DataClass, number> = { public: 0, "customer-financial": 1, personal: 2 };
/** With two stamps the stricter one counts; anything with no stamp, or nothing at all, counts as personal. */
export function strictest(classes: readonly (DataClass | undefined)[]): DataClass {
  if (!classes.length) return "personal";
  return classes.map((c): DataClass => (c !== undefined && c in STRICTNESS ? c : "personal")).reduce((a, b) => (STRICTNESS[b] > STRICTNESS[a] ? b : a));
}

export interface RouteAsk {
  activity: Activity;
  dataClass: DataClass;
  /** The most tokens this request may need, the answer included. */
  tokens: number;
  /** Models that just failed. */
  down?: readonly string[];
}
export function route(ask: RouteAsk, registry: readonly ModelRow[]): Route {
  const allowed = registry.filter((m) => m.status === "active" && m.dataClasses.includes(ask.dataClass) && m.passed.includes(ask.activity) && m.contextLimit >= ask.tokens);
  if (!allowed.length) return { kind: "wait", reason: "no model that may see this data has passed this job's tests and is large enough" };
  const up = allowed.filter((m) => !ask.down?.includes(m.id));
  if (!up.length) return { kind: "wait", reason: "every model allowed for this job is down" };
  const typical = (m: ModelRow) => m.priceIn * 12 + m.priceOut;
  return { kind: "route", models: up.sort((a, b) => typical(a) - typical(b) || a.id.localeCompare(b.id)).map((m) => m.id) };
}

// Assumed by Claude: a typical call is twelve tokens in for one out, as in the book's example (lesson 35.4). It only
// orders models that are already allowed.
