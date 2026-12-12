import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";
import { randomBytes } from "node:crypto";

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

export default defineConfig({
  plugins: [
    cloudflareTest({
      config: true,
      miniflare: { ...(db.hyperdrives ? { hyperdrives: db.hyperdrives } : {}), bindings: { LIVE_RUNS: "on", ANTHROPIC_API_KEY: key, LIVE_MODEL: process.env.LEDGER_LIVE_MODEL ?? "claude-sonnet-5-5", LIVE_MAX_USD: process.env.LEDGER_LIVE_MAX_USD ?? "3", ...db.bindings } },
    }),
  ],
  test: {
    globalSetup: ownerUrl ? ["test/live/postgres-setup.ts"] : [], include: ["test/live/**/*.live.ts"], // With records on a far-away database a job of several messages can take minutes.
    testTimeout: ownerUrl ? 600_000 : 180_000, hookTimeout: 60_000, fileParallelism: false, sequence: { concurrent: false } },
});
