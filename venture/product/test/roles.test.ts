// Step 24 (founder's decision, 18 December 2026): roles are a list. One membership may hold several roles, such as
// owner and reviewer. Better Auth keeps them as one text value with commas ("owner,reviewer"); rolesOf in
// src/auth/roles.ts is the one function that reads a stored role value, and every check takes the list it gives.
// Written before the change, and seen failing first.
import { describe, expect, it } from "vitest";
import { CAN, FIRM_ROLES, hasRole, may, roleWords, rolesOf, yourRole } from "../src/auth/roles";
import { totalsOnly } from "../src/books/pay";
import { type FirmSeed, memoryStore } from "../src/dsor/store";

describe("rolesOf: the one reader of a stored role value", () => {
  it("reads Better Auth's text with commas", () => {
    expect(rolesOf("owner,reviewer")).toEqual(["owner", "reviewer"]);
  });
  it("trims spaces, and gives the same list whatever order the roles were written in", () => {
    expect(rolesOf(" reviewer , owner ")).toEqual(["owner", "reviewer"]);
    expect(rolesOf("reviewer,owner")).toEqual(rolesOf("owner,reviewer"));
  });
  it("reads a list, such as our own records keep", () => {
    expect(rolesOf(["owner", "reviewer"])).toEqual(["owner", "reviewer"]);
    expect(rolesOf(["reviewer", "owner"])).toEqual(["owner", "reviewer"]);
    expect(rolesOf("preparer")).toEqual(["preparer"]);
  });
  it("keeps each role once", () => {
    expect(rolesOf("reviewer,reviewer")).toEqual(["reviewer"]);
    expect(rolesOf(["owner", "reviewer", "owner"])).toEqual(["owner", "reviewer"]);
    expect(rolesOf("client,client")).toEqual(["client"]);
  });
  it("one part it does not know makes the whole value no role", () => {
    expect(rolesOf("owner,root")).toEqual([]);
    expect(rolesOf(["owner", "root"])).toEqual([]);
    expect(rolesOf("superuser")).toEqual([]);
    expect(rolesOf("Owner")).toEqual([]);
    expect(rolesOf(["owner,reviewer"])).toEqual([]);
  });
  it("a client's own owner holds no other role: combined, it is no role at all", () => {
    expect(rolesOf("client,reviewer")).toEqual([]);
    expect(rolesOf(["owner", "client"])).toEqual([]);
    expect(rolesOf("client")).toEqual(["client"]);
  });
  it("an empty value, an empty part or anything that is not text is no role", () => {
    for (const v of ["", "   ", ",", "owner,,reviewer", "owner,", [], [""], null, undefined, 42, { role: "owner" }, [1], ["owner", 3]]) {
      expect(rolesOf(v), JSON.stringify(v)).toEqual([]);
    }
  });
  it("always gives the role table's order", () => {
    expect(rolesOf("client")).toEqual(["client"]);
    expect(rolesOf("viewer,preparer,reviewer,admin,owner")).toEqual([...FIRM_ROLES].filter((r) => r !== "client"));
  });
});

describe("may: true when any of the person's roles may", () => {
  it("owner and reviewer: the reviewer approves and signs, the owner runs the firm", () => {
    const both = rolesOf("owner,reviewer");
    for (const action of ["start_month", "workflow_start", "approve", "sign", "resume_month", "change_role", "invite_member", "remove_member", "try_sample_client"] as const) {
      expect(may(both, action), action).toBe(true);
    }
    expect(may(["owner"], "approve")).toBe(false);
    expect(may(["owner"], "sign")).toBe(false);
    expect(may(["reviewer"], "change_role")).toBe(false);
  });
  it("no role may do anything", () => {
    for (const action of Object.keys(CAN) as Array<keyof typeof CAN>) {
      expect(may([], action), action).toBe(false);
      expect(may(null, action), action).toBe(false);
      expect(may(undefined, action), action).toBe(false);
      expect(may(rolesOf("client,reviewer"), action), action).toBe(false);
      expect(may(rolesOf("owner,root"), action), action).toBe(false);
    }
  });
  it("two staff roles together may what either may", () => {
    expect(may(rolesOf("reviewer,admin"), "month_status")).toBe(true);
    expect(may(["viewer", "preparer"], "draft_entry")).toBe(true);
    expect(may(["viewer"], "draft_entry")).toBe(false);
  });
});

describe("hasRole", () => {
  it("is true only for a role in the list", () => {
    expect(hasRole(["owner", "reviewer"], "reviewer")).toBe(true);
    expect(hasRole(["owner"], "reviewer")).toBe(false);
    expect(hasRole([], "owner")).toBe(false);
    expect(hasRole(null, "owner")).toBe(false);
    expect(hasRole(undefined, "owner")).toBe(false);
  });
});

describe("roleWords: the roles as a person would say them", () => {
  it("joins them with commas and a last 'and', in the role table's order", () => {
    expect(roleWords(["owner", "reviewer"])).toBe("owner and reviewer");
    expect(roleWords(["reviewer", "owner"])).toBe("owner and reviewer");
    expect(roleWords(["preparer"])).toBe("preparer");
    expect(roleWords(["owner", "admin", "reviewer"])).toBe("owner, admin and reviewer");
    expect(roleWords([])).toBe("no role");
  });
});

describe("yourRole: what the person's roles do not do, of the two acts people ask about most", () => {
  it("says nothing for someone who both starts months and approves", () => {
    expect(yourRole(["owner", "reviewer"])).toBeNull();
    expect(yourRole(["reviewer"])).toBeNull();
  });
  it("names all of the person's roles", () => {
    expect(yourRole(["owner"])).toBe("As an owner you do not start months: a preparer or reviewer does. You do not approve or sign: a reviewer does.");
    expect(yourRole(["owner", "admin"])).toBe("As an owner and admin you do not start months: a preparer or reviewer does. You do not approve or sign: a reviewer does.");
    expect(yourRole(["preparer"])).toBe("As a preparer you do not approve or sign: a reviewer does.");
  });
  it("says nothing for no role", () => {
    expect(yourRole([])).toBeNull();
  });
});

describe("totalsOnly: only totals unless one of the person's roles sees more", () => {
  it("a viewer, a client or no role sees totals; a viewer who also prepares sees the lines", () => {
    expect(totalsOnly(["viewer"])).toBe(true);
    expect(totalsOnly(["client"])).toBe(true);
    expect(totalsOnly([])).toBe(true);
    expect(totalsOnly(undefined)).toBe(true);
    expect(totalsOnly(["reviewer"])).toBe(false);
    expect(totalsOnly(["viewer", "preparer"])).toBe(false);
  });
});

// The memory store, used by the Workers tests, holds the same rules as door_members' checks in the database.
describe("the memory store refuses what door_members refuses", () => {
  const firm = (members: FirmSeed["members"]) => ({ firmId: "firm-roles", exceptionLimit: "1000.00", members, clients: [], assignments: [] });
  it("no role, a client with another role, or an AI that is more than a preparer", async () => {
    const store = memoryStore();
    await expect(store.seed(firm([{ userId: "u-none", roles: [], kind: "human" }]))).rejects.toThrow(/roles are not a list/);
    await expect(store.seed(firm([{ userId: "u-c", roles: ["client", "reviewer"], kind: "human" }]))).rejects.toThrow(/roles are not a list/);
    await expect(store.seed(firm([{ userId: "ai-1", roles: ["preparer", "reviewer"], kind: "ai" }]))).rejects.toThrow(/the AI/);
    await expect(store.seed(firm([{ userId: "ai-1", roles: ["reviewer"], kind: "ai" }]))).rejects.toThrow(/the AI/);
  });
  it("several roles are kept, and read back in the role table's order", async () => {
    const store = memoryStore();
    await store.seed(firm([{ userId: "u-or", roles: ["reviewer", "owner"], kind: "human" }, { userId: "ai-1", roles: ["preparer"], kind: "ai" }]));
    expect(await store.member("firm-roles", "u-or")).toEqual({ roles: ["owner", "reviewer"], kind: "human" });
    expect(await store.member("firm-roles", "ai-1")).toEqual({ roles: ["preparer"], kind: "ai" });
  });
});
