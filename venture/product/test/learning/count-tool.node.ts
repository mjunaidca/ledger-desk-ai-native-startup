// Step 44: the counting tool in a real dream, on a throwaway Postgres (docs/typed-tools/count-filings.md, tests 6 and 8).
import { afterAll, beforeAll, expect, it } from "vitest";
import { runDream } from "../../src/learning/dream";
import type { Ask } from "../../src/learning/words";
import { TYPED_TOOLS } from "../../src/typed-tools/contract";
import { A, A2, B, facts, keep, MONTHS, said, type World, world } from "./kit";

let w: World;
beforeAll(async () => {
  w = await world();
  for (const [books, name, account] of [[A, "ACME TIMBER", "52000"], [A2, "BOLT PAINTS", "61000"], [B, "COAST FUEL", "63000"]] as const)
    for (const m of MONTHS.slice(0, 3)) await keep(w, books, facts(books, m, [said(`${name} 01`, account)]));
}, 60_000);
afterAll(() => w.close());
const now = new Date("2026-12-25T00:00:00Z");
const answered = (text: string) => ({ model: "m", text, costMicros: 1n });

it("6: the counts hold this client's lines only, not another client's and not another firm's", async () => {
  for (const [books, mine] of [[A, "acme"], [A2, "bolt"], [B, "coast"]] as const) {
    let got = "";
    await runDream({ sql: w.sql, countTool: true, ask: async (p: Ask) => { got = p.tool!.answer({}).text + ["acme", "bolt", "coast"].map((x) => p.tool!.answer({ words: [x] }).text).join(); return answered('{"lessons": []}'); } }, books, { dreamId: "count-6", now });
    expect(got).toContain(mine);
    for (const other of ["acme", "bolt", "coast"].filter((x) => x !== mine)) expect(got).not.toContain(other);
    expect([...new Set(got.match(/\d{5}/g))]).toHaveLength(1);
  }
});
it("8: a dream that never asks still makes its lesson, and a count alone makes none", async () => {
  const skipped = await runDream({ sql: w.sql, countTool: true, ask: async () => answered('{"lessons": [{"match": ["acme", "timber"], "account": "52000"}]}') }, A, { dreamId: "count-8", now });
  expect(skipped.candidates).toHaveLength(1);
  const asked = await runDream({ sql: w.sql, countTool: true, ask: async (p: Ask) => { p.tool!.answer({}); return answered('{"lessons": []}'); } }, B, { dreamId: "count-8", now });
  expect(asked).toMatchObject({ candidates: [], refused: 0, jobsRead: 3 });
});
it("the dream has the tool only when the list of tools in use names it", async () => {
  let had: boolean | undefined;
  await runDream({ sql: w.sql, ask: async (p: Ask) => { had = Boolean(p.tool); return answered('{"lessons": []}'); } }, A2, { dreamId: "count-live", now });
  expect(had).toBe(TYPED_TOOLS.some((t) => t.name === "count_filings"));
});

// Assumed by Claude:
// - None.
