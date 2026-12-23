// Step 35: reads one job's spans back from Cloudflare's stored logs. Started by scripts/trace.sh.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { storedLines, timeline, toOtlp } from "../src/trace/otlp";
import { traceIdOf } from "../src/trace/span";

const [correlation = "", place = "staging", days = "7"] = process.argv.slice(2);
const WORKER = { staging: "ledger-desk-staging", production: "ledger-desk-prod" }[place];
if (!traceIdOf(correlation) || !/^[A-Za-z0-9-]{32,64}$/.test(correlation) || !WORKER || !/^[1-7]$/.test(days)) {
  console.error("Use: zsh scripts/trace.sh <job number> [staging|production] [days back, 1 to 7]");
  process.exit(1);
}
const to = Date.now();
const lines: string[] = [];
const PAGE = 100;
let offset: string | null = null;
for (let page = 0; ; page += 1) {
  if (page === 50) { console.error("Stopped after 5,000 lines: this job has more, so what follows is incomplete."); break; }
  const filters = [{ key: "$metadata.service", type: "string", operation: "eq", value: WORKER }, { key: "correlation", type: "string", operation: "eq", value: correlation }];
  const out = execFileSync("npx", ["cf", "o11y", "telemetry", "query", "-q", "--query-id", "trace", "--view", "events", "--limit", String(PAGE), "--timeframe-from", String(to - Number(days) * 86_400_000), "--timeframe-to", String(to), "--parameters-filters", JSON.stringify(filters), ...(offset ? ["--offset", offset, "--offset-direction", "next"] : [])], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const got = storedLines(JSON.parse(out.slice(out.indexOf("{"))));
  lines.push(...got.lines);
  if (got.lines.length < PAGE || !got.last || got.last === offset) break;
  offset = got.last;
}
const file = toOtlp(lines, correlation);
if (!file) {
  console.log(`No span of ${correlation} on ${place} in the last ${days} days. Cloudflare keeps logs 7 days at most.`);
  process.exit(2);
}
mkdirSync(".wrangler/tmp/traces", { recursive: true });
const path = `.wrangler/tmp/traces/${correlation}.otlp.json`;
writeFileSync(path, `${JSON.stringify(file, null, 2)}\n`);
console.log(`Job ${correlation} on ${place}: trace ${traceIdOf(correlation)}\n`);
for (const l of timeline(lines, correlation)) console.log(l);
console.log(`\nOpenTelemetry file: ${path}`);

// Assumed by Claude:
// - Reads only. It signs in as whoever `cf` is signed in as on this computer.
