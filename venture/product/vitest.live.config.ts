import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";
import { randomBytes } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { ruleLines } from "./test/edge-cases/rule-search";
import { standInSpans } from "./test/privacy/kit";

// Live runs of the close worker with a real model. They spend money, so `npm test` never runs them.
// The key comes from the environment of the one command that starts the run, never from a file:
//   LEDGER_LIVE_KEY=... LEDGER_LIVE_MODEL=claude-sonnet-5-5 npx vitest run --config vitest.live.config.ts
const key = process.env.LEDGER_LIVE_KEY;
if (!key) throw new Error("LEDGER_LIVE_KEY is not set. Live runs spend money; set it only for the one command that runs them.");

// With LEDGER_LIVE_DATABASE_URL (a dev branch's direct connection string, the owner's, from the
// command line only) the door's records go to Postgres. The owner's string stays in Node
// (test/live/postgres-setup.ts). The Worker gets a Hyperdrive binding that logs in as
// ledger_worker with a password made up for this run. Locally a Hyperdrive binding connects
// straight to the database; the pooled Hyperdrive service exists only once deployed.
const ownerUrl = process.env.LEDGER_LIVE_DATABASE_URL;
const db: { hyperdrives?: Record<string, string>; bindings: Record<string, string> } = { bindings: {} };
if (ownerUrl) {
  const run = `${Date.now().toString(36)}${randomBytes(3).toString("hex")}`;
  const plan = { ownerUrl, database: `ledger_live_${run}`, password: randomBytes(24).toString("hex"), port: 47000 + Math.floor(Math.random() * 900), role: `ledger_worker_${run}` };
  process.env.LEDGER_LIVE_DB_PLAN = JSON.stringify(plan);
  const worker = new URL(ownerUrl);
  worker.username = plan.role;
  worker.password = plan.password;
  worker.pathname = `/${plan.database}`;
  db.hyperdrives = { RECORDS_DB: worker.toString() };
  db.bindings = { SETUP_DESK: `http://127.0.0.1:${plan.port}`, LIVE_RUN: run };
}

// The ten made-up receipts (step 21), read here in Node because a test inside the Workers runtime cannot open files.
const dir = new URL("./evals/receipts/files/", import.meta.url);
const RECEIPT_FILES = JSON.stringify(Object.fromEntries(readdirSync(dir).filter((f) => /\.(png|pdf)$/.test(f)).map((f) => [f, readFileSync(new URL(f, dir)).toString("base64")])));

// Step 45: what our worker has in the product and lacked in the first paid run of the edge cases (25 December 2026): the check
// that hides personal details, as the free tests stand it in, and the expert's approved rules to search. For that run only.
const edge = Boolean(process.env.LEDGER_LIVE_SUBJECT);
const ksor = new URL("../ksor/", import.meta.url);
const RULE_LINES = edge ? JSON.stringify(await ruleLines(JSON.parse(readFileSync(new URL("build.lock.json", ksor), "utf8")), (path) => readFileSync(new URL(`knowledge/${path}`, ksor), "utf8"))) : "[]";
const filter = async (request: Request) => Response.json({ spans: standInSpans(((await request.json()) as { text: string }).text).map((s) => ({ ...s, score: 1 })) });

// Step 45: a model that isn't Claude is asked with the Cloudflare login already on this computer, as in step 29's trial. The login
// stays in Wrangler: neither this file nor the test sees a token. Too busy is told apart, because it is not charged.
// The header keeps one conversation on one machine, so what was read before is charged at the lower price for cached words.
let cloudflare: Promise<{ env: { AI: { run(model: string, input: unknown, options?: unknown): Promise<unknown> } } }> | undefined;
const otherModel = async (request: Request) => {
  const { model, ...asked } = (await request.json()) as { model: string };
  cloudflare ??= import("wrangler").then((w) => w.getPlatformProxy({ configPath: new URL("./evals/model-trial/wrangler.jsonc", import.meta.url).pathname, persist: false })) as never;
  try {
    return Response.json(await (await cloudflare!).env.AI.run(model, asked, { extraHeaders: { "x-session-affinity": request.headers.get("x-session-affinity") ?? "" } }));
  } catch (e) {
    const said = e instanceof Error ? e.message : String(e);
    return new Response(said, { status: /\b(3040|3036|429)\b|capacity/i.test(said) ? 429 : 502 });
  }
};
const OTHER = (process.env.LEDGER_LIVE_MODEL ?? "").startsWith("@cf/");

export default defineConfig({
  plugins: [
    cloudflareTest({
      config: true,
      miniflare: { ...(edge ? { serviceBindings: { PRIVACY_FILTER: filter, ...(OTHER ? { OTHER_MODEL: otherModel } : {}) } } : {}), ...(db.hyperdrives ? { hyperdrives: db.hyperdrives } : {}), bindings: { LIVE_RUNS: "on", ANTHROPIC_API_KEY: key, LIVE_MODEL: process.env.LEDGER_LIVE_MODEL ?? "claude-sonnet-5-5", LIVE_MAX_USD: process.env.LEDGER_LIVE_MAX_USD ?? "3", TOOL_REQUESTS: readFileSync(new URL("./evals/tool-selection.jsonl", import.meta.url), "utf8"), RECEIPT_FILES, RECEIPT_SET: process.env.LEDGER_LIVE_SET ?? "first", RECEIPT_ONLY: process.env.LEDGER_LIVE_ONLY ?? "", EDGE_SUBJECT: process.env.LEDGER_LIVE_SUBJECT ?? "", EDGE_DRY: process.env.LEDGER_LIVE_DRY ?? "", RULE_LINES, ...db.bindings } } as never,
    }),
  ],
  test: {
    globalSetup: ownerUrl ? ["test/live/postgres-setup.ts"] : [], include: ["test/live/**/*.live.ts"], // With records on a far-away database a job of several messages can take minutes.
    testTimeout: ownerUrl ? 600_000 : 180_000, hookTimeout: 60_000, fileParallelism: false, sequence: { concurrent: false } },
});

// Assumed by Claude (step 45): the edge-case run shares these settings; LEDGER_LIVE_SUBJECT says who is asked.
