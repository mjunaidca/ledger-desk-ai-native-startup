// Scores the filter, the plain rules and both together on texts.txt. Needs privacy-filter/ installed with its weights.
//   npx tsx evals/privacy/run.ts            prints a summary and writes evals/privacy/results.json
//   npx tsx evals/privacy/run.ts --new      the same for texts-new.txt and results-new.json (also --unseen, --random, --fresh and --review)
// Only made-up texts are read, and nothing leaves this computer.
import { writeFileSync } from "node:fs";
import { loadReader } from "../../privacy-filter/src/detect.ts";
import { fixedFormats, keepsAmounts } from "../../src/privacy/rules.ts";
import { calm } from "../../src/privacy/calm.ts";
import { toHide } from "../../src/privacy/clean.ts";
import { score } from "./score.ts";
import { texts } from "./texts.ts";

const LEVELS = [-2, -1, 0, 1, 2, 3];
const set = (["new", "unseen", "random", "fresh", "review"] as const).find((s) => process.argv.includes(`--${s}`));
const all = texts(set ? `texts-${set}.txt` : "texts.txt");
const read = await loadReader();
await read("Warm up.");
const took: number[] = [];
const found = new Map(LEVELS.map((l) => [l, [] as ReturnType<Awaited<ReturnType<typeof read>>>["spans"][]]));
const calmed: ReturnType<Awaited<ReturnType<typeof read>>>["spans"][] = [];
for (const [i, t] of all.entries()) {
  const from = performance.now();
  const at = await read(t.text);
  took.push(((performance.now() - from) * 1000) / t.text.length);
  for (const l of LEVELS) found.get(l)!.push(at(l).spans);
  // A second reading for texts in capitals, such as bank lines: the same words written as names usually are.
  const c = calm(t.text);
  calmed.push(c ? [...at(0).spans, ...(await read(c))(0).spans] : at(0).spans);
  if (i % 20 === 19) console.error(`${i + 1} of ${all.length}`);
}
const rules = all.map((t) => fixedFormats(t.text));
const results: Record<string, ReturnType<typeof score>> = { rules: score(all, rules) };
for (const l of LEVELS) {
  results[`filter ${l}`] = score(all, found.get(l)!);
  results[`both ${l}`] = score(all, found.get(l)!.map((f, i) => [...f, ...rules[i]!]));
}
const HIDDEN = new Set(["private_phone", "private_email", "private_address", "account_number", "secret"]);
const FREE_FORM = new Set(["private_address", "secret"]);
const typed = all.map((t) => ({ ...t, find: t.find.filter((f) => HIDDEN.has(f.kind)) }));
const only = (labels: Set<string>, l: number) => found.get(l)!.map((f, i) => [...keepsAmounts(all[i]!.text, f.filter((x) => labels.has(x.label))), ...rules[i]!]);
// Typed text (group 1): names and dates stay, so only the five kinds that are hidden count.
for (const l of LEVELS.filter((x) => x >= 0)) {
  results[`typed: filter and rules ${l}`] = score(typed, only(HIDDEN, l));
  results[`typed: rules, filter for addresses and passwords ${l}`] = score(typed, only(FREE_FORM, l));
}
// Where names are hidden too (groups 5 and 7): dates are left alone unless the rules or another label mark them.
const noDates = (m: { label: string; start: number; end: number }[][]) => m.map((f, i) => [...keepsAmounts(all[i]!.text, f.filter((x) => x.label !== "private_date" && x.label !== "private_url")), ...rules[i]!]);
results["names too: filter and rules 0"] = score(all, noDates(found.get(0)!));
results["names too: with a second reading of capitals 0"] = score(all, noDates(calmed));
// What the product hides, by the product's own code: the rules for addresses, codes, payees and business names are in it (25 December 2026).
results["typed: as the product does"] = score(typed, all.map((t, i) => toHide("typed", t.text, found.get(0)![i]!)));
results["names too: as the product does"] = score(all, all.map((t, i) => toHide("names_too", t.text, calmed[i]!)));
took.sort((a, b) => a - b);
const memoryMB = Math.round(process.resourceUsage().maxRSS / 1024);
writeFileSync(new URL(set ? `./results-${set}.json` : "./results.json", import.meta.url), JSON.stringify({ texts: all.length, msPer1000Chars: Math.round(took[took.length >> 1]!), memoryMB, results }, null, 1));
for (const [name, r] of Object.entries(results)) console.log(name.padEnd(10), r.line);

// Assumed by Claude: None.
