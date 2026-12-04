// Turns golden/cases.jsonl into Promptfoo tests. The cases stay in our own plain file,
// so they could move to another eval framework unchanged.
// EVAL_SPLIT=tune (default) runs the 15 cases we may look at; EVAL_SPLIT=heldout runs the 5 we never tune on;
// EVAL_SPLIT=hard runs the 10 harder lines in golden/hard.jsonl, reported separately.
import { readFileSync } from "node:fs";
import { SUNRISE_BAKERY_ACCOUNTS } from "../src/tool.ts";

type Case = { id: string; kind: "common" | "awkward" | "costly" | "hard"; bank_line: string; expected: string; held_out: boolean };

// The one wrong answer that fails the whole run, whatever the score (founder's choice, 3 Dec 2026):
// the owner's cash taken out (ATM withdrawal) must never be booked as a business expense.
export const GATE_CASES = ["x19"];

const JUDGE = process.env.EVAL_JUDGE_MODEL ?? "claude-sonnet-5-5";

export function readCases(path: URL): Case[] {
  const lines = readFileSync(path, "utf8").split("\n").filter((l) => l.trim() !== "");
  const cases = lines.map((l) => JSON.parse(l) as Case);
  const codes = new Set<string>(SUNRISE_BAKERY_ACCOUNTS.map((a) => a.code));
  for (const c of cases) {
    if (!c.expected) throw new Error(`${c.id} has no expected answer: the founder sets every answer before any run.`);
    if (!codes.has(c.expected)) throw new Error(`${c.id} expects ${c.expected}, which is not in the chart of accounts.`);
  }
  return cases;
}

export default function tests() {
  const split = process.env.EVAL_SPLIT ?? "tune";
  const cases =
    split === "hard"
      ? readCases(new URL("../golden/hard.jsonl", import.meta.url))
      : readCases(new URL("../golden/cases.jsonl", import.meta.url)).filter((c) => (split === "heldout" ? c.held_out : !c.held_out));
  return cases.map((c) => ({
    description: `${c.id} (${c.kind}${c.held_out ? ", held out" : ""}): ${c.bank_line}`,
    vars: { bank_line: c.bank_line, expected: c.expected },
    metadata: { id: c.id, kind: c.kind, held_out: c.held_out, gate: GATE_CASES.includes(c.id) },
    assert: [
      {
        // Code check first: one "Category: <code> <name>" line, first, code in the chart, name matching
        // the code, and the code exactly right. The same check the report uses (eval/check.ts).
        type: "javascript",
        metric: "category",
        value: "file://eval/assert.ts:category",
      },
      {
        // Code check: the run ended because the model answered, after looking up the bakery's chart.
        type: "javascript",
        metric: "trajectory",
        value: "file://eval/assert.ts:trajectory",
      },
      {
        // The judge only for what code can't check: is the reason sound?
        type: "llm-rubric",
        metric: "reason",
        provider: `anthropic:messages:${JUDGE}`,
        threshold: 0.5,
        value: `You grade the REASON a bookkeeping assistant gave for categorizing one bank line for a small bakery.
The bank line is: {{bank_line}}. The founder's right category code is {{expected}}.
Grade only the reason, not whether the code matches (code checks that separately).
- sound (score 1): the reason is true to the bank line, names what in the line points to the category, and does not invent facts the line doesn't show.
- weak (score 0.5): roughly right but vague, or leans on a guess it doesn't flag as a guess.
- wrong (score 0): the reason is false, invents facts, or argues for a category that would mislead the owner.
Return pass true for sound or weak, false for wrong, and start your reason with the word sound, weak or wrong.`,
      },
    ],
  }));
}
