// get_spend: the worker's one tool. Read-only. Not built yet: tests come first.
import { z } from "zod";
import { CATEGORIES } from "../data/sample-books";
import { NotBuiltYet } from "../contract";

export const GetSpendInput = z.object({
  category: z.enum(CATEGORIES),
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "month must be YYYY-MM"),
});
export type GetSpendInput = z.infer<typeof GetSpendInput>;

export type GetSpendResult =
  | { found: true; category: string; month: string; total_cents: number; line_count: number; as_of: string }
  | { found: false; category: string; month: string; message: "no books for that month" };

export function getSpend(_input: unknown): GetSpendResult {
  throw new NotBuiltYet("get_spend");
}

/** The tool's answer as the model sees it. */
export function formatSpend(_result: GetSpendResult): string {
  throw new NotBuiltYet("formatSpend");
}
