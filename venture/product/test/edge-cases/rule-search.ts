// Step 45: the expert's approved rules, searched without a database, for the paid run of the edge cases only. The real
// product finds them by meaning, in Postgres, with a second AI check (step 32). Without any search our worker sees 8 of its
// rules, those for a purchase, and the first paid run on 25 December 2026 gave it none. Here the same lines, cut by the
// product's own publish job, are ordered by the words they share with the question.
import type { Embedder } from "../../src/search/embed";
import { type KsorLock, publishKnowledge } from "../../src/search/knowledge";
import type { Passage, SearchResult } from "../../src/search/search";

export interface RuleLine { rule_id: string; title: string; version: string; line_start: number; content: string }

/** Every line the publish job would put in the search table. It checks each file against the rulebook's build, as for a release. */
export async function ruleLines(lock: KsorLock, read: (path: string) => string): Promise<RuleLine[]> {
  let rows: RuleLine[] = [];
  const noVectors = { model: "none", threshold: 0, embed: async (texts: string[]) => texts.map(() => [0]) } as unknown as Embedder;
  await publishKnowledge(async (_sql, params) => { rows = JSON.parse(String(params![0])) as RuleLine[]; return []; }, noVectors, lock, read);
  return rows.map(({ rule_id, title, version, line_start, content }) => ({ rule_id, title, version, line_start, content }));
}

/** As the product: at most three lines of the rules. */
const MOST = 3;
const SMALL = new Set("a an and are as at be been by can did do does for from has have how i if in into is it its not of on or our should so that the their them then there this to was we were what when which who why will with you your".split(" "));
const words = (text: string) => new Set((text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => w.length > 1 && !SMALL.has(w)).map((w) => (w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w)));

export function searchRules(lines: RuleLine[], question: string): SearchResult {
  const asked = words(question);
  const held = lines.map((l) => ({ l, has: words(`${l.title} ${l.content}`) }));
  // A word that few lines hold says more than one that many do.
  const weight = new Map([...asked].map((w) => [w, Math.log((lines.length + 1) / (1 + held.filter((h) => h.has.has(w)).length))]));
  const passages: Passage[] = held
    .map(({ l, has }) => ({ l, shared: [...asked].filter((w) => has.has(w)) }))
    // One shared word is no answer.
    .filter((x) => x.shared.length > 1)
    .map(({ l, shared }) => ({ source: "approved_rule" as const, document: l.rule_id, title: l.title, version: l.version, line: l.line_start, quote: l.content, similarity: shared.reduce((n, w) => n + weight.get(w)!, 0) }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, MOST);
  return { outcome: passages.length ? "found" : "not_covered", passages, twoSources: false, nearest: null, nearMisses: 0, rulesLoaded: lines.length > 0 };
}

/**
 * A reply without the lines it quotes from a search. Our worker's reply shows them beside its own question, and a rule that
 * happens to hold the words a case looks for is not our worker saying them.
 */
export const ownWords = (reply: string) =>
  reply.split("\n").filter((l) => !/^".*" \((our expert's approved rule|the client's own document)[ :].*\)$/.test(l)).join("\n");

// Assumed by Claude:
// - Order by shared words is a fair stand-in for order by meaning. It can help or hurt our worker, and no case was used to tune it.
// - The product's second check drops lines that don't answer the question. Here they stay, so our worker may read a line that doesn't apply.
