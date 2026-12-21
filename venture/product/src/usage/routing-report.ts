// Step 29: the weekly routing report (src/usage/routing-report.sql): calls and cost by worker, model, kind of work and
// data stamp, and every hand-over with its reason. Read only, as usage_reporter.
import { asReporter, type ReportClient } from "./weekly-report";

export interface RoutingRow {
  worker: string;
  model: string;
  provider: string;
  activity: string;
  dataClass: string;
  fallbackFrom: string | null;
  fallbackReason: string | null;
  currency: string;
  calls: number;
  tokensIn: string;
  tokensOut: string;
  cost: string;
}
const text = (v: unknown) => (v === null || v === undefined ? null : String(v));

export function runRoutingReport(client: ReportClient, sql: string, week: string): Promise<RoutingRow[]> {
  return asReporter(client, week, async () =>
    (await client.query(sql, [week])).rows.map((r) => ({
      worker: String(r.worker), model: String(r.model), provider: String(r.provider), activity: String(r.activity), dataClass: String(r.data_class),
      fallbackFrom: text(r.fallback_from), fallbackReason: text(r.fallback_reason), currency: String(r.currency),
      calls: Number(r.calls), tokensIn: String(r.tokens_in), tokensOut: String(r.tokens_out), cost: String(r.cost),
    })),
  );
}

/** Sums decimals of up to six places exactly, with no floating point. */
function total(costs: string[]): string {
  const micros = costs.reduce((n, c) => {
    const [whole = "0", part = ""] = c.split(".");
    return n + BigInt(whole) * 1_000_000n + BigInt(part.padEnd(6, "0").slice(0, 6));
  }, 0n);
  return `${micros / 1_000_000n}.${String(micros % 1_000_000n).padStart(6, "0")}`;
}
const callsOf = (n: number) => `${n} call${n === 1 ? "" : "s"}`;

export function routingText(week: string, rows: RoutingRow[]): string {
  const head = `Routing report, week of ${week} (Monday to Monday, UTC). Sample clients and rehearsals are included.`;
  if (!rows.length) return `${head}\nNo model call this week.`;
  const table = [
    ["Worker", "Model", "Work", "Data", "Calls", "Tokens in", "Tokens out", "Cost"],
    ...rows.map((r) => [r.worker, r.model, r.activity, r.dataClass, String(r.calls), r.tokensIn, r.tokensOut, `${r.cost} ${r.currency}`]),
  ];
  const moved = rows.filter((r) => r.fallbackFrom);
  const totals = [...new Set(rows.map((r) => r.currency))].map((c) => {
    const mine = rows.filter((r) => r.currency === c);
    return `Total: ${callsOf(mine.reduce((n, r) => n + r.calls, 0))}, ${total(mine.map((r) => r.cost))} ${c}`;
  });
  return [
    head,
    `| ${table[0]!.join(" | ")} |`,
    `| ${table[0]!.map(() => "---").join(" | ")} |`,
    ...table.slice(1).map((r) => `| ${r.join(" | ")} |`),
    ...totals,
    moved.length ? "Hand-overs to another model:" : "Hand-overs: none.",
    ...moved.map((r) => `- ${r.fallbackFrom} to ${r.model}, ${callsOf(r.calls)}: ${r.fallbackReason}`),
  ].join("\n");
}

// Assumed by Claude: voice notes turned into words are not in it: that call is not in the usage rows yet.
