// Ties the worked cases in venture/docs/problem-record.md ("The same cases under the settled rules") to the tests in score.test.ts.
// Written by Claude on 10 December 2026; the pins were added the same day, after Codex's eighth review of step 9.
// At about 14:25 UTC that day three O1 rows changed and one was added, for the founder's pick on settled point 1. Claude
// read each of the four against its test and renewed its pin. The table has 38 rows.
//
// Two things are checked. Every case in that table must have a test whose name starts with the case's label, so a case
// added to the document without a test, or renamed in one place only, fails here. And every row is pinned: PINS holds a
// short fingerprint of the row's "What was heard" and "Result" cells, so a row that is changed in the document fails here
// until someone has read its test again and put the new pin in.
//
// What a pin can't do: it can't read the prose. It doesn't show that a test's numbers are the row's numbers. It shows that
// the row has not changed since the last time a person or an AI checked the two against each other and renewed the pin.
// When a pin fails: read the row, read the test named after it, make them agree, then copy the new pin from the failure.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const problem = readFileSync(join(here, "..", "..", "docs", "problem-record.md"), "utf8");
const tests = readFileSync(join(here, "score.test.ts"), "utf8");

interface Case {
  label: string;
  heard: string;
  result: string;
}

function workedCases(): Case[] {
  const start = problem.indexOf("### The same cases under the settled rules");
  if (start < 0) throw new Error("the table of worked cases was not found in problem-record.md");
  const rows: string[] = [];
  let inTable = false;
  for (const line of problem.slice(start).split("\n").slice(1)) {
    if (line.startsWith("|")) {
      inTable = true;
      rows.push(line);
    } else if (inTable) break; // the first table after the heading, and nothing after it
  }
  return rows.slice(2).map((r) => {
    const cells = r.split("|").map((c) => c.trim());
    return { label: cells[1] ?? "", heard: cells[2] ?? "", result: cells[3] ?? "" };
  });
}

export const pinOf = (c: Case): string => createHash("sha256").update(`${c.heard}\n${c.result}`).digest("hex").slice(0, 12);

/** One pin for each row, as the row stood when its test was last checked against it (10 December 2026, by Claude). */
const PINS: Record<string, string> = {
  "O1, everyone measured": "7707b78a38e1",
  "O1, one short": "86202962bf54",
  "O1, some left out": "ab2896466d82",
  "O1, one short with some left out": "41956b2257a5",
  "O1, fewer than 3 owners measured": "4b18ce1a4bb3",
  "O1, the guard applies": "6be0c4579cef",
  "O1, the guard and shortfalls of unknown cause": "0a23b28e5c46",
  "O1, one cost known and low": "16e001537052",
  "O1, three gaps, mixed": "9ccbe76568f8",
  "O1, two gaps meet and a third is unknown": "0f588f91ad70",
  "O1, a size the owner can't give": "fc6abfff07e3",
  "O1, part of a cost": "47194f0472f0",
  "O1, a card and a line for one shortfall": "30c2f73079cc",
  "O1, too few owners reached": "6355a2508386",
  "O1, more owners than places": "95673029b47c",
  "O2, some not measured": "48dfe46a36b9",
  "O2, too few": "ab24fb80f898",
  "O5, who counts": "969fb0b7a9fa",
  "P1, pass": "cf1062f0c350",
  "P1, a client with no date": "3ad99d8a3812",
  "P1, mostly no dates": "c551ce2878af",
  "P1, a month the practice can't give": "4612b5cc1174",
  "P1, the fee with 3 practices": "fd1cef34a22e",
  "P1, the fee with 2 practices": "373ae5b5c948",
  "P1, the fee and a practice beyond the places": "886e64b206f7",
  "P1, too few practices reached": "a3163401c374",
  "P1, more practices than places": "dda18853898c",
  "P4, exactly half": "3633baf7f557",
  "P4, an extra round with no answer that can be scored": "7a6a8a088c60",
  "P4, a tool that is too new": "e7a41bc6b0b0",
  "P4, an answer the practice can't give": "36046fba4ddb",
  "P4, the counts disagree": "98075571e32e",
  "P5, clear": "9fad44097891",
  "P5, a bar and a fixable reason": "34fb93ecdb83",
  "P5, never considered, with a bar": "395ab213aa18",
  "P5, never considered, bar not confirmed": "63303bed3166",
  "P5, one usable answer": "5798da1807d6",
  "P5, a short first round": "65de2875d516",
};

const testNames = [...tests.matchAll(/^\s*it\("([^"]+)"/gm)].map((m) => m[1] ?? "");

describe("the worked cases in problem-record.md and the tests", () => {
  const cases = workedCases();
  const labels = cases.map((c) => c.label);
  it("finds the table: 38 cases, each on O1, O2, O5, P1, P4 or P5", () => {
    expect(labels.length).toBe(38);
    for (const l of labels) expect(l).toMatch(/^(O1|O2|O5|P1|P4|P5), /);
    expect(new Set(labels).size).toBe(labels.length);
  });
  it("has a test named after every case", () => {
    const without = labels.filter((l) => !testNames.some((n) => n.startsWith(`${l}:`)));
    expect(without).toEqual([]);
  });
  it("has every row as it stood when its test was last checked against it", () => {
    const changed = cases.filter((c) => PINS[c.label] !== pinOf(c)).map((c) => `${c.label}: the row now pins as ${pinOf(c)}`);
    expect(changed).toEqual([]);
  });
  it("has no pin left over for a row that is gone", () => {
    expect(Object.keys(PINS).filter((l) => !labels.includes(l))).toEqual([]);
  });
});
