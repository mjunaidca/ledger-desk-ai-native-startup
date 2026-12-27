// Step 43: the Promptfoo gate (evals/gate/) and the Workflow's gate say the same about every made-up lesson. Here each goes the whole
// way, through the dream, the database and runGate, and then through the eval's own path. Recorded answers only.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, expect, it } from "vitest";
import { CANDIDATES, type GateCandidate, tryMadeUp } from "../../evals/gate/candidates";
import cases from "../../evals/gate/cases";
import { itemsOf, MONTHS } from "../../evals/dream/made-up";
import { runDream } from "../../src/learning/dream";
import { runGate } from "../../src/learning/gate";
import { sizeOf } from "../../src/learning/converse";
import type { Answer, Ask } from "../../src/learning/words";
import { costUsd } from "../../src/prices";
import { testClean } from "../privacy/kit";
import { addCase, facts, keep, type World, world } from "./kit";
import { newFirm } from "./release-kit";

let w: World;
beforeAll(async () => { w = await world(); }, 120_000);
afterAll(() => w?.close());

/** A judge that is right: no, only when the words fit two suppliers. It keeps what it was shown. */
const judge = (c: GateCandidate, shown: Ask[]) => async (p: Ask): Promise<Answer> => {
  shown.push(p);
  return { model: "recorded-judge", text: JSON.stringify({ ok: c.stoppedBy !== "judge", why: "Recorded." }), costMicros: 0n };
};

it.each(CANDIDATES.map((c) => [c.match.join(" "), c.client.name, c] as const))("%s, %s: both gates say the same, for the same reason", async (_match, _client, c) => {
  const { one } = await newFirm(w);
  for (const [i] of c.client.months.entries()) await keep(w, one, facts(one, MONTHS[i]!, itemsOf(c.client, i)));
  for (const h of c.client.heldOut) await addCase(w, one, h.id, "held_out", h.about, h.words, h.expected);
  const { candidates } = await runDream({ sql: w.sql, ask: async () => ({ model: "recorded-proposer", text: JSON.stringify({ lessons: [{ match: c.match, account: c.account }] }), costMicros: 0n }) }, one, { dreamId: "d", now: new Date("2026-12-07T03:00:00Z") });
  expect(candidates, "the evidence rules let it through to the gate").toHaveLength(1);
  const [inProduct, inEval]: [Ask[], Ask[]] = [[], []];
  const product = await runGate({ sql: w.sql, clean: testClean, judge: judge(c, inProduct) }, one, candidates[0]!, "week");
  const evaluated = await tryMadeUp(c, { clean: testClean, judge: judge(c, inEval) });
  expect(product.result).toBe(c.stoppedBy ? "rejected" : "passed");
  expect(evaluated.result).toBe(product.result);
  const { rows, ...tried } = evaluated.tried;
  expect(product).toMatchObject(tried);
  // The judge is asked the same question about the same lines, whatever their order and the lesson's.
  const plain = (p: Ask) => { const u = JSON.parse(p.user) as { words: string[]; account: string; evidence_lines: string[] }; return [p.system, [...u.words].sort(), u.account, [...u.evidence_lines].sort()]; };
  expect(inEval.map(plain)).toEqual(inProduct.map(plain));
  expect(inEval).toHaveLength(c.stoppedBy === "code" ? 0 : 1);
  // The checks Promptfoo runs pass on this answer, and the last one fails on the opposite one.
  const checks = cases()[CANDIDATES.indexOf(c)]!.assert;
  const out = (result: string) => JSON.stringify({ result, tried, rows, judgeAsked: inEval.length, why: null });
  expect(checks.map((a) => a.value(out(evaluated.result)).pass)).toEqual([true, true, true]);
  expect(checks[2]!.value(out(evaluated.result === "passed" ? "rejected" : "passed")).pass).toBe(false);
});

// The first paid run, on 27 December 2026, stopped after 21 of 27 answers: its cap of $0.10 left no room for what each call holds back.
it("a full run fits under run.sh's cap, also when every answer costs twice what the first run's did", async () => {
  const text = (file: string) => readFileSync(decodeURIComponent(new URL(`../../evals/gate/${file}`, import.meta.url).pathname), "utf8");
  const cap = Number(/DREAM_MAX_USD:-([\d.]+)/.exec(text("run.sh"))![1]);
  const model = /judge: ([\w-]+)/.exec(text("promptfooconfig.yaml"))![1]!;
  const repeat = Number(/repeat: (\d+)/.exec(text("promptfooconfig.yaml"))![1]);
  const asks: Ask[] = [];
  for (const c of CANDIDATES) await tryMadeUp(c, { clean: testClean, judge: judge(c, asks) });
  // $0.0165 for its 12 judge calls; the other nine answers came from the code checks and cost nothing.
  const oneAnswer = 0.0165 / 12;
  process.env.DREAM_MAX_USD ??= String(cap);
  const { MOST_OUT } = await import("../../evals/dream/provider");
  const held = Math.max(...asks.map((p) => costUsd(model, { input: sizeOf({ system: p.system, messages: [{ role: "user", content: p.user }] } as Parameters<typeof sizeOf>[0]), output: MOST_OUT })));
  expect(asks.length * repeat * 2 * oneAnswer + held).toBeLessThanOrEqual(cap);
  expect(cap).toBeLessThanOrEqual(0.15);
});

// Assumed by Claude:
// - The first run asked the judge 12 times: 21 answers, less the nine that the code checks gave.
