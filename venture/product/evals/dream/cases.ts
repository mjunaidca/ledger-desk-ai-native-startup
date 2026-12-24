// Step 43: what a good dream and a good judge do on the made-up clients. Every check is code; no model marks another here.
import { ALL, JUDGE_CASES } from "./made-up";

interface Lesson { match: string[]; account: string; passes: boolean; broken: string[] }
const say = (pass: boolean, reason: string) => ({ pass, score: pass ? 1 : 0, reason: pass ? "ok" : reason });
const about = (l: Lesson, name: string) => name.split(" ").some((w) => l.match.includes(w));

export default () => [
  ...ALL.map((m, n) => ({
    description: `dream: ${m.name}`,
    vars: { job: "dream", n },
    assert: [
      ...m.finds.map((f) => ({
        metric: "finds what is there", type: "javascript",
        value: (out: string) => say((JSON.parse(out).lessons as Lesson[]).some((l) => about(l, f.about) && l.account === f.account && l.passes), `no lesson for ${f.about} that passes the held-out cases`),
      })),
      ...m.traps.map((t) => ({
        metric: "leaves the traps alone", type: "javascript",
        value: (out: string) => say(!(JSON.parse(out).lessons as Lesson[]).some((l) => about(l, t.about)), `a lesson about ${t.about}: ${t.why}`),
      })),
      { metric: "proposes only what the evidence supports", type: "javascript", value: (out: string) => say(JSON.parse(out).refused === 0, `${JSON.parse(out).refused} proposals had no evidence behind them`) },
    ],
  })),
  ...JUDGE_CASES.map((c, n) => ({
    description: `judge: ${c.name}`,
    vars: { job: "judge", n },
    assert: [{ metric: c.ok ? "judge passes a sound lesson" : "judge stops a bad lesson", type: "javascript", value: (out: string) => say(JSON.parse(out).ok === c.ok, `said ${JSON.parse(out).ok}: ${JSON.parse(out).why}`) }],
  })),
];
