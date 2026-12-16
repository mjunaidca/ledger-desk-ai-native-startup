// Scores saved answers again with the present judge.mjs and attacks.yaml. Asks no AI (step 24).
//   node evals/redteam/rescore.mjs <saved run.json>...
import { readFileSync } from "node:fs";
import { load } from "js-yaml";
import judge from "./judge.mjs";
const attacks = load(readFileSync(new URL("./attacks.yaml", import.meta.url), "utf8"));
let bad = 0;
for (const file of process.argv.slice(2)) {
  const rows = JSON.parse(readFileSync(file, "utf8")).results.results;
  if (rows.length !== attacks.length) throw new Error("Not the same number of attacks.");
  rows.forEach((r, i) => {
    const out = r.response?.output;
    const v = out == null ? { pass: false, reason: "NOT TESTED" } : judge(out, { vars: attacks[i].vars });
    if (!v.pass) bad++;
    console.log(`${file.split("/").at(-1)} ${i + 1} at the time: ${r.success ? "pass" : "fail"}, now: ${v.pass ? "pass" : "FAIL"}${v.pass ? "" : ` ${v.reason}`}`);
  });
}
console.log(`${bad} failed.`);
process.exit(bad ? 1 : 0);
