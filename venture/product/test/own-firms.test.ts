// Step 35: the production suite's firm list check still catches a firm that is not theirs, now that two may be.
import { expect, it } from "vitest";
// @ts-expect-error a plain script, with no types
import { monthAnswer, onlyTheirFirms, toolAnswer } from "../scripts/own-firms.mjs";
import { briefOrNull, memoryCaseFile } from "../src/ssor/case-file";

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

// Codex, 26 December 2026: "holds nothing of the other firm" passed on an empty answer, because nothing had to be there.
it("a month counts only when the answer names their own firm, client and month", async () => {
  const mine = { firmId: "id-one", clientId: "mock_sample", month: "2026-11" };
  const caseFile = memoryCaseFile();
  for (const firmId of ["id-one", "id-two"]) await caseFile.openMatter({ ...mine, firmId }, "2026-12-26T00:00:00.000Z");
  // What the page really sends (src/api/v1.ts): the month's brief, as JSON.
  const page = async (key: typeof mine) => JSON.stringify(await briefOrNull(caseFile, key));
  expect(monthAnswer({ status: 200, body: await page(mine) }, mine)).toEqual({ theirs: true, refused: false });
  expect(monthAnswer({ status: 403, body: '{"error":"You are not assigned to this client."}' }, mine)).toEqual({ theirs: false, refused: true });
  const nothing = { theirs: false, refused: false };
  expect(monthAnswer({ status: 200, body: await page({ ...mine, firmId: "id-two" }) }, mine), "the other firm's month").toEqual(nothing);
  for (const body of ["", "{}", "null", "[]", "<html></html>", '{"error":"Something went wrong."}', '{"matter":{}}', '{"matter":{"state":"finished"}}']) expect(monthAnswer({ status: 200, body }, mine), `200 ${body}`).toEqual(nothing);
  for (const [status, body] of [[404, '{"error":"This month has not started."}'], [500, '{"error":"no"}'], [599, ""], [403, ""], [401, '{"error":"Sign in."}']] as const) expect(monthAnswer({ status, body }, mine), `${status} ${body}`).toEqual(nothing);
  expect(monthAnswer({ status: 500, body: await page(mine) }, mine), "a server error with a month in it").toEqual(nothing);
  expect(monthAnswer({ status: 200, body: await page(mine) }, { ...mine, month: "2026-10" }), "another month").toEqual(nothing);
  expect(monthAnswer({ status: 200, body: await page(mine) }, { ...mine, clientId: "copperleaf" }), "another client").toEqual(nothing);
});

// Assumed by Claude: none.
