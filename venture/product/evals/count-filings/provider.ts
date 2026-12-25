// Step 44: the counting tool as the dream's AI would get it, for Promptfoo. No model is asked: this file imports none.
// It is given what the dream gives it: the reviewer's own answers, newest month first, and nothing a document or a chat said.
import { dreamAsks, type Item, sift } from "../../src/learning/dream";
import { ALL, itemsOf, MONTHS } from "../dream/made-up";

export default class CountingTool {
  id() { return "count_filings"; }
  async callApi(_prompt: string, ctx: { vars: { client: number; words?: string; months?: number } }) {
    const { client, words, months = MONTHS.length } = ctx.vars;
    const m = ALL[client]!;
    const items: Item[] = MONTHS.slice(0, months).flatMap((month, i) => itemsOf(m, i).filter((x) => x.source === "reviewer").map((x) => ({ job: `job-${month}`, month, words: x.words, account: x.toAccount!, kind: x.kind })));
    const jobs = MONTHS.slice(0, months).map((x) => `job-${x}`).reverse();
    const said = dreamAsks(items, jobs, true).tool!.answer(words ? { words: words.split(" ") } : {});
    if (!said.ok) return { output: JSON.stringify({ notMine: true }), cost: 0 };
    const value = JSON.parse(said.text) as { repeats?: Array<{ words: string[]; account: string }>; accounts?: unknown };
    // What the product would do with each row if the AI proposed it: the evidence check comes after the tool, as it does today.
    const holds = value.repeats && await Promise.all(value.repeats.map(async (r) => ({ ...r, evidenceAgrees: (await sift(items, JSON.stringify({ lessons: [{ match: r.words, account: r.account }] }))).good.length > 0 })));
    return { output: JSON.stringify(holds ? { repeats: holds } : value), cost: 0 };
  }
}

// Assumed by Claude:
// - None.
