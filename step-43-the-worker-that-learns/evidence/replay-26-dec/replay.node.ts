// Step 43: run 5 of 24 December 2026, played again on today's code from its recorded answers. No model is called and
// nothing is spent. It is the same two made-up firms and the same path as evals/dream/run.node.ts: the experience goes in
// through the privacy step, the dream and the gate use their own database roles, and a made-up reviewer signs what passed.
// The model's side is read from ../two-firms-run-5-after-codex.json: each lesson the proposing model gave, and for each
// lesson the judge's answer and reason. How to run it is in README.md beside this file.
import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { testEmbedder } from "../../src/search/embed";
import { runDream } from "../../src/learning/dream";
import { runGate } from "../../src/learning/gate";
import { approveLesson } from "../learning/as-person";
import { findLessons, suggest } from "../../src/learning/memory";
import { matches } from "../../src/learning/words";
import { testClean } from "../privacy/kit";
import { A, addCase, B, facts, keep, printOf, world } from "../learning/kit";
import { ALL, FLORIST, itemsOf, MONTHS, ROOFER } from "../../evals/dream/made-up";

type Recorded = { author: string; judge: string; firms: Array<{ firm: string; lessons: Array<{ match_words: string[]; to_account: string; gate: { result: string; why: string } }> }>; ownFound: unknown; crossed: unknown };
const RUN_5 = JSON.parse(readFileSync(process.env.RUN_5!, "utf8")) as Recorded;
/**
 * The judge's recorded answer about this lesson. Since 25 December our code widens a one-word lesson to the supplier's whole
 * name, so today's lesson may hold more words than the one the judge read, never fewer. A lesson nobody judged on 24 December
 * stops the run: no answer is made up.
 */
const judged = (firm: string, words: string[], account: string) => {
  const l = RUN_5.firms.find((f) => f.firm === firm)!.lessons.find((x) => x.to_account === account && x.match_words.every((m) => words.includes(m)));
  if (!l) throw new Error(`Run 5 has no judge's answer for ${firm}: ${words.join(" ")} to ${account}`);
  return JSON.stringify({ ok: l.gate.result === "passed", why: l.gate.why });
};

it("run 5 played again from its recorded answers", async () => {
  const { author, judge } = RUN_5;
  expect(author).not.toBe(judge);
  const w = await world();
  try {
    const firms = [];
    for (const [m, books] of [[ROOFER, A], [FLORIST, B]] as const) {
      for (const [i, month] of MONTHS.entries()) await keep(w, books, facts(books, month, itemsOf(m, i)));
      for (const c of m.heldOut) await addCase(w, books, c.id, "held_out", c.about, c.words, c.expected);
      const before = await printOf(w, "memory");
      const recorded = RUN_5.firms.find((f) => f.firm === m.name)!.lessons;
      const dreamt = await runDream({ sql: w.sql, ask: async () => ({ model: author, text: JSON.stringify({ lessons: recorded.map((l) => ({ match: l.match_words, account: l.to_account })) }), costMicros: 0n }) }, books, { dreamId: "two-firm-run", now: new Date() });
      const unchanged = (await printOf(w, "memory")) === before;
      expect(unchanged).toBe(true);
      const lessons = [];
      for (const id of dreamt.candidates) {
        const [c] = await w.q("SELECT lesson, match_words, to_account FROM lesson_candidates WHERE candidate_id = $1::uuid", [id]);
        const report = await runGate({ sql: w.sql, clean: testClean, judge: async () => ({ model: judge, text: judged(m.name, c!.match_words as string[], c!.to_account as string), costMicros: 0n }) }, books, id, "two-firm-run");
        if (report.result === "passed") await approveLesson({ sql: w.sql, clean: testClean, embedder: testEmbedder() }, books, { candidateId: id, by: `rev-${books.firmId}` });
        lessons.push({ ...c, gate: report });
      }
      const [spent] = await w.q("SELECT (SELECT coalesce(sum(cost_micros), 0) FROM dreams WHERE firm_id = $1)::text AS dream, (SELECT coalesce(sum(cost_micros), 0) FROM lesson_gate_reports WHERE firm_id = $1)::text AS gate", [books.firmId]);
      firms.push({ firm: m.name, months: MONTHS.length, refused: dreamt.refused, memoryUnchangedByTheDream: unchanged, lessons, costMicros: spent });
    }
    // The same fuel line, asked in both firms: each hears only its own reviewer's account.
    const crossed = [];
    for (const [m, books] of [[ROOFER, A], [FLORIST, B]] as const) {
      const other = ALL.find((x) => x !== m)!;
      for (const c of other.heldOut) {
        const said = suggest(await findLessons({ sql: w.sql.ledger, embedder: testEmbedder() }, books, c.words, null), c.words);
        const own = m.finds.find((f) => f.about === c.about)?.account ?? null;
        crossed.push({ asked: m.name, line: c.words, said: said?.account ?? null, own });
        expect(said === null || said.account === own, `${m.name}: ${c.words}`).toBe(true);
      }
    }
    // Each firm also finds its own approved lessons, or "nothing crossed" would hold for an empty memory too.
    const ownFound = [];
    for (const [i, [m, books]] of ([[ROOFER, A], [FLORIST, B]] as const).entries()) {
      const approved = firms[i]!.lessons.filter((l) => l.gate.result === "passed") as unknown as Array<{ match_words: string[]; to_account: string }>;
      expect(approved.length, `${m.name}: no lesson was approved`).toBeGreaterThan(0);
      for (const l of approved) {
        const c = m.heldOut.find((x) => x.expected === l.to_account && matches(x.words, l.match_words))!;
        const said = suggest(await findLessons({ sql: w.sql.ledger, embedder: testEmbedder() }, books, c.words, null), c.words);
        ownFound.push({ asked: m.name, line: c.words, said: said?.account ?? null });
        expect(said?.account, `${m.name}: ${c.words}`).toBe(l.to_account);
      }
    }
    const out = { at: new Date().toISOString(), commit: process.env.COMMIT ?? "not given", live: false, answers: "recorded on 24 December 2026, two-firms-run-5-after-codex.json", author, judge, firms, ownFound, crossed };
    if (process.env.REPLAY_REPORT) writeFileSync(process.env.REPLAY_REPORT, `${JSON.stringify(out, null, 2)}\n`);
    // Today's code reaches the same end as run 5: the same accounts, the same gate results, the same lines found.
    const ends = (r: Pick<Recorded, "firms">) => r.firms.map((f) => f.lessons.map((l) => `${l.to_account} ${l.gate.result}`).sort());
    expect(ends(out as never)).toEqual(ends(RUN_5));
    const byLine = (x: unknown) => [...(x as Array<{ line: string }>)].sort((p, q) => p.line.localeCompare(q.line));
    expect(byLine(ownFound)).toEqual(byLine(RUN_5.ownFound));
    expect(crossed).toEqual(RUN_5.crossed);
  } finally {
    await w.close();
  }
});
// Assumed by Claude:
// - Run 5 did not save the models' raw text. Their answers are put together again from the lessons and reasons it saved. The one
//   lesson the code refused for the florist was not saved, so it is not in the replay, and that firm shows 0 refused, not 1.
// - The search uses the tests' stand-in for the embeddings model, so this run says nothing about bge-m3 on such lines.
