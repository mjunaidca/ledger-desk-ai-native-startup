// Step 44: what the product now says of the lessons in evidence/lesson-names.json, whose filter answers were saved. Free, no filter.
//   npx tsx evals/privacy/lesson-read-back.ts <lesson-names.json>
import { readFileSync } from "node:fs";
import { lessonSays } from "../../src/learning/dream";
import { hiddenIn } from "../../src/learning/read-back";

interface Row { kind: string; name: string; kept: string[]; sentence?: string }
const rows = JSON.parse(readFileSync(process.argv[2]!, "utf8")) as Row[];
for (const kind of ["ordinary", "invented", "people"]) {
  const all = rows.filter((r) => r.kind === kind);
  const could = all.filter((r) => r.sentence);
  let changed = 0;
  const refused: string[] = [];
  for (const r of could) {
    const lesson = lessonSays([...r.kept].sort(), "62100", ["2026-08", "2026-09", "2026-10"]);
    if (r.sentence !== lesson) changed += 1;
    const found = await hiddenIn(async () => ({ ok: true, text: r.sentence! }), lesson);
    if (found.length) refused.push(`${r.name} (${found.join(", ")})`);
  }
  console.log(`${kind}: ${all.length} names, ${could.length} still have a word after recording. Before the fix ${changed} of those lessons were refused, now ${refused.length}.${refused.length ? `\n  Still refused: ${refused.join("; ")}.` : ""}`);
}

// Assumed by Claude:
// - None.
