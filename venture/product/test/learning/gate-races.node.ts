// Step 43, written before the repair (27 December 2026): the three faults Codex named on 26 December. Two checks of one lesson at the
// same moment, two approvals at the same moment, and a test case that is an old line with another number. Made-up firms only.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { runDream } from "../../src/learning/dream";
import { runGate, type GateDeps } from "../../src/learning/gate";
import { lessonLines } from "../../src/learning/page";
import { readToday } from "../../src/learning/read-today";
import type { BooksRef } from "../../src/dsor/types";
import { type Embedder, testEmbedder } from "../../src/search/embed";
import { testClean } from "../privacy/kit";
import { approveLesson, signsFor } from "./as-person";
import { addCase, facts, keep, MONTHS, said, type World, world } from "./kit";
import { newFirm } from "./release-kit";

let w: World;
beforeAll(async () => { w = await world(); }, 120_000);
afterAll(() => w?.close());

const LINE = "TOLVANE FUEL DEPOT";
/** A firm of its own with one lesson proposed, not yet through the gate. */
async function proposed(line = LINE): Promise<{ books: BooksRef; id: string; rev: string }> {
  const f = await newFirm(w);
  for (const [i, m] of MONTHS.slice(0, 3).entries()) await keep(w, f.one, facts(f.one, m, [said(`Tolvane Fuel stop ${100 + i}`, "52000")]));
  await addCase(w, f.one, "h1", "held_out", "tolvane", line, "52000");
  const { candidates } = await runDream({ sql: w.sql, ask: async () => ({ model: "p", text: '{"lessons":[{"match":["tolvane","fuel"],"account":"52000"}]}', costMicros: 0n }) }, f.one, { dreamId: "d1", now: new Date("2026-11-02T03:00:00Z") });
  return { books: f.one, id: candidates[0]!, rev: f.rev };
}
const says = (ok: boolean): GateDeps["judge"] => async () => ({ model: "j", text: JSON.stringify({ ok, why: ok ? "One supplier." : "Two suppliers." }), costMicros: 5n });
/** Two that wait until both are there, so both have read the same state before either saves. */
function meeting() {
  let here = 0; let open!: () => void;
  const both = new Promise<void>((r) => { open = r; });
  return async () => { here += 1; if (here === 2) open(); await both; };
}
/** Today's filter: it hides the supplier's name in the lesson's sentence, and nothing in a case. */
const hides: GateDeps["clean"] = async (use, text) => (text.startsWith("Lines that name") ? { ok: true as const, text: text.replace("fuel tolvane", "[PRIVATE_PERSON]") } : testClean(use, text));
const tries = (id: string) => w.q("SELECT try, result, judge_ok, hidden_why FROM lesson_gate_reports WHERE candidate_id = $1::uuid ORDER BY try", [id]);
const at = async (id: string) => (await tries(id)).map((r) => `${r.try} ${r.result}`);

describe("two checks of one lesson at the same moment", () => {
  it("a judge's no is kept when another check's yes is saved first, and the lesson can't be approved", async () => {
    const { books, id, rev } = await proposed();
    let saved!: () => void;
    const first = new Promise<void>((r) => { saved = r; });
    // The one that says no has its answer, and is held until the other's yes is in the database.
    const no = runGate({ sql: w.sql, clean: testClean, judge: async (p) => { await first; return says(false)(p); } }, books, id, "one");
    await new Promise((r) => setTimeout(r, 100));
    expect((await runGate({ sql: w.sql, clean: testClean, judge: says(true) }, books, id, "two")).result).toBe("passed");
    saved();
    expect(await no).toMatchObject({ result: "rejected", why: "Two suppliers." });
    expect(await at(id)).toEqual(["1 passed", "2 rejected"]);
    await expect(approveLesson({ sql: w.sql, clean: testClean, embedder: testEmbedder() }, books, { candidateId: id, by: rev })).rejects.toThrow(/LESSON_NOT_PASSED/);
  });
  it("a no saved first stands: a yes that comes after it changes nothing, and says no", async () => {
    const { books, id } = await proposed();
    let saved!: () => void;
    const first = new Promise<void>((r) => { saved = r; });
    const yes = runGate({ sql: w.sql, clean: testClean, judge: async (p) => { await first; return says(true)(p); } }, books, id, "one");
    await new Promise((r) => setTimeout(r, 100));
    await runGate({ sql: w.sql, clean: testClean, judge: says(false) }, books, id, "two");
    saved();
    expect((await yes).result).toBe("rejected");
    expect(await at(id)).toEqual(["1 rejected"]);
  });
  it("what the privacy filter found is kept when another check of the same pass saves first, and the page shows nothing of the lesson", async () => {
    const { books, id } = await proposed();
    await runGate({ sql: w.sql, clean: testClean, judge: says(true) }, books, id, "one");
    // The cases change, so the next check tries it again. Another one read the older pass a moment before, with today's filter.
    let begun!: () => void; let go!: () => void;
    const reading = new Promise<void>((r) => { begun = r; });
    const saved = new Promise<void>((r) => { go = r; });
    const finding = runGate({ sql: w.sql, clean: async (use, t) => { begun(); await saved; return hides(use, t); }, judge: says(true) }, books, id, "two");
    await reading;
    await addCase(w, books, "h2", "held_out", "other", "Quillmere Paper", null);
    expect((await runGate({ sql: w.sql, clean: testClean, judge: says(true) }, books, id, "three")).result).toBe("passed");
    go();
    expect(await finding).toMatchObject({ result: "rejected", hidden: ["name: private_person"] });
    expect(await tries(id)).toMatchObject([{ result: "passed" }, { result: "passed" }, { result: "rejected", hidden_why: ["name: private_person"] }]);
    expect(JSON.stringify(await lessonLines(w.sql, books, readToday(testClean))).toLowerCase()).not.toContain("tolvane");
  });
  it("what the privacy filter found is kept beside a judge's no that was saved first", async () => {
    const { books, id } = await proposed();
    let begun!: () => void; let go!: () => void;
    const reading = new Promise<void>((r) => { begun = r; });
    const saved = new Promise<void>((r) => { go = r; });
    const finding = runGate({ sql: w.sql, clean: async (use, t) => { begun(); await saved; return hides(use, t); }, judge: says(true) }, books, id, "one");
    await reading;
    expect((await runGate({ sql: w.sql, clean: testClean, judge: says(false) }, books, id, "two")).result).toBe("rejected");
    go();
    expect(await finding).toMatchObject({ result: "rejected", hidden: ["name: private_person"] });
    expect((await tries(id)).at(-1)).toMatchObject({ result: "rejected", hidden_why: ["name: private_person"] });
    expect(JSON.stringify(await lessonLines(w.sql, books, readToday(testClean))).toLowerCase()).not.toContain("tolvane");
  });
  it("two that both say yes leave one report", async () => {
    const { books, id } = await proposed();
    const meet = meeting();
    const both = await Promise.all(["one", "two"].map((a) => runGate({ sql: w.sql, clean: testClean, judge: async (p) => { await meet(); return says(true)(p); } }, books, id, a)));
    expect(both.map((r) => r.result)).toEqual(["passed", "passed"]);
    expect(await at(id)).toEqual(["1 passed"]);
  });
  it("the database numbers the tries itself: the Worker before this repair loses no answer either, and none follows a no but a finding", async () => {
    const { books, id } = await proposed();
    // As the older Worker writes it: try 1, whoever else wrote one, and a clash is passed over in silence.
    const old = (result: string, over = "") => w.sql.learning.tx("lesson_gate", books, (q) => q(
      `INSERT INTO lesson_gate_reports (firm_id, client_id, candidate_id, try, set_version, cases, targets, targets_right, fixed, broken, proposer_model, judge_model, judge_ok, result, hidden_why)
       VALUES ($1, $2, $3::uuid, 1, 1, 1, 1, 1, 1, '{}', 'p', 'j', $4 = 'passed', $4, $5::text[]) ON CONFLICT DO NOTHING`, [books.firmId, books.clientId, id, result, over ? [over] : []]));
    await old("passed");
    await old("rejected");
    expect(await at(id)).toEqual(["1 passed", "2 rejected"]);
    await expect(old("passed")).rejects.toThrow(/LESSON_REJECTED/);
    await expect(old("rejected")).rejects.toThrow(/LESSON_REJECTED/);
    await old("rejected", "name: private_person");
    await expect(old("rejected", "name: private_person")).rejects.toThrow(/LESSON_REJECTED/);
    expect(await at(id)).toEqual(["1 passed", "2 rejected", "3 rejected"]);
  });
});

describe("two approvals of one lesson at the same moment", () => {
  const ready = async () => {
    const p = await proposed();
    await runGate({ sql: w.sql, clean: testClean, judge: says(true) }, p.books, p.id, "one");
    return p;
  };
  const counting = (before?: () => Promise<void>): Embedder & { asked(): number } => {
    const e = testEmbedder(); let n = 0;
    return { ...e, asked: () => n, embed: async (t) => { n += 1; await before?.(); return e.embed(t); } };
  };
  const waits = { everyMs: 20, forMs: 5_000 };
  it("the embeddings model is asked once, and both people get the same lesson", async () => {
    const { books, id, rev } = await ready();
    const embedder = counting(() => new Promise((r) => setTimeout(r, 200)));
    const both = await Promise.all([1, 2].map(() => approveLesson({ sql: w.sql, clean: testClean, embedder, waits }, books, { candidateId: id, by: rev })));
    expect(both[0]).toBe(both[1]);
    expect(embedder.asked()).toBe(1);
  });
  it("the second is told the truth when the first takes too long, and pays nothing", async () => {
    const { books, id, rev } = await ready();
    let go!: () => void;
    const slow = new Promise<void>((r) => { go = r; });
    const first = approveLesson({ sql: w.sql, clean: testClean, embedder: counting(() => slow), waits }, books, { candidateId: id, by: rev });
    await new Promise((r) => setTimeout(r, 200));
    const second = counting();
    await expect(approveLesson({ sql: w.sql, clean: testClean, embedder: second, waits: { everyMs: 20, forMs: 200 } }, books, { candidateId: id, by: rev })).rejects.toThrow(/LESSON_BEING_APPROVED/);
    expect(second.asked()).toBe(0);
    go();
    await first;
    expect(await w.q("SELECT count(*)::int AS n FROM memory WHERE candidate_id = $1::uuid", [id])).toEqual([{ n: 1 }]);
  });
  it("an attempt that failed gives its turn back at once, and one that was cut off gives it back after two minutes", async () => {
    const { books, id, rev } = await ready();
    const over: Embedder = { ...testEmbedder(), embed: () => Promise.reject(new Error("over its budget")) };
    await expect(approveLesson({ sql: w.sql, clean: testClean, embedder: over, waits }, books, { candidateId: id, by: rev })).rejects.toThrow(/over its budget/);
    // Cut off: a turn was taken, and nothing says how it ended.
    const turn = (ago: string) => w.q("INSERT INTO lesson_asks (firm_id, client_id, ask_key, at) VALUES ($1, $2, $3, clock_timestamp() - $4::interval)", [books.firmId, books.clientId, `embed:${id}:${ago === "5 seconds" ? 3 : 2}`, ago]);
    const again = counting();
    await turn("3 minutes");
    await turn("5 seconds");
    await expect(approveLesson({ sql: w.sql, clean: testClean, embedder: again, waits: { everyMs: 20, forMs: 60 } }, books, { candidateId: id, by: rev })).rejects.toThrow(/LESSON_BEING_APPROVED/);
    expect(again.asked()).toBe(0);
    const p = await ready();
    await w.q("INSERT INTO lesson_asks (firm_id, client_id, ask_key, at) VALUES ($1, $2, $3, clock_timestamp() - interval '3 minutes')", [p.books.firmId, p.books.clientId, `embed:${p.id}:1`]);
    await approveLesson({ sql: w.sql, clean: testClean, embedder: again, waits }, p.books, { candidateId: p.id, by: p.rev });
    expect(again.asked()).toBe(1);
    const q = await ready();
    await expect(approveLesson({ sql: w.sql, clean: testClean, embedder: over, waits }, q.books, { candidateId: q.id, by: q.rev })).rejects.toThrow(/over its budget/);
    await approveLesson({ sql: w.sql, clean: testClean, embedder: again, waits }, q.books, { candidateId: q.id, by: q.rev });
    expect(again.asked()).toBe(2);
  });
  /** What another request saves between this one's first look and its question to the embeddings model: right after it took its turn. */
  const between = (then: () => Promise<unknown>): Pick<World["sql"], "ledger" | "learning"> => {
    let took = false; let done = false;
    const learning = Object.create(w.sql.learning) as World["sql"]["learning"];
    learning.tx = async <T>(...[role, books, fn]: Parameters<typeof learning.tx>): Promise<T> => {
      const r = await w.sql.learning.tx<T>(role, books, (q) => fn((text, params) => { took ||= text.includes("INSERT INTO lesson_asks"); return q(text, params); }) as Promise<T>);
      if (took && !done) { done = true; await then(); }
      return r;
    };
    const sql = { ledger: w.sql.ledger, learning };
    signsFor(sql, w.d.ownerPool);
    return sql;
  };
  it("an opposite answer that arrives after the first look stops the approval before anything is paid", async () => {
    const { books, id, rev } = await ready();
    const embedder = counting();
    const sql = between(() => keep(w, books, facts(books, MONTHS[3]!, [said("Tolvane Fuel stop 104", "61000")])));
    await expect(approveLesson({ sql, clean: testClean, embedder, waits }, books, { candidateId: id, by: rev })).rejects.toThrow(/now shows the opposite/);
    expect(embedder.asked()).toBe(0);
  });
  it("a lesson another person kept after the first look is given back, and nothing is paid again", async () => {
    const { books, id, rev } = await ready();
    const late = counting();
    let first = "";
    // The other person's yes was at the embeddings model when its turn ran out, so both may hold one.
    const sql = between(async () => {
      await w.q("INSERT INTO lesson_asks (firm_id, client_id, ask_key) VALUES ($1, $2, $3)", [books.firmId, books.clientId, `embed:${id}:1:over`]);
      first = await approveLesson({ sql: w.sql, clean: testClean, embedder: testEmbedder(), waits }, books, { candidateId: id, by: rev });
    });
    expect(await approveLesson({ sql, clean: testClean, embedder: late, waits }, books, { candidateId: id, by: rev })).toBe(first);
    expect(late.asked()).toBe(0);
  });
});

describe("a test case that is an old line with another number", () => {
  it.each([["another number", "Tolvane Fuel stop 9921"], ["a reference with letters in it", "TOLVANE FUEL stop #INV-2207B"], ["no number at all", "Tolvane Fuel stop"]])("%s is no proof on its own: %s", async (_, line) => {
    const { books, id } = await proposed(line);
    expect(await runGate({ sql: w.sql, clean: testClean, judge: () => Promise.reject(new Error("no judge")) }, books, id, "one")).toMatchObject({ result: "rejected", targets: 1, targetsRight: 1, fixed: 0, judgeModel: null });
  });
  it("one that differs in a word is new", async () => {
    const { books, id } = await proposed("Tolvane Fuel pump 101");
    expect(await runGate({ sql: w.sql, clean: testClean, judge: says(true) }, books, id, "one")).toMatchObject({ result: "passed", fixed: 1 });
  });
});

// Assumed by Claude:
// - Holding one check back until the other has saved stands for two that overlap. The order is fixed, so the test can't pass by luck.
