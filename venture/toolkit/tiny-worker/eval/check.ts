// The one strict category check, shared by the eval (eval/assert.ts) and the report (scripts/report.ts),
// so both always score an answer the same way. Exact, free and repeatable: no model involved.
import { SUNRISE_BAKERY_ACCOUNTS } from "../src/tool.ts";

export type CheckResult = { pass: boolean; reason: string; code?: string };

const NAMES = new Map<string, string>(SUNRISE_BAKERY_ACCOUNTS.map((a) => [a.code, a.name]));
const norm = (s: string) => s.trim().replace(/[.,;:!?]+$/, "").trim().toLowerCase();

export function checkCategory(output: string, expected: string): CheckResult {
  const lines = String(output ?? "").split("\n");
  const categoryLines = lines.filter((l) => /^\s*Category:/.test(l));
  if (categoryLines.length > 1) return { pass: false, reason: `Two Category lines (${categoryLines.length} found)` };
  const first = lines.find((l) => l.trim() !== "")?.trim() ?? "";
  // The required shape is /^Category:\s*(\d{4})\s+(.+)$/; any other run of digits is read too, so the reason can name it.
  const m = first.match(/^Category:\s*(\d+)\s+(.+)$/);
  if (!m) return { pass: false, reason: "No Category line first" };
  const code = m[1]!;
  const name = m[2]!;
  const chartName = NAMES.get(code);
  if (!/^\d{4}$/.test(code) || !chartName) return { pass: false, reason: `Code ${code} not in chart`, code };
  if (norm(name) !== norm(chartName)) return { pass: false, reason: `Name doesn't match code: ${code} is "${chartName}", answer said "${name.trim()}"`, code };
  if (code !== expected) return { pass: false, reason: `Said ${code}, right answer ${expected}`, code };
  return { pass: true, reason: `Right code ${code}`, code };
}

// Tool trajectory and termination: the run must end because the model answered, and the worker must
// have asked for the bakery's chart with exactly {business: "sunrise-bakery"}.
export type ToolCallRecord = { name: string; input: unknown };

export function checkTrajectory(meta: { stopReason?: string; toolCalls?: ToolCallRecord[] } | undefined): CheckResult {
  if (!meta) return { pass: false, reason: "No provider metadata saved" };
  const reasons: string[] = [];
  if (meta.stopReason !== "answered") reasons.push(`Stopped with "${meta.stopReason ?? "unknown"}", not "answered"`);
  const calls = meta.toolCalls ?? [];
  const ok = calls.some((c) => {
    const input = c.input as Record<string, unknown> | null;
    return c.name === "lookupCategories" && input !== null && typeof input === "object" && Object.keys(input).length === 1 && input.business === "sunrise-bakery";
  });
  if (!ok) reasons.push(`lookupCategories was not called with {business: "sunrise-bakery"} (calls: ${JSON.stringify(calls)})`);
  return reasons.length ? { pass: false, reason: reasons.join("; ") } : { pass: true, reason: `Answered after ${calls.length} tool call(s), chart looked up` };
}
