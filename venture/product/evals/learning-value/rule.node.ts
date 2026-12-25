// Step 44: when the AI gives one word of a supplier's name, does reading the whole name off the lines help, now with a real judge?
// The same answer of the first AI is used with and without the rule, on made-up clients nobody has looked at. PLAN-RULE.md holds the marks.
//   DREAM_MAX_USD=0.50 VALUE_REPORT=<new file> npx vitest run --config evals/learning-value/rule.config.ts     needs ANTHROPIC_API_KEY
//   DREAM_DRY=1 DREAM_MAX_USD=1 VALUE_REPORT=<new file> ...                                                    asks no model
import { existsSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { dreamAsks, type Item, sift } from "../../src/learning/dream";
import { codePasses, judgeAsks, tryLesson, verdict } from "../../src/learning/gate";
import type { Lesson } from "../../src/learning/memory";
import { matches } from "../../src/learning/words";
import { call, CapReached } from "../dream/provider";
import { makeOrdinary, score, type Scored } from "./ordinary";
import { PROMPT_BEFORE } from "./prompt-before";

const CLIENTS = 12;
const DRY = process.env.DREAM_DRY === "1";
/** Nobody has looked at these. The dry run has clients of its own. 53000 and 54000 on were used by the names test. */
const SEED = DRY ? 94_000 : 55_000;
const AUTHOR = "claude-haiku-5-5";
const JUDGE = "claude-sonnet-5-5";
/** "one word, with": the old instructions, which nearly always bring one word, so that the rule has work to do. */
const WAYS = ["without", "with", "one word, with"] as const;
type Way = (typeof WAYS)[number];
type Tally = Scored & { refusedByCases: number; refusedByJudge: number };
/** Lessons that the rule made longer, counted once for a client: how many the judge saw, and how many it said yes to. */
interface Longer { judged: number; yes: number }
interface Asked { client: number; job: "new instructions" | "old instructions" | "judge"; about?: string; longer?: boolean; text?: string; ok?: boolean; usd: number; error?: string }

/** The marks of PLAN-RULE.md. */
export function decide(t: Record<Way, Tally>, longer: Longer, clients: number, failed: number): "keep the rule" | "drop the rule" | "unclear" {
  if (failed > 0 || clients < CLIENTS || longer.judged < 20) return "unclear";
  const [a, b, one] = [t.without, t.with, t["one word, with"]];
  return b.strangersWrong <= a.strangersWrong && b.ordinaryFound >= a.ordinaryFound && b.inventedFound >= a.inventedFound - 1
    && longer.yes / longer.judged >= 0.9 && one.ordinaryFound / one.ordinary >= 0.7 ? "keep the rule" : "drop the rule";
}

const T = (over: Partial<Tally> = {}): Tally => ({ ordinary: 100, ordinaryFound: 90, invented: 12, inventedFound: 12, strangers: 72, strangersWrong: 2, refusedByCases: 0, refusedByJudge: 0, ...over });
it("the marks say what PLAN-RULE.md says", () => {
  const say = (w: Partial<Tally>, one: Partial<Tally> = { ordinaryFound: 70 }, longer: Longer = { judged: 20, yes: 18 }, clients = 12, failed = 0) =>
    decide({ without: T(), with: T(w), "one word, with": T(one) }, longer, clients, failed);
  expect(say({})).toBe("keep the rule");
  expect(say({ inventedFound: 11 })).toBe("keep the rule");
  expect(say({ strangersWrong: 3 })).toBe("drop the rule");
  expect(say({ ordinaryFound: 89 })).toBe("drop the rule");
  expect(say({ inventedFound: 10 })).toBe("drop the rule");
  expect(say({}, { ordinaryFound: 69 })).toBe("drop the rule");
  expect(say({}, undefined, { judged: 20, yes: 17 })).toBe("drop the rule");
  expect([say({}, undefined, { judged: 19, yes: 19 }), say({}, undefined, undefined, 11), say({}, undefined, undefined, 12, 1)]).toEqual(["unclear", "unclear", "unclear"]);
});

it("one word or the whole name, from the same answers", async () => {
  const out = process.env.VALUE_REPORT;
  if (!out || existsSync(out)) throw new Error("Name a new file in VALUE_REPORT. Nothing was run.");
  const asked: Asked[] = [];
  const done: Array<{ seed: number; messy: boolean; tally: Record<Way, Tally>; kept: Record<Way, string[]>; longer: Longer }> = [];
  let stopped: string | undefined;
  const ask = async (row: Asked, model: string, a: Parameters<typeof call>[1], dry: string) => {
    asked.push(row);
    try { const r = await call(model, a, dry); Object.assign(row, { text: r.text, usd: r.cost }); return r.text; } catch (e) { row.error = (e as Error).message; row.usd = (e as { usd?: number }).usd ?? 0; throw e; }
  };
  const one = async (i: number) => {
    const [seed, messy] = [SEED + i, i % 2 === 1];
    const c = makeOrdinary(seed, messy);
    const items: Item[] = c.months.map((month, m) => month.map((l) => ({ job: `job-${m + 1}`, month: `2026-0${m + 1}`, words: l.words, account: l.account, kind: "answer" }))).reverse().flat();
    const a = dreamAsks(items, c.months.map((_, m) => `job-${m + 1}`).reverse());
    const written = (words: (s: string[]) => string[]) => JSON.stringify({ lessons: c.suppliers.filter((s) => s.kind === "ordinary" || s.kind === "invented").map((s) => ({ match: words(s.words.map((w) => w.toLowerCase())), account: s.accounts[0] })) });
    // In the dry run, one supplier in the new instructions' answer has one word, as the real AI sometimes does.
    const now = await ask({ client: seed, job: "new instructions", usd: 0 }, AUTHOR, a, written((w) => (w.length === 2 ? w.slice(0, 1) : w)));
    const old = await ask({ client: seed, job: "old instructions", usd: 0 }, AUTHOR, { ...a, system: PROMPT_BEFORE }, written((w) => w.slice(0, 1)));
    // The same lesson is judged once for a client, whichever way it came: no way gets a luckier judge.
    const judged = new Map<string, boolean>();
    const longerSaid = new Map<string, boolean>();
    const tally = {} as Record<Way, Tally>; const kept = {} as Record<Way, string[]>;
    for (const way of WAYS) {
      const text = way === "one word, with" ? old : now;
      const { good } = await sift(items, text, way !== "without");
      const asGiven = new Set((await sift(items, text, false)).good.map((g) => g.fingerprint));
      const refused = { refusedByCases: 0, refusedByJudge: 0 };
      const lessons: Lesson[] = [];
      for (const g of good) {
        const l: Lesson = { memoryId: g.fingerprint, version: 1, lesson: g.lesson, matchWords: g.match, account: g.account, months: [] };
        if (!codePasses(tryLesson(lessons, l, c.cases))) { refused.refusedByCases += 1; continue; }
        const madeLonger = !asGiven.has(g.fingerprint);
        let ok = judged.get(g.fingerprint);
        if (ok === undefined) {
          const lines = items.filter((x) => x.account === g.account && matches(x.words, g.match)).map((x) => x.words).slice(0, 30);
          const row: Asked = { client: seed, job: "judge", about: `${g.match.join(" ")} to ${g.account}`, longer: madeLonger, usd: 0 };
          ok = verdict(await ask(row, JUDGE, judgeAsks(g.lesson, g.match, g.account, lines), JSON.stringify({ ok: g.match.length > 1, why: "Dry run." }))).ok;
          row.ok = ok; judged.set(g.fingerprint, ok);
        }
        if (madeLonger) longerSaid.set(g.fingerprint, ok);
        if (ok) lessons.push(l); else refused.refusedByJudge += 1;
      }
      tally[way] = { ...score(c, lessons), ...refused };
      kept[way] = lessons.map((l) => `${l.matchWords.join(" ")} to ${l.account}`);
    }
    done.push({ seed, messy, tally, kept, longer: { judged: longerSaid.size, yes: [...longerSaid.values()].filter(Boolean).length } });
  };
  const sum = (way: Way): Tally => done.reduce((a, d) => { for (const k of Object.keys(a) as Array<keyof Tally>) a[k] += d.tally[way][k]; return a; }, T({ ordinary: 0, ordinaryFound: 0, invented: 0, inventedFound: 0, strangers: 0, strangersWrong: 0 }));
  const save = () => {
    const ways = Object.fromEntries(WAYS.map((w) => [w, sum(w)])) as Record<Way, Tally>;
    const longer = done.reduce((a, d) => ({ judged: a.judged + d.longer.judged, yes: a.yes + d.longer.yes }), { judged: 0, yes: 0 });
    const failed = asked.filter((a) => a.error).length;
    writeFileSync(out, `${JSON.stringify({ at: new Date().toISOString(), live: !DRY, author: DRY ? "written answers" : AUTHOR, judge: DRY ? "written answers" : JUDGE, ...(stopped && { stopped }), verdict: decide(ways, longer, done.length, failed), clientsFinished: done.length, failed, usd: Math.round(asked.reduce((n, a) => n + a.usd, 0) * 1e6) / 1e6, ways, longer, clients: done, asked }, null, 1)}\n`);
  };
  const todo = Array.from({ length: CLIENTS }, (_, i) => i);
  await Promise.all([0, 1, 2].map(async () => {
    for (let i = todo.shift(); i !== undefined && !stopped; i = todo.shift()) {
      try { await one(i); } catch (e) { if (e instanceof CapReached) stopped = e.message; }
      save();
    }
  }));
  // A failed or stopped run is reported as "unclear". It is not a failure of the script.
  expect(existsSync(out)).toBe(true);
});

// Assumed by Claude:
// - A failed call ends that client, and the whole run then says "unclear".
// - A lesson that the rule made longer for one answer, and that the other answer already held whole, is the same text to the judge. It is judged once and still counts as made longer.
