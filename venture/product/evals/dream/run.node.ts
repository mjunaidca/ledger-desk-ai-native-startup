// Step 43: one dream and one gate for each of two made-up firms, on a throwaway Postgres, through the product's own code: the
// experience goes in through the privacy step, the dream and the gate use their own database roles, and a made-up reviewer
// approves what passed. It then checks that neither firm's lesson reaches the other. Writes one report.
//   DREAM_REPORT=<file> DREAM_AUTHOR=<model> DREAM_JUDGE=<model> DREAM_MAX_USD=0.50 npx vitest run --config evals/dream/vitest.config.ts
//   DREAM_DRY=1 calls no model: the answers are written in made-up.ts.
import { writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { testEmbedder } from "../../src/search/embed";
import { runDream } from "../../src/learning/dream";
import { runGate } from "../../src/learning/gate";
import { approveLesson } from "../../src/learning/approve";
import { findLessons, suggest } from "../../src/learning/memory";
import { matches } from "../../src/learning/words";
import { testClean } from "../../test/privacy/kit";
import { A, addCase, B, facts, keep, printOf, world } from "../../test/learning/kit";
import { ALL, FLORIST, itemsOf, MONTHS, ROOFER } from "./made-up";
import { call } from "./provider";

it("two made-up firms, one dream and one gate each", async () => {
  const author = process.env.DREAM_AUTHOR ?? "claude-sonnet-5-5";
  const judge = process.env.DREAM_JUDGE ?? "claude-haiku-5-5";
  const dry = process.env.DREAM_DRY === "1";
  expect(author).not.toBe(judge);
  const w = await world();
  const micros = (usd: number) => BigInt(Math.round(usd * 1e6));
  try {
    const firms = [];
    for (const [m, books] of [[ROOFER, A], [FLORIST, B]] as const) {
      for (const [i, month] of MONTHS.entries()) await keep(w, books, facts(books, month, itemsOf(m, i)));
      for (const c of m.heldOut) await addCase(w, books, c.id, "held_out", c.about, c.words, c.expected);
      const before = await printOf(w, "memory");
      const dreamt = await runDream({ sql: w.sql, ask: async (p) => { const r = await call(author, p, JSON.stringify({ lessons: m.finds.map((f) => ({ match: f.about.split(" "), account: f.account })) })); return { model: author, text: r.text, costMicros: micros(r.cost) }; } }, books, { dreamId: "two-firm-run", now: new Date() });
      const unchanged = (await printOf(w, "memory")) === before;
      expect(unchanged).toBe(true);
      const lessons = [];
      for (const id of dreamt.candidates) {
        const report = await runGate({ sql: w.sql, clean: testClean, judge: async (p) => { const r = await call(judge, p, '{"ok": true, "why": "Dry run."}'); return { model: judge, text: r.text, costMicros: micros(r.cost) }; } }, books, id, "two-firm-run");
        const [c] = await w.q("SELECT lesson, match_words, to_account FROM lesson_candidates WHERE candidate_id = $1::uuid", [id]);
        if (report.result === "passed") await approveLesson({ sql: w.sql, approver: w.approver, clean: testClean, embedder: testEmbedder() }, books, { candidateId: id, by: `rev-${books.firmId}` });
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
        const said = suggest(await findLessons({ sql: w.sql.ledger, embedder: testEmbedder() }, books, c.words), c.words);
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
        const said = suggest(await findLessons({ sql: w.sql.ledger, embedder: testEmbedder() }, books, c.words), c.words);
        ownFound.push({ asked: m.name, line: c.words, said: said?.account ?? null });
        expect(said?.account, `${m.name}: ${c.words}`).toBe(l.to_account);
      }
    }
    const out = { at: new Date().toISOString(), live: !dry, author: dry ? "written answers, no model" : author, judge: dry ? "written answers, no model" : judge, firms, ownFound, crossed };
    if (process.env.DREAM_REPORT) writeFileSync(process.env.DREAM_REPORT, `${JSON.stringify(out, null, 2)}\n`);
  } finally {
    await w.close();
  }
});
// Assumed by Claude:
// - The search uses the tests' stand-in for the embeddings model, so this run says nothing about bge-m3 on such lines.
