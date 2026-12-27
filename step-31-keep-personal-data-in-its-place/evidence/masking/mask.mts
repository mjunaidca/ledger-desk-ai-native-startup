// Step 31: what our own code makes of each message, with the real filter. Free: no AI model is asked.
//   With privacy-filter/ running on this computer:  npx tsx <this file> <masked.json>      (from venture/product)
// It also looks again at the older test questions, because the rules changed after 22 December 2026.
import { readFileSync, writeFileSync } from "node:fs";
import { cleaner } from "../../../venture/product/src/privacy/clean";
import { filterFrom } from "../../../venture/product/src/privacy/filter";
const here = (f: string) => new URL(f, import.meta.url);
const clean = cleaner(filterFrom({ PRIVACY_FILTER_URL: "http://127.0.0.1:8080" }));
const once = async (text: string) => { const r = await clean("typed", text); if (!r.ok) throw new Error(r.say); return r.text; };
const { cases } = JSON.parse(readFileSync(here("cases.json"), "utf8")) as { cases: Array<{ id: string; say: string }> };
const messages = [];
for (const c of cases) messages.push({ id: c.id, given: c.say, masked: await once(c.say) });
const older = [];
const evals = "../../../venture/product/evals/";
for (const [set, file, key] of [["golden, step 16", "golden/cases.jsonl", "question"], ["tool choice, step 21", "tool-selection.jsonl", "say"], ["connector, step 34", "connector.jsonl", "say"], ["dashboard, step 38", "intents.jsonl", "say"]] as const) {
  const rows = readFileSync(here(evals + file), "utf8").trim().split("\n").map((l) => JSON.parse(l) as Record<string, string>);
  const changed = [];
  for (const r of rows) { const masked = await once(r[key]!); if (masked !== r[key]) changed.push({ id: r.id, given: r[key], masked }); }
  older.push({ set, questions: rows.length, unchanged: rows.length - changed.length, changed });
}
writeFileSync(process.argv[2]!, `${JSON.stringify({ messages, older }, null, 1)}\n`);
for (const o of older) console.log(`${o.set}: ${o.unchanged} of ${o.questions} unchanged`);
for (const m of messages) console.log(`${m.id} ${m.given === m.masked ? "UNCHANGED " : ""}${m.masked}`);

// Assumed by Claude: None
