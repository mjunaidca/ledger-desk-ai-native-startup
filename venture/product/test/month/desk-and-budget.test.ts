// Step 20, stage 8b: a signed-in person's chat is about one client's month, and a live model's cost is
// charged to the firm's monthly cap before the next question is answered.
// Model answers are recorded: no key and no model call. The token counts below are made up, set on the
// worker's own usage meter so the charge can be checked to the cent. Everything is made up.
import { env, runInDurableObject } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import type { MonthKey } from "../../src/month/contract";
import type { Caller } from "../../src/dsor/types";
import type { CloseWorker as CloseWorkerClass, ModelCall } from "../../src/worker/close-worker";
import { CLIENT_2, REVIEWER } from "../kit";
import { loaded, SCRIPT } from "../month-kit";
/** Step 29: the router hands every request to Pi's recorded answers. */
const RECORDED_ONLY = [{ id: "recorded-claude", host: "anthropic", status: "active", contextLimit: 1_000_000, priceIn: 0, priceOut: 0, dataClasses: ["personal"], passed: ["chat", "prepare_month"] }];

const ASK = Object.keys(SCRIPT)[0]!;
const MODEL = "claude-sonnet-5-5"; // $2 per million input tokens (src/prices.ts)

let n = 0;
function chatFor(key: MonthKey, person: Caller) {
  const ns = (env as Env).CLOSE_WORKER;
  return ns.get(ns.idFromName(`chat:${key.firmId}:${person.userId}:${key.clientId}:${key.month}:t${n++}`));
}
const staff = (firmId: string): Caller => ({ ...REVIEWER, firmId });

/** Marks the conversation as on a live model without switching Pi away from its recorded answers, and sets what the meter reads. */
async function asIfLive(stub: DurableObjectStub, _inputTokens: number) {
  await runInDurableObject(stub, async (o, state) => {
    state.storage.kv.put("live-model", MODEL);
    Object.assign(o, { registryRows: RECORDED_ONLY, providerOf: () => "recorded" });
    // Step 25: the meter moves when the model is asked (askAgain), as a real call would.
    (o as unknown as CloseWorkerClass).modelCalls = async () => state.storage.kv.get<ModelCall[]>("test-meter") ?? [];
  });
}
/**
 * Step 25: the worker now counts each model call once, from Pi's transcript (modelCalls), instead of a running total
 * (usage). The meter here still takes the conversation's running total of input tokens, as before, and stands it in
 * as one more call for what was added since the last reading. The amounts and the assertions below are unchanged.
 */
function meterTo(o: unknown, state: DurableObjectState, inputTokens: number, requestId: string) {
  const w = o as unknown as CloseWorkerClass;
  const calls = (state.storage.kv.get<ModelCall[]>("test-meter") ?? []);
  const sofar = calls.reduce((n, c) => n + c.input, 0);
  if (inputTokens > sofar) calls.push({ callId: `test-meter:${calls.length}`, requestId, model: MODEL, provider: "anthropic", input: inputTokens - sofar, output: 0, cacheRead: 0, cacheWrite: 0, at: "2026-12-05T09:00:00.000Z" });
  state.storage.kv.put("test-meter", calls);
  w.modelCalls = async () => state.storage.kv.get<ModelCall[]>("test-meter") ?? [];
}
/** Asks once with the meter at `inputTokens`, and says whether Pi was asked at all (the worker's own askNow). */
async function askAgain(stub: DurableObjectStub, inputTokens: number, requestId: string) {
  return runInDurableObject(stub, async (o, state) => {
    const w = o as unknown as CloseWorkerClass;
    const inner = w as unknown as { askNow(input: { text: string; requestId: string }): Promise<unknown> };
    const realAskNow = inner.askNow.bind(w);
    let piAsked = false;
    inner.askNow = async (input) => {
      piAsked = true;
      const r = await realAskNow(input);
      meterTo(o, state, inputTokens, requestId);
      return r;
    };
    const reply = await w.ask({ text: ASK, requestId });
    return { reply, piAsked };
  });
}

describe("a chat is about one client's month", () => {
  it("the first question binds the conversation; the same conversation asked about another client is refused", async () => {
    const { key, world } = await loaded();
    const person = staff(world.firm.firmId);
    const chat = chatFor(key, person) as unknown as CloseWorkerClass;
    const first = await chat.askAsIn(person, key, { text: ASK, requestId: "q1" });
    expect(first.answer).toContain("routine entries");
    const other = await chat.askAsIn(person, { ...key, clientId: CLIENT_2 }, { text: ASK, requestId: "q2" });
    expect(other).toEqual({ status: "stopped", answer: "This conversation is about another client's month." });
  });

  // Found by the independent review, 14 December 2026: the desk was told to the model but not enforced on its tools.
  it("a tool call naming another client or month is refused in a bound conversation; the bound one runs", async () => {
    const { key, world } = await loaded();
    const person = staff(world.firm.firmId);
    const stub = chatFor(key, person);
    const chat = stub as unknown as CloseWorkerClass;
    await chat.askAsIn(person, key, { text: ASK, requestId: "q1" });
    const OTHER_CLIENT = "Show me another client's open items.";
    const OTHER_MONTH = "Show me last month's open items.";
    const SAME = "Show me this client's open items.";
    await runInDurableObject(stub, async (_o, state) => {
      const script = (state.storage.kv.get("recorded-script") ?? {}) as Record<string, unknown>;
      state.storage.kv.put("recorded-script", {
        ...script,
        [OTHER_CLIENT]: [{ toolCall: { name: "what_needs_me", args: { clientId: CLIENT_2, month: key.month } } }, { text: "Done." }],
        [OTHER_MONTH]: [{ toolCall: { name: "what_needs_me", args: { clientId: key.clientId, month: "2026-10" } } }, { text: "Done." }],
        [SAME]: [{ toolCall: { name: "what_needs_me", args: { clientId: key.clientId, month: key.month } } }, { text: "Done." }],
      });
    });
    await chat.askAsIn(person, key, { text: OTHER_CLIENT, requestId: "q2" });
    await chat.askAsIn(person, key, { text: OTHER_MONTH, requestId: "q3" });
    expect((await chat.record()).toolRuns).not.toContain("what_needs_me");
    await chat.askAsIn(person, key, { text: SAME, requestId: "q4" });
    expect((await chat.record()).toolRuns.filter((t) => t === "what_needs_me")).toHaveLength(1);
  });

  it("a person of another firm is refused before the firm is loaded", async () => {
    const { key } = await loaded();
    const outsider = staff("firm-somebody-else");
    const stub = chatFor(key, outsider);
    const chat = stub as unknown as CloseWorkerClass;
    expect(await chat.askAsIn(outsider, key, { text: ASK, requestId: "q1" })).toEqual({ status: "stopped", answer: "This conversation is not in your firm." });
    // The same conversation: nothing of the firm was loaded into it.
    expect(await runInDurableObject(stub, async (_o, state) => state.storage.kv.get("dev-world"))).toBeUndefined();
  });

  it("without MONTH_MODEL=live the conversation names no model, so nothing is spent", async () => {
    const { key, world } = await loaded();
    const person = staff(world.firm.firmId);
    const stub = chatFor(key, person);
    await (stub as unknown as CloseWorkerClass).askAsIn(person, key, { text: ASK, requestId: "q1" });
    expect((await (stub as unknown as CloseWorkerClass).usage()).model).toBeUndefined();
  });
});

describe("a live model's cost is charged to the firm's monthly cap", () => {
  it("each answer charges only what it added, and once the cap would be passed the next question is refused unasked", async () => {
    const { key, world, co } = await loaded({ budgetUsd: "1.00" });
    const person = staff(world.firm.firmId);
    const stub = chatFor(key, person);
    await (stub as unknown as CloseWorkerClass).askAsIn(person, key, { text: ASK, requestId: "q1" });
    expect((await co.status()).spentUsd).toBe("0.00");

    await asIfLive(stub, 100_000); // $0.20 so far
    expect((await askAgain(stub, 100_000, "q2")).piAsked).toBe(true);
    expect((await co.status()).spentUsd).toBe("0.20");

    await askAgain(stub, 300_000, "q3"); // $0.60 in all: $0.40 more, not $0.60 again
    expect((await co.status()).spentUsd).toBe("0.60");

    await askAgain(stub, 600_000, "q4"); // $1.20 in all: $0.60 more would pass the $1.00 cap, so the charge is refused
    expect((await co.status()).spentUsd).toBe("0.60");
    expect(await co.mayStart()).toEqual({ ok: false, reason: "over_budget" });

    const refused = await askAgain(stub, 600_000, "q5");
    expect(refused.reply).toEqual({ status: "stopped", answer: "This firm's model budget for the month is used up, so nothing was done. A reviewer can raise it." });
    expect(refused.piAsked).toBe(false);
  });

  it("a stopped firm's chat is refused before the model is asked", async () => {
    const { key, world, co } = await loaded();
    const person = staff(world.firm.firmId);
    const stub = chatFor(key, person);
    await (stub as unknown as CloseWorkerClass).askAsIn(person, key, { text: ASK, requestId: "q1" });
    await asIfLive(stub, 0);
    await co.stop(person.userId);
    const r = await askAgain(stub, 0, "q2");
    expect(r.reply).toEqual({ status: "stopped", answer: "The firm's work is stopped, so nothing was done." });
    expect(r.piAsked).toBe(false);
  });
});

// Assumed by Claude:
// - Setting the usage meter by hand stands in for Pi's own token counts; the arithmetic from tokens to dollars is src/prices.ts, tested in step 16.
// - The cap is per calendar month in UTC, as the coordinator's spending table keeps it.
// - Step 25: the meter is now a list of calls (modelCalls); each ask adds one call for what the running total added.
