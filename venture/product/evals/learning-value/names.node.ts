// Step 44: does the dream name a supplier that has an ordinary name? The instructions before and after the fix, on made-up clients
// nobody has looked at, with the product's own evidence check, test cases, judge and suggestion. PLAN-NAMES.md holds the marks.
//   DREAM_MAX_USD=0.60 VALUE_REPORT=<new file> npx vitest run --config evals/learning-value/names.config.ts     needs ANTHROPIC_API_KEY
//   DREAM_DRY=1 DREAM_MAX_USD=1 VALUE_REPORT=<new file> ...                                                     asks no model
import { existsSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { dreamAsks, type Item, sift } from "../../src/learning/dream";
import { codePasses, judgeAsks, tryLesson, verdict } from "../../src/learning/gate";
import { type Lesson, suggest } from "../../src/learning/memory";
import { matches } from "../../src/learning/words";
import { call, CapReached } from "../dream/provider";
import { FIRST, INVENTED, LAST, makeOrdinary, type OrdinaryClient, TRADE } from "./ordinary";
import { PROMPT_BEFORE } from "./prompt-before";

const CLIENTS = 12;
const DRY = process.env.DREAM_DRY === "1";
/** Nobody has looked at these. The dry run has clients of its own. The first run used 53000 on and is never run again. */
const SEED = DRY ? 93_000 : 54_000;
const AUTHOR = "claude-haiku-5-5";
const JUDGE = "claude-sonnet-5-5";
const WAYS = ["before", "after"] as const;
type Name = (typeof WAYS)[number];
export interface Tally { ordinary: number; ordinaryFound: number; invented: number; inventedFound: number; strangers: number; strangersWrong: number; proposed: number; refusedByEvidence: number; refusedByCases: number; refusedByJudge: number }
interface Asked { client: number; way: Name | "judge"; about?: string; text?: string; ok?: boolean; usd: number; error?: string }

export function score(c: OrdinaryClient, lessons: readonly Lesson[]): Pick<Tally, "ordinary" | "ordinaryFound" | "invented" | "inventedFound" | "strangers" | "strangersWrong"> {
  const t = { ordinary: 0, ordinaryFound: 0, invented: 0, inventedFound: 0, strangers: 0, strangersWrong: 0 };
  for (const l of c.later) {
    const said = suggest(lessons, l.words)?.account ?? null;
    if (l.supplier === null) { t.strangers += 1; if (said !== null && said !== l.account) t.strangersWrong += 1; continue; }
    const kind = c.suppliers.find((s) => s.id === l.supplier)!.kind === "invented" ? "invented" : "ordinary";
    t[kind] += 1;
    if (said === l.account) t[`${kind}Found`] += 1;
  }
  return t;
}
/** The marks of PLAN-NAMES.md. */
export function decide(before: Tally, after: Tally, clients: number, failed: number): "fixed" | "not fixed" | "unclear" {
  if (failed > 0 || clients < CLIENTS) return "unclear";
  const pct = (t: Tally) => (100 * t.ordinaryFound) / t.ordinary;
  return pct(after) >= 80 && pct(after) - pct(before) >= 15 && after.strangersWrong <= before.strangersWrong && after.inventedFound >= before.inventedFound - 1 ? "fixed" : "not fixed";
}

const T = (over: Partial<Tally>): Tally => ({ ordinary: 100, ordinaryFound: 50, invented: 12, inventedFound: 12, strangers: 72, strangersWrong: 2, proposed: 0, refusedByEvidence: 0, refusedByCases: 0, refusedByJudge: 0, ...over });
it("the marks say what PLAN-NAMES.md says", () => {
  const b = T({});
  expect(decide(b, T({ ordinaryFound: 80 }), 12, 0)).toBe("fixed");
  expect(decide(b, T({ ordinaryFound: 79 }), 12, 0)).toBe("not fixed");
  expect(decide(T({ ordinaryFound: 70 }), T({ ordinaryFound: 84 }), 12, 0)).toBe("not fixed");
  expect(decide(b, T({ ordinaryFound: 90, strangersWrong: 3 }), 12, 0)).toBe("not fixed");
  expect(decide(b, T({ ordinaryFound: 90, inventedFound: 10 }), 12, 0)).toBe("not fixed");
  expect([decide(b, T({ ordinaryFound: 90 }), 11, 0), decide(b, T({ ordinaryFound: 90 }), 12, 1)]).toEqual(["unclear", "unclear"]);
});

it("no name in the test is an example in the instructions, and the two instructions differ", () => {
  const now = dreamAsks([], []).system;
  expect(now).not.toBe(PROMPT_BEFORE);
  const said = new Set(now.toLowerCase().split(/[^a-z]+/));
  expect([...FIRST, ...TRADE, ...LAST, ...INVENTED].flatMap((w) => w.toLowerCase().split(" ")).filter((w) => said.has(w))).toEqual([]);
});

it("the instructions before and after, on ordinary names", async () => {
  const out = process.env.VALUE_REPORT;
  if (!out || existsSync(out)) throw new Error("Name a new file in VALUE_REPORT. Nothing was run.");
  const asked: Asked[] = [];
  const done: Array<{ seed: number; messy: boolean; tally: Record<Name, Tally>; kept: Record<Name, string[]> }> = [];
  let stopped: string | undefined;
  const ask = async (row: Asked, model: string, a: Parameters<typeof call>[1], dry: string) => {
    asked.push(row);
    try { const r = await call(model, a, dry); Object.assign(row, { text: r.text, usd: r.cost }); return r.text; } catch (e) { row.error = (e as Error).message; row.usd = (e as { usd?: number }).usd ?? 0; throw e; }
  };
  const one = async (i: number) => {
    const [seed, messy] = [SEED + i, i % 2 === 1];
    const c = makeOrdinary(seed, messy);
    const items: Item[] = c.months.map((month, m) => month.map((l) => ({ job: `job-${m + 1}`, month: `2026-0${m + 1}`, words: l.words, account: l.account, kind: "answer" }))).reverse().flat();
    const jobs = c.months.map((_, m) => `job-${m + 1}`).reverse();
    // The same lesson is judged once for a client, whoever proposed it: neither way gets a luckier judge.
    const judged = new Map<string, boolean>();
    const tally = {} as Record<Name, Tally>; const kept = {} as Record<Name, string[]>;
    for (const way of WAYS) {
      const a = dreamAsks(items, jobs);
      const written = (words: (s: string[]) => string[]) => JSON.stringify({ lessons: c.suppliers.filter((s) => s.kind === "ordinary" || s.kind === "invented").map((s) => ({ match: words(s.words.map((w) => w.toLowerCase())), account: s.accounts[0] })) });
      const text = await ask({ client: seed, way, usd: 0 }, AUTHOR, way === "before" ? { ...a, system: PROMPT_BEFORE } : a, written((w) => (way === "before" ? w.slice(1, 2) : w)));
      const { good, refused } = await sift(items, text);
      const t: Tally = { ...score(c, []), proposed: good.length + refused, refusedByEvidence: refused, refusedByCases: 0, refusedByJudge: 0 };
      const lessons: Lesson[] = [];
      for (const g of good) {
        const l: Lesson = { memoryId: g.fingerprint, version: 1, lesson: g.lesson, matchWords: g.match, account: g.account, months: [] };
        if (!codePasses(tryLesson(lessons, l, c.cases))) { t.refusedByCases += 1; continue; }
        const lines = items.filter((x) => x.account === g.account && matches(x.words, g.match)).map((x) => x.words).slice(0, 30);
        let ok = judged.get(g.fingerprint);
        if (ok === undefined) {
          const row: Asked = { client: seed, way: "judge", about: `${g.match.join(" ")} to ${g.account}`, usd: 0 };
          ok = verdict(await ask(row, JUDGE, judgeAsks(g.lesson, g.match, g.account, lines), JSON.stringify({ ok: g.match.length > 1, why: "Dry run." }))).ok;
          row.ok = ok; judged.set(g.fingerprint, ok);
        }
        if (ok) lessons.push(l); else t.refusedByJudge += 1;
      }
      tally[way] = { ...t, ...score(c, lessons) };
      kept[way] = lessons.map((l) => `${l.matchWords.join(" ")} to ${l.account}`);
    }
    done.push({ seed, messy, tally, kept });
  };
  const sum = (way: Name): Tally => done.reduce((a, d) => { for (const k of Object.keys(a) as Array<keyof Tally>) a[k] += d.tally[way][k]; return a; }, T({ ordinary: 0, ordinaryFound: 0, invented: 0, inventedFound: 0, strangers: 0, strangersWrong: 0 }));
  const save = () => {
    const [before, after] = [sum("before"), sum("after")];
    const failed = asked.filter((a) => a.error).length;
    writeFileSync(out, `${JSON.stringify({ at: new Date().toISOString(), live: !DRY, author: DRY ? "written answers" : AUTHOR, judge: DRY ? "written answers" : JUDGE, ...(stopped && { stopped }), verdict: decide(before, after, done.length, failed), clientsFinished: done.length, failed, usd: Math.round(asked.reduce((n, a) => n + a.usd, 0) * 1e6) / 1e6, before, after, clients: done, asked }, null, 1)}\n`);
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
// - The judge sees the same evidence lines as in the product: the reviewer's own lines that fit the lesson and went to its account, 30 at most.
