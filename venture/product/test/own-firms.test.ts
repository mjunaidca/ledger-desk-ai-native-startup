// Step 35: the production suite's firm list check still catches a firm that is not theirs, now that two may be.
import { expect, it } from "vitest";
// @ts-expect-error a plain script, with no types
import { onlyTheirFirms } from "../scripts/own-firms.mjs";

const one = { id: "id-one", name: "Rehearsal Firm 1 (CA & CPA practice, AI-played)" };
const two = { id: "id-two", name: "Rehearsal Firm 2 (one-person practice, AI-played)" };
const test30 = { id: "id-30", name: "Made-up Deletion Test 30" };

it("allows their own firm, and the deletion test firm its own people made", () => {
  expect(onlyTheirFirms([one], one, two)).toBe(true);
  expect(onlyTheirFirms([test30, one], one, two)).toBe(true);
  expect(onlyTheirFirms([two], two, one)).toBe(true);
});

it("fails on any firm that is not theirs, whatever its name", () => {
  expect(onlyTheirFirms([one, two], one, two)).toBe(false);
  expect(onlyTheirFirms([one, { id: "id-two", name: "Made-up Deletion Test 30" }], one, two)).toBe(false);
  expect(onlyTheirFirms([one, { id: "id-x", name: "Someone else's firm" }], one, two)).toBe(false);
  expect(onlyTheirFirms([one, test30, { ...test30, id: "id-31" }], one, two)).toBe(false);
  expect(onlyTheirFirms([two, test30], two, one), "firm 2's person never made the deletion test firm").toBe(false);
  expect(onlyTheirFirms([test30], one, two), "their own firm is missing").toBe(false);
  expect(onlyTheirFirms({ error: "no" }, one, two)).toBe(false);
});

// Assumed by Claude: none.
