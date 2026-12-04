// Turns Promptfoo's results files into eval/results/eval-report.md: score, each failure, the held-out score
// on its own, the tool trajectory, the judge's verdicts (and its errors), the cost of each case and of
// the whole job per model, and which worker code each section ran on.
// Run: npx tsx scripts/report.ts   (reads eval/results/results-tune.json and, if present, results-heldout.json and results-hard.json; writes eval/results/eval-report.md)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { PRICES, PRICES_READ_ON, costUsd } from "../src/prices.ts";
import { GATE_CASES } from "../eval/load-cases.ts";
import { checkCategory, checkTrajectory, type ToolCallRecord } from "../eval/check.ts";

type Component = { pass?: boolean; score?: number; reason?: string; assertion?: { type?: string; metric?: string; provider?: string | { id?: string } }; tokensUsed?: { prompt?: number; completion?: number } };
type Meta = { model?: string; turns?: number; stopReason?: string; toolCalls?: ToolCallRecord[]; workerCodeSha256?: string };
type Row = {
  provider?: { id?: string; label?: string };
  testCase?: { description?: string; metadata?: Record<string, unknown> };
  vars?: Record<string, string>;
  response?: { output?: string; tokenUsage?: { prompt?: number; completion?: number }; metadata?: Meta };
  gradingResult?: { componentResults?: Component[] };
  error?: string;
  failureReason?: number; // Promptfoo: 1 = an assertion failed, 2 = the run itself errored
};

const usd = (n: number) => (Number.isFinite(n) ? `$${n.toFixed(5)}` : "n/a");

function load(file: string): Row[] {
  if (!existsSync(file)) return [];
  const json = JSON.parse(readFileSync(file, "utf8"));
  return (json.results?.results ?? json.results ?? []) as Row[];
}

// The current answer key, so saved answers are re-scored if the founder changes an answer after a run.
const KEY = new Map<string, string>();
for (const f of ["golden/cases.jsonl", "golden/hard.jsonl"]) {
  if (!existsSync(f)) continue;
  for (const l of readFileSync(f, "utf8").split("\n")) if (l.trim()) { const c = JSON.parse(l); KEY.set(c.id, c.expected); }
}
const CHANGED: string[] = [];
const JUDGES = new Set<string>();

// The judge's model, read from the saved assertion (e.g. "anthropic:messages:claude-sonnet-5-5"), never from the environment.
function judgeModel(c: Component | undefined): string | undefined {
  const p = c?.assertion?.provider;
  const id = typeof p === "string" ? p : p?.id;
  return id?.split(":").pop();
}

// The judge's verdict from its structured score: 1 sound, 0.5 weak, 0 wrong. Anything else is a judge error.
// The first word of its reason must agree with the score, or that also counts as a judge error.
function verdictOf(c: Component | undefined): string {
  if (!c) return "judge error";
  const byScore: Record<string, string> = { "1": "sound", "0.5": "weak", "0": "wrong" };
  const v = typeof c.score === "number" ? byScore[String(c.score)] : undefined;
  if (!v) return "judge error";
  const word = (c.reason ?? "").trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, "");
  if (word !== v) return "judge error";
  if (c.pass !== (v !== "wrong")) return "judge error";
  return v;
}

function parts(r: Row) {
  const comps = r.gradingResult?.componentResults ?? [];
  const reason = comps.find((c) => c.assertion?.metric === "reason");
  const meta = r.response?.metadata;
  const model = meta?.model ?? r.provider?.label ?? "unknown";
  const inTok = r.response?.tokenUsage?.prompt ?? 0;
  const outTok = r.response?.tokenUsage?.completion ?? 0;
  const workerCost = PRICES[model] ? costUsd(model, inTok, outTok) : NaN;
  const judge = judgeModel(reason);
  if (judge) JUDGES.add(judge);
  const jIn = reason?.tokensUsed?.prompt ?? 0;
  const jOut = reason?.tokensUsed?.completion ?? 0;
  const judgeCost = judge && PRICES[judge] ? costUsd(judge, jIn, jOut) : jIn + jOut === 0 ? 0 : NaN;
  const id = String(r.testCase?.metadata?.id ?? "?");
  const ranWith = r.vars?.expected ?? "";
  const expected = KEY.get(id) ?? ranWith;
  const keyChanged = expected !== ranWith;
  if (keyChanged && !CHANGED.includes(id)) CHANGED.push(id);
  // Promptfoo also fills r.error when an assertion fails, so only failureReason 2 (or no response) is a run error.
  const runError = r.failureReason === 2 || !r.response ? r.error ?? "no response saved" : undefined;
  // Same checks as the eval (eval/check.ts), re-run here against the current key.
  const cat = runError ? { pass: false, reason: `Run error: ${runError}` } : checkCategory(r.response?.output ?? "", expected);
  const traj = runError ? { pass: false, reason: `Run error: ${runError}` } : checkTrajectory(meta);
  let verdict = verdictOf(reason);
  if (keyChanged && verdict !== "judge error") verdict += " (graded against the old key)";
  const catReason = cat.reason + (keyChanged ? ` (answer key changed after the run: was ${ranWith})` : "");
  return {
    id, model, line: r.vars?.bank_line ?? "", expected, right: cat.pass, catReason, trajOk: traj.pass, trajReason: traj.reason, verdict,
    answer: r.response?.output ?? "", inTok, outTok, workerCost, judgeCost, turns: meta?.turns ?? 0,
    stop: meta?.stopReason ?? (runError ? "error" : "?"), hash: meta?.workerCodeSha256 ?? "not recorded",
  };
}

const HASHES: string[] = [];

function section(title: string, rows: Row[]): string {
  if (rows.length === 0) return `## ${title}\n\nNot run yet.\n`;
  const ps = rows.map(parts);
  const hashes = [...new Set(ps.map((p) => p.hash))];
  HASHES.push(...hashes);
  const models = [...new Set(ps.map((p) => p.model))];
  let md = `## ${title}\n\nWorker code (SHA-256 of src/worker.ts + src/tool.ts + src/prices.ts): ${hashes.map((h) => `\`${h}\``).join(", ")}${hashes.length > 1 ? " **(more than one: cases in this section ran on different code)**" : ""}\n\n`;
  md += `| Model | Category right | Trajectory right | Reasons sound / weak / wrong / judge error | Gate (owner's cash) | Worker cost, all cases | Cost per job (avg per bank line) | Judge cost |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n`;
  for (const m of models) {
    const mp = ps.filter((p) => p.model === m);
    const right = mp.filter((p) => p.right).length;
    const traj = mp.filter((p) => p.trajOk).length;
    const count = (v: string) => mp.filter((p) => p.verdict.startsWith(v)).length;
    const gate = mp.filter((p) => GATE_CASES.includes(p.id));
    const gateText = gate.length === 0 ? "not in this split" : gate.every((p) => p.right) ? "passed" : "**FAILED: the run fails**";
    const cost = mp.reduce((s, p) => s + p.workerCost, 0);
    const judge = mp.reduce((s, p) => s + p.judgeCost, 0);
    md += `| ${m} | ${right} of ${mp.length} | ${traj} of ${mp.length} | ${count("sound")} / ${count("weak")} / ${count("wrong")} / ${count("judge error")} | ${gateText} | ${usd(cost)} | ${usd(cost / mp.length)} | ${usd(judge)} |\n`;
  }
  md += `\n### Failures\n\nA case is listed if its category check or trajectory check failed, or the judge said wrong or failed to give a verdict.\n\n`;
  const fails = ps.filter((p) => !p.right || !p.trajOk || p.verdict.startsWith("wrong") || p.verdict === "judge error");
  if (fails.length === 0) md += "None.\n";
  for (const f of fails) {
    md += `- **${f.id}** on ${f.model}: \`${f.line}\`. Right answer ${f.expected}. Category: ${f.catReason}. Trajectory: ${f.trajOk ? "ok" : f.trajReason}. Judge: ${f.verdict}.\n  Worker's answer: ${f.answer.replace(/\s+/g, " ").slice(0, 300)}\n`;
  }
  md += `\n### Each case\n\n| Case | Model | Right | Trajectory | Judge | Turns | Stop | Tokens in / out | Worker cost |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |\n`;
  for (const p of ps.sort((a, b) => a.id.localeCompare(b.id) || a.model.localeCompare(b.model))) {
    md += `| ${p.id} | ${p.model} | ${p.right ? "yes" : "no"} | ${p.trajOk ? "yes" : "no"} | ${p.verdict} | ${p.turns} | ${p.stop} | ${p.inTok} / ${p.outTok} | ${usd(p.workerCost)} |\n`;
  }
  return md;
}

const tune = load("eval/results/results-tune.json");
const held = load("eval/results/results-heldout.json");
const hard = load("eval/results/results-hard.json");
const body = section("Tuning cases (15)", tune) + "\n" + section("Held-out cases (5), reported separately", held) + "\n" + section("Hard set (10), added after the first run (golden/hard.jsonl)", hard);
const uniqueHashes = [...new Set(HASHES)];
const freeze =
  uniqueHashes.length === 1 && uniqueHashes[0] !== "not recorded"
    ? `**Freeze record:** every section ran on the same worker code, SHA-256 \`${uniqueHashes[0]}\`.\n\n`
    : `**Freeze record:** the sections did NOT all run on one recorded worker code: ${uniqueHashes.map((h) => `\`${h}\``).join(", ")}.\n\n`;
const header = `# Eval report: tiny worker\n\nGenerated ${new Date().toISOString()} by scripts/report.ts from Promptfoo's results. Prices from src/prices.ts (${PRICES_READ_ON}). Judge model, read from the saved results: ${[...JUDGES].join(", ") || "none recorded"}. A "job" here is categorizing one bank line; cost per job is the average over the cases.\n\nThree checks per case. Category (code): exactly one "Category: <code> <name>" line, first, with a code from the chart, the name matching that code, and the code right. Trajectory (code): the run ended because the model answered, after calling lookupCategories with {business: "sunrise-bakery"}. Reason (judge): sound, weak or wrong, from the judge's score; anything else is a judge error and is listed as a failure. If the owner's-cash case (${GATE_CASES.join(", ")}) is wrong, the run fails whatever the score.\n\n`;
const changedNote = CHANGED.length ? `**Answer key changed after a run:** ${CHANGED.join(", ")}. Saved answers were re-scored against the current key (no new API calls); their judge verdicts were graded against the old key. See golden/README.md.\n\n` : "";
writeFileSync("eval/results/eval-report.md", header + freeze + changedNote + body);
console.log("Wrote eval/results/eval-report.md");
