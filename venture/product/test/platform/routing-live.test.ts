// Step 29: the model router inside the real worker, the AI Gateway door and the context budget. Written before the code.
// The recorded provider stands in for every model; "down-*" names one Pi does not have, so its request fails as a model
// that is down would. No key and no model call. Everything is made up.
import { env, runInDurableObject } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import type { Caller } from "../../src/dsor/types";
import { workflowIdFor } from "../../src/month/ids";
import { gatewayFetch, throughGateway, voiceToWords } from "../../src/platform/gateway";
import { MODEL_REGISTRY } from "../../src/platform/models";
import { planContext, tokensOf } from "../../src/platform/context";
import { route } from "../../src/platform/router";
import type { Activity, ModelRow } from "../../src/platform/types";
import { PRICES_PER_MTOK } from "../../src/prices";
import type { CloseWorker } from "../../src/worker/close-worker";
import { REVIEWER } from "../kit";
import { coordinator, loaded } from "../month-kit";

type Loaded = Awaited<ReturnType<typeof loaded>>;
const staff = (firmId: string): Caller => ({ ...REVIEWER, firmId });
const row = (id: string, over: Partial<ModelRow> = {}): ModelRow => ({ id, host: "anthropic", status: "active", contextLimit: 1_000_000, priceIn: 2, priceOut: 10, dataClasses: ["public", "customer-financial", "personal"], passed: ["chat", "prepare_month"], ...over });
let n = 0;
/** A conversation on "live" models, with this registry and the recorded provider behind every one of them. */
async function on(l: Loaded, rows: ModelRow[], place: "chat" | "month" = "chat") {
  const ns = (env as Env).CLOSE_WORKER;
  const stub = ns.get(ns.idFromName(place === "month" ? `month:${workflowIdFor(l.key)}` : `chat:${l.key.firmId}:r${n++}`));
  const w = stub as unknown as CloseWorker;
  const ask = (text: string, requestId: string) => w.askAsIn(staff(l.key.firmId), l.key, { text, requestId });
  if (place === "chat") await ask("hello", "q0");
  else await w.askForMonth(l.key, { text: "hello", requestId: "q0" });
  await runInDurableObject(stub, async (o, state) => {
    state.storage.kv.put("live-model", "claude-sonnet-5-5");
    state.storage.kv.put("recorded-script", { needs: [{ toolCall: { name: "what_needs_me", args: { clientId: l.key.clientId, month: l.key.month } } }, { text: "Done." }], hi: [{ text: "Hello there." }] });
    Object.assign(o, { registryRows: rows, providerOf: () => "recorded" });
  });
  return { stub, ask, w };
}
/** The month's own case file, opened as its start opens it. */
const startMonthRecords = async (l: Loaded) => { await l.co.standIn("openMatter", [l.key, new Date().toISOString()]); await l.co.work(l.key, "record-started"); };
const callsOf = async (l: Loaded) => (await l.co.usageRows()).calls;

describe("the register of models", () => {
  it("every row has a recorded price, the same as the one its calls are charged at", () => {
    for (const m of MODEL_REGISTRY.filter((x) => x.priceIn > 0)) expect([m.id, m.priceIn, m.priceOut]).toEqual([m.id, PRICES_PER_MTOK[m.id]!.input, PRICES_PER_MTOK[m.id]!.output]);
  });
  it("today only Sonnet may chat or prepare a month, and only Whisper may turn voice into words", () => {
    const may = (activity: Activity) => { const r = route({ activity, dataClass: "personal", tokens: 1000 }, MODEL_REGISTRY); return r.kind === "route" ? r.models : []; };
    expect(may("chat")).toEqual(["claude-sonnet-5-5"]);
    expect(may("prepare_month")).toEqual(["claude-sonnet-5-5"]);
    expect(may("voice_to_words")).toEqual(["@cf/openai/whisper-large-v3-turbo"]);
    // Step 32: the document search's second check, and nothing else.
    expect(may("check_answer")).toEqual(["claude-haiku-5-5"]);
    // Step 43: one proposes lessons and the other judges them, never the same one.
    expect(may("dream")).toEqual(["claude-haiku-5-5"]);
    expect(may("judge_lesson")).toEqual(["claude-sonnet-5-5"]);
  });
  it("no model of a company whose terms are unread is on it", () => {
    expect(MODEL_REGISTRY.filter((m) => m.host === "other")).toEqual([]);
  });
});

describe("the router in the worker", () => {
  it("a model that is down hands over to the next allowed one, once, and the row says so", async () => {
    const l = await loaded();
    const c = await on(l, [row("down-1", { priceIn: 1 }), row("recorded-claude")]);
    const r = await c.ask("hi", "q1");
    expect(r.answer).toContain("Hello there.");
    expect((await callsOf(l)).filter((x) => x.model === "recorded-claude" && x.fallbackFrom)).toMatchObject([{ fallbackFrom: "down-1", fallbackReason: expect.stringMatching(/.+/) }]);
  });
  it("the hand-over never goes to a model that may not see the data, even when it is the only one up", async () => {
    const l = await loaded();
    const c = await on(l, [row("down-1"), row("recorded-claude", { dataClasses: ["public"] })]);
    const before = (await callsOf(l)).length;
    const r = await c.ask("hi", "q1");
    expect(r).toMatchObject({ status: "stopped" });
    expect(r.answer).toContain("nothing was done");
    expect((await callsOf(l)).slice(before).filter((x) => x.model === "recorded-claude")).toEqual([]);
    expect((await l.co.refusals()).at(-1)).toMatchObject({ action: "model" });
  });
  it("nor to one that has not passed this job's tests", async () => {
    const l = await loaded();
    const c = await on(l, [row("down-1"), row("recorded-claude", { passed: ["categorize_bank_line"] })]);
    expect(await c.ask("hi", "q1")).toMatchObject({ status: "stopped" });
  });
  it("asked again once a model is back, the same request is answered", async () => {
    const l = await loaded();
    const c = await on(l, [row("down-1")]);
    expect((await c.ask("hi", "q1")).status).toBe("stopped");
    await runInDurableObject(c.stub, async (o) => void Object.assign(o, { registryRows: [row("recorded-claude")] }));
    expect((await c.ask("hi", "q1")).answer).toContain("Hello there.");
  });
  it("a month whose models are all down stops and says why, and never goes on as prepared", async () => {
    const l = await loaded();
    const c = await on(l, [row("down-1")], "month");
    const said = await c.w.askForMonth(l.key, { text: "hi", requestId: "q1" });
    await startMonthRecords(l);
    const told = await coordinator(l.key.firmId).work(l.key, "note-preparation", { said });
    expect(told.halt).toMatchObject({ state: "stopped", reason: expect.stringContaining("AI model") });
    // Started again by a reviewer, the preparation is done again: a failed try is not work done.
    expect((await coordinator(l.key.firmId).work(l.key, "prepare-entries")).done).toBeUndefined();
    await l.co.standIn("setState", [l.key, "stopped", new Date().toISOString()] as never);
  });
});

describe("what was there before step 29", () => {
  it("a conversation already marked live by the old code goes through the router too", async () => {
    const l = await loaded();
    const c = await on(l, [row("recorded-claude", { status: "withdrawn" })]);
    await runInDurableObject(c.stub, async (_o, state) => void state.storage.kv.put("live-model-set", true));
    const before = (await callsOf(l)).length;
    expect(await c.ask("hi", "q1")).toMatchObject({ status: "stopped" });
    expect((await callsOf(l)).length).toBe(before);
  });
  it("a run that ended without finishing is told as stopped, never as done", async () => {
    const l = await loaded();
    const c = await on(l, [row("recorded-claude")], "month");
    await runInDurableObject(c.stub, async (o) => void Object.assign(o, { answered: async () => ({ status: "failed", reason: "max_turns" }) }));
    expect(await c.w.askForMonth(l.key, { text: "hi", requestId: "q1" })).toMatch(/^Not prepared: /);
  });
  it("a voice note is not sent to a model when there is no gateway", async () => {
    let ran = 0;
    const ai = { run: async () => (ran++, { text: "hello" }) } as unknown as Ai;
    await expect(voiceToWords({ AI: ai } as Env)(new Uint8Array([1]), "audio/ogg")).rejects.toThrow("gateway");
    expect(ran).toBe(0);
    expect(await voiceToWords({ AI: ai, AI_GATEWAY: "g" } as Env)(new Uint8Array([1]), "audio/ogg")).toBe("hello");
  });
});

describe("the door to every model", () => {
  const fake = () => {
    const sent: { url: string; headers: Headers }[] = [];
    return { sent, ai: { aiGatewayLogId: null, fetch: async (i: RequestInfo | URL, init?: RequestInit) => (sent.push({ url: String(i), headers: new Headers(init?.headers) }), new Response("{}")) } };
  };
  it("asks the gateway to keep no question and no answer, and names only the job and the worker", async () => {
    const { sent, ai } = fake();
    await gatewayFetch(ai, () => ({ job: "job-1", worker: "close" }))("https://workers-binding.ai/ai-gateway/gateways/g/anthropic/v1/messages", { method: "POST", headers: { "x-api-key": "k" }, body: "{}" });
    expect(sent[0]!.headers.get("cf-aig-collect-log-payload")).toBe("false");
    expect(JSON.parse(sent[0]!.headers.get("cf-aig-metadata")!)).toEqual({ job: "job-1", worker: "close" });
  });
  it("refuses any address that is not the gateway's", async () => {
    const { sent, ai } = fake();
    await expect(gatewayFetch(ai, () => ({}))("https://api.anthropic.com/v1/messages", { method: "POST" })).rejects.toThrow("gateway");
    expect(sent).toEqual([]);
  });
  it("points every Claude model at the gateway", () => {
    const p = throughGateway({ ai: fake().ai, gateway: "g", about: () => ({}) });
    expect(p.getModels().length).toBeGreaterThan(0);
    for (const m of p.getModels()) expect(m.baseUrl).toBe("https://workers-binding.ai/ai-gateway/gateways/g/anthropic");
  });
});

describe("the context budget", () => {
  const item = (id: string, tokens: number, required = false) => ({ id, tokens, required });
  it("leaves out the oldest optional items first, and keeps the order", () => {
    expect(planContext([item("old", 50), item("mid", 50), item("now", 50, true)], 100)).toEqual({ ok: true, keep: ["mid", "now"], left: ["old"], tokens: 100 });
  });
  it("never leaves out required evidence: it says no instead", () => {
    expect(planContext([item("receipt", 80, true), item("now", 50, true), item("old", 1)], 100)).toEqual({ ok: false, needed: 130, budget: 100 });
  });
  it("a long conversation stays inside its budget, with this request's own words and evidence kept", async () => {
    const l = await loaded();
    const c = await on(l, [row("recorded-claude")]);
    const seen: unknown[][] = [];
    let budget = 1_000_000;
    await runInDurableObject(c.stub, async (o) => {
      const w = o as unknown as { contextBudget: () => number; recordedTurn(x: { messages: unknown[] }): Promise<unknown> };
      const real = w.recordedTurn.bind(o);
      w.recordedTurn = (x) => (seen.push(x.messages), real(x));
      w.contextBudget = () => budget;
    });
    for (let i = 0; i < 4; i++) await c.ask("needs", `n${i}`);
    // Each request is as much longer than the one before, so the next one's size is known. The budget is a little under it.
    const size = (request: unknown[]) => request.reduce<number>((n, m) => n + tokensOf(m), 0); // message by message, as the budget counts
    const [before, latest] = [size(seen.at(-3)!), size(seen.at(-1)!)];
    budget = 2 * latest - before - 5;
    seen.length = 0;
    const r = await c.ask("needs", "last");
    expect(r.status).toBe("done");
    expect(seen).toHaveLength(2);
    expect(JSON.stringify(seen[1])).toContain("left out to save space");
    const last = seen[1]!.at(-1) as { role: string };
    expect(last.role).toBe("toolResult");
    expect(JSON.stringify(last)).not.toContain("left out to save space");
    expect(size(seen[1]!)).toBeLessThanOrEqual(budget);
  });
  it("when what it must read does not fit, it stops and says so, and nothing is cut in silence", async () => {
    const l = await loaded();
    const c = await on(l, [row("recorded-claude")]);
    await runInDurableObject(c.stub, async (o) => void Object.assign(o, { contextBudget: () => 100 }));
    const r = await c.ask("needs", "q1");
    expect(r.status).toBe("stopped");
    expect(r.answer).toContain("more to read here than");
  });
});

// Assumed by Claude: a model Pi does not have fails its run ("no_model"), which the worker treats like one that is down.
