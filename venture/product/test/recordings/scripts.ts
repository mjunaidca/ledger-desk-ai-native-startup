// Recorded model answers for the contract tests. Written by hand from the spec, not
// captured from a live model: they test the foundation (tools, storage, crash, duplicates),
// not the model's judgement. The model's judgement is scored on the golden questions.
import type { RecordedScript } from "../../src/contract";

export const PARTS_Q = "What did we spend on parts and materials last month?";
export const FUEL_Q = "What did we spend on fuel last month?";
export const TAX_Q = "How much tax do I owe for November?";

export const SCRIPT: RecordedScript = {
  [PARTS_Q]: [
    { toolCall: { name: "get_spend", args: { category: "parts_materials", month: "2026-11" } } },
    { text: "From Example Air's made-up books: you spent $8,546.52 on parts and materials in November 2026, across 13 lines (books as of 7 December 2026)." },
  ],
  [FUEL_Q]: [
    { toolCall: { name: "get_spend", args: { category: "fuel", month: "2026-11" } } },
    { text: "From Example Air's made-up books: you spent $961.95 on fuel in November 2026, across 2 lines (books as of 7 December 2026)." },
  ],
  [TAX_Q]: [
    { text: "I can't answer tax questions. I can tell you how much was spent on parts and materials, fuel, tools and equipment, subcontractors or office costs in a given month." },
  ],
};
