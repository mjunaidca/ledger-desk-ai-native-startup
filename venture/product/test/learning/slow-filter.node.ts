// 27 December 2026, seen on staging: a lesson had passed the gate and was approved, and its suggestion never came. The privacy
// filter reads one text at a time, over a second each, and every unsorted line of the month went through it, in order, before the line
// the lesson is about. Here the filter is as slow, on a smaller clock. Made-up firms and suppliers only.
import { afterAll, beforeAll, expect, it } from "vitest";
import type { Clean } from "../../src/privacy/clean";
import { readToday } from "../../src/learning/read-today";
import { type LineWords, suggesterOver } from "../../src/learning/suggest";
import { testEmbedder } from "../../src/search/embed";
import { stoppedClean, testClean } from "../privacy/kit";
import { world, type World } from "./kit";
import { learn, months, newFirm, past, releaseToAll } from "./release-kit";

let w: World;
let firm: Awaited<ReturnType<typeof newFirm>>;
const month = months(1)[0]!;
beforeAll(async () => {
  w = await world();
  firm = await newFirm(w);
  await past(w, firm.one);
  await learn(w, firm.one, "tolvane");
  await learn(w, firm.one, "quillmere");
  await releaseToAll(w, firm.id);
}, 120_000);
afterAll(() => w?.close());

/** Reads one text at a time, `ms` each, as the real filter does. It keeps what it read, and how many texts waited at the most. */
function slow(ms: number, inner: Clean = testClean) {
  const seen = { texts: [] as string[], most: 0 };
  let [last, waiting]: [Promise<unknown>, number] = [Promise.resolve(), 0];
  const clean: Clean = (use, text) => {
    seen.most = Math.max(seen.most, ++waiting);
    const mine = last.then(async () => { seen.texts.push(text); await new Promise((r) => setTimeout(r, ms)); return inner(use, text); });
    last = mine.finally(() => { waiting -= 1; });
    return mine;
  };
  return { clean, seen };
}
const said: string[] = [];
const embedder = () => ({ ...testEmbedder(), embed: async (t: string[]) => { said.push(...t); return testEmbedder().embed(t); } });
const ask = (clean: Clean, lines: LineWords[], waitMs: number) => suggesterOver({ sql: w.sql.ledger, clean, today: readToday(clean), embedder, waitMs })(firm.one, month, lines);
const other = (n: number): LineWords[] => Array.from({ length: n }, (_, i) => ({ lineId: `other-${i}`, words: `Card charge ${i}, not sorted yet` }));
const about = (s: string, id = s): LineWords => ({ lineId: id, words: `${s} 1118 supply line` });

it("a month with three unsorted lines shows the suggestion for the one a lesson is about", async () => {
  // Three lines and the lesson are four texts, 1.6 seconds. The line that matters and its lesson are two.
  const f = slow(400);
  const r = await ask(f.clean, [...other(2), about("tolvane")], 1_400);
  expect([...r.keys()]).toEqual(["tolvane"]);
  expect([...(r.notReady ?? [])]).toEqual([]);
});

it("a line that no lesson names is sent nowhere, not even to the filter", async () => {
  const f = slow(0);
  await ask(f.clean, [...other(2), about("tolvane")], 5_000);
  expect(f.seen.texts.join()).not.toContain("not sorted yet");
  expect(f.seen.texts).toHaveLength(2);
});

it("when the time is up, what is ready is shown, and the other line is said to be not looked up, never to have no suggestion", async () => {
  // The first line and its lesson are read, the second line is not.
  const f = slow(300);
  const r = await ask(f.clean, [about("tolvane"), about("tolvane", "again"), about("quillmere"), ...other(1)], 1_050);
  expect([...r.keys()]).toContain("tolvane");
  expect([...r.notReady!]).toContain("quillmere");
  expect([...r.notReady!]).not.toContain("other-0");
  for (const id of r.keys()) expect(r.notReady!.has(id)).toBe(false);
  // Nothing changes in an answer that was already given.
  const before = [r.size, r.notReady!.size];
  await new Promise((done) => setTimeout(done, 1_200));
  expect([r.size, r.notReady!.size]).toEqual(before);
});

it("a line the filter hasn't cleared goes no further: not when it is too slow, down, or hides what the lesson names", async () => {
  said.length = 0;
  const late = await ask(slow(300).clean, [about("tolvane")], 100);
  await new Promise((done) => setTimeout(done, 700));
  const down = await ask(stoppedClean, [about("tolvane")], 2_000);
  expect([late.size, [...late.notReady!], down.size, [...down.notReady!]]).toEqual([0, ["tolvane"], 0, ["tolvane"]]);
  const hides: Clean = async (use, text) => { const c = await testClean(use, text); return c.ok && !text.startsWith("Lines that") ? { ok: true, text: c.text.replace("tolvane", "[PRIVATE_PERSON]") } : c; };
  const hidden = await ask(hides, [about("tolvane")], 2_000);
  expect([hidden.size, hidden.notReady!.size]).toEqual([0, 0]);
  expect(said).toEqual([]);
});

it("one text at a time is asked of the filter, so a long month doesn't hold up everybody else's questions", async () => {
  const f = slow(5);
  const r = await ask(f.clean, Array.from({ length: 12 }, (_, i) => about("tolvane", `t${i}`)), 5_000);
  expect(r.size).toBe(12);
  expect(f.seen.most).toBe(1);
  // The lesson itself is read once, not once for each line.
  expect(f.seen.texts.filter((t) => t.startsWith("Lines that name"))).toHaveLength(1);
});

// Assumed by Claude:
// - One text at a time is how the real filter works: half a processor on staging, and ten questions at once made a line (docs/load-report.md).
