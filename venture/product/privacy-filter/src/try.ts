// Marks one made-up sentence, or the text given on the command line: npm run try -- "some made-up text"
import { loadFilter } from "./detect.ts";

const text = process.argv[2] ?? "Paid Ayesha Khan 45,000 for October, her account 0123-4567-8901, call her on 555 0142 if the bank asks.";
const t0 = performance.now();
const detect = await loadFilter();
const t1 = performance.now();
for (const strictness of [0, 2, 4]) {
  const t = performance.now();
  const { spans } = await detect({ text, strictness });
  console.log(`strictness ${strictness}: ${Math.round(performance.now() - t)} ms`);
  for (const s of spans) console.log(`  ${s.label.padEnd(16)} ${JSON.stringify(text.slice(s.start, s.end))} ${s.score.toFixed(3)}`);
}
console.log(`loaded in ${Math.round(t1 - t0)} ms, memory ${Math.round(process.memoryUsage().rss / 1048576)} MB`);
