// Checks on the dry run with made-up people (10 December 2026, by Claude). They read the live interview guide,
// so they fail if a question in the dry run is reworded in the guide, or a rule change moves one of the six scores.
import { describe, expect, it } from "vitest";
import { consentScript, FIRST_PART, liveLists, loadCases, mismatches, questionsNotInGuide, questionsOf, secondsAnAnswer } from "./dry-run.ts";
import { scoreO1, scoreO2, scoreO5, scoreP1, scoreP4, scoreP5 } from "./score.ts";

const cases = loadCases();
const owners = cases.people.filter((p) => p.kind === "owner");
const practices = cases.people.filter((p) => p.kind === "practice");

describe("the dry run is labelled for what it is", () => {
  it("says made-up, not an interview, and uses IDs that can't be tracker IDs", () => {
    expect(cases.label).toMatch(/made-up/);
    expect(cases.label).toMatch(/Not interviews/);
    for (const p of cases.people) expect(p.id).toMatch(/^DRY-[OP]-[ABC]$/);
  });
  it("has an ordinary, a missing and a mixed case on each side", () => {
    expect(owners.map((p) => p.case).sort()).toEqual(["missing", "mixed", "ordinary"]);
    expect(practices.map((p) => p.case).sort()).toEqual(["missing", "mixed", "ordinary"]);
  });
});

describe("every question asked is in the live list", () => {
  it("finds the two lists in section 7 of the guide", () => {
    const lists = liveLists();
    expect(lists.owners).toContain('"How many people are on the payroll right now?"');
    expect(lists.practices).toContain('"How many people work at your firm?"');
    expect(lists.owners).not.toContain('"How many people work at your firm?"');
  });
  it("asks nothing that is not word for word in that person's list", () => {
    expect(questionsNotInGuide(cases)).toEqual([]);
  });
  it("catches a reworded question", () => {
    const changed = structuredClone(cases);
    const block = changed.people[0]?.blocks[1];
    if (!block || !block.turns[0]) throw new Error("no first question");
    block.turns[0] = ["me", "How many staff do you have?"];
    expect(questionsNotInGuide(changed)).toEqual([{ id: "DRY-O-A", question: "How many staff do you have?" }]);
  });
  it("starts every conversation with the consent script, and the script is the one in consent.md", () => {
    for (const p of cases.people) {
      expect(p.blocks[0]?.q).toBe("consent");
      expect(p.blocks[0]?.script).toBe(true);
    }
    expect(consentScript("owner")).toContain("Is it OK if I take notes?");
    expect(consentScript("owner")).toContain("owners like you");
    expect(consentScript("practice")).toContain("practices like yours");
    expect(consentScript("owner")).not.toContain("Changed 7 December");
  });
  it("asks the consent script, the screen and every scored question first, in every conversation", () => {
    for (const p of cases.people) {
      const asked = p.blocks.map((b) => b.q);
      expect(asked.slice(0, FIRST_PART[p.kind].length), p.id).toEqual(FIRST_PART[p.kind]);
      expect(asked.at(-1)).toBe("close");
      expect(questionsOf(p).length).toBeGreaterThan(20);
    }
  });
  it("gives that order in the live guide too", () => {
    const lists = liveLists();
    expect(lists.owners).toContain("**The order on every call");
    expect(lists.practices).toContain("**The order on every call");
  });
  it("works out the seconds left for each answer from the call length, my own speech and the number of questions", () => {
    const blocks = [
      { q: "x", questions: 10, myWords: 0, theirWords: 0, both: 0, mine: 100 },
      { q: "y", questions: 30, myWords: 0, theirWords: 0, both: 0, mine: 80 },
    ];
    expect(secondsAnAnswer(blocks, 10)).toBe(10.5); // (600 - 180) / 40
    expect(secondsAnAnswer(blocks, 15)).toBe(18); // (900 - 180) / 40
  });
});

describe("the six records score as the case file says", () => {
  it("has no mismatch", () => {
    expect(mismatches(cases)).toEqual([]);
  });
  it("catches a record that no longer matches its expected score", () => {
    const changed = structuredClone(cases);
    const first = changed.people[0];
    if (!first || first.kind !== "owner") throw new Error("no first owner");
    first.record.gaps = [];
    expect(mismatches(changed).length).toBeGreaterThan(0);
  });
  it("gives no verdict from three people on either side", () => {
    const o = { people: owners.map((p) => p.record as never), closed: false };
    const pr = { people: practices.map((p) => p.record as never), closed: false };
    expect(scoreO1(o).verdict).toBe("not finished");
    expect(scoreO2(o).verdict).toBe("not finished");
    expect(scoreO5(o).verdict).toBe("not finished");
    expect(scoreP1(pr).verdict).toBe("not finished");
    expect(scoreP4(pr).verdict).toBe("not finished");
    expect(scoreP5(pr).verdict).toBe("not finished");
  });
});
