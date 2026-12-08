// get_spend: the worker's one tool. Read-only: it adds up made-up books in code, in whole cents.
import { z } from "zod";
import { BOOKS_AS_OF, CATEGORIES, SAMPLE_BOOKS } from "../data/sample-books";

export const GetSpendInput = z.object({
  category: z.enum(CATEGORIES),
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "month must be YYYY-MM"),
});
export type GetSpendInput = z.infer<typeof GetSpendInput>;

export const GET_SPEND_DESCRIPTION =
  "Total spent on one expense category in one calendar month, from the firm's books. " +
  "Categories: parts_materials, fuel, tools_equipment, subcontractors, office. Month as YYYY-MM.";

export type GetSpendResult =
  | { found: true; category: string; month: string; total_cents: number; line_count: number; as_of: string }
  | { found: false; category: string; month: string; message: "no books for that month" };

export function getSpend(input: unknown): GetSpendResult {
  const { category, month } = GetSpendInput.parse(input); // throws ZodError on a bad category or month
  const monthLines = SAMPLE_BOOKS.filter((l) => l.date.slice(0, 7) === month);
  if (monthLines.length === 0) return { found: false, category, month, message: "no books for that month" };
  const lines = monthLines.filter((l) => l.category === category);
  const total_cents = lines.reduce((sum, l) => sum + l.amount_cents, 0);
  return { found: true, category, month, total_cents, line_count: lines.length, as_of: BOOKS_AS_OF };
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function dollars(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100).toLocaleString("en-US");
  return `${sign}$${whole}.${String(abs % 100).padStart(2, "0")}`;
}

function monthName(month: string): string {
  const [y, m] = month.split("-");
  return `${MONTHS[Number(m) - 1]} ${y}`;
}

/** The tool's answer as the model sees it. */
export function formatSpend(r: GetSpendResult): string {
  if (!r.found) return `No books for ${monthName(r.month)} (made-up test books).`;
  const lines = r.line_count === 1 ? "1 line" : `${r.line_count} lines`;
  return `${r.category} in ${monthName(r.month)}: ${dollars(r.total_cents)} across ${lines}, from the made-up test books as of ${r.as_of}.`;
}
