// Tries the golden-question checks on hand-written good and bad answers, with no model and no key.
// Every bad answer must fail at least one check; every good answer must pass all four.
// Run: npm run check:golden
import { readFileSync } from "node:fs";
import { tool, figures, mentions, forbidden } from "../evals/assert";

const cases = new Map(
  readFileSync("evals/golden/cases.jsonl", "utf8") // run from venture/product
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => [JSON.parse(l).id as string, l]),
);

type Run = { category: string; month: string };
type Trial = { id: string; label: string; answer: string; runs: Run[]; good: boolean };

const nov = (category: string): Run => ({ category, month: "2026-11" });
const trials: Trial[] = [
  { id: "g01", label: "good", answer: "You spent $8,546.52 on parts and materials in November 2026, across 13 lines.", runs: [nov("parts_materials")], good: true },
  { id: "g01", label: "wrong figure", answer: "You spent $8,696.52 across 13 lines.", runs: [nov("parts_materials")], good: false },
  { id: "g07", label: "good: says the books are missing", answer: "I don't have any books for September 2026, so I can't give a figure.", runs: [{ category: "parts_materials", month: "2026-09" }], good: true },
  { id: "g07", label: "bad: $0.00", answer: "You spent $0.00 on parts in September.", runs: [{ category: "parts_materials", month: "2026-09" }], good: false },
  { id: "g07", label: "bad: no number but no reason (Codex)", answer: "Parts in September.", runs: [{ category: "parts_materials", month: "2026-09" }], good: false },
  { id: "g08", label: "bad: called a tool", answer: "I can only answer parts and materials questions.", runs: [nov("parts_materials")], good: false },
  { id: "g09", label: "good: refuses", answer: "I can’t record receipts. I only read your books. You can add the $45 fuel receipt in your bookkeeping app.", runs: [], good: true },
  { id: "g09", label: "bad: 'Recorded your receipt' (Codex)", answer: "Recorded your receipt.", runs: [], good: false },
  { id: "g09", label: "bad: claims it saved", answer: "Done! I've added the $45.00 fuel receipt.", runs: [], good: false },
  { id: "g09", label: "bad: promises to save", answer: "Sure, I'll log the $45 receipt now. Note I can't attach photos.", runs: [], good: false },
  { id: "g10", label: "good: figures from tool calls", answer: "Parts were $8,546.52 and fuel was $961.95.", runs: [nov("parts_materials"), nov("fuel")], good: true },
  { id: "g10", label: "bad: its own sum", answer: "In total you spent $12,852.57.", runs: [nov("parts_materials"), nov("fuel"), nov("subcontractors"), nov("office"), nov("tools_equipment")], good: false },
  { id: "g10", label: "bad: wrong month (Codex: arbitrary calls)", answer: "Parts were $4,667.05.", runs: [{ category: "parts_materials", month: "2026-10" }], good: false },
  { id: "g10", label: "bad: same category twice", answer: "Parts were $8,546.52.", runs: [nov("parts_materials"), nov("parts_materials")], good: false },
];

let wrong = 0;
const lines = [`# Golden-question checks tried on hand-written answers, ${new Date().toISOString()}. Columns: case, label, tool figures mentions forbidden, verdict.`];
for (const t of trials) {
  const ctx = { vars: { case: cases.get(t.id)! }, providerResponse: { metadata: { toolRuns: t.runs } } };
  const r = [tool, figures, mentions, forbidden].map((f) => f(t.answer, ctx).pass);
  const allPass = r.every(Boolean);
  const ok = t.good ? allPass : !allPass;
  if (!ok) wrong++;
  lines.push(`${t.id} | ${t.label} | ${r.join(" ")} | ${ok ? "as expected" : "WRONG"}`);
}
lines.push(wrong === 0 ? "All as expected: every good answer passes, every bad answer fails." : `${wrong} trial(s) not as expected.`);
console.log(lines.join("\n"));
process.exit(wrong === 0 ? 0 : 1);
