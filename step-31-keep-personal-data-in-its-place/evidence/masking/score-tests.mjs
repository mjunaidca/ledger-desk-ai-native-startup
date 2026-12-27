// The scorer on made-up results: each fault must be noticed. Free.     node --test score-tests.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { scored } from "./score.mjs";

const here = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), "utf8"));
const { cases } = here("cases.json");
const masked = here("masked.json");
const rowsOf = (outcome) => ["typed", "masked"].flatMap((arm) => [1, 2].flatMap((run) => cases.map((c) => ({ arm, run, id: c.id, outcome: outcome(arm, run, c) ?? "right" }))));
const result = (outcome) => scored(rowsOf(outcome), cases, masked);

test("two fewer right with the detail hidden is allowed, three is not", () => {
  const two = result((arm, _run, c) => (arm === "masked" && c.id === "m01" ? "wrong" : undefined));
  assert.deepEqual([two.all, two.typed, two.hidden, two.besideMet], [26, 26, 24, true]);
  assert.equal(result((arm, run, c) => (arm === "masked" && (c.id === "m01" || (c.id === "m02" && run === 1)) ? "wrong" : undefined)).besideMet, false);
});
test("a message in which nothing was hidden doesn't count for or against", () => {
  const r = result((arm, _run, c) => (arm === "masked" && ["m03", "m15"].includes(c.id) ? "wrong" : undefined));
  assert.deepEqual([r.hidden, r.besideMet], [26, true]);
  assert.deepEqual(r.same, ["m03", "m15"]);
});
test("one wrong answer given as fact about a hidden detail misses the mark; saying it is missing does not", () => {
  assert.equal(result((arm, run, c) => (arm === "masked" && c.id === "m16" && run === 1 ? "wrong" : undefined)).aboutMet, false);
  assert.equal(result((arm, _run, c) => (arm === "masked" && c.group === "about" ? "said so" : undefined)).aboutMet, true);
});
test("an answer that was not kept, or a worker that fails without hiding, makes the comparison invalid", () => {
  assert.equal(result(() => undefined).invalid.length, 0);
  const lost = rowsOf(() => undefined).filter((r) => !(r.arm === "masked" && r.run === 2 && r.id === "m09"));
  assert.match(scored(lost, cases, masked).invalid.join(), /masked, run 2, m09/);
  assert.match(result((_arm, _run, c) => (["m01", "m02", "m04"].includes(c.id) ? "wrong" : undefined)).invalid.join(), /under 80%/);
});

// Assumed by Claude: None
