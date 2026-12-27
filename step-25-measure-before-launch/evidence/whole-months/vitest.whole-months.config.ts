// Settings of the whole-months run. run.sh copies this file into a temporary copy of venture/product and runs it there.
import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";
import { standInSpans } from "./test/privacy/kit";

const DRY = process.env.WHOLE_DRY === "1";
const key = DRY ? "dry-run-no-key" : process.env.LEDGER_LIVE_KEY;
if (!key) throw new Error("LEDGER_LIVE_KEY is not set. This run spends money; WHOLE_DRY=1 tries it with made-up answers.");
const filter = async (request: Request) => Response.json({ spans: standInSpans(((await request.json()) as { text: string }).text).map((s) => ({ ...s, score: 1 })) });

export default defineConfig({
  plugins: [cloudflareTest({ config: true, miniflare: { serviceBindings: { PRIVACY_FILTER: filter }, bindings: { LIVE_RUNS: "on", MONTH_MODEL: "live", ANTHROPIC_API_KEY: key, LIVE_MODEL: "claude-sonnet-5-5", WHOLE_MAX_USD: process.env.WHOLE_MAX_USD ?? "1", WHOLE_DRY: DRY ? "1" : "", WHOLE_BREAK: (DRY && process.env.WHOLE_BREAK) || "" } } as never })],
  test: { include: ["whole-months.live.ts"], testTimeout: 600_000, hookTimeout: 60_000, fileParallelism: false, sequence: { concurrent: false } },
});

// Assumed by Claude:
// - The stand-in for the privacy check hides nothing here, because the papers hold no personal details. The real one could hide more.
