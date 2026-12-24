// Step 43: one model as the dream's proposer, or as the judge, for Promptfoo. The prompts, the evidence check and the gate's
// code checks are the product's own (src/learning/), so the trial measures what will run. A cap on the run's spend stops it.
import Anthropic from "@anthropic-ai/sdk";
import { dreamAsks, type Item, sift } from "../../src/learning/dream";
import { codePasses, judgeAsks, tryLesson, verdict } from "../../src/learning/gate";
import { lessonSays } from "../../src/learning/dream";
import type { Ask } from "../../src/learning/words";
import { costUsd } from "../../src/prices";
import { ALL, itemsOf, JUDGE_CASES, MONTHS } from "./made-up";

const CAP = Number(process.env.DREAM_MAX_USD);
if (!(CAP > 0)) throw new Error("Set DREAM_MAX_USD, the most this run may spend in dollars. Nothing was run.");
const DRY = process.env.DREAM_DRY === "1";
const MOST_OUT = 8000;
let spent = 0;
let held = 0;
let claude: Anthropic | undefined;

/** DREAM_DRY=1 calls no model: a fixed answer, to try the cases, the checks and the report. */
export async function call(model: string, ask: Ask, dry: string) {
  if (DRY) return { text: dry, cost: 0 };
  // The most this call can cost is held first, so calls side by side can't pass the cap together.
  const most = costUsd(model, { input: ask.system.length + ask.user.length, output: MOST_OUT });
  if (spent + held + most > CAP) throw new Error(`Stopped before this call: it could pass the run's $${CAP}. Spent so far $${spent.toFixed(4)}.`);
  held += most;
  try {
    const r = await (claude ??= new Anthropic()).messages.create({ model, max_tokens: MOST_OUT, system: ask.system, messages: [{ role: "user", content: ask.user }] });
    const cost = costUsd(model, { input: r.usage.input_tokens, output: r.usage.output_tokens, cacheRead: r.usage.cache_read_input_tokens ?? 0, cacheWrite: r.usage.cache_creation_input_tokens ?? 0 });
    spent += cost;
    if (r.stop_reason !== "end_turn") throw new Error(`The answer stopped early (${r.stop_reason}).`);
    return { text: r.content.flatMap((c) => (c.type === "text" ? [c.text] : [])).join(""), cost };
  } finally {
    held -= most;
  }
}

export default class LearningModel {
  constructor(private readonly o: { label?: string; config: { model: string } }) {}
  id() { return this.o.label ?? this.o.config.model; }
  async callApi(_prompt: string, ctx: { vars: { job: "dream" | "judge"; n: number } }) {
    const { job, n } = ctx.vars;
    const started = Date.now();
    try {
      if (job === "judge") {
        const c = JUDGE_CASES[n]!;
        const r = await call(this.o.config.model, judgeAsks(lessonSays(c.match, c.account, MONTHS.slice(0, 3)), c.match, c.account, c.lines), JSON.stringify({ ok: c.ok, why: "Dry run." }));
        return { output: JSON.stringify(verdict(r.text)), cost: r.cost, metadata: { ms: Date.now() - started } };
      }
      const m = ALL[n]!;
      const items: Item[] = m.months.flatMap((_, i) => itemsOf(m, i).filter((x) => x.source === "reviewer").map((x) => ({ job: `job-${MONTHS[i]}`, month: MONTHS[i]!, words: x.words, account: x.toAccount!, kind: x.kind })));
      const jobs = [...MONTHS].reverse().map((x) => `job-${x}`);
      const r = await call(this.o.config.model, dreamAsks(items, jobs), JSON.stringify({ lessons: m.finds.map((f) => ({ match: f.about.split(" "), account: f.account })) }));
      const { good, refused } = await sift(items, r.text);
      const lessons = good.map((g) => {
        const tried = tryLesson([], { memoryId: "candidate", version: 0, lesson: g.lesson, matchWords: g.match, account: g.account, months: [] }, m.heldOut);
        return { match: g.match, account: g.account, passes: codePasses(tried), broken: tried.broken };
      });
      return { output: JSON.stringify({ lessons, refused }), cost: r.cost, metadata: { ms: Date.now() - started, raw: r.text } };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }
}
// Assumed by Claude: made-up lines are nobody's data, so the trial may ask the model without our gateway, as step 29's did.
