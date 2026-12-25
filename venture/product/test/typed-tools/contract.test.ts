// Step 44: what holds for every typed tool, whichever the founder picks first. The two tools here are made up for the test.
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import contractSource from "../../src/typed-tools/contract.ts?raw";
import { runTyped, TYPED_TOOLS, type TypedTool } from "../../src/typed-tools/contract";

const double: TypedTool<{ n: number }, { twice: number }> = { name: "double", version: 1, input: z.strictObject({ n: z.number().int() }), output: z.strictObject({ twice: z.number() }), run: ({ n }) => (n > 100 ? null : { twice: n * 2 }) };
const sources = (import.meta as unknown as { glob(p: string, o: object): unknown }).glob("../../src/typed-tools/*.ts", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

describe("a typed tool", () => {
  it("answers in its own shape, and the same input always gets the same answer", () => {
    expect(runTyped(double, { n: 4 })).toEqual({ ok: true, value: { twice: 8 } });
    expect(runTyped(double, { n: 4 })).toEqual(runTyped(double, { n: 4 }));
  });
  it("says \"not mine\" for what it was not written for, so the model does it as before", () => expect(runTyped(double, { n: 101 })).toEqual({ ok: false, why: "not mine" }));
  it("refuses an input of another shape before it runs", () => {
    const run = vi.fn(double.run);
    expect(runTyped({ ...double, run }, { n: "4" })).toEqual({ ok: false, why: "bad input" });
    expect(runTyped({ ...double, run }, { n: 4, firmId: "someone-else" })).toEqual({ ok: false, why: "bad input" });
    expect(run).not.toHaveBeenCalled();
  });
  it("one that throws, answers in another shape or waits for something else has not answered", () => {
    expect(runTyped({ ...double, run: () => { throw new Error("x"); } }, { n: 1 })).toEqual({ ok: false, why: "bad output" });
    expect(runTyped({ ...double, run: () => ({ twice: "2" }) as never }, { n: 1 })).toEqual({ ok: false, why: "bad output" });
    expect(runTyped({ ...double, run: (async () => ({ twice: 2 })) as never }, { n: 1 })).toEqual({ ok: false, why: "bad output" });
  });
  it("calls no model and nothing outside: no file of theirs imports or names one", () => {
    expect(Object.keys(sources).length).toBeGreaterThan(0);
    for (const [file, code] of Object.entries(sources)) {
      const plain = code.replace(/\/\/.*$/gm, "");
      for (const m of plain.matchAll(/from\s+"([^"]+)"/g)) expect(m[1], file).toMatch(/^(zod|\.\/[a-z0-9-]+)$/);
      expect(plain, file).not.toMatch(/\bfetch\b|\bimport\s*\(|\benv\b|\bprocess\b|\bglobalThis\b|Math\.random|Date\.now|new Date\(\)/);
    }
    expect(contractSource).toContain("TYPED_TOOLS");
  });
  it("none is in use until its comparison with the AI alone is done and the founder has said yes to it", () => expect(TYPED_TOOLS).toEqual([]));
});

// Assumed by Claude:
// - None.
