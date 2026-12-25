// Step 29: the same rules on the real worker, the firm's coordinator and the month's start. Written before the code.
// Model answers are recorded: no key and no model call. Everything is made up.
import { env, runInDurableObject } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import type { Caller } from "../../src/dsor/types";
import { workflowIdFor } from "../../src/month/ids";
import { startMonthIn } from "../../src/month/start";
import { DEFINITIONS } from "../../src/platform/definitions";
import { MONTH_TOOLS, PERSON_TOOLS } from "../../src/tools/index";
import type { CloseWorker } from "../../src/worker/close-worker";
import { NOW, REVIEWER } from "../kit";
import { coordinator, loaded } from "../month-kit";

type Loaded = Awaited<ReturnType<typeof loaded>>;
const staff = (firmId: string): Caller => ({ ...REVIEWER, firmId });
let n = 0;
function objectNamed(name: string) {
  const ns = (env as Env).CLOSE_WORKER;
  return ns.get(ns.idFromName(name));
}
const chatOf = (l: Loaded) => objectNamed(`chat:${l.key.firmId}:u-reviewer:${l.key.clientId}:${l.key.month}:g${n++}`);
const monthOf = (l: Loaded) => objectNamed(`month:${workflowIdFor(l.key)}`);
/** Recorded answers: `say` makes the model call one tool, then stop. */
async function script(stub: DurableObjectStub, say: string, name: string, args: unknown) {
  await runInDurableObject(stub, async (_o, state) => {
    const had = (state.storage.kv.get("recorded-script") ?? {}) as Record<string, unknown>;
    state.storage.kv.put("recorded-script", { ...had, [say]: [{ toolCall: { name, args } }, { text: "Done." }] });
  });
}
const on = (l: Loaded) => ({ clientId: l.key.clientId, month: l.key.month });
/** A chat already opened by the firm's reviewer, with nothing asked of a tool yet. */
async function chat(l: Loaded) {
  const stub = chatOf(l);
  await (stub as unknown as CloseWorker).askAsIn(staff(l.key.firmId), l.key, { text: "hello", requestId: "q0" });
  const ask = (text: string, requestId: string) => (stub as unknown as CloseWorker).askAsIn(staff(l.key.firmId), l.key, { text, requestId });
  return { stub, ask, runs: async () => (await (stub as unknown as CloseWorker).record()).toolRuns };
}
async function month(l: Loaded) {
  const stub = monthOf(l);
  const ask = (text: string, requestId: string) => (stub as unknown as CloseWorker).askForMonth(l.key, { text, requestId });
  await ask("hello", "q0");
  return { stub, ask, runs: async () => (await (stub as unknown as CloseWorker).record()).toolRuns };
}

describe("the register", () => {
  it("gives the worker exactly the tools each place had before", () => {
    const { places } = DEFINITIONS.at(-1)!;
    expect([...places.chat.tools].sort()).toEqual(PERSON_TOOLS.map((t) => t.name).sort());
    expect([...places.month.tools].sort()).toEqual(MONTH_TOOLS.map((t) => t.name).sort());
  });
});

describe("a paused worker", () => {
  it("answers nothing in a chat, runs no tool, and says who to ask", async () => {
    const l = await loaded();
    const c = await chat(l);
    await script(c.stub, "needs", "what_needs_me", on(l));
    await l.co.setWorker("u-reviewer", "suspended", null);
    const r = await c.ask("needs", "q1");
    expect(r.status).toBe("stopped");
    expect(r.answer).toContain("paused");
    expect(await c.runs()).toEqual([]);
  });
  it("goes on once a reviewer resumes it, and nobody else can", async () => {
    const l = await loaded();
    const c = await chat(l);
    await script(c.stub, "needs", "what_needs_me", on(l));
    await l.co.setWorker("u-preparer", "suspended", null);
    expect(await l.co.setWorker("u-preparer", "active", null)).toMatchObject({ allow: false });
    expect((await c.ask("needs", "q1")).status).toBe("stopped");
    expect(await l.co.setWorker("u-reviewer", "active", null)).toEqual({ allow: true });
    await c.ask("needs", "q2");
    expect(await c.runs()).toEqual(["what_needs_me"]);
  });
  it("for months only: no month starts and none goes on, while a chat still answers", async () => {
    const l = await loaded();
    const c = await chat(l);
    await script(c.stub, "needs", "what_needs_me", on(l));
    await l.co.setWorker("u-reviewer", "suspended", "month");
    expect(await startMonthIn(env as Env, l.key, "u-reviewer")).toEqual({ started: false, reason: "paused" });
    expect((await l.co.work(l.key, "read-books")).halt?.state).toBe("stopped");
    await c.ask("needs", "q1");
    expect(await c.runs()).toEqual(["what_needs_me"]);
  });
  it("in one firm leaves another firm's worker alone", async () => {
    const [a, b] = [await loaded(), await loaded()];
    await a.co.setWorker("u-reviewer", "suspended", null);
    const c = await chat(b);
    await script(c.stub, "needs", "what_needs_me", on(b));
    await c.ask("needs", "q1");
    expect(await c.runs()).toEqual(["what_needs_me"]);
  });
  it("a person of another firm cannot pause it", async () => {
    const l = await loaded();
    expect(await l.co.setWorker("u-nobody-here", "suspended", null)).toMatchObject({ allow: false });
  });
});

describe("the contract on every tool call", () => {
  it("alone in a month, another client is refused before the tool runs, and the refusal is kept", async () => {
    const l = await loaded();
    const m = await month(l);
    await script(m.stub, "peek", "month_status", { clientId: "client-2", month: l.key.month });
    expect(await m.ask("peek", "q1")).toContain("another client");
    expect(await m.runs()).toEqual([]);
    expect(await l.co.refusals()).toMatchObject([{ worker: "close", version: 2, place: "month", action: "month_status", reason: expect.stringContaining("another client") }]);
  });
  it("a tool on the list runs and leaves no refusal", async () => {
    const l = await loaded();
    const m = await month(l);
    await script(m.stub, "status", "month_status", on(l));
    await m.ask("status", "q1");
    expect(await m.runs()).toEqual(["month_status"]);
    expect(await l.co.refusals()).toEqual([]);
  });
  it("suspended between two steps, the worker's next tool is refused", async () => {
    const l = await loaded();
    const m = await month(l);
    await script(m.stub, "status", "month_status", on(l));
    // Suspended after the work was given and before the tool runs: the worker asks again at the tool.
    await runInDurableObject(m.stub, async (o) => {
      const w = o as unknown as { askNow(i: unknown): Promise<unknown> };
      const real = w.askNow.bind(o);
      w.askNow = async (i) => { await coordinator(l.key.firmId).setWorker("u-reviewer", "suspended", null); return real(i); };
    });
    await m.ask("status", "q1");
    expect(await m.runs()).toEqual([]);
  });
});

describe("the person who started the month", () => {
  async function toolOfAMonthStartedBy(who: string, meanwhile?: (firm: Loaded["co"]) => Promise<unknown>) {
    const l = await loaded();
    const m = await month(l);
    // The case file as startMonth leaves it (src/month/start.ts), without the Workflow, so only the tool call is tested.
    const { matter } = await l.co.standIn("openMatter", [l.key, NOW.toISOString()]);
    await l.co.standIn("append", [l.key.firmId, { matterId: matter.id, kind: "episode", source: "door", occurredAt: NOW.toISOString(), idempotencyKey: `started-by:${who}`, body: { action: "started-by", by: who } }]);
    await script(m.stub, "status", "month_status", on(l));
    // Something that happens while the starter is being looked up, before the tool may run.
    if (meanwhile) {
      await runInDurableObject(coordinator(l.key.firmId) as unknown as DurableObjectStub, async (o) => {
        const c = o as unknown as { atDesk(...a: unknown[]): Promise<unknown> };
        const real = c.atDesk.bind(o);
        c.atDesk = async (...a) => { const answer = await real(...a); await meanwhile(o as unknown as Loaded["co"]); return answer; };
      });
    }
    const said = await m.ask("status", "q1");
    return { said, runs: await m.runs(), refusals: await l.co.refusals() };
  }
  it("removed from the firm while the AI works on it: the AI's next tool is refused, and the refusal is kept", async () => {
    const r = await toolOfAMonthStartedBy("u-left-the-firm");
    expect(r.runs).toEqual([]);
    expect(r.refusals).toMatchObject([{ place: "month", action: "month_status", reason: expect.stringContaining("started this month") }]);
  });
  it("still in the firm: the AI's tools run", async () => {
    expect((await toolOfAMonthStartedBy("u-preparer")).runs).toEqual(["month_status"]);
  });
  it("months paused while the person is being looked up: the AI's next tool is refused", async () => {
    const r = await toolOfAMonthStartedBy("u-preparer", (firm) => firm.setWorker("u-reviewer", "suspended", "month"));
    expect(r.runs).toEqual([]);
    expect(r.refusals).toMatchObject([{ place: "month", action: "month_status", reason: expect.stringContaining("suspended") }]);
  });
});

describe("whose work and whose cost", () => {
  it("each request is one assignment of its own firm, and its model calls carry the worker and the kind of work", async () => {
    const l = await loaded();
    const c = await chat(l);
    await script(c.stub, "needs", "what_needs_me", on(l));
    await c.ask("needs", "q1");
    const { calls, jobs } = await l.co.usageRows();
    expect(calls.length).toBeGreaterThan(0);
    for (const call of calls) expect(call).toMatchObject({ worker: "close", workerVersion: 2, activity: "chat", dataClass: "personal" });
    const given = await l.co.assignmentsGiven();
    expect(given.map((a) => a.correlationId).sort()).toEqual(jobs.map((j) => j.correlationId).sort());
    expect(new Set(given.map((a) => a.firmId))).toEqual(new Set([l.key.firmId]));
  });
  it("another firm's assignment is not this firm's to run", async () => {
    const [a, b] = [await loaded(), await loaded()];
    await chat(a);
    const [given] = await a.co.assignmentsGiven();
    expect(await b.co.mayAct(given!)).toMatchObject({ allow: false });
  });
});

// Assumed by Claude:
// - "hello" has no recorded answer, so the first turn fails and is told as "could not answer"; it only opens the conversation.
// - Any person of the firm may pause the worker, as with the stop switch; only a reviewer may let it go on.
