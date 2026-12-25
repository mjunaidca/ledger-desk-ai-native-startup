// Step 44: does the counting tool help the AI? The AI with the tool, the AI alone and counting alone, on made-up clients nobody
// has looked at, with the product's own prompts, tool, evidence check, test cases and suggestion. PLAN-TOOL.md holds the marks.
//   DREAM_MAX_USD=2.00 VALUE_REPORT=<new file> npx vitest run --config evals/learning-value/with-tool.config.ts     needs ANTHROPIC_API_KEY
//   DREAM_DRY=1 DREAM_MAX_USD=1 VALUE_REPORT=<new file> ...                                                       asks no model
import { existsSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { dreamAsks, type Item } from "../../src/learning/dream";
import { call, CapReached } from "../dream/provider";
import { makeClient, MONTHS, random } from "./clients";
import { Memory } from "./proposer";
import { countedProposals, monthName, perfectAnswer, plainRule, PROPOSALS_READ, type Way } from "./ways";

const CLIENTS = 20;
const FIRST_SCORED = 4;
const DRY = process.env.DREAM_DRY === "1";
/** Nobody has looked at these. The dry run has clients of its own, so trying the script shows nothing about them. */
const SEED = DRY ? { tidy: 91_000, messy: 92_000 } : { tidy: 51_000, messy: 52_000 };
const AUTHOR = "claude-haiku-5-5";
const AT_ONCE = 5;
const WAYS = ["plain rule", "counting alone", "AI alone", "AI with the tool"] as const;
type Name = (typeof WAYS)[number];
const AIS = ["AI alone", "AI with the tool"] as const;
interface Tally { lines: number; right: number; wrong: number }
interface Asked { client: number; month: number; way: Name; text?: string; asks?: number; notMine?: number; refused?: number; usd: number; ms?: number; error?: string }
interface Done { set: string; seed: number; tally: Record<Name, Tally>; approvals: Record<string, number> }

async function oneClient(set: string, seed: number, asked: Asked[]): Promise<Done> {
  const c = makeClient(seed, set === "messy");
  const tally = Object.fromEntries(WAYS.map((w) => [w, { lines: 0, right: 0, wrong: 0 }])) as Record<Name, Tally>;
  const memory = { "counting alone": new Memory(), "AI alone": new Memory(), "AI with the tool": new Memory() };
  for (let m = FIRST_SCORED; m <= MONTHS; m++) {
    const past = c.months.slice(0, m - 1);
    const items: Item[] = past.map((month, i) => month.map((l) => ({ job: `job-${i + 1}`, month: monthName(i + 1), words: l.words, account: l.filed, kind: "answer" }))).reverse().flat();
    const jobs = past.map((_, i) => `job-${i + 1}`).reverse();
    for (const x of Object.values(memory)) x.forget(items);
    const found = countedProposals(past);
    for (let i = 0; i < found.length; i += PROPOSALS_READ) await memory["counting alone"].take(c, items, JSON.stringify({ lessons: found.slice(i, i + PROPOSALS_READ) }), async () => true);
    for (const way of AIS) {
      const row: Asked = { client: seed, month: m, way, usd: 0 };
      asked.push(row);
      const started = Date.now();
      try {
        const r = await call(AUTHOR, dreamAsks(items, jobs, way === "AI with the tool"), JSON.stringify({ lessons: (JSON.parse(perfectAnswer(c, past)) as { lessons: unknown[] }).lessons.slice(0, PROPOSALS_READ) }));
        Object.assign(row, { text: r.text, usd: r.cost, ms: Date.now() - started, ...("toolAsks" in r && { asks: r.toolAsks }), ...("notMine" in r && { notMine: r.notMine }) });
        row.refused = await memory[way].take(c, items, r.text, async () => true);
      } catch (e) {
        if (!row.usd) row.usd = (e as { usd?: number }).usd ?? 0;
        row.error = (e as Error).message;
        if (e instanceof CapReached) throw e;
      }
    }
    const ways: Record<Name, Way> = { "plain rule": plainRule(past), "counting alone": memory["counting alone"].way, "AI alone": memory["AI alone"].way, "AI with the tool": memory["AI with the tool"].way };
    for (const l of c.months[m - 1]!) for (const w of WAYS) {
      const said = ways[w](l.words);
      tally[w].lines += 1;
      if (said === l.truth) tally[w].right += 1; else if (said !== null) tally[w].wrong += 1;
    }
  }
  return { set, seed, tally, approvals: Object.fromEntries(Object.entries(memory).map(([k, v]) => [k, v.approvals])) };
}

const round = (n: number) => Math.round(n * 100) / 100;
const share = (t: Tally, what: "right" | "wrong") => (t.lines ? (100 * t[what]) / t.lines : 0);
/** The tool's gain in points over the AI alone, client by client, and where 95 of 100 redrawn sets of the same clients put it. */
export function gain(done: ReadonlyArray<Pick<Done, "tally">>, what: "right" | "wrong") {
  const each = done.map((d) => share(d.tally["AI with the tool"], what) - share(d.tally["AI alone"], what));
  const mean = (x: number[]) => x.reduce((a, b) => a + b, 0) / (x.length || 1);
  const next = random(44);
  const draws = Array.from({ length: 10_000 }, () => mean(each.map(() => each[Math.floor(next() * each.length)]!))).sort((a, b) => a - b);
  return { points: round(mean(each)), from: round(draws[249]!), to: round(draws[9749]!) };
}
/** The marks of PLAN-TOOL.md for one set. */
export function mark(right: ReturnType<typeof gain>, wrong: ReturnType<typeof gain>): "better" | "worse" | "no better" {
  if ((right.points >= 1.5 && right.from > 0 && wrong.points <= 0.5) || (wrong.points <= -0.5 && wrong.to < 0 && right.points >= -0.5)) return "better";
  if ((right.points <= -1.5 && right.to < 0) || (wrong.points >= 0.5 && wrong.from > 0)) return "worse";
  return "no better";
}
export function decide(marks: readonly string[], skipped: number, dreams: number, failedPct: number, enough: boolean): "keep" | "drop" | "unclear" {
  if (failedPct > 5 || !enough) return "unclear";
  return skipped * 2 <= dreams && marks.includes("better") && !marks.includes("worse") ? "keep" : "drop";
}

it("the marks say what PLAN-TOOL.md says", () => {
  const g = (points: number, from: number, to: number) => ({ points, from, to });
  const flat = g(0, -1, 1);
  expect(mark(g(2, 0.3, 3), flat)).toBe("better");
  expect(mark(g(2, -0.1, 4), flat)).toBe("no better");
  expect(mark(g(1.4, 0.3, 3), flat)).toBe("no better");
  expect(mark(g(2, 0.3, 3), g(0.6, -0.1, 1))).toBe("no better");
  expect(mark(g(-0.4, -1, 1), g(-0.6, -1, -0.1))).toBe("better");
  expect(mark(g(-2, -3, -0.2), flat)).toBe("worse");
  expect(mark(flat, g(0.6, 0.1, 1))).toBe("worse");
  expect([decide(["better", "no better"], 60, 120, 0, true), decide(["better", "no better"], 61, 120, 0, true), decide(["better", "worse"], 0, 120, 0, true), decide(["no better", "no better"], 0, 120, 0, true), decide(["better", "better"], 0, 120, 5.1, true), decide(["better", "better"], 0, 120, 0, false)]).toEqual(["keep", "drop", "drop", "drop", "unclear", "unclear"]);
});

it("the AI with the tool, the AI alone and counting alone", async () => {
  const out = process.env.VALUE_REPORT;
  if (!out || existsSync(out)) throw new Error("Name a new file in VALUE_REPORT. Nothing was run.");
  const asked: Asked[] = [];
  const done: Done[] = [];
  let stopped: string | undefined;
  // One tidy, one messy, in turn: a run that stops early still holds some of each.
  const todo = Array.from({ length: CLIENTS }, (_, i) => [["tidy", SEED.tidy + i], ["messy", SEED.messy + i]] as const).flat();
  const save = () => {
    const failed = asked.filter((a) => a.error && !a.error.startsWith("Stopped before")).length;
    const tool = asked.filter((a) => a.way === "AI with the tool" && a.asks !== undefined);
    const usd = (rows: Asked[]) => round(rows.reduce((n, a) => n + a.usd, 0) * 100) / 100;
    const sets = Object.fromEntries(["tidy", "messy"].map((set) => {
      const mine = done.filter((d) => d.set === set);
      const [right, wrong] = [gain(mine, "right"), gain(mine, "wrong")];
      return [set, {
        clients: mine.length, toolOverAiAlone: { right, wrong, mark: mark(right, wrong) },
        ways: Object.fromEntries(WAYS.map((w) => { const t = mine.reduce((a, d) => ({ lines: a.lines + d.tally[w].lines, right: a.right + d.tally[w].right, wrong: a.wrong + d.tally[w].wrong }), { lines: 0, right: 0, wrong: 0 }); return [w, { ...t, rightPct: round(share(t, "right")), wrongPct: round(share(t, "wrong")) }]; })),
      }];
    }));
    const skipped = tool.filter((a) => a.asks === 0).length;
    const failedPct = asked.length ? round((100 * failed) / asked.length) : 0;
    const enough = Object.values(sets).every((s) => s.clients >= 15);
    writeFileSync(out, `${JSON.stringify({
      at: new Date().toISOString(), live: !DRY, author: DRY ? "written answers" : AUTHOR, ...(stopped && { stopped }),
      verdict: decide(Object.values(sets).map((s) => s.toolOverAiAlone.mark), skipped, tool.length, failedPct, enough),
      tool: { dreams: tool.length, skipped, asks: Object.fromEntries([0, 1, 2, 3].map((n) => [n, tool.filter((a) => a.asks === n).length])), notMine: tool.reduce((n, a) => n + (a.notMine ?? 0), 0) },
      calls: { dreams: asked.length, failed, failedPct },
      usd: { total: usd(asked), "AI alone": usd(asked.filter((a) => a.way === "AI alone")), "AI with the tool": usd(asked.filter((a) => a.way === "AI with the tool")) },
      sets, clients: done, asked,
    }, null, 1)}\n`);
  };
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let next = todo.shift(); next && !stopped; next = todo.shift()) {
      const [set, seed] = next;
      try { done.push(await oneClient(set, seed, asked)); } catch (e) { if (!(e instanceof CapReached)) throw e; stopped = e.message; }
      save();
    }
  }));
  // A run stopped by its cap is reported as it is. It is not a failure of the script.
  expect(done.length === 2 * CLIENTS || stopped !== undefined).toBe(true);
});
// Assumed by Claude:
// - One dream for each month, not the product's four or five, as in PLAN-REAL.md.
// - No way has the second model's judgement, so all three pass the same checks. In step 43's real run it said yes to all 488 lessons.
// - A failed call is not asked again. That month has no new lessons for that way, and the failure is counted.
