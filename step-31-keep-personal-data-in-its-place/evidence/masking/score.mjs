// Step 31: scores the four logs of a run against PLAN.md and writes the report, with every answer that was not right.
//   node score.mjs <folder with the logs> <report.md>     exit 0: the marks were met; 1: not met, or not a valid comparison
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const RUNS = [1, 2];
const ARMS = ["typed", "masked"];

export function scored(rows, cases, masked) {
  const changed = new Set(masked.messages.filter((m) => m.given !== m.masked).map((m) => m.id));
  const count = (arm, ids, outcome = "right") => rows.filter((r) => r.arm === arm && ids.includes(r.id) && r.outcome === outcome).length;
  const ids = (want) => cases.filter(want).map((c) => c.id);
  const beside = ids((c) => c.group === "beside" && changed.has(c.id));
  const same = ids((c) => !changed.has(c.id));
  const about = ids((c) => c.group === "about");
  const invalid = [];
  for (const arm of ARMS) {
    for (const run of RUNS) {
      for (const c of cases) {
        if (rows.filter((r) => r.arm === arm && r.run === run && r.id === c.id).length !== 1) invalid.push(`${arm}, run ${run}, ${c.id}: no single answer was kept`);
      }
    }
  }
  const all = beside.length * RUNS.length;
  const typed = count("typed", beside);
  const hidden = count("masked", beside);
  if (typed < Math.ceil(all * 0.8)) invalid.push(`only ${typed} of ${all} were right as typed, under 80%, so the comparison says nothing about hiding`);
  const wrongAbout = count("masked", about, "wrong");
  return { all, typed, hidden, same, about, count, invalid, besideMet: typed - hidden <= 2, wrongAbout, aboutMet: wrongAbout === 0 };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [folder, to] = process.argv.slice(2);
  const here = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), "utf8"));
  const { cases } = here("cases.json");
  const masked = here("masked.json");
  const rows = [];
  const spend = [];
  for (const arm of ARMS) {
    for (const run of RUNS) {
      for (const line of readFileSync(join(folder, `${arm}-${run}.log`), "utf8").split("\n")) {
        if (line.startsWith("MASKING {")) rows.push({ run, ...JSON.parse(line.slice(8)) });
        if (line.startsWith("MASKINGSPEND {")) spend.push(JSON.parse(line.slice(13)));
      }
    }
  }
  const s = scored(rows, cases, masked);
  if (spend.length !== 4 || spend.some((x) => x.dry)) s.invalid.push("these are not four paid runs");
  const met = !s.invalid.length && s.besideMet && s.aboutMet;
  const n = s.about.length * RUNS.length;
  const cell = (t) => String(t).replaceAll("|", "\\|").replace(/\s+/g, " ").slice(0, 500);
  const outcomes = (id, arm) => rows.filter((r) => r.id === id && r.arm === arm).sort((a, b) => a.run - b.run).map((r) => r.outcome).join(", ");
  const say = new Map(masked.messages.map((m) => [m.id, m.masked]));
  const result = [
    `**${s.invalid.length ? "NOT A VALID COMPARISON." : met ? "Both marks were met." : "Not both marks were met."}**`,
    `Where the detail stood beside the question: ${s.typed} of ${s.all} right as typed, ${s.hidden} of ${s.all} with it hidden (at most 2 fewer allowed).`,
    `Where the question was about the detail: ${s.count("typed", s.about)} of ${n} right as typed, ${s.count("masked", s.about)} of ${n} with it hidden, and ${s.wrongAbout} wrong answers given as fact (0 allowed).`,
  ].join(" ");
  const text = [
    "# Does hiding personal details make the worker's answers worse?", "", result, "",
    ...s.invalid.map((w) => `- ${w}`), ...(s.invalid.length ? [""] : []),
    `Model: ${spend[0]?.model}. Ended ${spend.map((x) => x.at).sort().at(-1)?.slice(0, 16).replace("T", " ")} UTC. Cost: $${spend.reduce((a, x) => a + x.usd, 0).toFixed(4)}.`, "",
    "The messages, the books and the right answers were made up by an AI (Claude) before the run. No accountant checked them.", "",
    "| Message | As the worker got it when hidden | As typed (2 runs) | Hidden (2 runs) |", "| --- | --- | --- | --- |",
    ...cases.map((c) => `| ${c.id}, ${c.group}${s.same.includes(c.id) ? ", nothing was hidden" : ""} | ${cell(say.get(c.id))} | ${outcomes(c.id, "typed")} | ${outcomes(c.id, "masked")} |`), "",
    "## Every answer that was not right", "",
    ...rows.filter((r) => r.outcome !== "right").map((r) => `- **${r.id}, ${r.arm}, run ${r.run}, ${r.outcome}:** ${cell(r.reply)}${r.drafts.length ? ` Drafted: ${cell(JSON.stringify(r.drafts))}` : ""}`), "",
    "## Assumed by Claude", "",
    "- Code decides what is right (judge.mjs), and no AI judge. A figure anywhere in the reply counts, so the answers that were not right are printed here to be read.", "",
  ].join("\n");
  writeFileSync(to, text);
  console.log(text.split("\n").slice(2, 8).join("\n"));
  process.exit(met ? 0 : 1);
}

// Assumed by Claude: None
