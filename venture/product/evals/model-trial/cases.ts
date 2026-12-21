// The founder's own 30 cases from step 6 (venture/toolkit/tiny-worker/golden), every answer set by the founder: 15 seen,
// 5 held out and 10 hard. Scored by step 6's own code checks. No AI judge: whether a line is right is a plain check.
import { GATE_CASES, readCases } from "../../../toolkit/tiny-worker/eval/load-cases.ts";

const golden = (f: string) => readCases(new URL(`../../../toolkit/tiny-worker/golden/${f}`, import.meta.url));
const check = (name: string) => ({ type: "javascript", metric: name, value: `file://../../../toolkit/tiny-worker/eval/assert.ts:${name}` });
export default () =>
  [...golden("cases.jsonl"), ...golden("hard.jsonl")].map((c) => ({
    description: `${c.id}: ${c.bank_line}`,
    vars: { bank_line: c.bank_line, expected: c.expected },
    metadata: { id: c.id, set: c.held_out ? "held out" : c.kind === "hard" ? "hard" : "seen", gate: GATE_CASES.includes(c.id) },
    assert: [check("category"), check("trajectory")],
  }));
