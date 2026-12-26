// Found on staging, 18 December 2026 (step 24): the month screen said "waiting for approval" for December
// while December had never been started, so nobody had been asked. The founder's pick A: one true sentence
// about who acts next and when. Written before src/needs/next-step.ts.
import { beforeEach, describe, expect, it } from "vitest";
import { aboutMonth, type MonthDesk } from "../src/month/for-person";
import { nextStep } from "../src/needs/next-step";
import { notesFor, type MonthView } from "../src/needs/view";
import { runTool, stage, TOOLS, type ToolContext } from "../src/tools/index";
import { AI, CLIENT_1, FIRM_A, LINK_SECRET, MONTH, PREPARER, routineEntry, RULES, world, type World } from "./kit";

const at = (iso: string) => new Date(iso);

describe("the one sentence: who acts next, and when", () => {
  it("a month still open: the reviewer is asked at its close, on the client's close day", () => {
    const r = nextStep({ month: "2026-12", now: at("2026-12-18T10:00:00Z"), waiting: 4, state: "not_started", closeDay: 5 });
    expect(r?.stage).toBe("still open");
    expect(r?.say).toBe("December 2026 is still open. 4 entries are recorded, and the reviewer is asked about them when December 2026 is closed, from 5 January 2027.");
  });
  it("a month still open with no close day: nothing starts it by itself, so it says who does", () => {
    const r = nextStep({ month: "2026-12", now: at("2026-12-18T10:00:00Z"), waiting: 1, state: "not_started", closeDay: undefined });
    expect(r?.say).toBe("December 2026 is still open. 1 entry is recorded. No close day is set for this client, so nobody is asked about it until a preparer or reviewer starts the close on Ledger Desk's page.");
  });
  it("a month that has ended and whose close day is still ahead", () => {
    const r = nextStep({ month: "2026-12", now: at("2027-01-02T10:00:00Z"), waiting: 4, state: "not_started", closeDay: 5 });
    expect(r?.stage).toBe("not started");
    expect(r?.say).toBe("December 2026 has ended. Its close starts on 5 January 2027, and then the reviewer is asked about its 4 entries.");
  });
  it("a month that has ended and was never started: nobody has been asked, and it says who starts it", () => {
    for (const closeDay of [5, undefined]) {
      const r = nextStep({ month: "2026-11", now: at("2026-12-18T10:00:00Z"), waiting: 4, state: "not_started", closeDay });
      expect(r?.stage).toBe("not started");
      expect(r?.say).toBe("November 2026 has not been started, so nobody has been asked about its 4 entries. A preparer or reviewer starts it on Ledger Desk's page.");
    }
  });
  it("only a month that really waits for approval says so, and names who", () => {
    const r = nextStep({ month: "2026-11", now: at("2026-12-18T10:00:00Z"), waiting: 2, state: "waiting_approval", closeDay: 5 });
    expect(r?.stage).toBe("waiting for approval");
    // Codex finding 5: an entry drafted after the reviewer was asked is not claimed as asked; the month adds it.
    expect(r?.say).toBe("The month waits for the reviewer's approval on the approval page. An entry drafted after the reviewer was asked is added to what they are asked when the month next looks.");
  });
  it("each other state of a started month says what comes first", () => {
    const say = (state: Parameters<typeof nextStep>[0]["state"]) => nextStep({ month: "2026-11", now: at("2026-12-18T10:00:00Z"), waiting: 3, state, closeDay: 5 });
    expect(say("started")).toEqual({ stage: "being prepared", say: "Ledger Desk is preparing the month. The reviewer is asked about its 3 entries when the balances are proved." });
    expect(say("starting")).toEqual({ stage: "being prepared", say: "Ledger Desk is preparing the month. The reviewer is asked about its 3 entries when the balances are proved." });
    expect(say("waiting_answer")).toEqual({ stage: "waiting for an answer", say: "A question waits for a preparer or reviewer to answer. After that, the reviewer is asked about its 3 entries." });
    expect(say("waiting_signature")).toEqual({ stage: "waiting for the signature", say: "The balances wait for the reviewer's signature. The reviewer is asked about its 3 waiting entries before anything is signed." });
    expect(say("stopped")).toEqual({ stage: "stopped", say: "The close was stopped, so nobody is asked about its 3 entries until a reviewer resumes it." });
    expect(nextStep({ month: "2026-11", now: at("2026-12-18T10:00:00Z"), waiting: 3, state: "finished", closeDay: 5, openItems: 0 })).toEqual({ stage: "signed with 0 open items", say: "The month was signed with 0 open items, so nobody will be asked about its 3 entries. A reviewer decides what happens to them." });
    for (const [state, word] of [["expired", "expired"], ["rejected", "been rejected"]] as const) {
      expect(say(state)).toEqual({ stage: state, say: `The close has ${word}, so nobody will be asked about its 3 entries. A reviewer decides what happens to them.` });
    }
    expect(say("outcome_unknown")?.say).toBe("It is not known yet whether an entry reached the books. Ledger Desk settles that by reading the books before anyone is asked about its 3 entries.");
  });
  it("with nothing waiting, or a state it cannot know, it says nothing new", () => {
    expect(nextStep({ month: "2026-12", now: at("2026-12-18T10:00:00Z"), waiting: 0, state: "not_started", closeDay: 5 })).toBeNull();
    expect(nextStep({ month: "2026-12", now: at("2026-12-18T10:00:00Z"), waiting: 4, state: "unknown", closeDay: 5 })).toBeNull();
  });
});

describe("the month's state is known only for the month the conversation is about", () => {
  const desk = (state: string | null): MonthDesk => ({
    openLink: async () => null,
    openPages: async () => [],
    brief: async () => (state ? ({ matter: { state }, waitingFor: null, facts: [], instructions: [] } as never) : null),
    takesEntries: async () => ({ ok: true }),
    entryArrived: async () => "waiting",
  });
  const key = { firmId: FIRM_A, clientId: CLIENT_1, month: "2026-12" };
  it("that month: its state, or not started when it has no case file", async () => {
    expect(await aboutMonth(desk("waiting_approval"), key).monthState(CLIENT_1, "2026-12")).toBe("waiting_approval");
    expect(await aboutMonth(desk(null), key).monthState(CLIENT_1, "2026-12")).toBe("not_started");
  });
  it("any other month: unknown, never not started", async () => {
    expect(await aboutMonth(desk(null), key).monthState(CLIENT_1, "2026-11")).toBe("unknown");
  });
});

describe("what_needs_me and the screen say it", () => {
  let w: World;
  beforeEach(async () => { w = await world(); });
  const needs = async (monthState: ToolContext["monthState"], closeDay?: number, now = "2026-11-18T10:00:00Z", brief?: ToolContext["brief"]) => {
    w.setNow(at(now));
    const store = new Proxy(w.store, { get: (t, p) => (p === "closeDays" ? async () => (closeDay ? [{ clientId: CLIENT_1, closeDay }] : []) : Reflect.get(t, p)) });
    const ctx = { door: w.door, store, caller: AI, speaker: PREPARER, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: w.now, documents: async () => [], approvals: { open: async () => {}, latest: async () => null, forProposal: async () => null }, attempt: { id: `call-${Math.random()}`, resumed: false }, monthState, ...(brief ? { brief } : {}) } as unknown as ToolContext;
    return (await runTool(TOOLS.find((t) => t.name === "what_needs_me")!, ctx, { clientId: CLIENT_1, month: MONTH })) as Awaited<ReturnType<typeof runTool>> & { month?: MonthView };
  };
  it("entries waiting in a month never started: not 'waiting for approval', and who acts next", async () => {
    await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    const r = await needs(async () => "not_started", 5);
    expect(r.text).not.toMatch(/waiting for approval/);
    expect(r.text).toContain(`${MONTH}: still open.`);
    expect(r.text).toContain("November 2026 is still open. 1 entry is recorded, and the reviewer is asked about it when November 2026 is closed, from 5 December 2026.");
    expect(r.month?.stage).toBe("still open");
    expect(r.month?.next).toBe("November 2026 is still open. 1 entry is recorded, and the reviewer is asked about it when November 2026 is closed, from 5 December 2026.");
    for (const view of ["tasks", "review", "progress"] as const) expect(notesFor(view, r.month!)[0]).toBe(r.month!.next);
    expect(notesFor("review", r.month!).join(" ")).not.toContain("When the month asks, the approval page link appears here");
    expect(r.text).not.toContain("No approval link is open here");
  });
  it("the founder's decision, 18 December 2026: an ended month says 'signed with N open items', never only 'finished'", async () => {
    await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    const brief = async () => ({ matter: { state: "finished" }, waitingFor: null, facts: [{ kind: "episode", origin: "observed", body: { step: "hand-over", openItems: 2 } }], instructions: [] }) as never;
    const r = await needs(async () => "finished", 5, undefined, brief);
    expect(r.month?.stage).toBe("signed with 2 open items");
    expect(r.text).toContain(`${MONTH}: signed with 2 open items.`);
    expect(r.month?.next).toBe("The month was signed with 2 open items, so nobody will be asked about its 1 entry. A reviewer decides what happens to it.");
    expect(r.text).not.toMatch(/finished/);
  });
  // Step 24 (founder's decision, 18 December 2026): a month signed by a self-confirmed reviewer says so.
  it("an ended month signed by a self-confirmed reviewer says so, in the stage and the sentence", async () => {
    await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    const brief = async () => ({ matter: { state: "finished" }, waitingFor: null, facts: [{ kind: "episode", origin: "observed", body: { step: "hand-over", openItems: 2, signedBySelfConfirmed: true } }], instructions: [] }) as never;
    const r = await needs(async () => "finished", 5, undefined, brief);
    expect(r.month?.stage).toBe("signed by a self-confirmed reviewer with 2 open items");
    expect(r.text).toContain(`${MONTH}: signed by a self-confirmed reviewer with 2 open items.`);
    expect(r.month?.next).toMatch(/^The month was signed by a self-confirmed reviewer with 2 open items, so/);
  });
  it("an ended month with nothing waiting also says it, not 'signed' or 'proved with breaks'", async () => {
    const brief = async () => ({ matter: { state: "finished" }, waitingFor: null, facts: [{ kind: "episode", origin: "observed", body: { step: "hand-over", openItems: 0 } }], instructions: [] }) as never;
    const r = await needs(async () => "finished", 5, undefined, brief);
    expect(r.month?.stage).toBe("signed with 0 open items");
    expect(r.text).toContain(`${MONTH}: signed with 0 open items.`);
  });
  // The founder's look on staging, 26 December 2026: "proved with breaks" reached the chat's answer and said nothing to an accountant.
  it("a month with a balance apart says so in plain words, to the chat as well as on the screens", () => {
    const apart = [{ status: "unexplained" }] as never;
    expect(stage([], apart, true)).toBe("checked, with some balances apart");
    expect(stage([], apart, true)).not.toMatch(/proved with breaks/);
  });
  it("a month that waits for approval says so, as before", async () => {
    await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    const r = await needs(async () => "waiting_approval", 5);
    expect(r.month?.stage).toBe("waiting for approval");
    expect(r.month?.next).toBe("The month waits for the reviewer's approval on the approval page. An entry drafted after the reviewer was asked is added to what they are asked when the month next looks.");
  });
  it("where the month's state cannot be known, the old words stay and nothing is claimed", async () => {
    await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    const r = await needs(undefined, 5);
    expect(r.month?.stage).toBe("waiting for approval");
    expect(r.month?.next).toBeUndefined();
  });
});

describe("item 6: one way to answer a question (the founder's pick, 18 December 2026: hide the box where chat works)", () => {
  it("in an app that takes messages from the screen, every question is answered in the chat", async () => {
    const { answerWay } = await import("../src/needs/view");
    expect(answerWay({ id: "q_1" }, true)).toBe("chat");
    expect(answerWay({ id: "line:abc" }, true)).toBe("chat");
  });
  it("where the app cannot take messages, the box stays; a holding-account line still needs the chat", async () => {
    const { answerWay } = await import("../src/needs/view");
    expect(answerWay({ id: "q_1" }, false)).toBe("box");
    expect(answerWay({ id: "line:abc" }, false)).toBe("chat");
  });
});

describe("item 5: a tool a role may not use says who may", () => {
  it("names the roles that may, from the one role table", async () => {
    const { whoMay } = await import("../src/auth/roles");
    expect(whoMay("start_month")).toBe("a preparer or reviewer");
    expect(whoMay("approve")).toBe("a reviewer");
    expect(whoMay("try_sample_client")).toBe("an owner or admin");
  });
});

describe("item 5: the role refusal says who may", () => {
  it("a viewer asking to start a month is told a preparer or reviewer does it", async () => {
    const w = await world();
    const viewer = { userId: "u-viewer-x", firmId: FIRM_A, roles: ["viewer" as const], kind: "human" as const };
    const store = new Proxy(w.store, { get: (t, p) => (p === "member" ? async () => ({ userId: viewer.userId, roles: ["viewer"], kind: "human" }) : Reflect.get(t, p)) });
    const ctx = { door: w.door, store, caller: viewer, speaker: viewer, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: w.now, documents: async () => [], approvals: { open: async () => {}, latest: async () => null, forProposal: async () => null }, attempt: { id: "x", resumed: false } } as unknown as ToolContext;
    const r = await runTool(TOOLS.find((t) => t.name === "start_month")!, ctx, { clientId: CLIENT_1, month: MONTH });
    expect(r.text).toBe("Refused (AUTHORIZATION_DENIED): As a viewer you cannot do this: a preparer or reviewer does.");
  });
});

describe("the second sample's receipt", () => {
  it("its fingerprint is the fingerprint of its words, and it says it is made up", async () => {
    const { SAMPLE_RECEIPT } = await import("../src/sample/template");
    const hex = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(SAMPLE_RECEIPT.text)))].map((b) => b.toString(16).padStart(2, "0")).join("");
    expect(hex).toBe(SAMPLE_RECEIPT.sha256);
    expect(SAMPLE_RECEIPT.text).toMatch(/^MADE-UP RECEIPT/);
  });
});
