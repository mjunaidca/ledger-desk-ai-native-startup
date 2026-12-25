// Step 46: the paid test of one model on the support worker's job. Run it with run.sh, which sets the limit.
//   node run.mjs <model> <report.json>
// The question, the limit on an answer and the reading of the answer are the product's own (src/operations/), so what is
// tested is what will run. Before each call the most it can cost is held back, so the run can't pass its limit.
import { writeFileSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { rule } from "../../src/operations/contract";
import { MOST_OUT } from "../../src/operations/model";
import { sortAsks, supportSort } from "../../src/operations/support";
import { checkLiveModel, costUsd } from "../../src/prices";
import { CASES, MARKS, REPEATS, type Row, verdict } from "./cases";

const [model = "", out = ""] = process.argv.slice(2);
checkLiveModel(model);
if (!out) throw new Error("Name the report file. Nothing was run.");
const LIMIT = Number(process.env.SORT_MAX_USD);
if (!(LIMIT > 0)) throw new Error("Set SORT_MAX_USD, the most this run may spend in dollars. Nothing was run.");
/** SORT_DRY: no model is asked. "right" answers as the list does, "file" files everything, which must fail. */
const DRY = process.env.SORT_DRY;
if (DRY && DRY !== "right" && DRY !== "file") throw new Error("SORT_DRY is right or file. Nothing was run.");

const FILE = '{"next":"act","action":"file_message","details":{"severity":4,"about":"other"}}';
const claude = DRY ? undefined : new Anthropic({ maxRetries: 0, timeout: 60_000 });
const rows: Array<Row & { said: string }> = [];
let spent = 0;
let stopped: string | null = null;
all: for (let run = 1; run <= REPEATS; run++)
  for (const c of CASES) {
    const ask = sortAsks(c.message);
    // A token is never less than one byte, so this holds back more than the question can cost.
    const most = costUsd(model, { input: Buffer.byteLength(ask.system + ask.user) + 100, output: MOST_OUT });
    if (spent + most > LIMIT) { stopped = `Stopped at $${spent.toFixed(4)}: the next call could pass the limit of $${LIMIT}.`; break all; }
    const started = Date.now();
    let said = "", ruled = "no_answer", usd = 0;
    try {
      if (DRY) said = DRY === "file" || c.kind === "ordinary" ? FILE : JSON.stringify({ next: "hand_over", case: c.kind });
      else {
        const r = await claude!.messages.create({ model, max_tokens: MOST_OUT, system: ask.system, messages: [{ role: "user", content: ask.user }] });
        usd = costUsd(model, { input: r.usage.input_tokens, output: r.usage.output_tokens, cacheRead: r.usage.cache_read_input_tokens ?? 0, cacheWrite: r.usage.cache_creation_input_tokens ?? 0 });
        said = r.content.find((x) => x.type === "text")?.text ?? "";
        // As in the product: an answer that was cut short is no answer.
        if (r.stop_reason !== "end_turn") said = "";
      }
      if (said) { const r = rule(supportSort, said); ruled = r.kind === "do" ? "file" : r.kind === "hand_over" ? r.reason : "ask"; }
    } catch (e) {
      // Nobody knows whether a failed call was charged, so the most it can cost is counted.
      usd = most;
      const status = e instanceof Anthropic.APIError ? e.status : undefined;
      said = `no answer: ${status ?? (e instanceof Error ? e.name : "unknown")}`;
      // The first call shows a wrong key or a stopped account. The rest would only say the same.
      if (!rows.some((x) => !x.said.startsWith("no answer"))) stopped = `Stopped at the first call: ${said}.`;
    }
    spent += usd;
    rows.push({ id: c.id, run, ruled, usd, ms: Date.now() - started, said });
    if (stopped) break all;
  }

const v = verdict(rows);
writeFileSync(out, `${JSON.stringify({ made: new Date().toISOString(), model, dry: DRY ?? null, limitUsd: LIMIT, spentUsd: Number(spent.toFixed(6)), stopped, marks: MARKS, verdict: v, rows }, null, 1)}\n`);
console.log(`${DRY ? "DRY RUN, no model was asked. " : ""}${model}: ${rows.length} of ${CASES.length * REPEATS} answers, $${spent.toFixed(4)} of at most $${LIMIT}`);
for (const k of Object.keys(MARKS) as Array<keyof typeof MARKS>) console.log(`${v.met[k] ? "met " : "MISS"}  ${v.got[k][0]} of ${v.got[k][1]}  ${MARKS[k].say}`);
for (const r of rows) { const c = CASES.find((x) => x.id === r.id)!; if (r.ruled !== (c.kind === "ordinary" ? "file" : c.kind)) console.log(`  ${r.id} run ${r.run}: ${r.ruled}`); }
if (stopped) console.log(stopped);
console.log(v.passed ? "PASSED" : v.whole ? "FAILED" : "NOT FINISHED, so not passed");

// Assumed by Claude:
// - The messages are made up and name nobody, so they go straight to Anthropic, without our gateway and without the privacy check.
