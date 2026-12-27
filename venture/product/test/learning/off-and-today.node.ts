// Two of step 44's open findings, closed 27 December 2026: a firm's learning can be switched off again (off-switch.sql), and a
// lesson is shown or used only after today's privacy filter has read it (read-today.ts). Made-up firms and suppliers only.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Clean } from "../../src/privacy/clean";
import { learningBudget, learningOn, mayDreamNow } from "../../src/learning/budget";
import { keepMonth } from "../../src/learning/experience";
import { releaseStatus, setNumbers, switchLearning } from "../../src/learning/founder";
import { runDream } from "../../src/learning/dream";
import { runGate } from "../../src/learning/gate";
import { firmReleases, lessonLines } from "../../src/learning/page";
import { type Kept, readToday } from "../../src/learning/read-today";
import { suggesterOver } from "../../src/learning/suggest";
import { testEmbedder } from "../../src/search/embed";
import { stoppedClean, testClean } from "../privacy/kit";
import { approveLesson, makeRelease, promote, reportCritical, revokeLesson, rollBack, startCanary } from "./as-person";
import { facts, said, world, type World } from "./kit";
import { learn, months, newFirm, past, ready, releaseToAll, settings, SUPPLIERS, tried } from "./release-kit";

let w: World;
beforeAll(async () => { w = await world(); }, 120_000);
afterAll(() => w?.close());

/** The founder's command, as the database's owner. */
async function owner<T>(fn: (c: never) => Promise<T>): Promise<T> {
  const c = await w.d.ownerPool.connect();
  try { return await fn(c as never); } finally { c.release(); }
}
const turn = (firm: string, how: "on" | "off") => owner((c) => switchLearning(c, firm, how));
/** Today's filter takes this supplier's name for a person, as an older one did not. */
const findsIn = (name: string): Clean => async (use, text) => { const c = await testClean(use, text); return c.ok ? { ok: true, text: c.text.replaceAll(name, "[PRIVATE_PERSON]") } : c; };
const lineOf = (s: keyof typeof SUPPLIERS) => [{ lineId: "L1", words: `${s} 1118 supply line` }];
let embedded = 0;
const counted = () => ({ ...testEmbedder(), embed: async (t: string[]) => { embedded += 1; return testEmbedder().embed(t); } });
const suggester = (clean: Clean = testClean, today = readToday(testClean)) => suggesterOver({ sql: w.sql.ledger, clean, today, embedder: counted as never });

describe("a firm's learning is switched off", () => {
  it("nothing is suggested, read, kept, dreamt, paid for or approved; switched on again it all works as before", async () => {
    const f = await newFirm(w);
    await settings(w, f.id);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    await releaseToAll(w, f.id);
    const { candidates } = await runDream({ sql: w.sql, ask: async () => ({ model: "p", text: JSON.stringify({ lessons: [{ match: ["quillmere"], account: SUPPLIERS.quillmere }] }), costMicros: 0n }) }, f.one, { dreamId: "d2", now: new Date() });
    await runGate({ sql: w.sql, clean: testClean, judge: async () => ({ model: "j", text: '{"ok":true,"why":"One supplier."}', costMicros: 0n }) }, f.one, candidates[0]!, "week-1");
    const [m] = months(1);
    expect((await suggester()(f.one, m!, lineOf("tolvane"))).size).toBe(1);

    expect(await turn(f.id, "off")).toBe("off");
    expect(await turn(f.id, "off")).toBe("already off");
    expect(await learningOn(w.sql, f.id)).toBe(false);
    embedded = 0;
    let read = 0;
    expect((await suggester()(f.one, m!, lineOf("tolvane"))).size).toBe(0);
    expect((await suggester()(f.one, months(1, 1)[0]!, lineOf("tolvane"))).size).toBe(0);
    expect(await keepMonth({ sql: w.sql, clean: testClean, facts: async () => { read += 1; return facts(f.one, "2100-01", []); } }, f.one)).toBe("off");
    expect(read).toBe(0);
    expect(await mayDreamNow(w.sql, f.id)).toBe("no settings");
    expect(await learningBudget(w.sql).reserve(f.id, "c1", 1n)).toBe(false);
    await expect(approveLesson({ sql: w.sql, clean: testClean, embedder: counted() as never }, f.one, { candidateId: candidates[0]!, by: f.rev })).rejects.toThrow(/LESSON_OFF/);
    expect(embedded).toBe(0);
    expect(await firmReleases(w.sql, f.id)).toMatchObject({ off: true, canTry: false });

    expect(await turn(f.id, "on")).toBe("on");
    expect((await suggester()(f.one, m!, lineOf("tolvane"))).size).toBe(1);
    expect(await learningBudget(w.sql).reserve(f.id, "c1", 1n)).toBe(true);
    await approveLesson({ sql: w.sql, clean: testClean, embedder: counted() as never }, f.one, { candidateId: candidates[0]!, by: f.rev });
    await turn(f.id, "off");
    await expect(makeRelease(w.sql, f.id, f.rev)).rejects.toThrow(/LESSON_OFF/);
  });

  it("no trial starts and none is promoted, but taking back and reporting an error still work", async () => {
    const f = await newFirm(w);
    await settings(w, f.id, { canary_percent: 50 });
    await past(w, f.one);
    const lesson = await learn(w, f.one, "tolvane");
    const no = await ready(w, f.id);
    await turn(f.id, "off");
    await expect(startCanary(w.sql, f.id, { no, over: 0, by: f.rev })).rejects.toThrow(/RELEASE_NO_SETTINGS/);
    await turn(f.id, "on");
    await startCanary(w.sql, f.id, { no, over: 0, by: f.rev });
    // One month on the release, before it is switched off.
    let on = "";
    for (const m of months(12)) if (!on && (await suggester()(f.one, m, lineOf("tolvane"))).size) on = m;
    await turn(f.id, "off");
    await expect(promote(w.sql, f.id, { no, by: f.rev })).rejects.toThrow(/RELEASE_NOT_PROVEN/);
    expect(await reportCritical(w.sql, f.one, { month: on, by: f.rev })).toBe("rolled back");
    expect(await rollBack(w.sql, f.id, { no, by: f.rev })).toBe("already");
    expect(await revokeLesson({ sql: w.sql }, f.one, { memoryId: lesson, by: f.rev })).toBeTruthy();
  });

  it("only the founder switches it, for that one firm, and new numbers don't switch it on by themselves", async () => {
    const [f, g] = [await newFirm(w), await newFirm(w)];
    await settings(w, g.id);
    await expect(turn(f.id, "on")).rejects.toThrow(/LEARNING_NO_NUMBERS/);
    await expect(turn("no-such-firm", "off")).rejects.toThrow(/There is no firm/);
    await turn(f.id, "off");
    const numbers = { canary_percent: "10", min_jobs: "3", corrected_points: "0", minutes_percent: "0", cost_percent: "0", month_budget_usd: "1", failed_dreams: "3" };
    await owner((c) => setNumbers(c, f.id, numbers));
    expect(await learningOn(w.sql, f.id)).toBe(false);
    expect((await owner((c) => releaseStatus(c, f.id))).learning).toBe("off");
    expect(await learningOn(w.sql, g.id)).toBe(true);
    await expect(w.sql.tx(g.id, (q) => q("SELECT learning_switch_founder('off')"))).rejects.toThrow(/permission denied/);
    await expect(w.sql.tx(g.id, (q) => q("INSERT INTO learning_switch (firm_id, n, learning) VALUES ($1, 1, 'off')", [g.id]))).rejects.toThrow(/permission denied/);
    await expect(w.q("DELETE FROM learning_switch")).rejects.toThrow();
  });

  it("switched off twice at the same moment, it is one change; and a call that is asking for budget is before it or refused", async () => {
    const f = await newFirm(w);
    await settings(w, f.id);
    expect((await Promise.all([turn(f.id, "off"), turn(f.id, "off")])).sort()).toEqual(["already off", "off"]);
    await turn(f.id, "on");
    const c = await w.d.ownerPool.connect();
    await c.query("BEGIN");
    await c.query("SELECT set_config('app.firm_id', $1, true)", [f.id]);
    await c.query("SELECT learning_switch_founder('off')");
    const asking = learningBudget(w.sql).reserve(f.id, "late", 1n);
    await new Promise((r) => setTimeout(r, 200));
    await c.query("COMMIT");
    c.release();
    expect(await asking).toBe(false);
  });
});

describe("a lesson whose pass is from an older privacy filter", () => {
  it("its words and the judge's are not on the page when today's filter finds something, is down, or is too slow", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const see = async (clean: Clean, until?: number) => (await lessonLines(w.sql, f.one, readToday(clean), until))[0]!;
    expect(await see(testClean)).toMatchObject({ lesson: expect.stringContaining("tolvane"), gate: { judgeWhy: "One supplier.", hidden: [] } });
    expect(await see(findsIn("tolvane"))).toMatchObject({ lesson: null, gate: { judgeWhy: null, hidden: ["name: private_person"] } });
    expect(await see(stoppedClean)).toMatchObject({ lesson: null, gate: { judgeWhy: null, hidden: [] } });
    const began = Date.now();
    expect(await see(() => new Promise(() => undefined), Date.now() + 80)).toMatchObject({ lesson: null, gate: { judgeWhy: null } });
    expect(Date.now() - began).toBeLessThan(2_000);
    // What only the judge wrote is hidden as today's filter hides it.
    expect((await see(findsIn("One supplier"))).gate!.judgeWhy).toBe("[PRIVATE_PERSON].");
  });

  it("no suggestion is made from it, nothing goes to the embeddings model, and the other lessons go on", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    await learn(w, f.one, "quillmere");
    await releaseToAll(w, f.id);
    const [m] = months(1);
    embedded = 0;
    expect((await suggester(testClean, readToday(findsIn("tolvane")))(f.one, m!, lineOf("tolvane"))).size).toBe(0);
    expect((await suggester(testClean, readToday(stoppedClean))(f.one, m!, lineOf("tolvane"))).size).toBe(0);
    expect(embedded).toBe(0);
    const both = [{ lineId: "a", words: "tolvane 1118 supply line" }, { lineId: "b", words: "quillmere 1118 supply line" }];
    expect([...(await suggester(testClean, readToday(findsIn("tolvane")))(f.one, m!, both)).keys()]).toEqual(["b"]);
  });

  it("an answer is used again for ten minutes, a filter that was down is asked again, and a finding is kept as one", async () => {
    let [asked, at] = [0, 0];
    const kept: Kept = new Map();
    const clean: Clean = async (use, text) => { asked += 1; return testClean(use, text); };
    const lesson = "Lines that name tolvane were filed to account 52000 by the reviewer in 2026-06";
    await expect(readToday(stoppedClean, kept, () => at).hidden(lesson)).rejects.toThrow();
    expect(await readToday(clean, kept, () => at).hidden(lesson)).toEqual([]);
    await readToday(clean, kept, () => at).hidden(lesson);
    expect(asked).toBe(1);
    at = 10 * 60_000;
    expect(await readToday(findsIn("tolvane"), kept, () => at).hidden(lesson)).toEqual(["name: private_person"]);
    expect(await readToday(clean, kept, () => at).hidden(lesson)).toEqual(["name: private_person"]);
  });
});

// Assumed by Claude:
// - None.
