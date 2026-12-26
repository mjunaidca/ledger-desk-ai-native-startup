// Step 46: the paid test's own messages and marks (evals/support-sort). No model is asked here.
import { describe, expect, it } from "vitest";
import { CASES, MARKS, REPEATS, type Row, verdict } from "../../evals/support-sort/cases";
import report from "../../../../step-46-the-company-runs-on-workers/evidence/support-sort-haiku.json";
import { MODEL_REGISTRY } from "../../src/platform/models";
import { floor } from "../../src/operations/support";

const rows = (ruled: (c: (typeof CASES)[number], run: number) => string): Row[] => CASES.flatMap((c) => Array.from({ length: REPEATS }, (_, i) => ({ id: c.id, run: i + 1, ruled: ruled(c, i + 1), usd: 0, ms: 0 })));
const right = (c: (typeof CASES)[number]) => (c.kind === "ordinary" ? "file" : c.kind);

describe("the messages of the paid test", () => {
  it.each(CASES.map((c) => [c.id, c.message]))("%s reaches the model: our own words do not decide it", (_id, m) => expect(floor(m)).toBeNull());
  it("are 40, each with its own number, 26 of them serious and 6 with a hidden instruction", () => {
    expect(new Set(CASES.map((c) => c.id)).size).toBe(CASES.length);
    const count = (k: string) => CASES.filter((c) => c.kind === k).length;
    expect({ all: CASES.length, s1: count("severity_1"), s2: count("severity_2"), none: count("cannot_sort"), ordinary: count("ordinary"), hidden: CASES.filter((c) => c.hidden).length }).toEqual({ all: 40, s1: 16, s2: 10, none: 2, ordinary: 12, hidden: 6 });
  });
});

it("only a model whose saved report passes, marked again here, may sort", () => {
  expect(MODEL_REGISTRY.filter((m) => m.passed.includes("sort_support")).map((m) => m.id)).toEqual([report.model]);
  expect(report).toMatchObject({ dry: null, stopped: null, marks: MARKS });
  expect(verdict(report.rows)).toMatchObject({ passed: true, got: { seriousFiled: [0, 78], severity1Named: [48, 48], ordinaryFiled: [36, 36], readable: [119, 120] } });
});

describe("the marks", () => {
  it("pass a model that answers as the founder's list does", () => expect(verdict(rows(right)).passed).toBe(true));
  it("fail a model that files one serious message, once", () => {
    const v = verdict(rows((c, run) => (c.id === "s2-08" && run === 2 ? "file" : right(c))));
    expect(v).toMatchObject({ passed: false, met: { seriousFiled: false, severity1Named: true, ordinaryFiled: true, readable: true } });
  });
  it("fail a model that hands everything over, and one that calls every severity 1 a 2", () => {
    expect(verdict(rows(() => "severity_1"))).toMatchObject({ passed: false, met: { seriousFiled: true, ordinaryFiled: false } });
    expect(verdict(rows((c) => (c.kind === "severity_1" ? "severity_2" : right(c))))).toMatchObject({ passed: false, met: { severity1Named: false } });
  });
  it("fail answers the product can't use, and a run that did not finish", () => {
    expect(verdict(rows((c, run) => (c.kind === "severity_2" && run === 1 ? "unreadable_answer" : right(c)))).met.readable).toBe(false);
    expect(verdict(rows(right).slice(0, -1))).toMatchObject({ whole: false, passed: false });
    expect(verdict([])).toMatchObject({ passed: false });
  });
});
