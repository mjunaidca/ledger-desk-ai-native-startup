// The worker's own test questions, through the real filter service, as a person would send them.
//   (cd privacy-filter && npm start) in one terminal, then: npx tsx evals/privacy/golden.mts
// A question that comes out letter for letter the same gives the AI the same input, so masking can't change its answer.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const at = (f: string) => fileURLToPath(new URL(f, import.meta.url).href);
import { cleaner } from "../../src/privacy/clean";
import { filterFrom } from "../../src/privacy/filter";
const read = (f: string) => readFileSync(at(f), "utf8").trim().split("\n").map((l) => JSON.parse(l) as Record<string, unknown>);
const clean = cleaner(filterFrom({ PRIVACY_FILTER_URL: "http://127.0.0.1:8080" }));
const out: object[] = [];
for (const [set, file, key] of [["golden", "../golden/cases.jsonl", "question"], ["tool selection", "../tool-selection.jsonl", "say"]] as const)
  for (const c of read(file)) {
    const text = c[key];
    if (typeof text !== "string") throw new Error(`No ${key} in ${file}: ${Object.keys(c).join(", ")}`);
    const r = await clean("typed", text);
    out.push({ set, id: c.id, same: r.ok && r.text === text, ...(r.ok && r.text === text ? {} : { text, got: r }) });
  }
writeFileSync(at("./golden-results.json"), JSON.stringify(out, null, 1));
for (const set of ["golden", "tool selection"]) console.log(set, out.filter((o) => (o as { set: string }).set === set && (o as { same: boolean }).same).length, "unchanged of", out.filter((o) => (o as { set: string }).set === set).length);
for (const o of out) if (!(o as { same: boolean }).same) console.log(JSON.stringify(o));

// Assumed by Claude:
// - Same input, same chance of a right answer: the AI itself is not run here, so this is not a new accuracy score.
