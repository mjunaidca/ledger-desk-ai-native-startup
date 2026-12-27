// Step 44: releases of lessons, against a real Postgres. Made-up firms and recorded answers only; no model is called.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { recordsOver } from "../../src/db/records-connection";
import type { BooksRef } from "../../src/dsor/types";
import { learningBudget, mayDreamNow, somethingNew } from "../../src/learning/budget";
import { startRun } from "../../src/deletion/delete-firm";
import { runDream } from "../../src/learning/dream";
import { runGate } from "../../src/learning/gate";
import { recordExperience } from "../../src/learning/experience";
import { learningModel, OverLearningBudget } from "../../src/learning/model";
import { lessonsFor } from "../../src/learning/in-worker";
import { checkRelease, lessonsForJob, lessonStates, measure, releaseNow, settleCanary, settleTonight, sharedManifest, tryRelease } from "../../src/learning/releases";
import { firmReleases, lessonLines } from "../../src/learning/page";
import { readToday } from "../../src/learning/read-today";
import { suggesterOver } from "../../src/learning/suggest";
import { proposeProcedures } from "../../src/learning/procedures";
import { learnThisWeek, waitingForGate } from "../../src/learning/week";
import { cleaner } from "../../src/privacy/clean";
import { PLANTED_DETAILS } from "../../src/privacy/planted";
import { testEmbedder } from "../../src/search/embed";
import { costMicros } from "../../src/usage/usage";
import { PLANTED, standInSpans, stoppedClean, testClean } from "../privacy/kit";
import { addCaseBy, approveLesson, makeRelease, promote, reportCritical, revokeLesson, rollBack, sign, signIn, signsFor, startCanary } from "./as-person";
import { facts, printOf, said, type World, world } from "./kit";
import { end, type End, learn, months, newFirm, past, ready, releaseToAll, settings, tried, useNow } from "./release-kit";

let w: World;
let shared: string;
beforeAll(async () => { w = await world(); shared = await sharedManifest(); vi.spyOn(console, "error").mockImplementation(() => undefined); }, 120_000);
afterAll(() => w?.close());

const start = (books: BooksRef, month: string) => w.sql.ledger.tx(books, (q) => lessonsForJob(q, books, month, shared));
const releaseOf = async (books: BooksRef, month: string) => Number((await w.q("SELECT release_no FROM release_jobs WHERE firm_id = $1 AND client_id = $2 AND job_id = $3", [books.firmId, books.clientId, `close:${books.firmId}:${books.clientId}:${month}`]))[0]?.release_no);
/** Starts jobs until each side of the trial has `n`, and returns them by side. */
async function sides(books: BooksRef, canary: number, n: number, from = 0) {
  const out = { canary: [] as string[], current: [] as string[] };
  for (const m of months(400, from)) {
    await start(books, m);
    out[(await releaseOf(books, m)) === canary ? "canary" : "current"].push(m);
    if (out.canary.length >= n && out.current.length >= n) return { canary: out.canary.slice(0, n), current: out.current.slice(0, n) };
  }
  throw new Error("Too few jobs on a side.");
}
/** Until another connection waits for a lock, any lock, or what it does is over without waiting. Never longer than ten seconds. */
async function waiting(done: Promise<unknown>) {
  let over = false;
  void done.finally(() => { over = true; });
  for (const end = Date.now() + 10_000; !over && Date.now() < end; ) {
    if ((await w.q("SELECT 1 FROM pg_stat_activity WHERE datname = current_database() AND wait_event_type = 'Lock'")).length) return;
    await new Promise((r) => setTimeout(r, 20));
  }
}
/** `first` is still open when `second` arrives from another connection. Returns what the second one got, or its refusal. */
async function meet(open: (hold: () => Promise<void>) => Promise<unknown>, second: (sql: World["sql"]) => Promise<unknown>): Promise<string> {
  const other = recordsOver(w.d.connectionStringFor(w.login));
  signsFor(other, w.d.ownerPool);
  try {
    let got: Promise<string> | undefined;
    await open(async () => { await waiting((got = second(other).then((x) => JSON.stringify(x), (e: Error) => e.message))); });
    return await got!;
  } finally { await other.close(); }
}
const endAll = async (books: BooksRef, list: string[], o: End = {}) => { for (const m of list) await end(w, books, m, o); };
/** A firm whose first release is being tried, with `n` ended jobs on each side. */
async function trial(canary: End, current: End = {}, n = 3) {
  const f = await newFirm(w);
  await settings(w, f.id);
  await past(w, f.one);
  await learn(w, f.one, "tolvane");
  const no = await tried(w, f.id);
  const s = await sides(f.one, no, n);
  await endAll(f.one, s.canary, canary);
  await endAll(f.one, s.current, current);
  return { f, no };
}

describe("a release is made once and never changed", () => {
  it("it names each lesson, its version, its candidate, its gate report and who approved it, and what it ran beside", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    const id = await learn(w, f.one, "tolvane");
    const no = await makeRelease(w.sql, f.id, f.rev);
    const [row] = await w.q("SELECT l.*, g.result, r.made_by, s.manifest FROM release_lessons l JOIN lesson_gate_reports g USING (firm_id, client_id, candidate_id) JOIN releases r USING (firm_id, release_no) JOIN shared_releases s USING (shared_id) WHERE l.firm_id = $1", [f.id]);
    expect(row).toMatchObject({ client_id: "client-1", release_no: no, memory_id: id, memory_version: 1, result: "passed", approved_by: f.rev, made_by: f.rev });
    expect(Object.keys(JSON.parse(String(row!.manifest)))).toEqual(["worker", "instructions", "rulebook", "models", "typedTools"]);
    // The shared layer names our own versions and no firm, client or lesson.
    expect(String(row!.manifest)).not.toMatch(/tolvane|rel-\d|client-1/);
  });
  it("the same lessons twice are one release, also when asked at the same moment; a new lesson makes the next one", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const other = recordsOver(w.d.connectionStringFor(w.login));
    signsFor(other, w.d.ownerPool);
    try { expect(await Promise.all([makeRelease(w.sql, f.id, f.rev), makeRelease(other, f.id, f.rev)])).toEqual([1, 1]); } finally { await other.close(); }
    await learn(w, f.one, "quillmere");
    expect(await makeRelease(w.sql, f.id, f.rev)).toBe(2);
    expect((await w.q("SELECT release_no, count(*)::int AS n FROM release_lessons WHERE firm_id = $1 GROUP BY 1 ORDER BY 1", [f.id]))).toEqual([{ release_no: 1, n: 1 }, { release_no: 2, n: 2 }]);
  });
  it("nobody changes or deletes one: not the Worker, and not the owner by accident", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    await releaseToAll(w, f.id);
    await start(f.one, "2101-01");
    for (const t of ["releases", "release_lessons", "release_checks", "release_events", "release_jobs", "shared_releases"]) {
      const before = await printOf(w, t);
      const column = t === "shared_releases" ? "manifest" : "firm_id";
      await expect(w.q(`UPDATE ${t} SET ${column} = ${column}`), t).rejects.toThrow();
      await expect(w.q(`DELETE FROM ${t}`), t).rejects.toThrow();
      await expect(w.sql.ledger.tx(f.one, (q) => q(`UPDATE ${t} SET ${column} = 'x'`)), t).rejects.toThrow(/permission denied for table/);
      // The right itself is missing, so the trigger is a second lock and not the only one.
      expect((await w.q("SELECT has_table_privilege('ledger_app', $1, 'INSERT') OR has_any_column_privilege('ledger_app', $1, 'UPDATE') OR has_table_privilege('ledger_app', $1, 'DELETE') AS may", [t]))[0]!.may, t).toBe(false);
      await expect(w.sql.ledger.tx(f.one, (q) => q(`INSERT INTO ${t} SELECT * FROM ${t}`)), t).rejects.toThrow(/permission denied for table|cannot insert/);
      expect(await printOf(w, t), t).toBe(before);
    }
  });
  it("only a reviewer of the firm makes, tries, promotes or rolls back a release", async () => {
    const f = await newFirm(w);
    const g = await newFirm(w);
    await settings(w, f.id);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const no = await ready(w, f.id);
    for (const by of [`prep-${f.id}`, `ai-${f.id}`, g.rev, "nobody"]) {
      await expect(makeRelease(w.sql, f.id, by)).rejects.toThrow(/RELEASE_NOT_ALLOWED/);
      await expect(startCanary(w.sql, f.id, { no, over: 0, by })).rejects.toThrow(/RELEASE_NOT_ALLOWED/);
      await expect(promote(w.sql, f.id, { no, by })).rejects.toThrow(/RELEASE_NOT_ALLOWED/);
      await expect(rollBack(w.sql, f.id, { no, by })).rejects.toThrow(/RELEASE_NOT_ALLOWED/);
      await expect(reportCritical(w.sql, f.one, { month: "2101-01", by })).rejects.toThrow(/RELEASE_NOT_ALLOWED/);
    }
    expect(await releaseNow(w.sql, f.id)).toEqual({ active: 0, canary: null });
  });
});

describe("an approved lesson reaches a job only inside a release", () => {
  it("approved and not released, it is suggested nowhere; released, it is; taken back, it stops at once, in every release", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    const id = await learn(w, f.one, "tolvane");
    const say = suggesterOver({ sql: w.sql.ledger, clean: testClean, embedder: () => testEmbedder() });
    const line = [{ lineId: "L", words: "tolvane supply line" }];
    expect((await say(f.one, "2101-01", line)).size).toBe(0);
    await releaseToAll(w, f.id);
    // The month that began before the release keeps what it began with.
    expect((await say(f.one, "2101-01", line)).size).toBe(0);
    expect((await say(f.one, "2101-02", line)).get("L")).toContain("52000");
    await revokeLesson({ sql: w.sql }, f.one, { memoryId: id, by: f.rev });
    expect((await say(f.one, "2101-02", line)).size).toBe(0);
    expect((await say(f.one, "2101-03", line)).size).toBe(0);
  });
  it("each candidate's state is read from the records: proposed, rejected, gated, approved, canary, released, retired", async () => {
    const f = await newFirm(w);
    await settings(w, f.id);
    await past(w, f.one);
    const state = async () => (await lessonStates(w.sql, f.one)).map((s) => s.state);
    await runDream({ sql: w.sql, ask: async () => ({ model: "p", text: '{"lessons":[{"match":["brackworth"],"account":"63000"}]}', costMicros: 0n }) }, f.one, { dreamId: "only-proposed", now: new Date() });
    expect(await state()).toEqual(["proposed"]);
    const [k] = await lessonStates(w.sql, f.one);
    await w.q("INSERT INTO lesson_gate_reports (firm_id, client_id, candidate_id, set_version, cases, targets, targets_right, fixed, broken, proposer_model, judge_model, judge_ok, result) VALUES ($1, 'client-1', $2::uuid, 1, 1, 1, 1, 1, '{}', 'p', 'j', true, 'passed')", [f.id, k!.candidateId]);
    expect(await state()).toEqual(["gated"]);
    const id = await learn(w, f.one, "tolvane");
    expect(await state()).toEqual(["gated", "approved"]);
    const no = await tried(w, f.id);
    expect(await state()).toEqual(["gated", "canary"]);
    await useNow(w, f.id, no);
    expect(await state()).toEqual(["gated", "released"]);
    await revokeLesson({ sql: w.sql }, f.one, { memoryId: id, by: f.rev });
    expect(await state()).toEqual(["gated", "retired"]);
  });
});

describe("the canary", () => {
  it("gets about one job in ten, chosen by the job's own ID, and the same job always gets the same release", async () => {
    const f = await newFirm(w);
    await settings(w, f.id);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const no = await tried(w, f.id);
    const all = months(1000);
    for (const m of all) await start(f.one, m);
    const got = await w.q("SELECT release_no, count(*)::int AS n FROM release_jobs WHERE firm_id = $1 GROUP BY 1 ORDER BY 1", [f.id]);
    expect(got.map((r) => r.release_no)).toEqual([0, no]);
    // Ten in a hundred of 1,000 is 100, give or take 30.
    expect(Number(got[1]!.n)).toBeGreaterThan(70);
    expect(Number(got[1]!.n)).toBeLessThan(130);
    const before = await printOf(w, "release_jobs");
    for (const m of all.slice(0, 40)) await start(f.one, m);
    expect(await printOf(w, "release_jobs")).toBe(before);
  }, 60_000);
  it("a job in progress keeps its release when another one is promoted, and leaves one that was rolled back", async () => {
    const { f, no } = await trial({}, {});
    const s = await sides(f.one, no, 1, 500);
    await promote(w.sql, f.id, { no, by: f.rev });
    expect(await start(f.one, s.current[0]!)).toEqual([]);
    expect(await start(f.one, s.canary[0]!)).toHaveLength(1);
    await rollBack(w.sql, f.id, { no, by: f.rev });
    expect(await start(f.one, s.canary[0]!)).toEqual([]);
  });
  it("no canary starts while the founder's numbers are not set, while another runs, or when the release in use has changed", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const one = await ready(w, f.id);
    await expect(startCanary(w.sql, f.id, { no: one, over: 0, by: f.rev })).rejects.toThrow(/RELEASE_NO_SETTINGS/);
    await settings(w, f.id);
    await expect(startCanary(w.sql, f.id, { no: one, over: 7, by: f.rev })).rejects.toThrow(/RELEASE_CHANGED/);
    expect(await startCanary(w.sql, f.id, { no: one, over: 0, by: f.rev })).toBe("started");
    expect(await startCanary(w.sql, f.id, { no: one, over: 0, by: f.rev })).toBe("already");
    await learn(w, f.one, "quillmere");
    await expect(startCanary(w.sql, f.id, { no: await ready(w, f.id), over: 0, by: f.rev })).rejects.toThrow(/RELEASE_BUSY/);
  });
  it("two people start two canaries at the same moment: the second waits, sees the first and is refused", async () => {
    const f = await newFirm(w);
    await settings(w, f.id);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const a = await ready(w, f.id);
    await learn(w, f.one, "quillmere");
    const b = await ready(w, f.id);
    const yes = await sign(w.sql, f.id, f.rev, { act: "try", no: a, over: 0 });
    // Without the turn, the second would see no trial yet.
    expect(await meet((hold) => w.sql.tx(f.id, async (q) => { await q("SELECT release_canary($1::uuid, $2, 0)", [yes, a]); await hold(); }), (sql) => startCanary(sql, f.id, { no: b, over: 0, by: f.rev }))).toMatch(/RELEASE_BUSY/);
    expect(await releaseNow(w.sql, f.id)).toEqual({ active: 0, canary: a });
    expect((await w.q("SELECT n FROM release_events WHERE firm_id = $1", [f.id]))).toHaveLength(1);
  });
});

describe("the comparison and the stop rules", () => {
  const BAD: Array<[string, End]> = [
    ["more jobs corrected", { corrected: true }],
    ["the reviewer placed a line somewhere else than the lesson said", { words: "tolvane supply line", to: "69999" }],
    ["jobs that were given up", { outcome: "expired" }],
    ["longer reviews", { minutes: 11 }],
    ["a higher cost", { cost: 0.05 }],
  ];
  it.each(BAD)("a worse canary goes back by itself: %s", async (_name, canary) => {
    const { f, no } = await trial(canary);
    expect(await settleCanary(w.sql, f.id)).toBe("worse");
    expect(await releaseNow(w.sql, f.id)).toEqual({ active: 0, canary: null });
    const [e] = await w.q("SELECT kind, release_no, by_who, why, measures FROM release_events WHERE firm_id = $1 ORDER BY n DESC LIMIT 1", [f.id]);
    expect(e).toMatchObject({ kind: "rollback", release_no: no, by_who: "stop rule", why: "worse", measures: { canary: { jobs: 3 }, current: { jobs: 3 } } });
    expect(await settleCanary(w.sql, f.id)).toBe("none");
  });
  it("one critical error stops it at once, with no count to wait for, and the same report twice is one", async () => {
    const f = await newFirm(w);
    await settings(w, f.id, { min_jobs: 50 });
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const no = await tried(w, f.id);
    const { canary, current } = await sides(f.one, no, 1);
    expect(await reportCritical(w.sql, f.one, { month: "2999-01", by: f.rev })).toBe("unknown job");
    expect(await reportCritical(w.sql, f.one, { month: current[0]!, by: f.rev })).toBe("recorded");
    expect(await releaseNow(w.sql, f.id)).toEqual({ active: 0, canary: no });
    // A reviewer who does not work on this client may not.
    await expect(reportCritical(w.sql, f.one, { month: canary[0]!, by: `away-${f.id}` })).rejects.toThrow(/RELEASE_NOT_ALLOWED/);
    expect(await reportCritical(w.sql, f.one, { month: canary[0]!, by: f.rev })).toBe("rolled back");
    expect(await releaseNow(w.sql, f.id)).toEqual({ active: 0, canary: null });
    expect(await reportCritical(w.sql, f.one, { month: canary[0]!, by: f.rev })).toBe("already");
  });
  it("in a month that fell back to another release nobody guesses which one was wrong: the error is kept, and none is taken back", async () => {
    const f = await newFirm(w);
    await settings(w, f.id, { canary_percent: 50 });
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const one = await releaseToAll(w, f.id);
    await learn(w, f.one, "quillmere");
    const two = await tried(w, f.id, one);
    const s = await sides(f.one, two, 2);
    await rollBack(w.sql, f.id, { no: two, by: f.rev });
    expect(await start(f.one, s.canary[0]!)).toHaveLength(1);
    expect(await reportCritical(w.sql, f.one, { month: s.canary[0]!, by: f.rev })).toBe("more than one");
    expect(await releaseNow(w.sql, f.id)).toEqual({ active: one, canary: null });
    expect(await w.q("SELECT job_id FROM release_critical WHERE firm_id = $1", [f.id])).toHaveLength(1);
    // A month that had one release only: that one goes, and a second press is not a second question.
    expect(await reportCritical(w.sql, f.one, { month: s.current[0]!, by: f.rev })).toBe("rolled back");
    expect(await reportCritical(w.sql, f.one, { month: s.current[0]!, by: f.rev })).toBe("already");
  });
  it("the same report twice is one, also where the month went on with the release before", async () => {
    const f = await newFirm(w);
    await settings(w, f.id);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const one = await releaseToAll(w, f.id);
    await learn(w, f.one, "quillmere");
    await releaseToAll(w, f.id);
    await start(f.one, "2101-01");
    expect(await reportCritical(w.sql, f.one, { month: "2101-01", by: f.rev })).toBe("rolled back");
    expect(await reportCritical(w.sql, f.one, { month: "2101-01", by: f.rev })).toBe("already");
    expect(await releaseNow(w.sql, f.id)).toEqual({ active: one, canary: null });
  });
  it("in a month whose trial was cancelled the release tried again is never blamed, whatever the month has now", async () => {
    // Nothing in use now, and then the tried one itself in use for every month: both times the month had others in between.
    for (const promoted of [false, true]) {
      const f = await newFirm(w);
      await settings(w, f.id, { canary_percent: 50 });
      await past(w, f.one);
      const old = await learn(w, f.one, "tolvane");
      const one = await releaseToAll(w, f.id);
      // So the next release doesn't hold it, and may be tried again.
      await revokeLesson({ sql: w.sql }, f.one, { memoryId: old, by: f.rev });
      await learn(w, f.one, "quillmere");
      const two = await tried(w, f.id, one);
      const { canary } = await sides(f.one, two, 1);
      await rollBack(w.sql, f.id, { no: one, by: f.rev });
      await startCanary(w.sql, f.id, { no: two, over: 0, by: f.rev });
      if (promoted) await useNow(w, f.id, two);
      expect(await reportCritical(w.sql, f.one, { month: canary[0]!, by: f.rev })).toBe("more than one");
      expect(await releaseNow(w.sql, f.id)).toEqual(promoted ? { active: two, canary: null } : { active: 0, canary: two });
      // The report is kept, and it doesn't count against the new trial.
      expect(await w.q("SELECT 1 FROM release_critical WHERE firm_id = $1", [f.id])).toHaveLength(1);
      if (!promoted) expect((await measure(w.sql, f.id, two)).canary.critical).toBe(0);
    }
  });
  it("a second trial of the same release has another number, so a refusal of the first is never told with its counts", async () => {
    const f = await newFirm(w);
    await settings(w, f.id, { canary_percent: 50 });
    await past(w, f.one);
    const old = await learn(w, f.one, "tolvane");
    const one = await releaseToAll(w, f.id);
    await revokeLesson({ sql: w.sql }, f.one, { memoryId: old, by: f.rev });
    await learn(w, f.one, "quillmere");
    const two = await tried(w, f.id, one);
    const first = await firmReleases(w.sql, f.id);
    await rollBack(w.sql, f.id, { no: one, by: f.rev });
    await startCanary(w.sql, f.id, { no: two, over: 0, by: f.rev });
    const second = await firmReleases(w.sql, f.id);
    expect([first.canary, second.canary]).toEqual([two, two]);
    expect(second.trial).toBeGreaterThan(first.trial!);
  });
  it("with nothing in use and nothing tried, an error in such a month is kept and there is nothing to take back", async () => {
    const f = await newFirm(w);
    await settings(w, f.id, { canary_percent: 50 });
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const one = await releaseToAll(w, f.id);
    await learn(w, f.one, "quillmere");
    const two = await tried(w, f.id, one);
    const { canary } = await sides(f.one, two, 1);
    await rollBack(w.sql, f.id, { no: one, by: f.rev });
    expect(await reportCritical(w.sql, f.one, { month: canary[0]!, by: f.rev })).toBe("not in use");
    expect(await w.q("SELECT 1 FROM release_critical WHERE firm_id = $1", [f.id])).toHaveLength(1);
  });
  it("with too few jobs on a side there is no verdict: nothing goes back and nothing can be promoted", async () => {
    const { f, no } = await trial({ corrected: true }, {}, 2);
    expect(await settleCanary(w.sql, f.id)).toBe("waiting");
    await expect(promote(w.sql, f.id, { no, by: f.rev })).rejects.toThrow(/RELEASE_NOT_PROVEN/);
    expect(await releaseNow(w.sql, f.id)).toEqual({ active: 0, canary: no });
  });
  it("with review minutes known on one side only there is no verdict, and what is worse without them still goes back", async () => {
    for (const [canary, current] of [[{ minutes: null }, {}], [{}, { minutes: null }], [{ minutes: null }, { minutes: null }]] as End[][]) {
      const { f, no } = await trial(canary!, current!);
      expect(await settleCanary(w.sql, f.id)).toBe("waiting");
      await expect(promote(w.sql, f.id, { no, by: f.rev })).rejects.toThrow(/RELEASE_NOT_PROVEN/);
    }
    const bad = await trial({ minutes: null, corrected: true });
    expect(await settleCanary(w.sql, bad.f.id)).toBe("worse");
  });
  it("a job given up counts as attempted, so leaving out the hard ones can't make a release look better", async () => {
    const { f, no } = await trial({}, { outcome: "rejected" });
    expect(await measure(w.sql, f.id, no)).toMatchObject({ canary: { jobs: 3, corrected: 0 }, current: { jobs: 3, corrected: 3 } });
  });
  it("one that is not worse waits for a person, is promoted once, and a worse one can't be promoted", async () => {
    const good = await trial({}, {});
    expect(await settleCanary(w.sql, good.f.id)).toBe("ok");
    expect(await releaseNow(w.sql, good.f.id)).toEqual({ active: 0, canary: good.no });
    expect(await promote(w.sql, good.f.id, { no: good.no, by: good.f.rev })).toBe("promoted");
    expect(await promote(w.sql, good.f.id, { no: good.no, by: good.f.rev })).toBe("already");
    const bad = await trial({ corrected: true });
    await expect(promote(w.sql, bad.f.id, { no: bad.no, by: bad.f.rev })).rejects.toThrow(/RELEASE_NOT_PROVEN/);
    await expect(promote(w.sql, bad.f.id, { no: 9, by: bad.f.rev })).rejects.toThrow(/RELEASE_NOT_TRIED/);
  });
});

describe("the way back", () => {
  it("one call restores the release before, and the same call twice goes back no further", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const one = await releaseToAll(w, f.id);
    await learn(w, f.one, "quillmere");
    const two = await releaseToAll(w, f.id);
    expect(await start(f.one, "2101-01")).toHaveLength(2);
    expect(await rollBack(w.sql, f.id, { no: two, by: f.rev })).toBe("rolled back");
    expect(await rollBack(w.sql, f.id, { no: two, by: f.rev })).toBe("already");
    expect(await releaseNow(w.sql, f.id)).toEqual({ active: one, canary: null });
    expect(await start(f.one, "2101-02")).toHaveLength(1);
    // And once more, to no lessons at all.
    await rollBack(w.sql, f.id, { no: one, by: f.rev });
    expect(await releaseNow(w.sql, f.id)).toEqual({ active: 0, canary: null });
    expect(await rollBack(w.sql, f.id, { no: 0, by: f.rev })).toBe("not in use");
  });
  it("it never lands on a release that was itself rolled back", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const one = await releaseToAll(w, f.id);
    await learn(w, f.one, "quillmere");
    const two = await releaseToAll(w, f.id);
    await learn(w, f.one, "brackworth");
    const three = await releaseToAll(w, f.id);
    // Back from 3 to 2, then from 2: the last one in use before it was 3, which was itself left.
    await rollBack(w.sql, f.id, { no: three, by: f.rev });
    await rollBack(w.sql, f.id, { no: two, by: f.rev });
    expect(await releaseNow(w.sql, f.id)).toEqual({ active: one, canary: null });
  });
  it("what a rolled-back release added stays out of the next one, and that release can't be tried again", async () => {
    const f = await newFirm(w);
    await settings(w, f.id);
    await past(w, f.one);
    const good = await learn(w, f.one, "tolvane");
    await releaseToAll(w, f.id);
    await learn(w, f.one, "quillmere");
    const two = await tried(w, f.id, 1);
    await rollBack(w.sql, f.id, { no: two, by: f.rev });
    await expect(startCanary(w.sql, f.id, { no: two, over: 1, by: f.rev })).rejects.toThrow(/RELEASE_ROLLED_BACK/);
    const third = await learn(w, f.one, "brackworth");
    const three = await makeRelease(w.sql, f.id, f.rev);
    expect((await w.q("SELECT memory_id::text AS id FROM release_lessons WHERE firm_id = $1 AND release_no = $2", [f.id, three])).map((r) => r.id).sort()).toEqual([good, third].sort());
  });
  it("going back from the release in use ends the trial on top of it, for the jobs that began in it too, and a later trial counts only its own jobs", async () => {
    const f = await newFirm(w);
    await settings(w, f.id, { canary_percent: 50 });
    await past(w, f.one);
    const old = await learn(w, f.one, "tolvane");
    const one = await releaseToAll(w, f.id);
    // Taken back, so the next release doesn't hold it and may be tried again later.
    await revokeLesson({ sql: w.sql }, f.one, { memoryId: old, by: f.rev });
    const good = await learn(w, f.one, "quillmere");
    const two = await tried(w, f.id, one);
    const s = await sides(f.one, two, 2);
    await endAll(f.one, [...s.canary, ...s.current]);
    expect(await start(f.one, s.canary[0]!)).toEqual([good]);
    await rollBack(w.sql, f.id, { no: one, by: f.rev });
    expect(await releaseNow(w.sql, f.id)).toEqual({ active: 0, canary: null });
    expect(await start(f.one, s.canary[0]!)).toEqual([]);
    expect((await lessonStates(w.sql, f.one)).map((x) => x.state)).toEqual(["retired", "approved"]);
    // The same release again: its first trial's jobs keep out of it, and out of its comparison.
    expect(await startCanary(w.sql, f.id, { no: two, over: 0, by: f.rev })).toBe("started");
    expect(await start(f.one, s.canary[0]!)).toEqual([]);
    expect(await measure(w.sql, f.id, two)).toMatchObject({ canary: { jobs: 0 }, current: { jobs: 0 } });
    const again = await sides(f.one, two, 1, 500);
    await endAll(f.one, [...again.canary, ...again.current]);
    expect(await start(f.one, again.canary[0]!)).toEqual([good]);
    expect(await measure(w.sql, f.id, two)).toMatchObject({ canary: { jobs: 1 }, current: { jobs: 1 } });
  });
  it("the founder's one command goes back too, and the Worker can't call it", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const no = await releaseToAll(w, f.id);
    await expect(w.sql.tx(f.id, (q) => q("SELECT release_rollback_founder($1)", [no]))).rejects.toThrow(/permission denied/);
    await expect(w.sql.tx(f.id, (q) => q("SELECT release_back('x', $1, 'asked')", [no]))).rejects.toThrow(/permission denied/);
    const run = (...a: string[]) => promisify(execFile)("zsh", [new URL("../../scripts/release.sh", import.meta.url).pathname, ...a], { env: { ...process.env, OWNER_URL: w.d.ownerUrl() } }).then((r) => r.stdout, (e: { stdout: string }) => e.stdout);
    expect(await run("numbers", f.id, "10", "5", "0", "20", "20", "2.50", "3")).toContain("Set for");
    expect(await w.q("SELECT canary_percent, month_budget_micros::text AS m FROM learning_settings WHERE firm_id = $1", [f.id])).toEqual([{ canary_percent: 10, m: "2500000" }]);
    expect(await run("numbers", f.id, "10", "5")).toContain("Say what to do");
    expect(await run("off", f.id)).toContain(": off. Nothing new is collected");
    expect(await run("status", f.id)).toContain("Learning is off.");
    expect(await run("on", f.id)).toContain(": on.");
    expect(await run("status", f.id)).toContain(`release ${no} in use`);
    expect(await run("rollback", f.id, String(no))).toContain("rolled back. In use now: no release");
    expect(await run("rollback", f.id, String(no))).toContain("already. In use now: no release");
    expect(await releaseNow(w.sql, f.id)).toEqual({ active: 0, canary: null });
  }, 60_000);
});

describe("two things at the same moment", () => {
  it("a month's first look-up waits for a release that is being taken back, and doesn't get it", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const no = await releaseToAll(w, f.id);
    const yes = await sign(w.sql, f.id, f.rev, { act: "back", no });
    expect(await meet((hold) => w.sql.tx(f.id, async (q) => { await q("SELECT release_rollback($1::uuid, $2)", [yes, no]); await hold(); }), (sql) => sql.ledger.tx(f.one, (q) => lessonsForJob(q, f.one, "2101-01", shared)))).toBe("[]");
    expect(await releaseOf(f.one, "2101-01")).toBe(0);
  });
  it("a job keeps which trial it began in, so another trial of the same release never counts it", async () => {
    const { f } = await trial({});
    expect(await w.q("SELECT DISTINCT trial_n FROM release_jobs WHERE firm_id = $1", [f.id])).toEqual([{ trial_n: 1 }]);
  });
  const failed = "INSERT INTO release_checks (firm_id, client_id, release_no, planted, hidden, lessons, unclean, set_version, cases, wrong, unproven, passed) SELECT firm_id, client_id, release_no, planted, 0, lessons, unclean, set_version, cases, wrong, unproven, false FROM release_checks";
  it("a promotion waits for a failed check that is being written, and is refused", async () => {
    const { f, no } = await trial({});
    expect(await meet((hold) => w.sql.learning.tx("lesson_gate", f.one, async (q) => { await q(failed); await hold(); }), (sql) => promote(sql, f.id, { no, by: f.rev }))).toMatch(/RELEASE_NOT_CLEAN/);
    expect(await releaseNow(w.sql, f.id)).toEqual({ active: 0, canary: no });
  });
  it("a failed check waits for a promotion that is being made, and takes that release back the same night", async () => {
    const { f, no } = await trial({});
    const yes = await sign(w.sql, f.id, f.rev, { act: "promote", no });
    let first = "";
    await meet((hold) => w.sql.tx(f.id, async (q) => { await q("SELECT release_promote($1::uuid, $2)", [yes, no]); await hold(); first = "promoted"; }), (sql) => sql.learning.tx("lesson_gate", f.one, async (q) => { await q(failed); first += ", then checked"; }));
    expect(first).toBe("promoted, then checked");
    expect(await settleCanary(w.sql, f.id)).toBe("failed");
  });
  it("a promotion waits for a new test case that is being added, and is refused until the release is tried on it", async () => {
    const { f, no } = await trial({});
    const c = { about: "quillmere", words: "QUILLMERE 9090", expected: "61500" };
    const yes = await sign(w.sql, f.id, f.rev, { act: "case", clientId: "client-1", case: c });
    expect(await meet((hold) => w.sql.ledger.tx(f.one, async (q) => { await q("SELECT lesson_case_add($1::uuid, $2, $3, $4)", [yes, c.about, c.words, c.expected]); await hold(); }), (sql) => promote(sql, f.id, { no, by: f.rev }))).toMatch(/RELEASE_NOT_CLEAN/);
  });
});

describe("step 31's planted details", () => {
  it("the planted details are the ones of the privacy tests", () => expect(PLANTED_DETAILS).toEqual(PLANTED));
  it("a release that was not checked, or that failed, is never tried or promoted", async () => {
    const f = await newFirm(w);
    await settings(w, f.id);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const no = await makeRelease(w.sql, f.id, f.rev);
    await expect(startCanary(w.sql, f.id, { no, over: 0, by: f.rev })).rejects.toThrow(/RELEASE_NOT_CLEAN/);
    // The filter is down: no answer is written, so it can be asked again.
    await expect(checkRelease({ sql: w.sql, clean: stoppedClean }, f.id, no)).rejects.toThrow(/not answering/);
    expect(await w.q("SELECT 1 FROM release_checks WHERE firm_id = $1", [f.id])).toEqual([]);
    // A filter that lets the planted details through.
    expect(await checkRelease({ sql: w.sql, clean: cleaner(async () => []) }, f.id, no)).toEqual({ passed: false, clients: 1, hidden: [] });
    await expect(startCanary(w.sql, f.id, { no, over: 0, by: f.rev })).rejects.toThrow(/RELEASE_NOT_CLEAN/);
    // Its answer stands: it is not tried again until it passes.
    expect((await checkRelease({ sql: w.sql, clean: testClean }, f.id, no)).passed).toBe(false);
    // Even set as the canary by hand, it is not promoted.
    await w.q("INSERT INTO release_events (firm_id, n, kind, release_no, active_no, canary_no, by_who, why) VALUES ($1, 1, 'canary', $2, 0, $2, 'test', 'asked')", [f.id, no]);
    await expect(promote(w.sql, f.id, { no, by: f.rev })).rejects.toThrow(/RELEASE_NOT_CLEAN/);
  });
  it("a lesson that holds a personal detail fails its release", async () => {
    const f = await newFirm(w);
    await settings(w, f.id);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const no = await makeRelease(w.sql, f.id, f.rev);
    // The filter takes the supplier's own word for a person: the lesson would read differently after it.
    const name = cleaner(async (text) => [...(await import("../privacy/kit")).standInSpans(text), ...(text.includes("tolvane") ? [{ label: "private_person" as const, start: text.indexOf("tolvane"), end: text.indexOf("tolvane") + 7 }] : [])]);
    expect(await checkRelease({ sql: w.sql, clean: name }, f.id, no)).toEqual({ passed: false, clients: 1, hidden: ["name: private_person"] });
    // What was found is kept as a kind and a place, never as words.
    expect(await w.q("SELECT planted, hidden, lessons, unclean, hidden_why, passed FROM release_checks WHERE firm_id = $1", [f.id])).toEqual([{ planted: 6, hidden: 6, lessons: 1, unclean: 1, hidden_why: ["name: private_person"], passed: false }]);
    const wrote = (why: string, unclean: number) => w.q("INSERT INTO release_checks (firm_id, client_id, release_no, planted, hidden, lessons, unclean, hidden_why, set_version, cases, wrong, unproven, passed) VALUES ($1, 'client-2', $2, 6, 6, 1, $3, $4::text[], 1, 0, 0, 0, $5)", [f.id, no, unclean, [why], unclean === 0]);
    await expect(wrote("name: tolvane", 1)).rejects.toThrow(/why_is_no_word/);
    await expect(wrote("name: secret", 0)).rejects.toThrow(/why_is_no_pass/);
    // The database works the answer out for itself.
    await expect(w.q("INSERT INTO release_checks (firm_id, client_id, release_no, planted, hidden, lessons, unclean, set_version, cases, wrong, unproven, passed) VALUES ($1, 'client-2', $2, 6, 6, 1, 1, 1, 0, 0, 0, true)", [f.id, no])).rejects.toThrow(/release_checks/);
  });
});

describe("a release whose check is from an older privacy filter", () => {
  /** The page's own two buttons, with a filter beside the Worker that also takes these words for a person's name. */
  const page = (alsoName?: string, filter = true) => {
    const fetch = async (_: string, init: { body: string }) => {
      const { text } = JSON.parse(init.body) as { text: string };
      const at = alsoName ? text.indexOf(alsoName) : -1;
      return Response.json({ spans: [...standInSpans(text), ...(at < 0 ? [] : [{ label: "private_person", start: at, end: at + alsoName!.length }])].map((x) => ({ ...x, score: 1 })) });
    };
    return lessonsFor((filter ? { PRIVACY_FILTER: { fetch } } : {}) as never, w.sql, () => { throw new Error("nothing is spent"); });
  };
  const start = async (p: ReturnType<typeof page>, f: { id: string; rev: string }, no: number) => p.start(f.id, { no, over: 0, yes: await sign(w.sql, f.id, f.rev, { act: "try", no, over: 0 }) });
  const giveAll = async (p: ReturnType<typeof page>, f: { id: string; rev: string }, no: number) => p.promote(f.id, { no, yes: await sign(w.sql, f.id, f.rev, { act: "promote", no }) });
  const checked = async () => {
    const f = await newFirm(w);
    await settings(w, f.id);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    return { f, no: await ready(w, f.id) };
  };
  it("it is not tried when today's filter finds a name in a lesson", async () => {
    const { f, no } = await checked();
    await expect(start(page("tolvane"), f, no)).rejects.toThrow(/RELEASE_NOT_CLEAN/);
    expect(await w.q("SELECT kind FROM release_events WHERE firm_id = $1", [f.id])).toEqual([]);
  });
  it("it is not given to every job then either", async () => {
    const { f, no } = await trial({});
    await expect(giveAll(page("tolvane"), f, no)).rejects.toThrow(/RELEASE_NOT_CLEAN/);
  });
  it("when today's filter finds nothing, it is tried and given to every job as before", async () => {
    const { f, no } = await checked();
    await start(page(), f, no);
    expect(await w.q("SELECT kind FROM release_events WHERE firm_id = $1", [f.id])).toEqual([{ kind: "canary" }]);
    const done = await trial({});
    await giveAll(page(), done.f, done.no);
    expect(await w.q("SELECT kind FROM release_events WHERE firm_id = $1 ORDER BY n", [done.f.id])).toEqual([{ kind: "canary" }, { kind: "promote" }]);
  });
  it("with no filter to ask, nothing is tried or given to every job", async () => {
    const { f, no } = await checked();
    await expect(start(page(undefined, false), f, no)).rejects.toThrow(/RELEASE_NOT_CHECKED/);
    const down = lessonsFor({ PRIVACY_FILTER: { fetch: async () => new Response("", { status: 500 }) } } as never, w.sql, () => { throw new Error("nothing is spent"); });
    await expect(start(down, f, no)).rejects.toThrow(/RELEASE_NOT_CHECKED/);
    await expect(giveAll(down, f, no)).rejects.toThrow(/RELEASE_NOT_CHECKED/);
    expect(await w.q("SELECT kind FROM release_events WHERE firm_id = $1", [f.id])).toEqual([]);
  });
});

describe("a release that passed and then fails on the same cases", () => {
  const leaky = cleaner(async () => []);
  it("a check that finds something in a thousand lessons is kept, once, and stops the release", async () => {
    const { f, no } = await trial({});
    const wrote = () => w.sql.learning.tx("lesson_gate", f.one, (q) => q("INSERT INTO release_checks (firm_id, client_id, release_no, planted, hidden, lessons, unclean, set_version, cases, wrong, unproven, passed, unclean_lessons) SELECT firm_id, client_id, release_no, planted, hidden, 1000, 1000, set_version, cases, wrong, unproven, false, $1::uuid[] FROM release_checks WHERE passed ON CONFLICT DO NOTHING", [ids]));
    const ids = Array.from({ length: 1000 }, () => crypto.randomUUID());
    await wrote();
    ids.reverse();
    await wrote();
    expect(await w.q("SELECT passed, cardinality(unclean_lessons) AS n FROM release_checks WHERE firm_id = $1 ORDER BY passed", [f.id])).toEqual([{ passed: false, n: 1000 }, { passed: true, n: 0 }]);
    await expect(promote(w.sql, f.id, { no, by: f.rev })).rejects.toThrow(/RELEASE_NOT_CLEAN/);
  });
  it("a privacy filter that lets a planted detail through stops the promotion, and a later pass doesn't undo that", async () => {
    const { f, no } = await trial({});
    expect(await checkRelease({ sql: w.sql, clean: testClean }, f.id, no)).toMatchObject({ passed: true });
    expect(await checkRelease({ sql: w.sql, clean: leaky }, f.id, no)).toMatchObject({ passed: false });
    await expect(promote(w.sql, f.id, { no, by: f.rev })).rejects.toThrow(/RELEASE_NOT_CLEAN/);
    expect(await checkRelease({ sql: w.sql, clean: testClean }, f.id, no)).toMatchObject({ passed: false });
    await expect(promote(w.sql, f.id, { no, by: f.rev })).rejects.toThrow(/RELEASE_NOT_CLEAN/);
    // Both answers are kept.
    expect(await w.q("SELECT hidden = planted AS all_hidden, passed FROM release_checks WHERE firm_id = $1 ORDER BY at", [f.id])).toEqual([{ all_hidden: true, passed: true }, { all_hidden: false, passed: false }]);
  });
  it("at night it goes back, the one being tried and the one in use alike", async () => {
    const a = await trial({});
    expect(await settleTonight({ sql: w.sql, clean: leaky }, a.f.id)).toBe("failed");
    expect(await releaseNow(w.sql, a.f.id)).toEqual({ active: 0, canary: null });
    const f = await newFirm(w);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    await releaseToAll(w, f.id);
    expect(await settleTonight({ sql: w.sql, clean: leaky }, f.id)).toBe("failed");
    expect(await releaseNow(w.sql, f.id)).toEqual({ active: 0, canary: null });
  });
});

describe("what the reviewer's page shows", () => {
  it("a lesson the privacy filter stopped is there without its words, and says where the filter would hide something", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    const name = cleaner(async (text) => [...(await import("../privacy/kit")).standInSpans(text), ...(text.includes("that name tolvane") ? [{ label: "private_person" as const, start: text.indexOf("tolvane"), end: text.indexOf("tolvane") + 7 }] : [])]);
    const { candidates } = await runDream({ sql: w.sql, ask: async () => ({ model: "p", text: '{"lessons":[{"match":["tolvane"],"account":"52000"}]}', costMicros: 0n }) }, f.one, { dreamId: "d", now: new Date() });
    await runGate({ sql: w.sql, clean: name, judge: async () => { throw new Error("not asked"); } }, f.one, candidates[0]!, "week-1");
    const [l] = await lessonLines(w.sql, f.one, readToday(testClean));
    expect(l).toMatchObject({ state: "rejected", lesson: null, gate: { hidden: ["name: private_person"] } });
    expect(JSON.stringify(l)).not.toContain("tolvane");
  });
  it("a lesson's words wait for the privacy check: not before it, and not where the check never read them", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    const { candidates } = await runDream({ sql: w.sql, ask: async () => ({ model: "p", text: '{"lessons":[{"match":["tolvane"],"account":"52000"}]}', costMicros: 0n }) }, f.one, { dreamId: "d", now: new Date() });
    expect((await lessonLines(w.sql, f.one, readToday(testClean)))[0]).toMatchObject({ state: "proposed", lesson: null });
    // The code checks said no, so the filter was never asked.
    await w.q("INSERT INTO lesson_gate_reports (firm_id, client_id, candidate_id, set_version, cases, targets, targets_right, fixed, broken, proposer_model, result) VALUES ($1, 'client-1', $2::uuid, 1, 1, 1, 0, 0, '{}', 'p', 'rejected')", [f.id, candidates[0]]);
    expect((await lessonLines(w.sql, f.one, readToday(testClean)))[0]).toMatchObject({ state: "rejected", lesson: null });
  });
  it("a later check that finds something in one lesson takes its words off the page for good, and no other's", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    await learn(w, f.one, "quillmere");
    const no = await releaseToAll(w, f.id);
    expect((await lessonLines(w.sql, f.one, readToday(testClean))).every((l) => l.lesson)).toBe(true);
    // It failed for another reason first: what is found after that must still be kept.
    await checkRelease({ sql: w.sql, clean: cleaner(async () => []) }, f.id, no);
    const name = cleaner(async (text) => [...(await import("../privacy/kit")).standInSpans(text), ...(text.includes("that name tolvane") ? [{ label: "private_person" as const, start: text.indexOf("tolvane"), end: text.indexOf("tolvane") + 7 }] : [])]);
    await settleTonight({ sql: w.sql, clean: name }, f.id);
    const all = await lessonLines(w.sql, f.one, readToday(testClean));
    expect(all.map((l) => l.lesson && /quillmere/.test(l.lesson))).toEqual([true, null]);
    expect(all[1]!.gate!.hidden).toEqual(["name: private_person"]);
    expect(JSON.stringify(all[1])).not.toContain("tolvane");
    await checkRelease({ sql: w.sql, clean: testClean }, f.id, no);
    expect((await lessonLines(w.sql, f.one, readToday(testClean)))[1]!.lesson).toBeNull();
  });
  it("a check that found something and doesn't say in which lesson takes the words of every lesson in that release off the page", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const no = await releaseToAll(w, f.id);
    // As the version before wrote it: a count, and no list.
    await w.q("INSERT INTO release_checks (firm_id, client_id, release_no, planted, hidden, lessons, unclean, hidden_why, set_version, cases, wrong, unproven, passed) VALUES ($1, 'client-1', $2, 6, 6, 1, 1, '{name: private_person}', 1, 99, 0, 0, false)", [f.id, no]);
    const [l] = await lessonLines(w.sql, f.one, readToday(testClean));
    // The judge's reason can repeat the word that was found, so it goes with the lesson.
    expect(l).toMatchObject({ lesson: null, gate: { hidden: ["name: private_person"], judgeWhy: null } });
    // A lesson that was not in that release keeps its words.
    await learn(w, f.one, "quillmere");
    expect((await lessonLines(w.sql, f.one, readToday(testClean))).map((x) => x.lesson === null)).toEqual([false, true]);
    // Tried again later, and refused by the filter: its first pass doesn't keep the words there.
    const k = (await lessonStates(w.sql, f.one)).find((x) => !x.releases.length);
    await w.q("INSERT INTO lesson_gate_reports (firm_id, client_id, candidate_id, set_version, cases, targets, targets_right, fixed, broken, proposer_model, result, hidden_why, try) VALUES ($1, 'client-1', $2::uuid, 1, 1, 1, 0, 0, '{}', 'p', 'rejected', '{name: private_person}', 2)", [f.id, k!.candidateId]);
    expect((await lessonLines(w.sql, f.one, readToday(testClean))).map((x) => x.lesson === null)).toEqual([true, true]);
  });
  it("a client's lessons with their months and test, the firm's releases, and nothing of another client or firm", async () => {
    const { f, no } = await trial({ corrected: true });
    const [l, ...more] = await lessonLines(w.sql, f.one, readToday(testClean));
    expect(more).toEqual([]);
    expect(l).toMatchObject({ state: "canary", releases: [no], months: ["2026-06", "2026-07", "2026-08"], gate: { result: "passed", cases: 3, targets: 1, targetsRight: 1, broken: 0, judgeWhy: "One supplier.", hidden: [] } });
    expect(l!.lesson).toMatch(/tolvane/);
    expect(await lessonLines(w.sql, f.two, readToday(testClean))).toEqual([]);
    expect(await firmReleases(w.sql, f.id)).toMatchObject({ active: 0, canary: no, canTry: true, compared: { canary: { jobs: 3, corrected: 3 }, current: { jobs: 3, corrected: 0 } }, all: [{ no, tried: true, rolledBack: false }] });
    const other = await newFirm(w);
    expect(await firmReleases(w.sql, other.id)).toEqual({ active: 0, canary: null, trial: null, compared: null, all: [], off: false, canTry: false, needs: null });
  });
});

describe("a pass must be from today", () => {
  const add = (books: BooksRef, set: number, id: string, words: string, expected: string | null) =>
    w.q("INSERT INTO lesson_cases (firm_id, client_id, set_version, case_id, split, about, words, expected_account, written_by) VALUES ($1, $2, $3, $4, 'held_out', $4, $5, $6, 'rev')", [books.firmId, books.clientId, set, id, words, expected]);
  const last = async (id: string) => (await w.q("SELECT kind, release_no, active_no, canary_no, by_who, why FROM release_events WHERE firm_id = $1 ORDER BY n DESC LIMIT 1", [id]))[0];
  it("one more case makes the check out of date: no canary and no promotion until it is tried again", async () => {
    const { f, no } = await trial({});
    await add(f.one, 1, "new-case", "TOLVANE 9921", "52000");
    await expect(promote(w.sql, f.id, { no, by: f.rev })).rejects.toThrow(/RELEASE_NOT_CLEAN/);
    expect((await checkRelease({ sql: w.sql, clean: testClean }, f.id, no)).passed).toBe(true);
    expect(await promote(w.sql, f.id, { no, by: f.rev })).toBe("promoted");
    await learn(w, f.one, "quillmere");
    const next = await ready(w, f.id);
    await add(f.one, 2, "newer-set", "TOLVANE 1", "52000");
    await expect(startCanary(w.sql, f.id, { no: next, over: no, by: f.rev })).rejects.toThrow(/RELEASE_NOT_CLEAN/);
  });
  it("a new case the release gets wrong sends it back at night, the canary and the one in use alike", async () => {
    const a = await trial({});
    await add(a.f.one, 1, "van-rental", "TOLVANE van rental", "64000");
    expect(await settleTonight({ sql: w.sql, clean: testClean }, a.f.id)).toBe("failed");
    expect(await last(a.f.id)).toEqual({ kind: "rollback", release_no: a.no, active_no: 0, canary_no: null, by_who: "stop rule", why: "cases" });
    const f = await newFirm(w);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const no = await releaseToAll(w, f.id);
    expect(await settleTonight({ sql: w.sql, clean: testClean }, f.id)).toBe("none");
    await add(f.one, 1, "van-rental", "TOLVANE van rental", null);
    expect(await settleTonight({ sql: w.sql, clean: testClean }, f.id)).toBe("failed");
    expect(await last(f.id)).toMatchObject({ kind: "rollback", release_no: no, active_no: 0, why: "cases" });
  });
  it("a filter that is down stops the new check and not the stop rules", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { f, no } = await trial({ corrected: true });
    expect(await settleTonight({ sql: w.sql, clean: stoppedClean }, f.id)).toBe("worse");
    expect(await last(f.id)).toMatchObject({ kind: "rollback", release_no: no, why: "worse" });
  });
  it("lessons that each passed alone fail together when they silence each other", () => {
    const l = (memoryId: string, match: string, account: string) => ({ memoryId, version: 1, lesson: "", matchWords: [match], account, months: [] });
    const cases = [{ words: "tolvane fuel 12", expected: "52000" }, { words: "other line", expected: null }];
    expect(tryRelease([l("a", "tolvane", "52000")], cases)).toEqual({ wrong: 0, unproven: 0 });
    expect(tryRelease([l("a", "tolvane", "52000"), l("b", "fuel", "61000")], cases)).toEqual({ wrong: 0, unproven: 2 });
    expect(tryRelease([l("b", "fuel", "61000")], cases)).toEqual({ wrong: 1, unproven: 1 });
  });
});

describe("tenant isolation", () => {
  it("a firm's release and canary reach only its own jobs, and a client's lessons only that client's", async () => {
    const [f, g] = [await newFirm(w), await newFirm(w)];
    for (const x of [f, g]) { await settings(w, x.id, { canary_percent: 50 }); await past(w, x.one); }
    await past(w, f.two);
    await learn(w, f.one, "tolvane");
    await learn(w, g.one, "tolvane");
    const inF = await learn(w, f.two, "quillmere");
    const no = await tried(w, f.id);
    for (const m of months(40)) for (const b of [f.one, f.two, g.one]) await start(b, m);
    // The other firm has a lesson, a client of the same name and the same months, and no job of its own on any release.
    expect(await w.q("SELECT DISTINCT release_no, trial_no FROM release_jobs WHERE firm_id = $1", [g.id])).toEqual([{ release_no: 0, trial_no: null }]);
    expect(await releaseNow(w.sql, g.id)).toEqual({ active: 0, canary: null });
    const { canary } = await sides(f.two, no, 1, 100);
    expect(await start(f.two, canary[0]!)).toEqual([inF]);
    // Rolling back firm g's number does nothing to firm f.
    expect(await rollBack(w.sql, g.id, { no, by: g.rev })).toBe("not in use");
    expect(await releaseNow(w.sql, f.id)).toEqual({ active: 0, canary: no });
    // The Worker, signed in for firm g or for the firm's other client, sees none of it.
    const see = (b: BooksRef, t: string) => w.sql.ledger.tx(b, async (q) => (await q(`SELECT 1 FROM ${t} WHERE firm_id = $1 AND ($2::text IS NULL OR to_jsonb(${t}) ->> 'client_id' = $2)`, [f.id, ["release_lessons", "release_checks", "release_jobs"].includes(t) ? "client-1" : null])).length);
    for (const t of ["releases", "release_lessons", "release_checks", "release_events", "release_jobs", "learning_settings"]) {
      expect(await see(f.one, t), t).toBeGreaterThan(0);
      expect(await see(g.one, t), t).toBe(0);
      if (["release_lessons", "release_checks", "release_jobs"].includes(t)) expect(await see(f.two, t), t).toBe(0);
    }
  });
  it("the role that compares a firm's jobs reads no other firm's row, whatever its query asks", async () => {
    const [f, g] = [await trial({}), await trial({})];
    const c = await w.d.ownerPool.connect();
    try {
      await c.query("BEGIN");
      await c.query("SET LOCAL ROLE release_keeper");
      await c.query("SELECT set_config('app.firm_id', $1, true)", [f.f.id]);
      for (const t of ["learning_settings", "releases", "release_lessons", "release_checks", "release_events", "release_jobs", "lesson_signoffs", "experience", "dreams", "lesson_candidates", "lesson_gate_reports", "memory", "usage_outcomes", "lesson_asks"]) {
        const firms = (await c.query(`SELECT DISTINCT firm_id FROM ${t}`)).rows.map((r: { firm_id: string }) => r.firm_id);
        expect(firms, t).toEqual([f.f.id]);
      }
    } finally { await c.query("ROLLBACK"); c.release(); }
    expect(g.f.id).not.toBe(f.f.id);
  });
  it("a job of another firm or client can't be asked for", async () => {
    const [f, g] = [await newFirm(w), await newFirm(w)];
    for (const job of [`close:${g.id}:client-1:2101-01`, `close:${f.id}:client-2:2101-01`]) {
      await expect(w.sql.ledger.tx(f.one, (q) => q("SELECT release_of_job($1, $2)", [job, shared]))).rejects.toThrow(/RELEASE_NOT_THIS_JOB/);
    }
  });
  it("another firm's jobs, corrections and errors never enter a firm's comparison", async () => {
    const { f, no } = await trial({}, {});
    const g = await trial({ corrected: true });
    expect(g.no).toBe(no);
    expect(await measure(w.sql, f.id, no)).toMatchObject({ canary: { jobs: 3, corrected: 0 }, current: { jobs: 3, corrected: 0 } });
    expect(await settleCanary(w.sql, f.id)).toBe("ok");
  });
});

describe("the learning budget", () => {
  const spent = async (firmId: string) => Number((await w.q("SELECT coalesce(sum(micros), 0) AS n FROM learning_spend WHERE firm_id = $1", [firmId]))[0]!.n);
  it("with no numbers from the founder, nothing may be spent and no dream starts", async () => {
    const f = await newFirm(w);
    expect(await learningBudget(w.sql).reserve(f.id, "c1", 1n)).toBe(false);
    expect(await mayDreamNow(w.sql, f.id)).toBe("no settings");
  });
  it("two calls at the same moment can't both take the last of it, and one firm's spending is not another's", async () => {
    const [f, g] = [await newFirm(w), await newFirm(w)];
    for (const x of [f, g]) await settings(w, x.id, { month_budget_micros: 100 });
    const other = recordsOver(w.d.connectionStringFor(w.login));
    try {
      let second: Promise<boolean> | undefined;
      // The first is still open when the second arrives: it must wait, and then find the money gone.
      const first = await w.sql.tx<boolean>(f.id, async (q) => {
        const ok = (await q("SELECT learning_reserve('a', 60) AS ok"))[0]!.ok === true;
        second = learningBudget(other).reserve(f.id, "b", 60n);
        await new Promise((r) => setTimeout(r, 300));
        return ok;
      });
      expect([first, await second]).toEqual([true, false]);
    } finally { await other.close(); }
    expect(await learningBudget(w.sql).reserve(g.id, "a", 60n)).toBe(true);
  });
  it("a call that came back counts what it cost; one that never did keeps what it reserved", async () => {
    const f = await newFirm(w);
    await settings(w, f.id, { month_budget_micros: 100 });
    const b = learningBudget(w.sql);
    expect(await b.reserve(f.id, "a", 60n)).toBe(true);
    expect(await b.reserve(f.id, "b", 60n)).toBe(false);
    await b.settle(f.id, "a", 10n);
    await b.settle(f.id, "a", 0n); // The same call settled again changes nothing.
    expect(await b.reserve(f.id, "b", 90n)).toBe(true);
    expect(await b.reserve(f.id, "c", 1n)).toBe(false);
    expect(await mayDreamNow(w.sql, f.id)).toBe("budget spent");
  });
  it("the model is not asked when the budget can't take the call, and what it cost is settled when it can", async () => {
    const f = await newFirm(w);
    const run = vi.fn(async () => new Response(JSON.stringify({ id: "m1", stop_reason: "end_turn", content: [{ type: "text", text: "{}" }], usage: { input_tokens: 100, output_tokens: 10 } })));
    const model = "claude-sonnet-5-5";
    const ask = learningModel({ ai: { aiGatewayLogId: null, fetch: run } as never, gateway: "g", key: "k", spend: { mayStart: async () => ({ ok: true }), recordUsage: async () => undefined } as never, budget: learningBudget(w.sql), registry: [{ id: model, host: "anthropic", status: "active", contextLimit: 200_000, priceIn: 1, priceOut: 1, dataClasses: ["personal"], passed: ["dream"] }], now: () => new Date() });
    const go = () => ask("dream", { firmId: f.id, clientId: "client-1", correlationId: "j" }, { system: "s", user: "u" });
    await settings(w, f.id, { month_budget_micros: 1000 });
    await expect(go()).rejects.toBeInstanceOf(OverLearningBudget);
    expect(run).not.toHaveBeenCalled();
    await settings(w, f.id, { month_budget_micros: 1_000_000 });
    await go();
    expect(run).toHaveBeenCalledTimes(1);
    const rows = await w.q("SELECT kind, micros::text AS m FROM learning_spend WHERE firm_id = $1 ORDER BY kind", [f.id]);
    expect(rows[1]).toEqual({ kind: "settled", m: costMicros(model, { input: 100, output: 10, cacheRead: 0, cacheWrite: 0 }).toString() });
    // Held at its most: more than the call cost, and no less than a full answer.
    expect(rows[0]!.kind).toBe("reserved");
    expect(Number(rows[0]!.m)).toBeGreaterThanOrEqual(Number(costMicros(model, { input: 1, output: 8000, cacheRead: 0, cacheWrite: 0 })));
  });
  it("a week whose paid dream was never saved counts as a week with nothing passing", async () => {
    const f = await newFirm(w);
    await settings(w, f.id);
    await past(w, f.one);
    const lost = (n: number) => runDream({ sql: w.sql, ask: async () => { await learningBudget(w.sql).reserve(f.id, `paid-${n}-${Math.random()}`, 1n); throw new Error("The answer never came."); } }, f.one, { dreamId: `week-${n}`, now: new Date() }).catch(() => undefined);
    for (const n of [1, 2]) await lost(n);
    expect(await mayDreamNow(w.sql, f.id)).toBe("yes");
    // Asked again in the same week, it is the same week.
    await lost(2);
    expect(await mayDreamNow(w.sql, f.id)).toBe("yes");
    await lost(3);
    expect(await mayDreamNow(w.sql, f.id)).toBe("nothing passing");
    await settings(w, f.id);
    expect(await mayDreamNow(w.sql, f.id)).toBe("yes");
  });
  it("a week in which the budget let no question through is not a week with nothing passing", async () => {
    const f = await newFirm(w);
    await settings(w, f.id);
    await past(w, f.one);
    for (const n of [1, 2, 3, 4]) await runDream({ sql: w.sql, ask: async () => { throw new OverLearningBudget(); } }, f.one, { dreamId: `week-${n}`, now: new Date() }).catch(() => undefined);
    expect(await mayDreamNow(w.sql, f.id)).toBe("yes");
  });
  it("three weeks of dreams with nothing passing stop it, however many clients; one that passes, or new numbers, starts it again", async () => {
    const f = await newFirm(w);
    await settings(w, f.id);
    for (const b of [f.one, f.two]) await past(w, b);
    const poor = async (n: number) => { for (const b of [f.one, f.two]) await runDream({ sql: w.sql, ask: async () => ({ model: "p", text: '{"lessons":[]}', costMicros: 0n }) }, b, { dreamId: `week-${n}`, now: new Date() }); };
    await poor(1);
    await poor(2);
    expect(await mayDreamNow(w.sql, f.id)).toBe("yes");
    await poor(3);
    expect(await mayDreamNow(w.sql, f.id)).toBe("nothing passing");
    await learn(w, f.one, "tolvane");
    expect(await mayDreamNow(w.sql, f.id)).toBe("yes");
    for (const n of [4, 5, 6]) await poor(n);
    expect(await mayDreamNow(w.sql, f.id)).toBe("nothing passing");
    await settings(w, f.id);
    expect(await mayDreamNow(w.sql, f.id)).toBe("yes");
  });
  it("a client with no month ended since its last paid dream is left out", async () => {
    const f = await newFirm(w);
    expect(await somethingNew(w.sql, f.one)).toBe(false);
    await past(w, f.one);
    expect(await somethingNew(w.sql, f.one)).toBe(true);
    await runDream({ sql: w.sql, ask: async () => ({ model: "p", text: '{"lessons":[]}', costMicros: 0n }) }, f.one, { dreamId: "w1", now: new Date() });
    expect(await somethingNew(w.sql, f.one)).toBe(false);
    await recordExperience({ sql: w.sql.ledger, clean: testClean }, f.one, facts(f.one, "2101-01", [said("tolvane supply line", "52000")]));
    expect(await somethingNew(w.sql, f.one)).toBe(true);
  });
  it("a spent budget never stops a rollback, a lesson taken back or an error report", async () => {
    const f = await newFirm(w);
    await settings(w, f.id, { month_budget_micros: 0 });
    await past(w, f.one);
    const id = await learn(w, f.one, "tolvane");
    const no = await releaseToAll(w, f.id);
    await start(f.one, "2101-01");
    expect(await mayDreamNow(w.sql, f.id)).toBe("budget spent");
    expect(await revokeLesson({ sql: w.sql }, f.one, { memoryId: id, by: f.rev })).toBe("revoked");
    expect(await reportCritical(w.sql, f.one, { month: "2101-01", by: f.rev })).toBe("rolled back");
    expect(await rollBack(w.sql, f.id, { no, by: f.rev })).toBe("already");
    expect(await spent(f.id)).toBe(0);
  });
});

describe("a person's own yes", () => {
  const approveSigned = (books: BooksRef, yes: string, candidateId: string) => w.sql.ledger.tx(books, (q) => q("SELECT lesson_approve_signed($1::uuid, $2::uuid, $3, 'm', 'x')", [yes, candidateId, `[${Array(1024).fill(0.1).join()}]`]));
  const nothing = "00000000-0000-4000-8000-000000000000";
  it("the Worker's role can write no sign-off, read none, and call nothing with only a name", async () => {
    const f = await newFirm(w);
    for (const text of [`SELECT lesson_sign('s', '${f.id}', 'make', NULL, 'approved lessons', NULL)`, `INSERT INTO lesson_signoffs (firm_id, person, act, subject) VALUES ('${f.id}', '${f.rev}', 'make', 'approved lessons')`, "SELECT * FROM lesson_signoffs", "SELECT * FROM lesson_signoff_uses",
      `SELECT lesson_signoff_use('${nothing}', 'make', NULL, 'approved lessons')`, `SELECT lesson_approve('${f.rev}', '${nothing}', 'x', 'm', 'x')`, `SELECT lesson_revoke('${f.rev}', '${nothing}')`]) await expect(w.sql.tx(f.id, (q) => q(text)), text).rejects.toThrow(/permission denied/);
    await expect(w.sql.tx(f.id, (q) => q("SELECT release_make($1, 'x')", [f.rev]))).rejects.toThrow(/invalid input syntax for type uuid/);
  });
  it("the person is whoever the session belongs to: an ended session, and one working in another firm, sign nothing", async () => {
    const [f, g] = [await newFirm(w), await newFirm(w)];
    await sign(w.sql, f.id, f.rev, { act: "make" });
    expect((await w.q("SELECT person, act, client_id, passkey_id FROM lesson_signoffs WHERE firm_id = $1", [f.id]))[0]).toEqual({ person: f.rev, act: "make", client_id: null, passkey_id: null });
    const session = await signIn(w.sql, f.id, f.rev);
    await w.q(`UPDATE "session" SET "activeOrganizationId" = $2 WHERE id = $1`, [session, g.id]);
    await expect(sign(w.sql, f.id, f.rev, { act: "make" })).rejects.toThrow(/SIGNOFF_NOBODY/);
    await w.q(`UPDATE "session" SET "activeOrganizationId" = $2, "expiresAt" = now() - interval '1 second' WHERE id = $1`, [session, f.id]);
    await expect(sign(w.sql, f.id, f.rev, { act: "make" })).rejects.toThrow(/SIGNOFF_NOBODY/);
  });
  it("approving, trying and promoting need one of that person's own passkeys", async () => {
    const f = await newFirm(w);
    await signIn(w.sql, f.id, `away-${f.id}`);
    for (const act of [{ act: "approve", clientId: "client-1", candidateId: nothing }, { act: "try", no: 1, over: 0 }, { act: "promote", no: 1 }] as const)
      for (const key of [null, `c-away-${f.id}`]) await expect(sign(w.sql, f.id, f.rev, act, key)).rejects.toThrow(/lesson_signoff_touched/);
  });
  it("it counts for exactly what was asked, once, for five minutes, and in no other firm", async () => {
    const [f, g] = [await newFirm(w), await newFirm(w)];
    for (const x of [f, g]) { await settings(w, x.id); await past(w, x.one); await learn(w, x.one, "tolvane"); }
    const no = await ready(w, f.id);
    expect(await ready(w, g.id)).toBe(no);
    const canary = (firmId: string, yes: string, over = 0) => w.sql.tx(firmId, (q) => q("SELECT release_canary($1::uuid, $2, $3)", [yes, no, over]));
    const ask = { act: "try", no, over: 0 } as const;
    await expect(canary(f.id, await sign(w.sql, f.id, f.rev, { ...ask, over: 1 }))).rejects.toThrow(/SIGNOFF_MISSING/);
    await expect(canary(f.id, await sign(w.sql, f.id, f.rev, { act: "promote", no }))).rejects.toThrow(/SIGNOFF_MISSING/);
    await expect(canary(g.id, await sign(w.sql, f.id, f.rev, ask))).rejects.toThrow(/SIGNOFF_MISSING/);
    // Taking a release back needs no passkey and names the same release as promoting it, so only the act tells the two apart.
    await expect(w.sql.tx(f.id, async (q) => q("SELECT release_promote($1::uuid, $2)", [await sign(w.sql, f.id, f.rev, { act: "back", no }), no]))).rejects.toThrow(/SIGNOFF_MISSING/);
    const late = await sign(w.sql, f.id, f.rev, ask);
    await w.q("ALTER TABLE lesson_signoffs DISABLE TRIGGER USER");
    await w.q("UPDATE lesson_signoffs SET at = at - interval '6 minutes' WHERE signoff_id = $1::uuid", [late]);
    await w.q("ALTER TABLE lesson_signoffs ENABLE TRIGGER USER");
    await expect(canary(f.id, late)).rejects.toThrow(/SIGNOFF_MISSING/);
    const yes = await sign(w.sql, f.id, f.rev, ask);
    await canary(f.id, yes);
    await expect(canary(f.id, yes)).rejects.toThrow(/SIGNOFF_USED/);
    expect(await releaseNow(w.sql, f.id)).toEqual({ active: 0, canary: no });
    expect(await releaseNow(w.sql, g.id)).toEqual({ active: 0, canary: null });
  });
  it("a yes to one client's lesson approves no other's, and the record names the person of the session", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    const yes = await sign(w.sql, f.id, f.rev, { act: "approve", clientId: "client-2", candidateId: nothing });
    await expect(approveSigned(f.one, yes, nothing)).rejects.toThrow(/SIGNOFF_MISSING/);
    await expect(approveSigned(f.two, yes, nothing)).rejects.toThrow(/LESSON_NOT_PASSED/);
    // The refusal undid the use with it, so the same yes still names only that lesson.
    await expect(approveSigned(f.two, yes, nothing)).rejects.toThrow(/LESSON_NOT_PASSED/);
    const id = await learn(w, f.one, "tolvane");
    expect(await w.q("SELECT changed_by FROM memory WHERE memory_id = $1::uuid", [id])).toEqual([{ changed_by: f.rev }]);
  });
});

describe("what the firm's owner sees", () => {
  const log = (firmId: string) => w.q("SELECT who, what, client_id, about, detail FROM activity_log WHERE firm_id = $1 ORDER BY n", [firmId]);
  it("the owner's log holds every act a person did, with the client or the release, and none that was refused", async () => {
    const f = await newFirm(w);
    await settings(w, f.id);
    await past(w, f.one);
    const id = await learn(w, f.one, "tolvane");
    const no = await tried(w, f.id);
    await expect(promote(w.sql, f.id, { no, by: f.rev })).rejects.toThrow(/RELEASE_NOT_PROVEN/);
    await expect(rollBack(w.sql, f.id, { no, by: `prep-${f.id}` })).rejects.toThrow(/RELEASE_NOT_ALLOWED/);
    await rollBack(w.sql, f.id, { no, by: f.rev });
    await revokeLesson({ sql: w.sql }, f.one, { memoryId: id, by: f.rev });
    const row = (what: string, client_id: string | null, about: string | null) => ({ who: f.rev, what, client_id, about, detail: null });
    expect((await log(f.id)).filter((r) => String(r.what).startsWith("lesson_"))).toEqual([row("lesson_approve", "client-1", null), row("lesson_make", null, "1"), row("lesson_try", null, "1"), row("lesson_back", null, "1"), row("lesson_revoke", "client-1", null)]);
  });
  it("a critical error is in the log once, with the release it took out of use, and a report that changed nothing is not", async () => {
    const f = await newFirm(w);
    await settings(w, f.id, { min_jobs: 50 });
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const no = await tried(w, f.id);
    const { canary } = await sides(f.one, no, 1);
    const before = (await log(f.id)).length;
    expect(await reportCritical(w.sql, f.one, { month: "2999-01", by: f.rev })).toBe("unknown job");
    expect(await reportCritical(w.sql, f.one, { month: canary[0]!, by: f.rev })).toBe("rolled back");
    expect(await reportCritical(w.sql, f.one, { month: canary[0]!, by: f.rev })).toBe("already");
    expect((await log(f.id)).slice(before).map((r) => [r.who, r.what, r.client_id, r.about, r.detail])).toEqual([[f.rev, "lesson_critical", "client-1", null, null], ["system:releases", "lesson_stopped", null, String(no), "critical"]]);
  });
  it("a test case is in the log once, however many older cases its set carries over", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    for (const words of ["TOLVANE TOYS", "TOLVANE TOYS", "TOLVANE GAMES"]) await addCaseBy(w.sql, f.one, f.rev, { about: "tolvane", words, expected: null });
    expect((await log(f.id)).filter((r) => r.what === "lesson_case")).toEqual(Array(2).fill({ who: f.rev, what: "lesson_case", client_id: "client-1", about: null, detail: null }));
  });
  it("a release that goes back by itself is in the owner's log too, with the reason", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    const no = await releaseToAll(w, f.id);
    await addCaseBy(w.sql, f.one, f.rev, { about: "tolvane toys", words: "TOLVANE TOYS", expected: null });
    await settleTonight({ sql: w.sql, clean: testClean }, f.id);
    expect((await log(f.id)).at(-1)).toEqual({ who: "system:releases", what: "lesson_stopped", client_id: null, about: String(no), detail: "cases" });
  });
});

describe("a weekly run that is going on while its firm leaves", () => {
  const leave = (firmId: string) => startRun(w.d.ownerPool, { firmId, stage: "content", askedBy: "founder", exportGivenAt: "2026-12-22T10:00:00Z" });
  // The run's steps, as src/learning/dream-workflow.ts gives them, against the real database.
  it("no model is asked about that firm any more, nothing is kept, and another firm's run goes on", async () => {
    const [f, g] = [await newFirm(w), await newFirm(w)];
    for (const x of [f, g]) { await settings(w, x.id); await past(w, x.one); await past(w, x.two); }
    const asked: string[] = [];
    const run = (firmId: string, afterFirst: () => Promise<unknown>) => learnThisWeek({
      dream: async (clientId) => {
        const books = { firmId, clientId };
        if (!(await somethingNew(w.sql, books))) return;
        await runDream({ sql: w.sql, ask: async () => (asked.push(`dream ${firmId} ${clientId}`), { model: "p", text: '{"lessons":[{"match":["tolvane"],"account":"52000"}]}', costMicros: 0n }) }, books, { dreamId: "week-1", now: new Date() });
        if (clientId === "client-1") await afterFirst();
      },
      waiting: (clientId) => waitingForGate({ sql: w.sql }, { firmId, clientId }),
      gate: (clientId, id) => runGate({ sql: w.sql, clean: testClean, judge: async () => (asked.push(`judge ${firmId} ${clientId}`), { model: "j", text: '{"ok":true,"why":"One."}', costMicros: 0n }) }, { firmId, clientId }, id, "week-1"),
      procedures: (clientId) => proposeProcedures({ sql: w.sql }, { firmId, clientId }),
      failed: (what) => { asked.push(`${what} of ${firmId} failed`); },
    }, ["client-1", "client-2"]);
    await run(f.id, () => leave(f.id));
    await run(g.id, async () => undefined);
    expect(asked).toEqual([`dream ${f.id} client-1`, `dream ${g.id} client-1`, `judge ${g.id} client-1`, `dream ${g.id} client-2`, `judge ${g.id} client-2`]);
    expect((await w.q("SELECT (SELECT count(*)::int FROM lesson_gate_reports WHERE firm_id = $1) AS reports, (SELECT count(*)::int FROM dreams WHERE firm_id = $1 AND client_id = 'client-2') AS dreams", [f.id]))[0]).toEqual({ reports: 0, dreams: 0 });
  });
  it("a model's answer that comes back after the firm left is not kept, for the dream and for the gate", async () => {
    const [f, g] = [await newFirm(w), await newFirm(w)];
    for (const x of [f, g]) { await settings(w, x.id); await past(w, x.one); }
    const answer = { model: "p", text: '{"lessons":[{"match":["tolvane"],"account":"52000"}]}', costMicros: 0n };
    await expect(runDream({ sql: w.sql, ask: async () => (await leave(f.id), answer) }, f.one, { dreamId: "week-1", now: new Date() })).rejects.toThrow(/row-level security/);
    const { candidates } = await runDream({ sql: w.sql, ask: async () => answer }, g.one, { dreamId: "week-1", now: new Date() });
    await expect(runGate({ sql: w.sql, clean: testClean, judge: async () => (await leave(g.id), { model: "j", text: '{"ok":true,"why":"One."}', costMicros: 0n }) }, g.one, candidates[0]!, "week-1")).rejects.toThrow(/row-level security/);
    expect(await w.q("SELECT (SELECT count(*)::int FROM dreams WHERE firm_id = $1) AS dreams, (SELECT count(*)::int FROM lesson_gate_reports WHERE firm_id = $2) AS reports", [f.id, g.id])).toEqual([{ dreams: 0, reports: 0 }]);
  });
});

describe("a reviewer's own test case", () => {
  const sets = (firmId: string, clientId = "client-1") => w.q("SELECT set_version AS set, count(*)::int AS n FROM lesson_cases WHERE firm_id = $1 AND client_id = $2 GROUP BY 1 ORDER BY 1", [firmId, clientId]);
  it("the new set holds every older case and the new one; the same case twice is one case", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    const one = { about: "tolvane", words: "TOLVANE CARD 12", expected: "52000" };
    expect(await addCaseBy(w.sql, f.one, f.rev, one)).toBe("added");
    expect(await addCaseBy(w.sql, f.one, f.rev, one)).toBe("already");
    expect(await sets(f.id)).toEqual([{ set: 1, n: 3 }, { set: 2, n: 4 }]);
    expect((await w.q("SELECT split, written_by FROM lesson_cases WHERE firm_id = $1 AND words = 'TOLVANE CARD 12'", [f.id]))).toEqual([{ split: "held_out", written_by: f.rev }]);
    expect(await sets(f.id, "client-2")).toEqual([]);
  });
  it("an added case waits for its client's turn, so two added at the same moment are both kept", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    // Holding the turn shows the wait itself; two calls racing each other showed it only when the timing was unlucky.
    const holder = await w.d.ownerPool.connect();
    let done = false;
    try {
      await holder.query("BEGIN");
      await holder.query("SELECT pg_advisory_xact_lock(hashtextextended('lessons:' || $1 || ':client-1', 43))", [f.id]);
      const adding = addCaseBy(w.sql, f.one, f.rev, { about: "tolvane", words: "TOLVANE HELD", expected: null }).finally(() => { done = true; });
      await new Promise((r) => setTimeout(r, 500));
      expect(done).toBe(false);
      await holder.query("COMMIT");
      expect(await adding).toBe("added");
    } finally { holder.release(); }
  });
  it("two added at the same moment are both kept", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    const other = recordsOver(w.d.connectionStringFor(w.login));
    signsFor(other, w.d.ownerPool);
    try {
      expect(await Promise.all([addCaseBy(w.sql, f.one, f.rev, { about: "tolvane", words: "TOLVANE A", expected: "52000" }), addCaseBy(other, f.one, f.rev, { about: "tolvane", words: "TOLVANE B", expected: null })])).toEqual(["added", "added"]);
    } finally { await other.close(); }
    expect(await sets(f.id)).toEqual([{ set: 1, n: 3 }, { set: 2, n: 4 }, { set: 3, n: 5 }]);
  });
  it("only a reviewer who works on the client adds one, with an account its months have used, and never against an older case", async () => {
    const f = await newFirm(w);
    await past(w, f.one);
    for (const by of [`prep-${f.id}`, `ai-${f.id}`, `away-${f.id}`, "nobody"]) await expect(addCaseBy(w.sql, f.one, by, { about: "tolvane", words: "TOLVANE X", expected: "52000" }), by).rejects.toThrow(/LESSON_NOT_ALLOWED/);
    await expect(addCaseBy(w.sql, f.one, f.rev, { about: "tolvane", words: "TOLVANE X", expected: "52001" })).rejects.toThrow(/CASE_ACCOUNT/);
    await expect(addCaseBy(w.sql, f.one, f.rev, { about: "tolvane", words: "TOLVANE 7781", expected: "61500" })).rejects.toThrow(/CASE_CONFLICT/);
    expect(await sets(f.id)).toEqual([{ set: 1, n: 3 }]);
  });
  it("one that the release in use gets wrong takes it out of use that night", async () => {
    const f = await newFirm(w);
    await settings(w, f.id);
    await past(w, f.one);
    await learn(w, f.one, "tolvane");
    await releaseToAll(w, f.id);
    await addCaseBy(w.sql, f.one, f.rev, { about: "tolvane toys", words: "TOLVANE TOYS", expected: null });
    expect(await settleTonight({ sql: w.sql, clean: testClean }, f.id)).toBe("failed");
    expect(await releaseNow(w.sql, f.id)).toEqual({ active: 0, canary: null });
  });
});

// Assumed by Claude:
// - The numbers in these tests are made up to keep them short. They are not proposals for the founder's.
