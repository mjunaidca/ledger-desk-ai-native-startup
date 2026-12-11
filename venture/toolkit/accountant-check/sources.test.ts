// The pages quote Ledger Desk's own documents. These tests, written by Claude on 10 December 2026 before the
// code, fail if a quote, a setting or an approved entry on a page differs from the file it comes from.
// The files are read only; neither page nor test ever changes them.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RULES, SETTINGS, CLIENT } from "./close.ts";
import { EXAMPLES, ACCOUNTS } from "./book.ts";

const RULEBOOK = readFileSync(new URL("../../docs/rulebook/LedgerDesk_Rulebook_v1.md", import.meta.url), "utf8");
const WORKED = readFileSync(new URL("../../docs/rulebook/worked-examples-v1.md", import.meta.url), "utf8");
const flat = (s: string) => s.replace(/\*\*/g, "").replace(/\s+/g, " ");

describe("Rulebook v1 quotes on the sign-off page", () => {
  it("each rule quote is in the rulebook, word for word", () => {
    const book = flat(RULEBOOK);
    for (const [id, rule] of Object.entries(RULES)) expect(book.includes(flat(rule.quote)), `${id} (${rule.ref})`).toBe(true);
  });

  it("each setting shows the rulebook's own name and default", () => {
    for (const [id, s] of Object.entries(SETTINGS)) {
      const row = RULEBOOK.split("\n").find((line) => line.startsWith(`| ${id} |`));
      expect(row, id).toBeTruthy();
      expect(row, id).toContain(s.name);
      expect(row, id).toContain(s.shown);
    }
  });

  it("the client is the made-up business of the worked examples", () => {
    expect(WORKED).toContain(CLIENT.name);
  });
});

describe("the worked examples on the booking page", () => {
  const rows = new Map(
    WORKED.split("\n")
      .filter((line) => /^\| \d+ \|/.test(line))
      .map((line) => {
        const cells = line.slice(2, -2).split(" | ");
        return [Number(cells[0]), cells] as const;
      }),
  );

  it("rule, event, entry and check are the approved text, unchanged", () => {
    expect(rows.size).toBe(20);
    for (const e of EXAMPLES) {
      const cells = rows.get(e.n);
      expect(cells, `example ${e.n}`).toBeTruthy();
      expect([e.rule, e.event, e.entry, e.check], `example ${e.n}`).toEqual(cells!.slice(1));
    }
  });

  it("every account name is the chart's own", () => {
    for (const [acct, name] of Object.entries(ACCOUNTS)) {
      if (!/^\d{5}$/.test(acct)) continue;
      const row = RULEBOOK.split("\n").find((line) => line.startsWith(`| ${acct} | `));
      expect(row, acct).toBeTruthy();
      expect(row!.slice(`| ${acct} | `.length).startsWith(name), `${acct} ${name}`).toBe(true);
    }
  });
});
