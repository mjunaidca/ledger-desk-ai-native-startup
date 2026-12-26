// The generated list of admitted rules must be exactly what the rulebook's build says today.
// This runs in Node because it reads the build file from disk. If it fails: npm run rules:sync.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { allRules, fromLock } from "../../scripts/sync-rules.mjs";

const lockUrl = decodeURIComponent(new URL("../../../ksor/build.lock.json", import.meta.url).pathname);
const generatedUrl = decodeURIComponent(new URL("../../src/rules/admitted.generated.ts", import.meta.url).pathname);

describe("src/rules/admitted.generated.ts", () => {
  it("is exactly what venture/ksor/build.lock.json gives", () => {
    expect(readFileSync(generatedUrl, "utf8")).toBe(fromLock(JSON.parse(readFileSync(lockUrl, "utf8"))));
  });

  it("leaves out a draft, a document not admitted and anything that is not a rule", () => {
    const text = fromLock({
      build_id: `sha256:${"a".repeat(64)}`, as_of: "2026-12-10T00:00:00.000Z", dirty: false, ksor_version: "0.0.0",
      documents: [
        { path: "rules/lr-c2-01-one.md", sha256: "1".repeat(64), status: "stable", admitted: ["public"] },
        { path: "rules/lr-c2-02-draft.md", sha256: "2".repeat(64), status: "draft", admitted: ["public"] },
        { path: "rules/lr-c2-03-not-admitted.md", sha256: "3".repeat(64), status: "stable", admitted: [] },
        { path: "about.md", sha256: "4".repeat(64), status: "stable", admitted: ["public"] },
      ],
    });
    expect(text).toContain('"C2.1"');
    for (const no of ['"C2.2"', '"C2.3"', "about.md"]) expect(text).not.toContain(no);
  });

  it("refuses a build in which two documents give the same rule number", () => {
    const twice = { build_id: `sha256:${"a".repeat(64)}`, as_of: "x", dirty: false, ksor_version: "0", documents: ["a", "b"].map((n) => ({ path: `rules/lr-c2-01-${n}.md`, sha256: "1".repeat(64), status: "stable", admitted: ["public"] })) };
    expect(() => fromLock(twice)).toThrow("C2.1");
  });
});

describe("src/rules/all-rules.generated.ts, which our own worker reads the rules from", () => {
  const ksor = (path: string) => readFileSync(decodeURIComponent(new URL(`../../../ksor/knowledge/${path}`, import.meta.url).pathname), "utf8");
  it("is exactly what the build and its documents give", () => {
    expect(readFileSync(decodeURIComponent(new URL("../../src/rules/all-rules.generated.ts", import.meta.url).pathname), "utf8")).toBe(allRules(JSON.parse(readFileSync(lockUrl, "utf8")), ksor));
  });
});
