// Step 44: the code rule for one-word lessons, tried for nothing on the AI's answers saved by the two names tests. No model is asked.
//   npx vitest run --config evals/learning-value/replay-names.config.ts     prints one table
// Three ways to treat one word when the supplier's lines share more of its name: leave it (what those runs did), refuse it, or
// read the whole name off the lines. The judge's saved answer is used where it saw the same words. Where it never saw them, the
// table counts the lesson once as if it said yes and says how many those are: only a paid run can tell what it would say.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { type Item, lessonSays, weigh } from "../../src/learning/dream";
import { codePasses, tryLesson } from "../../src/learning/gate";
import type { Lesson } from "../../src/learning/memory";
import { wholeName } from "../../src/learning/whole-name";
import { jsonIn, matches, wordsOf } from "../../src/learning/words";
import { makeClient, MONTHS } from "./clients";
import { makeOrdinary, score } from "./ordinary";
import { Memory } from "./proposer";
import { monthName } from "./ways";

interface Asked { client: number; way: string; about?: string; text?: string; ok?: boolean }
const RULES = ["leave it", "refuse it", "whole name"] as const;

export function replay(file: string, way: "before" | "after") {
  const report = JSON.parse(readFileSync(fileURLToPath(new URL(file, import.meta.url).href), "utf8")) as { asked: Asked[]; clients: Array<{ seed: number; messy: boolean }> };
  return Object.fromEntries(RULES.map((rule) => {
    const sum = { ordinary: 0, right: 0, invented: 0, inventedRight: 0, strangers: 0, wrong: 0, notSeenByTheJudge: 0 };
    for (const { seed, messy } of report.clients) {
      const c = makeOrdinary(seed, messy);
      const items: Item[] = c.months.map((month, m) => month.map((l) => ({ job: `job-${m + 1}`, month: `2026-0${m + 1}`, words: l.words, account: l.account, kind: "answer" }))).reverse().flat();
      const said = new Map(report.asked.filter((a) => a.client === seed && a.way === "judge").map((a) => [a.about!, a.ok === true]));
      const text = report.asked.find((a) => a.client === seed && a.way === way)!.text!;
      const lessons: Lesson[] = [];
      for (const l of (jsonIn(text) as { lessons: Array<{ match: string[]; account: string }> }).lessons) {
        let match = [...new Set(l.match.flatMap(wordsOf))].sort();
        if ("why" in weigh(items, match, l.account)) continue;
        if (match.length === 1 && rule !== "leave it") {
          const wide = wholeName(items.filter((i) => i.account === l.account && matches(i.words, match)).map((i) => i.words), match[0]!).sort();
          if (wide.length > 1 && rule === "refuse it") continue;
          match = wide;
        }
        const one: Lesson = { memoryId: `${match.join(" ")}|${l.account}`, version: 1, lesson: lessonSays(match, l.account, []), matchWords: match, account: l.account, months: [] };
        if (lessons.some((x) => x.memoryId === one.memoryId) || !codePasses(tryLesson(lessons, one, c.cases))) continue;
        const ok = said.get(`${match.join(" ")} to ${l.account}`);
        if (ok === undefined) sum.notSeenByTheJudge += 1;
        if (ok ?? true) lessons.push(one);
      }
      const t = score(c, lessons);
      sum.ordinary += t.ordinary; sum.right += t.ordinaryFound; sum.invented += t.invented; sum.inventedRight += t.inventedFound; sum.strangers += t.strangers; sum.wrong += t.strangersWrong;
    }
    return [rule, sum];
  })) as Record<(typeof RULES)[number], { ordinary: number; right: number; invented: number; inventedRight: number; strangers: number; wrong: number; notSeenByTheJudge: number }>;
}

it("the saved answers again, under each rule", () => {
  for (const file of ["names-report.json", "names-report-2.json"]) for (const way of ["after", "before"] as const) {
    const r = replay(file, way);
    process.stdout.write(`\n${file}, ${way === "after" ? "new" : "old"} instructions\n${RULES.map((rule) => `  ${rule.padEnd(11)} ordinary right ${r[rule].right} of ${r[rule].ordinary}, invented right ${r[rule].inventedRight} of ${r[rule].invented}, strangers wrong ${r[rule].wrong} of ${r[rule].strangers}, lessons the judge never saw ${r[rule].notSeenByTheJudge}`).join("\n")}\n`);
    // Left alone, the replay must give what the run itself reported, or it proves nothing.
    const was = (JSON.parse(readFileSync(fileURLToPath(new URL(file, import.meta.url).href), "utf8")) as Record<string, { ordinaryFound: number; inventedFound: number; strangersWrong: number }>)[way]!;
    expect({ ...r["leave it"] }).toMatchObject({ right: was.ordinaryFound, inventedRight: was.inventedFound, wrong: was.strangersWrong, notSeenByTheJudge: 0 });
  }
});

it("step 43's saved answers, where every supplier has an invented name: what the rule costs there", async () => {
  type Saved = { asked?: unknown; clients: Array<{ set: string; seed: number }>; answers: Array<{ client: number; month: number; job: string; text?: string }> };
  const saved = JSON.parse(readFileSync(fileURLToPath(new URL("../../../../step-43-the-worker-that-learns/evidence/value-test/report-real-ai.json", import.meta.url).href), "utf8")) as Saved;
  for (const set of ["tidy", "messy"]) for (const whole of [false, true]) {
    const t = { lines: 0, right: 0, wrong: 0 };
    for (const { seed } of saved.clients.filter((x) => x.set === set)) {
      const c = makeClient(seed, set === "messy");
      const memory = new Memory(whole);
      for (let m = 4; m <= MONTHS; m++) {
        const items: Item[] = c.months.slice(0, m - 1).map((month, i) => month.map((l) => ({ job: `job-${i + 1}`, month: monthName(i + 1), words: l.words, account: l.filed, kind: "answer" }))).reverse().flat();
        memory.forget(items);
        const text = saved.answers.find((a) => a.client === seed && a.month === m && a.job === "dream")?.text;
        // The judge said yes to all 488 lessons in that run, so it is not asked again here.
        if (text) await memory.take(c, items, text, async () => true);
        for (const l of c.months[m - 1]!) { const said = memory.way(l.words); t.lines += 1; if (said === l.truth) t.right += 1; else if (said !== null) t.wrong += 1; }
      }
    }
    process.stdout.write(`\nstep 43, ${set}, ${whole ? "whole name" : "leave it  "}: right ${t.right} of ${t.lines} (${((100 * t.right) / t.lines).toFixed(1)}%), wrong ${t.wrong} (${((100 * t.wrong) / t.lines).toFixed(1)}%)\n`);
    expect(t.lines).toBeGreaterThan(1900);
  }
});

// Assumed by Claude:
// - A lesson the judge refused as one word may pass or fail as a whole name. Counting it as a yes is the best case, not a result.
