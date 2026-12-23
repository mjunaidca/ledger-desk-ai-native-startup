// Step 32: asks a real model the second check (src/search/check.ts) for each question in evals/retrieval.jsonl and its close
// lines, and keeps the yes or no in evals/retrieval-checks.json, so CI scores the search with no key and no call. All made-up
// words. It spends money: ask the founder first. Run again when a line, a question or the instruction changes.
//   LEDGER_LIVE_KEY=... node scripts/record-retrieval-checks.mjs --yes
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { askFor, readAnswer } from "../src/search/check.ts";
import { costUsd } from "../src/prices.ts";

const MODEL = "claude-haiku-5-5";
const MOST_USD = 0.25;
const list = join(mkdtempSync(join(tmpdir(), "candidates-32-")), "candidates.json");
spawnSync("npx", ["vitest", "run", "--config", "vitest.native.config.ts", "test/search/retrieval.node.ts"], { env: { ...process.env, CANDIDATES_TO: list, LEDGER_LIVE_KEY: "" }, stdio: "ignore" });
const FILE = new URL("../evals/retrieval-checks.json", import.meta.url);
const instruction = createHash("sha256").update(askFor("", []).system).digest("hex");
const print = (question, lines) => createHash("sha256").update(JSON.stringify([question, lines])).digest("hex");
// Answers recorded with today's instruction are kept, and only what has none is asked.
const before = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : null;
const kept = before?.instruction === instruction && before.model === MODEL ? before.answers : {};
const asks = JSON.parse(readFileSync(list, "utf8")).filter((a) => !kept[print(a.question, a.lines)]);
const letters = asks.reduce((n, a) => { const x = askFor(a.question, a.lines); return n + x.system.length + x.user.length; }, 0);
if (!process.argv.includes("--yes")) {
  console.log(`Would ask ${MODEL} ${asks.length} times (${letters} characters, all made up), and stop at ${MOST_USD} USD. Nothing was sent. Add --yes to send them.`);
  process.exit(0);
}
const key = process.env.LEDGER_LIVE_KEY;
if (!key) throw new Error("LEDGER_LIVE_KEY is not set.");
const answers = { ...kept };
let usd = 0;
for (const { question, lines } of asks) {
  if (usd >= MOST_USD) throw new Error("Stopped: the spending limit was reached. Nothing was kept.");
  const { system, user } = askFor(question, lines);
  const res = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" }, body: JSON.stringify({ model: MODEL, max_tokens: 3000, system, messages: [{ role: "user", content: user }] }) });
  if (!res.ok) throw new Error(`The model's API answered ${res.status}. Nothing was kept.`);
  const out = await res.json();
  usd += costUsd(MODEL, { input: out.usage.input_tokens, output: out.usage.output_tokens });
  if (out.stop_reason !== "end_turn") throw new Error(`The model stopped early (${out.stop_reason}). Nothing was kept. Spent so far: ${usd.toFixed(4)} USD.`);
  answers[print(question, lines)] = readAnswer(out.content.find((b) => b.type === "text")?.text ?? "", lines.length);
}
writeFileSync(FILE, JSON.stringify({ model: MODEL, recorded: new Date().toISOString().slice(0, 10), instruction, costUsd: (usd + (Object.keys(kept).length ? Number(before.costUsd) : 0)).toFixed(4), answers }, null, 1) + "\n");
console.log(`Kept ${asks.length} answers. Cost ${usd.toFixed(4)} USD.`);

// Assumed by Claude:
// - 3,000 tokens leave room for the thinking Haiku 5.5 does before it answers: with 200 its answer was cut short (22 December 2026).
// - Haiku 5.5 is tried first because it is the cheapest model with a recorded price.
