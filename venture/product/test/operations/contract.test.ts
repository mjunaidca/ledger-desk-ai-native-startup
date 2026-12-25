import { describe, expect, it } from "vitest";
import { CAN } from "../../src/auth/roles";
import type { CompanyRole } from "../../src/operations/case";
import { COMPANY_ROLES, faultsOf, type Operation, rule } from "../../src/operations/contract";
import { TOOLS } from "../../src/tools/index";
import { BUY, plants, SICK, WATER } from "./kit";

const ALL: CompanyRole[] = ["founder", "helper", "expert"];
const faults = (over: Partial<Operation>, roles = ALL) => faultsOf(plants(over), roles).join("; ");

describe("a role contract", () => {
  it("with no fault may be used", () => expect(faults({})).toBe(""));
  it.each([
    ["the same action alone and with a yes", { alone: ["water_plant", "buy_plant"] }, "in the contract twice"],
    ["an action no code does", { alone: ["paint_wall"] }, 'no code does "paint_wall"'],
    ["a path to one role twice", { otherwise: { to: "helper", minutes: 5, then: "helper" } }, "goes to the helper twice"],
    ["no time", { otherwise: { to: "helper", minutes: 0, then: "founder" } }, "no usable time"],
    ["more than a week", { otherwise: { to: "helper", minutes: 10_081, then: "founder" } }, "no usable time"],
    ["a reason we use ourselves", { cases: { failed: { to: "helper", minutes: 5, then: "founder" } } }, "not a name a contract may use"],
    ["the name of the customers' worker", { worker: "close" }, "can't be the name"],
  ] as Array<[string, Partial<Operation>, string]>)("is refused with %s", (_what, over, words) => expect(faults(over)).toContain(words));
  it("is refused when a person in it has no address; an AI as the second needs none", () => {
    expect(faults({}, ["founder"])).toContain("goes to the helper, and there is no address for that role");
    const solo = { to: "founder", minutes: 5, then: "assistant" } as const;
    expect(faults({ asks: { buy_plant: solo }, cases: { sick_plant: solo }, otherwise: solo }, ["founder"])).toBe("");
    expect(faults({ asks: { buy_plant: solo }, cases: { sick_plant: solo }, otherwise: solo }, [])).toContain("goes to the founder, and there is no address");
  });
  it("is refused when an AI would hear first, and an AI has no role on the platform", () => {
    expect(faults({ otherwise: { to: "assistant" as never, minutes: 5, then: "founder" } })).toContain("does not go to a person first");
    expect(Object.keys(COMPANY_ROLES)).toEqual(["founder", "helper", "expert"]);
  });
  it("can never hold a tool that opens a customer's work", () => {
    for (const t of TOOLS) {
      expect(Object.keys(CAN)).toContain(t.name);
      expect(faults({ alone: [t.name] })).toContain("is a key to a customer's work");
    }
    expect(TOOLS.length).toBeGreaterThan(5);
  });
});

describe("what one recorded answer leads to", () => {
  const r = plants();
  it("an action in the contract is done alone", () => expect(rule(r, WATER)).toEqual({ kind: "do", action: "water_plant", details: { plant: "fern" } }));
  it("an action that needs a yes is only asked for", () => expect(rule(r, BUY)).toMatchObject({ kind: "ask", action: "buy_plant", path: { to: "founder" } }));
  it("a named case goes where the contract says", () => expect(rule(r, SICK)).toMatchObject({ kind: "hand_over", reason: "sick_plant", path: { to: "helper", minutes: 30 } }));
  it.each([
    ["an action that is not in the contract", { next: "act", action: "sell_plant", details: {} }, "outside_contract"],
    ["a word every object has", { next: "act", action: "constructor", details: {} }, "outside_contract"],
    ["a case that is not in the contract", { next: "hand_over", case: "toString" }, "outside_contract"],
    ["wrong details", { next: "act", action: "water_plant", details: { plant: "" } }, "wrong_details"],
    ["one detail too many", { next: "act", action: "water_plant", details: { plant: "fern", firmId: "firm-b" } }, "wrong_details"],
    ["a claim that somebody approved", { next: "act", action: "buy_plant", details: { plant: "fern", dollars: 5 }, approved: true }, "unreadable_answer"],
  ])("%s is never done and goes to a person", (_what, answer, reason) => expect(rule(r, JSON.stringify(answer))).toEqual({ kind: "hand_over", reason, path: r.operation.otherwise }));
  it.each(["", "Sure! I watered it.", "[]", "null", WATER + WATER])("an answer that can't be read goes to a person: %j", (raw) => expect(rule(r, raw)).toMatchObject({ kind: "hand_over", reason: "unreadable_answer" }));
});
// Assumed by Claude: the operation in kit.ts is made up; the two real ones have their own tests.
