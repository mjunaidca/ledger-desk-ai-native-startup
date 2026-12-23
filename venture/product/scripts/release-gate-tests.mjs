// node --test scripts/release-gate-tests.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { APPS, NEEDED, notLooked, whyNot } from "./release-gate.mjs";
const run = (name, conclusion = "success", more = {}) => ({ name, conclusion, status: "completed", started_at: "2026-12-23T10:00:00Z", app: { slug: "github-actions" }, ...more });
const all = NEEDED.map((n) => run(n));
test("all passed: it may go", () => assert.deepEqual(whyNot(all), []));
test("a failed, missing, running, skipped or foreign check blocks", () => {
  for (const n of NEEDED) {
    const rest = all.filter((r) => r.name !== n);
    assert.equal(whyNot(rest).length, 1);
    assert.equal(whyNot([...rest, run(n, "failure")]).length, 1);
    assert.equal(whyNot([...rest, run(n, "skipped")]).length, 1);
    assert.equal(whyNot([...rest, run(n, null, { status: "in_progress" })]).length, 1);
    assert.equal(whyNot([...rest, run(n, "success", { app: { slug: "someone-else" } })]).length, 1);
  }
});
test("the newest run counts, both ways", () => {
  const later = { started_at: "2026-12-23T11:00:00Z" };
  assert.equal(whyNot([...all, run("connector eval", "failure", later)]).length, 1);
  assert.deepEqual(whyNot([run("connector eval", "failure"), ...all.filter((r) => r.name !== "connector eval"), run("connector eval", "success", later)]), []);
});
test("each app needs a passed look at these very screens", () => {
  const seen = Object.fromEntries(APPS.map((a) => [a, { screens: "s1", passed: true }]));
  assert.deepEqual(notLooked(seen, "s1"), []);
  assert.equal(notLooked(seen, "s2").length, 3);
  assert.equal(notLooked({ ...seen, ChatGPT: { screens: "s1", passed: false } }, "s1").length, 1);
  assert.equal(notLooked({}, "s1").length, 3);
});
test("changes nobody committed block", () => assert.equal(whyNot(all, { changed: true }).length, 1));
