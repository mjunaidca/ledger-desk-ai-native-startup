// The value test with the real AI: Haiku proposes and Sonnet judges, on the first clients of run.node.ts, with the product's own
// prompts, evidence check, gate checks and suggestion. PLAN-REAL.md holds the marks. It keeps every answer, also when it stops.
//   DREAM_MAX_USD=3.50 VALUE_REPORT=<new file> npx vitest run --config evals/learning-value/real.config.ts     needs ANTHROPIC_API_KEY
//   DREAM_DRY=1 DREAM_MAX_USD=1 VALUE_REPORT=<new file> ...                                                  asks no model
import { existsSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { dreamAsks, type Item, sift, weigh } from "../../src/learning/dream";
import { codePasses, judgeAsks, tryLesson, verdict } from "../../src/learning/gate";
import { type Lesson, suggest } from "../../src/learning/memory";
import { matches } from "../../src/learning/words";
import { call } from "../dream/provider";
import { type Client, makeClient, MONTHS } from "./clients";
import { countedProposals, lessons, monthName, perfectAnswer, plainRule, PROPOSALS_READ, type Way, wordCounting } from "./ways";

const CLIENTS = 20;
const FIRST_SCORED = 4;
/** VALUE_FRESH=1: clients nobody looked at while the fix was made (PLAN-FIX.md). */
const SEED = process.env.VALUE_FRESH === "1" ? { tidy: 45_000, messy: 46_000 } : { tidy: 43_000, messy: 44_000 };
const AUTHOR = "claude-haiku-5-5";
const JUDGE = "claude-sonnet-5-5";
const AT_ONCE = 5;
const DRY = process.env.DREAM_DRY === "1";
const WAYS = ["plain rule", "word counting", "counting behind the checks", "real AI", "lessons at their best"] as const;
type Name = (typeof WAYS)[number];
interface Tally { lines: number; right: number; wrong: number; silent: number }
interface Asked { client: number; month: number; job: "dream" | "judge"; about?: string; text?: string; ok?: boolean; refused?: number; usd: number; error?: string }
const none = (): Tally => ({ lines: 0, right: 0, wrong: 0, silent: 0 });
const pct = (n: number, of: number) => (of ? Math.round((1000 * n) / of) / 10 : 0);

/** One proposer's lessons, month after month: an approved one stays until the evidence speaks against it, and a refused one is never tried again. */
class Memory {
  approved: Lesson[] = [];
  readonly done = new Set<string>();
  approvals = 0;
  forget(items: readonly Item[]) { this.approved = this.approved.filter((l) => { const w = weigh(items, l.matchWords, l.account); return !("why" in w) || w.why !== "opposite"; }); }
  async take(c: Client, items: readonly Item[], answer: string, judge: (l: Lesson) => Promise<boolean>): Promise<number> {
    const { good, refused } = await sift(items, answer);
    for (const g of good) {
      if (this.done.has(g.fingerprint)) continue;
      this.done.add(g.fingerprint);
      const one: Lesson = { memoryId: g.fingerprint, version: 1, lesson: g.lesson, matchWords: g.match, account: g.account, months: [] };
      if (codePasses(tryLesson(this.approved, one, c.cases)) && (await judge(one))) { this.approved.push(one); this.approvals += 1; }
    }
    return refused;
  }
  readonly way: Way = (words) => suggest(this.approved, words)?.account ?? null;
}

async function oneClient(seed: number, messy: boolean, asked: Asked[]) {
  const c = makeClient(seed, messy);
  const tally = Object.fromEntries(WAYS.map((w) => [w, none()])) as Record<Name, Tally>;
  const [real, counted] = [new Memory(), new Memory()];
  for (let m = FIRST_SCORED; m <= MONTHS; m++) {
    const past = c.months.slice(0, m - 1);
    // Newest month first, as the database gives them.
    const items: Item[] = past.map((month, i) => month.map((l) => ({ job: `job-${i + 1}`, month: monthName(i + 1), words: l.words, account: l.filed, kind: "answer" }))).reverse().flat();
    const jobs = past.map((_, i) => `job-${i + 1}`).reverse();
    real.forget(items); counted.forget(items);
    const found = countedProposals(past);
    for (let i = 0; i < found.length; i += PROPOSALS_READ) await counted.take(c, items, JSON.stringify({ lessons: found.slice(i, i + PROPOSALS_READ) }), async () => true);
    const row: Asked = { client: seed, month: m, job: "dream", usd: 0 };
    asked.push(row);
    try {
      const r = await call(AUTHOR, dreamAsks(items, jobs), JSON.stringify({ lessons: (JSON.parse(perfectAnswer(c, past)) as { lessons: unknown[] }).lessons.slice(0, PROPOSALS_READ) }));
      row.text = r.text; row.usd = r.cost;
      row.refused = await real.take(c, items, r.text, async (l) => {
        const j: Asked = { client: seed, month: m, job: "judge", about: `${l.matchWords.join(" ")} to ${l.account}`, usd: 0 };
        asked.push(j);
        try {
          const lines = items.filter((x) => x.account === l.account && matches(x.words, l.matchWords)).sort((a, b) => a.job.localeCompare(b.job)).slice(0, 30).map((x) => x.words);
          const a = await call(JUDGE, judgeAsks(l.lesson, l.matchWords, l.account, lines), '{"ok": true, "why": "Dry run."}');
          j.text = a.text; j.usd = a.cost; j.ok = verdict(a.text).ok;
          return j.ok;
        } catch (e) { j.error = (e as Error).message; return false; }
      });
    } catch (e) { row.error = (e as Error).message; }
    const ways: Record<Name, Way> = { "plain rule": plainRule(past), "word counting": wordCounting(past), "counting behind the checks": counted.way, "real AI": real.way, "lessons at their best": (await lessons(c, past)).way };
    for (const l of c.months[m - 1]!) for (const w of WAYS) {
      const t = tally[w]; const said = ways[w](l.words);
      t.lines += 1; if (said === null) t.silent += 1; else if (said === l.truth) t.right += 1; else t.wrong += 1;
    }
  }
  return { seed, tally, approvals: { "real AI": real.approvals, "counting behind the checks": counted.approvals } };
}

it("the real AI on the same made-up clients", async () => {
  const out = process.env.VALUE_REPORT;
  if (!out || existsSync(out)) throw new Error("Name a new file in VALUE_REPORT. Nothing was run.");
  const asked: Asked[] = [];
  const done: Array<Awaited<ReturnType<typeof oneClient>> & { set: string }> = [];
  // One tidy, one messy, in turn: a run that stops early still holds some of each.
  const todo = Array.from({ length: CLIENTS }, (_, i) => [["tidy", SEED.tidy + i], ["messy", SEED.messy + i]] as const).flat();
  const save = () => {
    const sets = Object.fromEntries(["tidy", "messy"].map((set) => {
      const mine = done.filter((d) => d.set === set);
      return [set, { clients: mine.length, approvalsAClient: Object.fromEntries((["real AI", "counting behind the checks"] as const).map((k) => [k, mine.reduce((n, d) => n + d.approvals[k], 0) / (mine.length || 1)])), ways: Object.fromEntries(WAYS.map((w) => {
        const t = mine.reduce((a, d) => ({ lines: a.lines + d.tally[w].lines, right: a.right + d.tally[w].right, wrong: a.wrong + d.tally[w].wrong, silent: a.silent + d.tally[w].silent }), none());
        return [w, { ...t, rightPct: pct(t.right, t.lines), wrongPct: pct(t.wrong, t.lines), wrongOfSuggestionsPct: pct(t.wrong, t.right + t.wrong) }];
      })) }];
    }));
    const usd = (job: string) => asked.filter((a) => a.job === job).reduce((n, a) => n + a.usd, 0);
    writeFileSync(out, `${JSON.stringify({ at: new Date().toISOString(), live: !DRY, author: DRY ? "written answers" : AUTHOR, judge: DRY ? "written answers" : JUDGE, asked: { dreams: asked.filter((a) => a.job === "dream").length, judgements: asked.filter((a) => a.job === "judge").length, saidNo: asked.filter((a) => a.ok === false).length, refusedByOurCode: asked.reduce((n, a) => n + (a.refused ?? 0), 0), failed: asked.filter((a) => a.error).length }, usd: { dreams: usd("dream"), judge: usd("judge"), all: usd("dream") + usd("judge") }, sets, clients: done, answers: asked }, null, 1)}\n`);
  };
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let next = todo.shift(); next; next = todo.shift()) {
      const [set, seed] = next;
      done.push({ set, ...(await oneClient(seed, set === "messy", asked)) });
      save();
    }
  }));
  expect(done.length).toBe(2 * CLIENTS);
});
// Assumed by Claude:
// - One dream for each month, not the product's four or five: more dreams on the same months would cost more and could find a little more.
// - A failed call is not asked again. That month has no new lessons, and the failure is counted.
// - "Counting behind the checks" has no judge, so it is measured on code checks alone.
