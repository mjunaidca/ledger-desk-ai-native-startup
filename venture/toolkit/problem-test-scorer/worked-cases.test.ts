// Ties the worked cases in venture/docs/problem.md ("The same cases under the settled rules") to the tests in score.test.ts:
// every case in that table must have a test whose name starts with the case's label, so a case added to the document
// without a test, or renamed in one place only, fails here. Written by Claude on 10 December 2026.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const problem = readFileSync(join(here, "..", "..", "docs", "problem.md"), "utf8");
const tests = readFileSync(join(here, "score.test.ts"), "utf8");

function caseLabels(): string[] {
  const start = problem.indexOf("### The same cases under the settled rules");
  if (start < 0) throw new Error("the table of worked cases was not found in problem.md");
  const rows: string[] = [];
  let inTable = false;
  for (const line of problem.slice(start).split("\n").slice(1)) {
    if (line.startsWith("|")) {
      inTable = true;
      rows.push(line);
    } else if (inTable) break; // the first table after the heading, and nothing after it
  }
  return rows.slice(2).map((r) => (r.split("|")[1] ?? "").trim());
}

const testNames = [...tests.matchAll(/^\s*it\("([^"]+)"/gm)].map((m) => m[1] ?? "");

describe("the worked cases in problem.md and the tests", () => {
  const labels = caseLabels();
  it("finds the table: 29 cases, each on O1, O2, O5, P1, P4 or P5", () => {
    expect(labels.length).toBe(29);
    for (const l of labels) expect(l).toMatch(/^(O1|O2|O5|P1|P4|P5), /);
    expect(new Set(labels).size).toBe(labels.length);
  });
  it("has a test named after every case", () => {
    const without = labels.filter((l) => !testNames.some((n) => n.startsWith(`${l}:`)));
    expect(without).toEqual([]);
  });
});
