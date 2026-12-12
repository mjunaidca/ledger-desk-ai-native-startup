// The rules the door admits come from the rulebook's own build (venture/ksor/build.lock.json),
// through a generated file. Nothing here hands the door a list of its own.
// Three choices behind this were made by Claude on the founder's instruction to get on with it
// (decision log, 12 December 2026): the version is the build's ID; a numbered sub-rule is admitted
// when its document is; which rules may ride in a batch is not in the rulebook yet.
import { describe, expect, it } from "vitest";
import { createDoor } from "../src/dsor/door";
import { memoryStore } from "../src/dsor/store";
import { BUILD } from "../src/rules/admitted.generated";
import { admittedRules, documentOf } from "../src/rules/admitted";
import { AI, CLIENT_1, FIRM_A, FIRM_B, firmSeed, LINK_SECRET, NOW, booksSeed, routineEntry } from "./kit";
import { fakeAdapter } from "../src/dsor/adapters";

async function door() {
  const store = memoryStore();
  await store.seed(firmSeed(FIRM_A));
  await store.seed(firmSeed(FIRM_B));
  const fake = fakeAdapter([booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 })]);
  return { store, door: createDoor({ store, adapterFor: () => fake, rules: admittedRules(), linkSecret: LINK_SECRET, now: () => NOW }) };
}
const entry = (ruleId: string, rulebookVersion = admittedRules().version) => routineEntry({ ruleId, rulebookVersion });

describe("the admitted rules come from the rulebook's build", () => {
  it("the version the door checks is the build's own ID", () => {
    expect(admittedRules().version).toBe(BUILD.buildId);
    expect(BUILD.buildId).toMatch(/^sha256:[0-9a-f]{64}$/);
  });

  it("every admitted rule is a document the build marks stable and admitted, with its fingerprint", () => {
    expect(BUILD.documents.length).toBeGreaterThan(100);
    for (const d of BUILD.documents) {
      expect(d.path).toMatch(/^rules\/lr-/);
      expect(d.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(admittedRules().admitted.has(d.id)).toBe(true);
    }
    expect(admittedRules().admitted.size).toBe(BUILD.documents.length);
  });

  it("a numbered sub-rule belongs to its document", () => {
    expect(documentOf("D2.1.2")).toBe("D2.1");
    expect(documentOf("D3.16")).toBe("D3.16");
    expect(documentOf("A4.4.4")).toBe("A4.4");
  });

  it("an entry citing a rule in the build is accepted, and its decision records the rule and the build", async () => {
    const w = await door();
    const r = await w.door.propose(AI, { entry: entry("C2.1"), idempotencyKey: "rules-1" });
    expect(r.ok).toBe(true);
    const d = (await w.store.decisions()).at(-1);
    expect(d?.ruleIds).toEqual(["C2.1"]);
    expect(d?.rulebookVersion).toBe(BUILD.buildId);
  });

  it("an entry citing a sub-rule of an admitted document is accepted", async () => {
    const w = await door();
    expect((await w.door.propose(AI, { entry: entry("D2.1.1"), idempotencyKey: "rules-2" })).ok).toBe(true);
  });

  it("an entry citing a rule that is not in the build is refused, and so is a sub-rule of one", async () => {
    const w = await door();
    for (const [i, ruleId] of ["Z9.9", "Z9.9.1", "D3.99", "about", "C2"].entries()) {
      const r = await w.door.propose(AI, { entry: entry(ruleId), idempotencyKey: `rules-3-${i}` });
      expect([ruleId, r.ok]).toEqual([ruleId, false]);
      if (!r.ok) expect(r.code).toBe("POLICY_DENIED");
    }
    expect(await w.store.proposals()).toHaveLength(0);
  });

  it("an entry citing another build of the rulebook is refused", async () => {
    const w = await door();
    for (const [i, v] of ["1.0.0", `sha256:${"0".repeat(64)}`, ""].entries()) {
      const r = await w.door.propose(AI, { entry: entry("C2.1", v), idempotencyKey: `rules-4-${i}` });
      expect([v, r.ok]).toEqual([v, false]);
    }
  });

  it("only admitted rules may ride in a batch, and a reclassification never does", async () => {
    const rules = admittedRules();
    for (const id of rules.batchEligible) expect(rules.admitted.has(documentOf(id))).toBe(true);
    expect(rules.batchEligible.has("D3.16")).toBe(false);
    const w = await door();
    const r = await w.door.propose(AI, { entry: entry("D3.17"), idempotencyKey: "rules-5" });
    expect(r.ok && r.value.lane).toBe("exception");
  });
});
