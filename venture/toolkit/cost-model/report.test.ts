// Tests for report.ts: the report is run the way `npm run report` runs it, and cells of two tables are checked
// against figures worked by hand in this file. Written by Claude on 10 December 2026, before the report had the
// table "With the three assumptions". Codex's third review that day found that the report's own sums (the token
// prices halved and doubled) and its printing had no direct check.
// The tests check what is printed. They can't check whether the three assumptions are right: those are guesses.
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const LINES = execFileSync(process.execPath, ["--experimental-strip-types", "report.ts"], { cwd: HERE, encoding: "utf8" }).split("\n");

/** The rows of the first table under a heading, each as its cells, without the header and the line of dashes. */
function table(heading: string): string[][] {
  const at = LINES.indexOf(heading);
  if (at < 0) throw new Error(`the report has no heading "${heading}"`);
  const rows: string[][] = [];
  for (const line of LINES.slice(at + 1)) {
    if (line.startsWith("|")) rows.push(line.split("|").slice(1, -1).map((cell) => cell.trim()));
    else if (rows.length > 0 || line.startsWith("## ")) break;
  }
  return rows.slice(2);
}

const BOOKS = "Books ($149, 30-min spot check)";
const CHECKED = "Books checked ($249, 60 min at $40.23/h)";
const PRACTICE = "Practice client file ($25, practice checks)";

describe("the printed report", () => {
  it("has the table of the three assumptions together: three plans at 400 and 800 transactions, with the hand-worked figures", () => {
    // Worked by hand in whatif.test.ts, group 4, and rounded to cents here:
    //   plan, transactions, the model's figure, grown minutes add, 5% of months redone, onboarding a month, what is left
    //   Books          400: 110.8665, 0,     1.228125, 4.06,  105.578375      800: 199.3415, 20.30, 2.424375, 4.06,  172.557125
    //   Books checked  400: 174.9165, 0,     2.630625, 4.06,  168.225875      800: 263.3915, 48.35, 5.229375, 4.06,  205.752125
    //   Practice file  400: 14.9325,  0,     0.314625, 1.015, 13.602875       800: 103.4075, 2.03,  0.597375, 1.015, 99.765125
    // A practice file's onboarding is 30 minutes: 12.18 over 12 months is $1.015 a month, printed to a tenth of a cent.
    expect(table("## With the three assumptions (Claude's picks, 10 December 2026; guesses)")).toEqual([
      [BOOKS, "400", "$110.87", "$0.00", "$1.23", "$4.06", "$105.58"],
      [BOOKS, "800", "$199.34", "$20.30", "$2.42", "$4.06", "$172.56"],
      [CHECKED, "400", "$174.92", "$0.00", "$2.63", "$4.06", "$168.23"],
      [CHECKED, "800", "$263.39", "$48.35", "$5.23", "$4.06", "$205.75"],
      [PRACTICE, "400", "$14.93", "$0.00", "$0.31", "$1.015", "$13.60"],
      [PRACTICE, "800", "$103.41", "$2.03", "$0.60", "$1.015", "$99.77"],
    ]);
  });

  it("says what the options not chosen would leave: 10% of months redone, onboarding in the first month, minutes held flat", () => {
    // Worked by hand in whatif.test.ts, group 4, for Books, Books checked and a practice file in that order:
    //   10% redone, at 400:           104.35025,  165.59525,  13.28825
    //   onboarding in month one, 400: 60.918375,  123.565875, 2.437875
    //   minutes held flat, at 800:    193.872125, 256.519625, 101.896625
    const line = LINES.find((l) => l.startsWith("The options not chosen")) ?? "the report has no line that starts with: The options not chosen";
    expect(line).toContain("10% of months redone would leave $104.35, $165.60, $13.29 at 400 transactions");
    expect(line).toContain("all the onboarding counted in the first month would leave $60.92, $123.57, $2.44 in that month at 400");
    expect(line).toContain("minutes held flat at any volume, as the model has them, would leave $193.87, $256.52, $101.90 at 800");
  });

  it("halves and doubles each token price for the three chosen plans: input tokens swing $2.65, output tokens $1.61", () => {
    // One month at 400 lines on Sonnet 5.5 ($2 in, $10 out per million tokens, x 1.25 for retries) costs 4.2625:
    //   tokens in   categorize 400 x 1,653.5 x 2 / 1M x 1.25 = 1.6535; match 80 x 2,500 = 0.50; questions 20 x 2,000 = 0.10;
    //               receipts 60 x 1,800 = 0.27; close pack 20,000 = 0.05; cash notes 4 x 8,000 = 0.08; total 2.6535
    //   tokens out  categorize 400 x 199.3 x 10 / 1M x 1.25 = 0.9965; match 80 x 300 = 0.30; questions 20 x 300 = 0.075;
    //               receipts 60 x 200 = 0.15; close pack 3,000 = 0.0375; cash notes 4 x 1,000 = 0.05; total 1.609
    // Half the input price gives back 1.32675 and double takes 2.6535; half the output price gives back 0.8045 and double takes 1.609.
    //   Books 110.8665:         112.19325, 108.213;  111.671, 109.2575
    //   Books checked 174.9165: 176.24325, 172.263;  175.721, 173.3075
    //   Practice file 14.9325:  16.25925,  12.279;   15.737,  13.3235
    expect(table("## Model prices halved and doubled, the three chosen plans")).toEqual([
      [BOOKS, "claude-sonnet-5-5, input tokens", "2", "$112.19", "$108.21", "$2.65"],
      [BOOKS, "claude-sonnet-5-5, output tokens", "10", "$111.67", "$109.26", "$1.61"],
      [CHECKED, "claude-sonnet-5-5, input tokens", "2", "$176.24", "$172.26", "$2.65"],
      [CHECKED, "claude-sonnet-5-5, output tokens", "10", "$175.72", "$173.31", "$1.61"],
      [PRACTICE, "claude-sonnet-5-5, input tokens", "2", "$16.26", "$12.28", "$2.65"],
      [PRACTICE, "claude-sonnet-5-5, output tokens", "10", "$15.74", "$13.32", "$1.61"],
    ]);
  });

  it("prints 14 tables, and every row has as many cells as its header, so no cell holds a stray pipe", () => {
    let header = 0;
    let tables = 0;
    LINES.forEach((line, i) => {
      if (!line.startsWith("|")) {
        header = 0;
        return;
      }
      const cells = line.split("|").length - 2;
      if (header === 0) {
        header = cells;
        tables += 1;
      }
      expect(cells, `line ${i + 1} of the report: ${line}`).toBe(header);
    });
    expect(tables).toBe(14);
  });
});
