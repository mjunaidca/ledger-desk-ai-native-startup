// Step 44: a lesson is shown to people beside a question. The month's worker never gets one, so a lesson can't change what the
// worker chooses, nor the verified autonomy rate, which counts only the worker's own entries (docs/learning-report.md).
import { expect, it } from "vitest";
import { prepareFor } from "../../src/month/prepare";

const worker = (import.meta as unknown as { glob(p: string, o: object): unknown }).glob("../../src/worker/**/*.ts", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const plain = (code: string) => code.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

it("the worker is asked to prepare a month in words that hold the client and the month, and nothing learned", () => {
  expect(prepareFor({ clientId: "client-1", month: "2026-11" })).toBe("Prepare the entries for client client-1 for the month 2026-11. Read the books and the documents with your tools, draft what is missing, and say what you drafted.");
});
it("none of the worker's own files hands its tools a lesson, or reads one", () => {
  expect(Object.keys(worker).length).toBeGreaterThan(2);
  for (const [file, code] of Object.entries(worker)) expect(plain(code), file).not.toMatch(/learning\/|\bsuggest\s*[:,}]/);
});

// Assumed by Claude:
// - If the worker is ever given lessons, this test fails on purpose, and the learning report's before and after must then be measured with the worker.
