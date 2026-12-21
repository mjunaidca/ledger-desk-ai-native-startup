// Step 29: the platform policy's rules as tests (docs/platform-policy.md). Written before the code.
import { describe, expect, it } from "vitest";
import { authorize } from "../../src/platform/contract";
import { memoryControlPlane } from "../../src/platform/control-plane";
import { route, strictest } from "../../src/platform/router";
import type { Assignment, Place } from "../../src/platform/types";
import { MONTH_TOOLS, PERSON_TOOLS } from "../../src/tools/index";
import { CLOSE_V1, FIRM_A, FIRM_B, REGISTRY } from "./kit";

const ask = (id: string, place: Place = "chat") => ({ id, worker: "close", place, clientId: "client-1", month: "2026-11" });
const at = (place: Place): Assignment => ({ ...ask("a-1", place), firmId: FIRM_A, version: 1, correlationId: "c-1" });

describe("a worker's life", () => {
  it("takes work while active", () => {
    expect(memoryControlPlane([CLOSE_V1]).assign(FIRM_A, ask("a-1")).ok).toBe(true);
  });
  it("suspended, it takes no assignment", () => {
    const cp = memoryControlPlane([CLOSE_V1]);
    cp.setState(FIRM_A, "close", "suspended");
    expect(cp.assign(FIRM_A, ask("a-1")).ok).toBe(false);
  });
  it("suspended in one firm, it still works for another", () => {
    const cp = memoryControlPlane([CLOSE_V1]);
    cp.setState(FIRM_A, "close", "suspended");
    expect([cp.assign(FIRM_A, ask("a-1")).ok, cp.assign(FIRM_B, ask("a-1")).ok]).toEqual([false, true]);
  });
  it("paused only for months, its chats go on", () => {
    const cp = memoryControlPlane([CLOSE_V1]);
    cp.setState(FIRM_A, "close", "suspended", "month");
    expect([cp.assign(FIRM_A, ask("m-1", "month")).ok, cp.assign(FIRM_A, ask("c-1", "chat")).ok]).toEqual([false, true]);
  });
  it("suspended in the middle, work already given stops at its next action", () => {
    const cp = memoryControlPlane([CLOSE_V1]);
    const r = cp.assign(FIRM_A, ask("a-1"));
    if (!r.ok) throw new Error(r.reason);
    cp.setState(FIRM_A, "close", "suspended");
    expect(cp.mayRun(r.assignment, { firmId: FIRM_A }).allow).toBe(false);
  });
  it("retired is final", () => {
    const cp = memoryControlPlane([CLOSE_V1]);
    cp.setState(FIRM_A, "close", "retired");
    expect(cp.setState(FIRM_A, "close", "active").allow).toBe(false);
  });
});

describe("an assignment", () => {
  it("of firm A never runs on firm B's worker or memory", () => {
    const cp = memoryControlPlane([CLOSE_V1]);
    const r = cp.assign(FIRM_A, ask("a-1"));
    if (!r.ok) throw new Error(r.reason);
    expect(cp.mayRun(r.assignment, { firmId: FIRM_B }).allow).toBe(false);
  });
  it("sent twice is one assignment with one correlation ID", () => {
    const cp = memoryControlPlane([CLOSE_V1]);
    const [one, two] = [cp.assign(FIRM_A, ask("a-1")), cp.assign(FIRM_A, ask("a-1"))];
    if (!one.ok || !two.ok) throw new Error("not assigned");
    expect(two.assignment.correlationId).toBe(one.assignment.correlationId);
    expect(cp.assignments()).toHaveLength(1);
  });
  it("is charged to its own firm, worker and correlation ID, and to no other", () => {
    const cp = memoryControlPlane([CLOSE_V1]);
    const r = cp.assign(FIRM_A, ask("a-1"));
    if (!r.ok) throw new Error(r.reason);
    const own = { firmId: FIRM_A, worker: "close", correlationId: r.assignment.correlationId, model: "claude-sonnet", costMicros: "4000" };
    expect(cp.charge(r.assignment, own).allow).toBe(true);
    expect(cp.charge(r.assignment, { ...own, firmId: FIRM_B }).allow).toBe(false);
    expect(cp.charge(r.assignment, { ...own, worker: "another" }).allow).toBe(false);
    expect(cp.charge(r.assignment, { ...own, correlationId: "another" }).allow).toBe(false);
    expect(cp.charges()).toEqual([own]);
  });
});

describe("the role contract", () => {
  it("allows every tool on the list of the place it works in", () => {
    for (const t of PERSON_TOOLS) expect(authorize(at("chat"), CLOSE_V1, { kind: "tool", name: t.name }).allow, t.name).toBe(true);
    for (const t of MONTH_TOOLS) expect(authorize(at("month"), CLOSE_V1, { kind: "tool", name: t.name }).allow, t.name).toBe(true);
  });
  it.each(["answer_question", "start_month", "ask_books", "sign_workpaper", "approval_links", "a_tool_nobody_wrote"])("alone in a month, refuses %s", (name) => {
    expect(authorize(at("month"), CLOSE_V1, { kind: "tool", name }).allow).toBe(false);
  });
  it.each(["reclassify_line", "sign_workpaper", "approval_links"])("in a chat, refuses %s", (name) => {
    expect(authorize(at("chat"), CLOSE_V1, { kind: "tool", name }).allow).toBe(false);
  });
  it("starts a month from a chat, never from inside a month", () => {
    const start = { kind: "process", name: "monthly-close" } as const;
    expect([authorize(at("chat"), CLOSE_V1, start).allow, authorize(at("month"), CLOSE_V1, start).allow]).toEqual([true, false]);
  });
  it("alone in a month, refuses any other client or month", () => {
    const open = { kind: "tool", name: "open_document" } as const;
    expect(authorize(at("month"), CLOSE_V1, { ...open, clientId: "client-2", month: "2026-11" }).allow).toBe(false);
    expect(authorize(at("month"), CLOSE_V1, { ...open, clientId: "client-1", month: "2026-12" }).allow).toBe(false);
  });
});

describe("the model router", () => {
  const go = (over: Partial<Parameters<typeof route>[0]> = {}) => route({ activity: "categorize_bank_line", dataClass: "customer-financial", tokens: 3_000, ...over }, REGISTRY);
  it("picks the cheapest model that may see the data and passed the tests, then the next one", () => {
    expect(go()).toEqual({ kind: "route", models: ["open-tested", "claude-sonnet"] });
  });
  it.each(["customer-financial", "personal"] as const)("never sends %s data to a company we did not allow, even as the last fallback", (dataClass) => {
    const r = go({ dataClass, down: ["open-tested"] });
    expect(r).toEqual({ kind: "route", models: ["claude-sonnet"] });
  });
  it("waits when every allowed model is down", () => {
    expect(go({ down: ["open-tested", "claude-sonnet"] }).kind).toBe("wait");
  });
  it("waits rather than use an allowed model that has not passed this job's tests", () => {
    expect(go({ activity: "prepare_month", down: ["claude-sonnet"] }).kind).toBe("wait");
  });
  it("skips a model the request does not fit in", () => {
    expect(go({ tokens: 100_000 })).toEqual({ kind: "route", models: ["claude-sonnet"] });
  });
  it("gives mixed data the strictest stamp, and data with no stamp counts as personal", () => {
    expect(strictest(["public", "customer-financial"])).toBe("customer-financial");
    expect(strictest(["customer-financial", "personal", "public"])).toBe("personal");
    expect(strictest(["public", undefined])).toBe("personal");
    expect(strictest([])).toBe("personal");
  });
});

// Assumed by Claude:
// - These check the rules in memory. The same rules on the real worker, coordinator and Postgres get their own tests in the build.
// - Tokens stand for the whole request, so a model with a smaller limit is skipped rather than the evidence cut.
