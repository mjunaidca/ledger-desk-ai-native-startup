// Step 36: a made-up month, to try the statement on. Two firms, five client files. EVERY figure here is invented by
// Claude: no firm, customer, payment or month of usage stands behind it. It shows that the report works, not what a month costs.
import type { Call, StatementInput } from "./contribution";
import { whatIf } from "./sensitivity";

const FILES = [["sim-firm-a", "file-1", 1], ["sim-firm-a", "file-2", 2], ["sim-firm-a", "file-3", 6], ["sim-firm-b", "file-1", 1], ["sim-firm-b", "file-2", 3]] as const;

function calls(): Call[] {
  const out: Call[] = [];
  for (const [firm, client, size] of FILES) {
    for (let i = 1; i <= size * 5; i++) {
      out.push({ firm, client, callId: `${client}-${i}`, correlationId: `${client}-job`, worker: "close", activity: "prepare_month", provider: "anthropic", model: "claude-sonnet-5-5", tokensIn: 6000, tokensOut: 1200, cacheRead: 14_000, cacheWrite: 0, cost: "0", currency: "USD", leftOut: null });
    }
    out.push({ firm, client, callId: `${client}-search`, correlationId: `${client}-job`, worker: "search", activity: "embed", provider: "cloudflare", model: "@cf/baai/bge-m3", tokensIn: 50_000 * size, tokensOut: 0, cacheRead: 0, cacheWrite: 0, cost: "0", currency: "USD", leftOut: null });
  }
  return out;
}

export function simulatedMonth(): StatementInput {
  const unpriced: StatementInput = {
    month: "2026-11", scope: "simulated", currency: "USD", calls: calls(),
    jobs: FILES.map(([firm, client]) => ({ firm, client, correlationId: `${client}-job`, leftOut: null })),
    signed: FILES.map(([firm, client]) => ({ firm, client, month: "2026-10", leftOut: null })),
    price: { perSignedMonth: "25", basis: "planned" },
    direct: { runtime: "0.40", privacyFilter: "1.10", database: "1.50", support: "10.15", paymentFees: "5.13" },
    running: { plans: "5.00", learningNotInRows: "0" },
    firmReview: { workedMinutes: Object.fromEntries(FILES.map(([firm, client, size]) => [`${firm}|${client}`, 15 + size * 5])), hourly: "24.36" },
  };
  // The costs come from the made-up tokens at the list prices in src/prices.ts.
  return { ...unpriced, calls: unpriced.calls.map((c) => ({ ...c, cost: whatIf({ ...unpriced, calls: [c], jobs: [], signed: [] }, { contextTimes: 1 }).total.models }), ).map((c) => ({ ...c, cost: fromNano(c.cost) })) };
}
const fromNano = (v: bigint) => `${v / 1_000_000_000n}.${(v % 1_000_000_000n).toString().padStart(9, "0")}`;
