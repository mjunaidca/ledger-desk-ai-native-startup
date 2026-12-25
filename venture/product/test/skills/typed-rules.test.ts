// What a person has typed on the skills page and not saved yet (web/src/lib/typed-rules.ts). Written before the code.
// It belongs to the person and the firm it was typed for, and an old tick box is never mistaken for a new choice.
import { describe, expect, it } from "vitest";
import { FIRM_ROLES, type FirmRole } from "../../src/auth/roles";
import { choose, connecting, type Drafts, EMPTY, readAgain, saved, typedFor, typing } from "../../web/src/lib/typed-rules";

const A = { userId: "u-1", firmId: "firm-a" };
const B = { userId: "u-1", firmId: "firm-b" };
const ALL = [...FIRM_ROLES];

describe("the rules being typed", () => {
  const drafts = typing(typing({}, A, { words: "Fuel is always the van." }), A, { client: "client-1" });
  it("in one firm are not there in another, and neither is the client they are about", () => {
    expect(typedFor(drafts, B)).toEqual(EMPTY);
  });
  it("are still there when the person comes back to the first firm", () => {
    const both = typing(drafts, B, { words: "Other rules." });
    expect(typedFor(both, A)).toMatchObject({ words: "Fuel is always the van.", client: "client-1" });
    expect(typedFor(both, B)).toMatchObject({ words: "Other rules.", client: null });
  });
  it("are not shown to another person who signs in on the same page", () => {
    expect(typedFor(drafts, { ...A, userId: "u-2" })).toEqual(EMPTY);
  });
  it("are emptied when saved, only in the firm they were saved in, and the client stays chosen", () => {
    const after = saved(typing(drafts, B, { words: "Other rules." }), A, "words", "Fuel is always the van.");
    expect(typedFor(after, A)).toMatchObject({ words: "", client: "client-1" });
    expect(typedFor(after, B).words).toBe("Other rules.");
  });
  it("typed while the save was on its way are kept", () => {
    const more = typing(drafts, A, { words: "Fuel is always the van. Lunch is not." });
    expect(typedFor(saved(more, A, "words", "Fuel is always the van."), A).words).toBe("Fuel is always the van. Lunch is not.");
  });
});

describe("who may connect", () => {
  const NARROW: FirmRole[] = ["reviewer"];
  const toggled = (role: FirmRole, now: FirmRole[] | null, was: Drafts = {}) => choose(was, A, role, now);
  it("boxes nobody touched show what is saved now, and there is nothing to save", () => {
    expect(connecting(EMPTY, null)).toEqual({ roles: ALL, changed: false, overtaken: false });
    expect(connecting(EMPTY, NARROW)).toEqual({ roles: NARROW, changed: false, overtaken: false });
  });
  it("a choice stays while what is saved stays the same, and can be saved", () => {
    const t = typedFor(toggled("viewer", null), A);
    expect(connecting(t, null)).toEqual({ roles: ALL.filter((r) => r !== "viewer"), changed: true, overtaken: false });
    // "Not chosen yet" and "everyone, chosen" allow the same people.
    expect(connecting(t, ALL).changed).toBe(true);
  });
  it("a choice begun on an old rule is dropped when another tab saved a new one, and the page says so", () => {
    const t = typedFor(toggled("viewer", null), A);
    expect(connecting(t, NARROW)).toEqual({ roles: NARROW, changed: false, overtaken: true });
  });
  it("a dropped choice stays dropped, and said, also when the old rule is saved again (Codex)", () => {
    const d = readAgain(readAgain(toggled("viewer", null), A, NARROW), A, null);
    expect(connecting(typedFor(d, A), null)).toEqual({ roles: ALL, changed: false, overtaken: true });
    expect(connecting(typedFor(toggled("viewer", null, d), A), null)).toMatchObject({ changed: true, overtaken: false });
  });
  it("reading the page again while the rule is the same keeps the choice", () => {
    const d = toggled("viewer", null);
    expect(readAgain(d, A, null)).toBe(d);
    expect(readAgain({}, A, NARROW)).toEqual({});
  });
  it("the next choice then begins from the new rule", () => {
    const again = typedFor(toggled("preparer", NARROW, toggled("viewer", null)), A);
    expect(connecting(again, NARROW)).toEqual({ roles: ["preparer", "reviewer"].sort((a, b) => ALL.indexOf(a as FirmRole) - ALL.indexOf(b as FirmRole)), changed: true, overtaken: false });
  });
  it("a box pressed twice is no change", () => {
    const back = typedFor(toggled("viewer", null, toggled("viewer", null)), A);
    expect(connecting(back, null).changed).toBe(false);
    expect(connecting(back, NARROW)).toEqual({ roles: NARROW, changed: false, overtaken: false });
  });
  it("once saved, the boxes show what is saved", () => {
    const after = typedFor(saved(toggled("viewer", null), A, "roles"), A);
    expect(connecting(after, NARROW)).toEqual({ roles: NARROW, changed: false, overtaken: false });
  });
  it("a choice made in one firm is not a choice in another", () => {
    expect(connecting(typedFor(toggled("viewer", null), B), NARROW)).toEqual({ roles: NARROW, changed: false, overtaken: false });
  });
});
