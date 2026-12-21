// Step 28 (A2): turns the LIVETOOLRECORD line of a live tool-selection run into evals/tool-selection.recorded.json.
//   node scripts/record-tool-selection.mjs <file with the run's output>
// It copies only what the run printed: the date, model, fingerprint, cost and each request's words and first tool.
import { readFileSync, writeFileSync } from "node:fs";

const [file] = process.argv.slice(2);
if (!file) { console.log("Give the file that holds the live run's output. Nothing was written."); process.exit(1); }
const line = readFileSync(file, "utf8").split("\n").find((l) => l.includes("LIVETOOLRECORD "));
if (!line) { console.log("No LIVETOOLRECORD line in that file. Nothing was written."); process.exit(1); }
const rec = JSON.parse(line.slice(line.indexOf("LIVETOOLRECORD ") + 15));
if (rec.choices.some((c) => typeof c.asked !== "string")) { console.log("This run did not print the words it asked. Nothing was written."); process.exit(1); }
const out = { about: JSON.parse(readFileSync(new URL("../evals/tool-selection.recorded.json", import.meta.url), "utf8")).about, ...rec };
writeFileSync(new URL("../evals/tool-selection.recorded.json", import.meta.url), `${JSON.stringify(out, null, 2)}\n`);
console.log(`Recorded ${rec.choices.length} choices from ${rec.model} on ${rec.recordedAt}, ${rec.costUsd} USD.`);
