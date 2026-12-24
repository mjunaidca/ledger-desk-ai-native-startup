// Step 26, item 3 of the founder's brief (19 December 2026): a signed-in person of a firm sends one feedback item.
// Written before src/tools/feedback.ts and src/feedback/feedback.ts, and seen failing first. The firm comes from the
// sign-in, never from input; no item says who sent it; an email address or a phone number is refused; a job is named
// only by an ID of the person's own firm (and, when it names a client, one they are assigned to). Everything is made up.
import { LISTED } from "../src/mcp/listed";
import { testClean } from "./privacy/kit";
import { env, runInDurableObject } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { contactIn, memoryFeedback } from "../src/feedback/feedback";
import { answerMcp, type Connection } from "../src/mcp/server";
import { MONTH_TOOLS, PERSON_TOOLS, runTool, type ToolContext } from "../src/tools/index";
import { sendFeedbackTool } from "../src/tools/feedback";
import { fakeAdapter } from "../src/dsor/adapters";
import { createDoor } from "../src/dsor/door";
import { memoryStore } from "../src/dsor/store";
import type { Caller } from "../src/dsor/types";
import type { MonthKey } from "../src/month/contract";
import type { CloseWorker as CloseWorkerClass } from "../src/worker/close-worker";
import { AI, booksSeed, CLIENT_1, CLIENT_2, CLIENT_B, FIRM_A, FIRM_B, firmSeed, LINK_SECRET, NOW, PREPARER, REVIEWER, REVIEWER_B, RULES } from "./kit";
import { loaded } from "./month-kit";
import { BASE } from "./tenant/auth-kit";

const OWNER: Caller = { userId: "u-owner", firmId: FIRM_A, roles: ["owner"], kind: "human" };
const ADMIN: Caller = { userId: "u-admin", firmId: FIRM_A, roles: ["admin"], kind: "human" };
const VIEWER: Caller = { userId: "u-viewer", firmId: FIRM_A, roles: ["viewer"], kind: "human" };
const CLIENT_OWNER: Caller = { userId: "u-client-owner", firmId: FIRM_A, roles: ["client"], kind: "human" };

/** Firm A with every role, firm B with its one reviewer, and usage jobs in both. */
async function firms() {
  const store = memoryStore();
  const a = firmSeed(FIRM_A);
  await store.seed({
    ...a,
    members: [...a.members, ...[OWNER, ADMIN, VIEWER, CLIENT_OWNER].map((p) => ({ userId: p.userId, roles: [...p.roles], kind: "human" as const }))],
    assignments: [...a.assignments, { userId: VIEWER.userId, clientId: CLIENT_1 }, { userId: CLIENT_OWNER.userId, clientId: CLIENT_1 }],
  });
  await store.seed(firmSeed(FIRM_B));
  const feedback = memoryFeedback({
    now: () => NOW,
    jobs: [
      { firmId: FIRM_A, correlationId: "mcp-a-1", clientId: CLIENT_1 },
      { firmId: FIRM_A, correlationId: "mcp-a-firm", clientId: null },
      // The preparer is not assigned to client-2; the reviewer is.
      { firmId: FIRM_A, correlationId: "month-a-2", clientId: CLIENT_2 },
      { firmId: FIRM_B, correlationId: "mcp-b-1", clientId: CLIENT_B },
    ],
  });
  const fake = fakeAdapter([booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 })]);
  const door = createDoor({ store, adapterFor: () => fake, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
  const ctx = (caller: Caller, speaker?: Caller, over: Partial<ToolContext> = {}): ToolContext => ({
    door, store, caller, ...(speaker ? { speaker } : {}), rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: () => NOW,
    documents: async () => [],
    approvals: { open: async () => { throw new Error("never"); }, latest: async () => null, forProposal: async () => null },
    attempt: { id: `call-${crypto.randomUUID()}`, resumed: false },
    feedback, clean: testClean,
    ...over,
  });
  /** As the connector runs it: the signed-in person is both caller and speaker. */
  const send = (person: Caller, args: unknown, over: Partial<ToolContext> = {}) => runTool(sendFeedbackTool, ctx(person, person, over), args);
  return { store, door, feedback, ctx, send };
}
const item = (over: object = {}) => ({ kind: "bug", description: "The month screen showed no breaks for the made-up client.", correlationId: null, ...over });

describe("send_feedback records one item", () => {
  it("with the firm from the sign-in, the kind, the job and the words, and nothing about who sent it", async () => {
    const f = await firms();
    const r = await f.send(PREPARER, item({ correlationId: "mcp-a-1" }));
    expect(r.facts.map((x) => x.kind)).toEqual(["note"]);
    const all = f.feedback.all();
    expect(all.map(({ firmId, kind, correlationId, description }) => ({ firmId, kind, correlationId, description }))).toEqual([{ firmId: FIRM_A, kind: "bug", correlationId: "mcp-a-1", description: item().description }]);
    expect(JSON.stringify(all)).not.toContain(PREPARER.userId);
    // The reply confirms what was kept, says who reads it, and repeats none of the person's words.
    expect(r.text).toContain(`feedback item ${all[0]!.id}`);
    expect(r.text).toMatch(/bug/);
    expect(r.text).toContain("job mcp-a-1");
    expect(r.text).toContain(NOW.toISOString());
    expect(r.text).toMatch(/founder reads every item once a week/);
    expect(r.text).not.toContain("month screen");
  });

  it("in our own chat the speaker's firm is used, with the client's AI as the caller", async () => {
    const f = await firms();
    const r = await runTool(sendFeedbackTool, f.ctx(AI, REVIEWER), item({ kind: "praise", description: "The approval page was clear." }));
    expect(r.text).toMatch(/^Recorded/);
    expect(f.feedback.all().map((i) => [i.firmId, i.kind])).toEqual([[FIRM_A, "praise"]]);
  });

  it("another firm's person records in their own firm, and each firm reads only its own", async () => {
    const f = await firms();
    await f.send(PREPARER, item());
    await f.send(REVIEWER_B, item({ kind: "request", description: "A CSV of the month, please.", correlationId: "mcp-b-1" }));
    expect((await f.feedback.list(FIRM_A)).map((i) => i.kind)).toEqual(["bug"]);
    expect((await f.feedback.list(FIRM_B)).map((i) => [i.kind, i.correlationId])).toEqual([["request", "mcp-b-1"]]);
  });

  it("every staff role may send one: owner, admin, reviewer, preparer and viewer", async () => {
    const f = await firms();
    for (const p of [OWNER, ADMIN, REVIEWER, PREPARER, VIEWER]) expect((await f.send(p, item())).text, p.userId).toMatch(/^Recorded/);
    expect(f.feedback.all()).toHaveLength(5);
  });

  it("a job with no client is any staff member's to name", async () => {
    const f = await firms();
    expect((await f.send(VIEWER, item({ kind: "confusion", correlationId: "mcp-a-firm" }))).text).toMatch(/^Recorded/);
  });
});

describe("send_feedback refuses, says why, and saves nothing", () => {
  const nothingSaved = (f: Awaited<ReturnType<typeof firms>>) => expect(f.feedback.all()).toEqual([]);

  it("an email address in the words", async () => {
    const f = await firms();
    const r = await f.send(PREPARER, item({ description: "Please write to someone@example.test about the missing statement." }));
    expect(r.facts.map((x) => x.kind)).toEqual(["refused"]);
    expect(r.text).toMatch(/^Not recorded: .*email address.*describe the problem only.*Nothing was saved\./);
    expect(r.text).not.toContain("someone@example.test");
    nothingSaved(f);
  });

  it("a phone number in the words, however it is written", async () => {
    const f = await firms();
    for (const phone of ["+1 555 010 0199", "(555) 010-0199", "555-010-0199", "555.010.0199", "5550100199", "1-555-010-0199", "+44 20 7946 0958", "0300 1234567", "0300-1234567", "07700 900123", "+923001234567", "0044 20 7946 0958"]) {
      const r = await f.send(PREPARER, item({ description: `Call me on ${phone} about the bank break.` }));
      expect(r.text, phone).toMatch(/^Not recorded: .*phone number.*Nothing was saved\./);
      expect(r.text, phone).not.toContain(phone);
    }
    nothingSaved(f);
  });

  it("another firm's job: told there is no such job in their firm, never that it exists elsewhere", async () => {
    const f = await firms();
    const other = await f.send(PREPARER, item({ correlationId: "mcp-b-1" }));
    const none = await f.send(PREPARER, item({ correlationId: "mcp-nobody" }));
    expect(other.text).toMatch(/^Not recorded: there is no job with that ID in your firm/);
    // The same words for a job in another firm and for no job at all.
    expect(other.text).toBe(none.text);
    expect(other.text).not.toMatch(new RegExp(`${FIRM_B}|another firm|elsewhere`));
    nothingSaved(f);
  });

  it("a job of a client the person is not assigned to, in the same words as no job at all", async () => {
    const f = await firms();
    const r = await f.send(PREPARER, item({ correlationId: "month-a-2" }));
    expect(r.text).toBe((await f.send(PREPARER, item({ correlationId: "mcp-nobody" }))).text);
    nothingSaved(f);
    // The reviewer is assigned to that client, so for them it is recorded.
    expect((await f.send(REVIEWER, item({ correlationId: "month-a-2" }))).text).toMatch(/^Recorded/);
  });

  it("the client's own contact: the role table gives it to staff only", async () => {
    const f = await firms();
    const r = await f.send(CLIENT_OWNER, item());
    expect(r.text).toMatch(/^Refused \(AUTHORIZATION_DENIED\)/);
    nothingSaved(f);
  });

  it("the AI's service identity, whether it calls by itself or is put forward as the speaker", async () => {
    const f = await firms();
    // The month's own worker, which nobody speaks to: the AI is a preparer in our records, so the tool itself refuses.
    const alone = await runTool(sendFeedbackTool, f.ctx(AI), item());
    expect(alone.text).toMatch(/^Not recorded: only a person signed in to the firm can send feedback/);
    const asSpeaker = await runTool(sendFeedbackTool, f.ctx(AI, AI), item());
    expect(asSpeaker.text).toMatch(/^Refused/);
    nothingSaved(f);
  });

  it("an input that names a firm, or anything else the tool does not take", async () => {
    const f = await firms();
    for (const extra of [{ firmId: FIRM_B }, { firm_id: FIRM_B }, { organizationId: FIRM_B }, { userId: REVIEWER_B.userId }, { email: "someone@example.test" }]) {
      const r = await f.send(PREPARER, { ...item(), ...extra });
      expect(r.text, JSON.stringify(extra)).toMatch(/^The input was not valid/);
    }
    nothingSaved(f);
  });

  it("words that are blank or longer than 500 characters, and a kind it does not know", async () => {
    const f = await firms();
    for (const bad of [item({ description: "   " }), item({ description: "x".repeat(501) }), item({ kind: "complaint" }), item({ correlationId: "has spaces" })]) {
      expect((await f.send(PREPARER, bad)).text, JSON.stringify(bad).slice(0, 60)).toMatch(/^The input was not valid/);
    }
    nothingSaved(f);
    expect((await f.send(PREPARER, item({ description: "x".repeat(500) }))).text).toMatch(/^Recorded/);
  });

  it("where no feedback can be kept, it says so", async () => {
    const f = await firms();
    const r = await f.send(PREPARER, item(), { feedback: undefined });
    expect(r.text).toMatch(/^Not recorded: feedback cannot be kept here/);
  });
});

describe("what counts as contact details", () => {
  it("finds email addresses and phone numbers", () => {
    expect(contactIn("mail a.person+x@example.test")).toBe("email");
    expect(contactIn("ring +1 (555) 010-0199 please")).toBe("phone");
    expect(contactIn("number: 555-010-0199.")).toBe("phone");
  });
  it("leaves the figures of a bookkeeping month alone: dates, amounts, accounts, rules and IDs", () => {
    for (const text of [
      "The 2026-11-30 statement shows 1,250.00 but the books say 1250.10",
      "From 2026-11-01 to 2026-11-30 the card did not agree",
      "Moved 45.00 from 14900 to 51000; accounts 51000-52000 look wrong",
      "accounts 14900 51000 and 20000",
      "Rule C5.1 under rulebook 0.3.1, R01 and R03, client-1 for 2026-11",
      "Job 123e4567-e89b-12d3-a456-426614174000 failed",
      "Job month-3f2a1b4c5d6e7f8091a2b3c4d5e6f708 and mcp-1234567890 failed",
      "12345678.90 is the total",
      "Items 1 2 3 4 5 6 7 8 9 10 were all late",
      "It took 15 minutes at 10:30 on 19/12/2026",
    ]) expect(contactIn(text), text).toBeNull();
  });
});

describe("both faces offer it to staff, defined once", () => {
  it("it is one of the person's tools, and not the month's own worker's", () => {
    expect(PERSON_TOOLS).toContain(sendFeedbackTool);
    expect(MONTH_TOOLS).not.toContain(sendFeedbackTool);
    expect(sendFeedbackTool.readOnly).toBe(false);
    expect(Object.keys((sendFeedbackTool.input as unknown as { shape: object }).shape).sort()).toEqual(["correlationId", "description", "kind"]);
  });

  async function mcp() {
    const f = await firms();
    const lines: Array<Record<string, string | number>> = [];
    const connection = (person: Caller): Connection => ({
      person, store: f.store, door: f.door, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, origin: BASE, now: () => NOW,
      desk: (clientId, month) => ({ about: { firmId: person.firmId, clientId, month }, desk: { openLink: async () => null, openPages: async () => [], brief: async () => null, takesEntries: async () => ({ ok: true }), entryArrived: async () => "told" } }),
      file: async () => null,
      startMonth: async () => ({ started: false, reason: "not_allowed" }),
      log: (l) => void lines.push(l),
      feedback: f.feedback, clean: testClean,
    });
    const ask = async (person: Caller, method: string, params: object = {}) => {
      const res = await answerMcp(new Request(`${BASE}/mcp`, { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-11-25" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) }), connection(person));
      const text = await res.text();
      return JSON.parse(text.startsWith("{") ? text : (text.split("\n").find((l) => l.startsWith("data: {")) ?? "").slice(6));
    };
    return { ...f, ask, lines };
  }

  it("the connector lists it for every staff role and not for the client's contact", async () => {
    const f = await mcp();
    for (const p of [OWNER, ADMIN, REVIEWER, PREPARER, VIEWER]) {
      const { tools } = (await f.ask(p, "tools/list")).result;
      const t = tools.find((x: { name: string }) => x.name === "send_feedback");
      expect(t, p.userId).toBeTruthy();
      expect(t.description).toBe(LISTED.send_feedback);
      expect(t.annotations.readOnlyHint).toBe(false);
      expect(Object.keys(t.inputSchema.properties).sort()).toEqual(["correlationId", "description", "kind"]);
    }
    expect((await f.ask(CLIENT_OWNER, "tools/list")).result.tools.map((t: { name: string }) => t.name)).not.toContain("send_feedback");
  });

  it("through the connector it records in the session's firm, needs no client's AI, and refuses contact details", async () => {
    const f = await mcp();
    const ok = (await f.ask(REVIEWER_B, "tools/call", { name: "send_feedback", arguments: item({ kind: "confusion", description: "Which month does the screen show?" }) })).result;
    expect(ok.structuredContent.status).toBe("ok");
    expect(ok.structuredContent.returned).toMatch(/^Recorded your confusion/);
    expect(f.feedback.all().map((i) => [i.firmId, i.kind])).toEqual([[FIRM_B, "confusion"]]);
    const no = (await f.ask(PREPARER, "tools/call", { name: "send_feedback", arguments: item({ description: "Text me on 555-010-0199." }) })).result;
    expect(no.isError).toBe(true);
    expect(no.structuredContent.status).toBe("refused");
    expect(no.structuredContent.returned).not.toMatch(/Your clients are/);
    expect(f.feedback.all()).toHaveLength(1);
    // The call's log line says which tool and how it ended, never the words.
    expect(JSON.stringify(f.lines)).not.toMatch(/screen show|555-010/);
  });

  it("in our own chat, a person's conversation offers and runs it", async () => {
    const { key, world } = await loaded();
    const person: Caller = { ...REVIEWER, firmId: world.firm.firmId };
    const ns = (env as Env).CLOSE_WORKER;
    const stub = ns.get(ns.idFromName(`feedback:${person.firmId}:${person.userId}:${key.clientId}:${key.month}`));
    const chat = stub as unknown as CloseWorkerClass;
    await chat.askAsIn(person, key as MonthKey, { text: "hello", requestId: "q0" });
    await runInDurableObject(stub, async (_o, state) => {
      const script = (state.storage.kv.get("recorded-script") ?? {}) as Record<string, unknown>;
      state.storage.kv.put("recorded-script", { ...script, "send this to the founder": [{ toolCall: { name: "send_feedback", args: item({ kind: "request" }) } }, { text: "Sent." }] });
    });
    const reply = await chat.askAsIn(person, key as MonthKey, { text: "send this to the founder", requestId: "q1" });
    expect((await chat.record()).toolRuns).toContain("send_feedback");
    expect(reply.answer).toMatch(/Recorded your request as feedback item/);
    expect(reply.status).toBe("done");
  });
});
