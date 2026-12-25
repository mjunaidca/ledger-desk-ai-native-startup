// Step 44: a lesson's sentence, read through the privacy filter before it is released. Our own code writes the sentence, so two
// parts of it come from elsewhere: the supplier's words and the account code. The real filter takes a chart code of five digits
// beside the word "account" for a bank account (69 of 81 made-up suppliers' lessons, evals/privacy/lesson-names.ts), as rules.ts
// and clean.ts already know. So that one mark, on the code alone, is ours. Anything else the filter would hide is a finding.
import type { Clean } from "../privacy/clean";
import { MARK } from "./words";

const SENTENCE = /^Lines that name (.+) were filed to account (\S+) by the reviewer in (.+)$/;
/** A code from the client's chart: four or five digits alone, as in clean.ts. */
const CHART_CODE = /^\d{4,5}$/;
const kinds = (text: string) => [...new Set([...text.matchAll(MARK)].map((m) => m[0].slice(1, -1).toLowerCase()))].sort();

/** Where the filter would hide something and what kind, such as "name: private_person". It never holds the words themselves. Throws when the filter can't answer. */
export async function hiddenIn(clean: Clean, lesson: string): Promise<string[]> {
  const c = await clean("names_too", lesson);
  if (!c.ok) throw new Error(c.say);
  if (c.text === lesson) return [];
  const [ours, read] = [SENTENCE.exec(lesson), SENTENCE.exec(c.text)];
  // A mark that takes in more than one part leaves another sentence, and then nothing in it is ours.
  if (!ours || !read) return kinds(c.text).map((k) => `sentence: ${k}`);
  return (["name", "account", "sentence"] as const).flatMap((where, i) => {
    const [before, after] = [ours[i + 1]!, read[i + 1]!];
    if (before === after || (where === "account" && CHART_CODE.test(before) && after === "[ACCOUNT_NUMBER]")) return [];
    return kinds(after).map((k) => `${where}: ${k}`);
  });
}

// Assumed by Claude:
// - A client's account code is a chart code of four or five digits. A chart that uses longer codes would have its lessons refused, never let through.
