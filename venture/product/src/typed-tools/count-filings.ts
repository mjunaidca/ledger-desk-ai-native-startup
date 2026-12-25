// Step 44: counts how a reviewer filed one client's past lines (docs/typed-tools/count-filings.md). The AI that looks for
// lessons may ask it, and still decides what to propose. A count is a fact about past lines, and not advice.
import { z } from "zod";
import type { TypedTool } from "./contract";
import { cutShort, holds } from "./cut-short";

/** The founder's rule for a lesson (docs/learning-rules.md): this many separate finished months. */
const MONTHS_NEEDED = 3;
const ROWS_MOST = 40;
const WORDS_MOST = 6;

/** `job` is the month's number, 1 the newest. */
const Line = z.strictObject({ job: z.number().int().min(1), words: z.array(z.string().regex(/^[a-z0-9]+$/)), account: z.string().min(1) });
const Input = z.strictObject({ lines: z.array(Line), about: z.array(z.string()).optional() });
const Filed = z.strictObject({ account: z.string(), months: z.number().int().min(1), newest: z.number().int().min(1) });
const Output = z.union([
  z.strictObject({ repeats: z.array(Filed.extend({ words: z.array(z.string()).min(1).max(2) })).max(ROWS_MOST) }),
  z.strictObject({ accounts: z.array(Filed) }),
]);
type Input = z.infer<typeof Input>;
type Output = z.infer<typeof Output>;
interface Seen { job: number; has: ReadonlySet<string>; account: string }

const order = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** Each account that lines with these words went to, and in which months. */
function monthsByAccount(lines: readonly Seen[], words: readonly string[]): Map<string, Set<number>> {
  const by = new Map<string, Set<number>>();
  for (const l of lines) if (holds(l.has, words)) by.set(l.account, (by.get(l.account) ?? new Set<number>()).add(l.job));
  return by;
}

/** The one account of the newest months, when at least three of them agree. A month that also has another account ends the run. */
function settled(by: ReadonlyMap<string, ReadonlySet<number>>): z.infer<typeof Filed> | null {
  const newestOf = [...by].map(([account, jobs]) => ({ account, jobs, newest: Math.min(...jobs) })).sort((a, b) => a.newest - b.newest);
  const [first, second] = newestOf;
  if (!first) return null;
  const months = [...first.jobs].filter((j) => !second || j < second.newest).length;
  return months >= MONTHS_NEEDED ? { account: first.account, months, newest: first.newest } : null;
}

/** Words that can name a supplier: a lesson's word has at least three characters, and a number changes from line to line. */
const naming = (has: ReadonlySet<string>) => [...has].filter((w) => /^[a-z]{3,}$/.test(w));

function whatRepeats(lines: readonly Seen[]) {
  // A name cut short is looked for under its longest form.
  const known = [...new Set(lines.flatMap((l) => naming(l.has)))].sort((a, b) => b.length - a.length || order(a, b));
  const full = new Map(known.map((w) => [w, known.find((k) => k === w || cutShort(k, w))!]));
  const jobs = new Map<string, Set<number>>();
  for (const l of lines) {
    const words = [...new Set(naming(l.has).map((w) => full.get(w)!))].sort(order);
    for (const key of [...words, ...words.flatMap((a, i) => words.slice(i + 1).map((b) => `${a} ${b}`))]) jobs.set(key, (jobs.get(key) ?? new Set<number>()).add(l.job));
  }
  const found = [...jobs].filter(([, j]) => j.size >= MONTHS_NEEDED).flatMap(([key]) => {
    const words = key.split(" ");
    const s = settled(monthsByAccount(lines, words));
    return s ? [{ words, ...s }] : [];
  });
  const alone = new Map(found.filter((f) => f.words.length === 1).map((f) => [f.words[0]!, f]));
  return found
    // A pair that says no more than one of its words is left out, so forty rows hold more suppliers.
    .filter((f) => f.words.length === 1 || !f.words.some((w) => { const one = alone.get(w); return one && one.account === f.account && one.months >= f.months; }))
    .sort((a, b) => b.months - a.months || a.words.length - b.words.length || order(a.words.join(" "), b.words.join(" ")))
    .slice(0, ROWS_MOST);
}

export const countFilings: TypedTool<Input, Output> = {
  name: "count_filings",
  version: 1,
  input: Input,
  output: Output,
  run({ lines, about }) {
    if (new Set(lines.map((l) => l.job)).size < MONTHS_NEEDED) return null;
    const seen = lines.map((l) => ({ job: l.job, has: new Set(l.words), account: l.account }));
    if (!about) return { repeats: whatRepeats(seen) };
    const words = about.map((w) => w.replace(/[A-Z]/g, (c) => c.toLowerCase()));
    if (!words.length || words.length > WORDS_MOST || words.some((w) => !/^[a-z0-9]+$/.test(w))) return null;
    return { accounts: [...monthsByAccount(seen, words)].map(([account, jobs]) => ({ account, months: jobs.size, newest: Math.min(...jobs) })).sort((a, b) => b.months - a.months || a.newest - b.newest || order(a.account, b.account)) };
  },
};

// Assumed by Claude:
// - A month is counted for "what repeats" by the lessons' own rule: only months newer than any other account's. So the list
//   never shows a supplier that the evidence check would refuse for having moved.
// - Fewer than three months means months that have a line in what the AI was given.
