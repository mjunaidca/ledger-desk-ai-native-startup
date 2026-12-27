// When our own account with the model's maker is refused (its limit is spent, or our key is not accepted), a person is told
// so, and never to try again in a few minutes. 27 December 2026: the workspace's monthly limit was spent and every request
// was answered 400 until the month's end. The real worker, its real way to the gateway, and a made-up gateway behind it.
import { env, runInDurableObject } from "cloudflare:test";
import { describe, expect, it, vi } from "vitest";
import type { Caller } from "../../src/dsor/types";
import { workflowIdFor } from "../../src/month/ids";
import { MODEL_REGISTRY } from "../../src/platform/models";
import { accountFault, AccountRefused, sayAccountFault, whyRefused } from "../../src/platform/refusal";
import type { ModelRow } from "../../src/platform/types";
import { checkThroughGateway } from "../../src/search/check-model";
import type { CloseWorker } from "../../src/worker/close-worker";
import { REVIEWER } from "../kit";
import { loaded } from "../month-kit";

const body = (type: string, message: string, more: object = {}) => JSON.stringify({ type: "error", error: { type, message, ...more }, request_id: "req_011CSHoEeqs5C35K2UUqR7Fy" });
const SPENT = body("invalid_request_error", "You have reached your specified workspace API usage limits. You will regain access on 2027-01-01 at 00:00 UTC.");
const BAD_REQUEST = body("invalid_request_error", "messages.0: the content is empty");
type Loaded = Awaited<ReturnType<typeof loaded>>;
let n = 0;
/** A new conversation of a real firm's kind: live models, through the gateway given here. */
async function behind(l: Loaded, answer: () => Response, place: "chat" | "month" = "chat") {
  const ns = (env as Env).CLOSE_WORKER;
  const stub = ns.get(ns.idFromName(place === "month" ? `month:${workflowIdFor(l.key)}` : `chat:${l.key.firmId}:account${n++}`));
  const calls = { n: 0 };
  await runInDurableObject(stub, async (o) => {
    const own = o as unknown as { env: Env };
    own.env = { ...own.env, MONTH_MODEL: "live", ANTHROPIC_API_KEY: "test-only-not-a-real-key", AI_GATEWAY: "g", AI: { fetch: async () => { calls.n += 1; return answer(); } } } as unknown as Env;
  });
  const w = stub as unknown as CloseWorker;
  const person: Caller = { ...REVIEWER, firmId: l.key.firmId };
  return { stub, w, calls, ask: () => w.askAsIn(person, l.key, { text: "How does the month stand?", requestId: "q1" }) };
}
const refused = (status: number, what: string) => () => new Response(what, { status, headers: { "content-type": "application/json" } });

describe("in the chat and the month", () => {
  it("a spent limit is told as ours, with the day it ends, and nobody is sent to try again in a few minutes", async () => {
    const c = await behind(await loaded(), refused(400, SPENT));
    const r = await c.ask();
    expect(c.calls.n).toBeGreaterThan(0);
    expect(r.status).toBe("stopped");
    expect(r.answer).toContain("Ledger Desk's own account");
    expect(r.answer).toContain("nothing was done");
    expect(r.answer).toContain("or until 2027-01-01 at 00:00 UTC");
    expect(r.answer).not.toMatch(/few minutes/);
  });
  it("a refusal that is about the call, not our account, keeps the old words", async () => {
    const c = await behind(await loaded(), refused(400, BAD_REQUEST));
    expect((await c.ask()).answer).toContain("Try again in a few minutes.");
  });
  it.each([["before", 1], ["after", 99]])("when another model, asked %s it, was only down, trying again may help, so the old words stay", async (_n, priceIn) => {
    const l = await loaded();
    const c = await behind(l, refused(400, SPENT));
    const sonnet = MODEL_REGISTRY.find((m) => m.passed.includes("chat"))!;
    const rows: ModelRow[] = [{ ...sonnet, id: "down-1", priceIn }, sonnet];
    await runInDurableObject(c.stub, async (o) => void Object.assign(o, { registryRows: rows }));
    const r = await c.ask();
    expect(c.calls.n).toBeGreaterThan(0);
    expect(r.answer).toContain("Try again in a few minutes.");
  });
  it("a month stops for the same reason, in the same words", async () => {
    const l = await loaded();
    const c = await behind(l, refused(400, SPENT), "month");
    const said = await c.w.askForMonth(l.key, { text: "Prepare the month", requestId: "q1" });
    expect(said).toMatch(/^Not prepared: Ledger Desk's own account/);
    expect(said).not.toMatch(/few minutes/);
  });
});

describe("which refusals are about our account", () => {
  it.each<[string, number, string, string | undefined]>([
    ["the workspace's limit", 400, SPENT, "spent"],
    ["the organization's cap, by its code", 429, body("rate_limit_error", "Some new wording", { details: { error_code: "enforced_spend_limit_reached" } }), "spent"],
    ["a bill not paid", 402, body("billing_error", "Some new wording"), "spent"],
    ["a key that ended", 401, body("authentication_error", "invalid x-api-key"), "key"],
    ["a key without the right", 403, body("permission_error", "Some wording"), "key"],
    ["too many calls in a minute", 429, body("rate_limit_error", "Slow down"), undefined],
    ["overloaded", 529, body("overloaded_error", "Overloaded"), undefined],
    ["a call that doesn't fit", 400, BAD_REQUEST, undefined],
    ["a page from something in between", 401, "<html>no</html>", undefined],
  ])("%s", (_n, status, said, kind) => {
    expect(accountFault(whyRefused(status, said))?.kind).toBe(kind);
  });
  it("a refused key is not called a spent limit, and no date is made up", () => {
    const key = sayAccountFault({ kind: "key" }, "nothing was done");
    expect(key).toContain("did not accept our key");
    expect(key).not.toMatch(/spend|until \d/);
    expect(sayAccountFault({ kind: "spent" }, "nothing was done")).not.toMatch(/until \d/);
  });
});

describe("in the search's second check", () => {
  const check = (status: number, said: string) => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    return checkThroughGateway({ ai: { fetch: async () => refused(status, said)() } as never, gateway: "g", key: "k", spend: { mayStart: async () => ({ ok: true }), recordUsage: async () => ({ allowed: true, month: "2026-12" }) }, registry: MODEL_REGISTRY, now: () => new Date() })("firm-a", { correlationId: "job-1", jobKind: "chat_turn", clientId: "c1" })("phone bill?", ["Phones are paid by the firm."]).catch((e: unknown) => e);
  };
  it("a spent limit travels to the search tool with its date; another failure stays an ordinary one", async () => {
    const spent = await check(400, SPENT);
    expect(spent).toBeInstanceOf(AccountRefused);
    expect((spent as AccountRefused).fault).toEqual({ kind: "spent", until: "2027-01-01 at 00:00 UTC" });
    expect(await check(529, body("overloaded_error", "Overloaded"))).not.toBeInstanceOf(AccountRefused);
  });
});

// Assumed by Claude: the refusals' wording is in the shapes of Anthropic's pages, read 25 December 2026, and the one staging got on 27 December.
