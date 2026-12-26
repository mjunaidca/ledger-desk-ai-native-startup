// Step 45: turns the LIVEEDGERECORD line of a live edge-case run into test/edge-cases/recorded.json, and the
// LIVEEDGESIMULATED line of a run of the simulated expert's cases into recorded-simulated.json, and the LIVEEDGEUNSEEN line of a
// run of the new cases into recorded-unseen.json. None goes in another.
//   node scripts/record-edge-cases.mjs <file with the run's output>
// A run replaces the one before it for the same subject and model. A run of the made-up examples is never recorded.
import { readFileSync, writeFileSync } from "node:fs";

const [file] = process.argv.slice(2);
const FILES = { "LIVEEDGERECORD ": "recorded.json", "LIVEEDGESIMULATED ": "recorded-simulated.json", "LIVEEDGEUNSEEN ": "recorded-unseen.json" };
const line = file ? readFileSync(file, "utf8").split("\n").find((l) => Object.keys(FILES).some((m) => l.includes(m))) : undefined;
if (!line) {
  console.log("Give the file that holds a live run of the expert's or the simulated expert's cases. Nothing was written.");
  process.exit(1);
}
const MARK = Object.keys(FILES).find((m) => line.includes(m));
const at = new URL(`../test/edge-cases/${FILES[MARK]}`, import.meta.url);
const run = JSON.parse(line.slice(line.indexOf(MARK) + MARK.length));
if (!run.answers.length) {
  console.log("That run answered no case. Nothing was written.");
  process.exit(1);
}
const kept = JSON.parse(readFileSync(at, "utf8"));
kept.runs = [...kept.runs.filter((r) => r.subject !== run.subject || r.model !== run.model), run];
writeFileSync(at, `${JSON.stringify(kept, null, 2)}\n`);
console.log(`Recorded in ${FILES[MARK]}: ${run.answers.length} answers: ${run.subject} on ${run.model}, ${run.ranOn}, ${run.usd} USD.`);

// Assumed by Claude: only the newest run of each subject and model is kept; Git holds the older ones.
