// Promptfoo javascript assertions, loaded as file://eval/assert.ts:<name> from eval/load-cases.ts.
// Promptfoo 0.127 passes (output, context); context.vars has the case and context.metadata is the
// provider response's metadata (see AssertionValueFunctionContext in promptfoo's index.d.ts).
import { checkCategory, checkTrajectory, type ToolCallRecord } from "./check.ts";

type Context = { vars: Record<string, unknown>; metadata?: { stopReason?: string; toolCalls?: ToolCallRecord[] } };

export function category(output: string, context: Context) {
  const r = checkCategory(output, String(context.vars.expected ?? ""));
  return { pass: r.pass, score: r.pass ? 1 : 0, reason: r.reason };
}

export function trajectory(_output: string, context: Context) {
  const r = checkTrajectory(context.metadata);
  return { pass: r.pass, score: r.pass ? 1 : 0, reason: r.reason };
}
