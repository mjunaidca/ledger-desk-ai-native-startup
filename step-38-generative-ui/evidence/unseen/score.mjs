// Step 38: scores a saved run of the unseen questions and writes the report.
//   node score.mjs <results.json> <report.md>     exit 0: at or above the mark in PLAN.md; 1: below it, or not a valid run
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { rowsOf, wrongBuild } from "../../../venture/product/evals/connector/report.mjs";
import { stamp } from "../../../venture/product/scripts/build-stamp.mjs";
import { questions } from "./tests.mjs";

const TIMES = 3;
const NEEDED = 17;
/** A question is right when at least two of its three answers were. */
export function scored(rows, ids) {
  const each = ids.map((id) => {
    const mine = rows.filter((r) => r.id === id);
    return { id, rows: mine, right: mine.filter((r) => r.right).length };
  });
  const invalid = each.filter((q) => q.rows.length !== TIMES).map((q) => `${q.id} was asked ${q.rows.length} times, not ${TIMES}`);
  if (rows.length !== ids.length * TIMES) invalid.push(`${rows.length} answers, not ${ids.length * TIMES}`);
  return { each, invalid, right: each.filter((q) => q.right >= 2).length, answers: rows.filter((r) => r.right).length };
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [from, to] = process.argv.slice(2);
  const saved = JSON.parse(readFileSync(from, "utf8"));
  const rows = rowsOf(saved);
  const set = questions();
  const { each, invalid, right, answers } = scored(rows, set.map((c) => c.id));
  const meta = saved.results.results.map((r) => r.response?.metadata).find((m) => m?.connector) ?? {};
  invalid.push(...wrongBuild(rows, stamp()));
  if (meta.connector === "stub") invalid.push("a stand-in answered, not the deployed connector");
  const cell = (s) => String(s).replaceAll("|", "\\|").replace(/\s+/g, " ").slice(0, 400);
  const commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: new URL(".", import.meta.url).pathname }).toString().trim();
  const kinds = [...Map.groupBy(each, (q) => set.find((c) => c.id === q.id).kind)].map(([k, l]) => `| ${k} | ${l.filter((q) => q.right >= 2).length} of ${l.length} |`);
  const verdict = invalid.length ? "NOT A VALID RUN." : right >= NEEDED ? "Passed." : "Not passed.";
  const text = [
    "# Unseen dashboard questions", "",
    `**${right} of ${set.length} right; ${NEEDED} needed. ${verdict}** Single answers right: ${answers} of ${rows.length}.`, "",
    ...invalid.map((w) => `- ${w}`), ...(invalid.length ? [""] : []),
    `Run started ${new Date(saved.results.timestamp).toISOString().slice(0, 16).replace("T", " ")} UTC. Connector: ${meta.connector}. Model: ${meta.model}. Commit: ${commit}. Cost: $${rows.reduce((n, r) => n + r.cost, 0).toFixed(4)}.`, "",
    "The questions and the right answers were written by an AI (Claude), not by an expert or a customer. Nothing was tuned on them.", "",
    "| Kind | Right |", "| --- | --- |", ...kinds, "",
    "| Question | Right answers | Asked | Why the others missed |", "| --- | --- | --- | --- |",
    ...each.map((q) => `| ${q.id} | ${q.right} of ${q.rows.length} | ${cell(q.rows[0]?.say ?? "")} | ${cell([...new Set(q.rows.filter((r) => !r.right).map((r) => r.why))].join(" // "))} |`), "",
    ...rows.filter((r) => !r.right && r.said).map((r) => `**What ${r.id} said when it missed:** ${cell(r.said)}\n`),
    "## Assumed by Claude", "",
    "- Two of three answers right makes a question right. The mark was set before the run (PLAN.md).",
    "- The Claude API stands in for an AI app, as in step 34. An app adds its own instructions, so its choice can differ.", "",
  ].join("\n");
  writeFileSync(to, text);
  console.log(text.split("\n").slice(0, 12).join("\n"));
  process.exit(invalid.length || right < NEEDED ? 1 : 0);
}

// Assumed by Claude: None
