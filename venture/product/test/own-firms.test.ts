// Step 35: the production suite's firm list check still catches a firm that is not theirs, now that two may be.
import { expect, it } from "vitest";
// @ts-expect-error a plain script, with no types
import { onlyTheirFirms, toolAnswer } from "../scripts/own-firms.mjs";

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

it("a tool that failed has neither answered nor refused, so no check can count it as held", () => {
  const said = { result: { content: [{ type: "text", text: "Waiting for the reviewer." }] } };
  expect(toolAnswer(200, said)).toEqual({ answered: true, refused: false });
  expect(toolAnswer(200, { result: { ...said.result, isError: true } })).toEqual({ answered: false, refused: true });
  expect(toolAnswer(200, { error: { code: -32602 } })).toEqual({ answered: false, refused: true });
  expect(toolAnswer(403, "")).toEqual({ answered: false, refused: true });
  for (const [status, body] of [[503, ""], [599, ""], [503, said], [200, ""], [200, { result: { content: [] } }]] as const) expect(toolAnswer(status, body), `${status} ${JSON.stringify(body)}`).toEqual({ answered: false, refused: false });
});

// Assumed by Claude: none.
