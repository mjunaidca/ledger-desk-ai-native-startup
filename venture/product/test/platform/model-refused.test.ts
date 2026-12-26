// When the Claude API refuses a call, our log says why, and never repeats what the call was about. Written before the code.
// 25 December 2026: staging's search got a 400, and the log held the number only. The replies are made up in the shapes of
// Anthropic's pages on errors and on rate limits, read that day.
import { afterEach, describe, expect, it, vi } from "vitest";
import { MODEL_REGISTRY } from "../../src/platform/models";
import { gatewayFetch } from "../../src/platform/gateway";
import { checkThroughGateway } from "../../src/search/check-model";

const URL_ = "https://workers-binding.ai/ai-gateway/gateways/g/anthropic/v1/messages";
const KEY = "test-only-not-a-real-key";
const CUSTOMER = "Zelda Quill paid 4417.20 to Copper Leaf Plumbing";
const refusal = (type: string, message: string, more: object = {}) => ({ type: "error", error: { type, message, ...more }, request_id: "req_011CSHoEeqs5C35K2UUqR7Fy" });
const LIMIT = "You have reached your specified workspace API usage limits. You will regain access on 2027-01-01 at 00:00 UTC.";

afterEach(() => vi.restoreAllMocks());
function listen() {
  const lines: string[] = [];
  for (const how of ["log", "warn", "error", "info", "debug"] as const) vi.spyOn(console, how).mockImplementation((...a) => void lines.push(a.map(String).join(" ")));
  return { lines, refused: () => lines.filter((l) => l.includes('"model_refused"')).map((l) => JSON.parse(l) as Record<string, unknown>) };
}
async function call(status: number, body: unknown) {
  const log = listen();
  const ai = { fetch: async () => new Response(typeof body === "string" ? body : JSON.stringify(body), { status }) };
  const r = await gatewayFetch(ai as never, () => ({ job: "job-1", worker: "close" }))(URL_, { method: "POST", headers: { "x-api-key": KEY }, body: CUSTOMER });
  return { log, r, text: await r.text() };
}

describe("a refused call", () => {
  it("at the workspace's spend limit: the log says so, with the day it ends and the request's number", async () => {
    const { log } = await call(400, refusal("invalid_request_error", LIMIT));
    expect(log.refused()).toEqual([expect.objectContaining({ correlation: "job-1", worker: "close", status: 400, type: "invalid_request_error", message: LIMIT, request: "req_011CSHoEeqs5C35K2UUqR7Fy" })]);
  });
  it("at the organization's cap: its code and reason are there", async () => {
    const said = "You have reached your API usage limits: your organization has crossed its monthly API usage threshold, set based on your organization's API tier. You will regain access on 2026-09-01 at 00:00 UTC.";
    const { log } = await call(429, refusal("rate_limit_error", said, { details: { error_code: "enforced_spend_limit_reached" } }));
    expect(log.refused()[0]).toMatchObject({ type: "rate_limit_error", code: "enforced_spend_limit_reached", message: "You have reached your API usage limits. You will regain access on 2026-09-01 at 00:00 UTC." });
  });
  it.each([
    ["a message that repeats a customer's words", refusal("invalid_request_error", `messages.0.content: "${CUSTOMER}" is not valid`)],
    ["customer's words after a sentence we know", refusal("invalid_request_error", `${LIMIT} Last message: ${CUSTOMER}`)],
    ["customer's words between two sentences we know", refusal("invalid_request_error", `You have reached your specified API usage limits: ${CUSTOMER}. You will regain access on 2027-01-01 at 00:00 UTC.`)],
    ["customer's words or the key where the type, code and number belong", { type: "error", error: { type: CUSTOMER, message: KEY, details: { error_code: CUSTOMER } }, request_id: `req_${CUSTOMER} ${KEY}` }],
    ["no JSON at all", `<html>${CUSTOMER} ${KEY}</html>`],
  ])("%s: none of it reaches the log, and the refusal still does", async (_n, body) => {
    const { log } = await call(400, body);
    expect(log.refused()).toHaveLength(1);
    expect(log.refused()[0]).toMatchObject({ status: 400 });
    expect(log.lines.join("\n")).not.toMatch(/Zelda|Quill|4417|Copper|test-only/);
  });
  it("a message we don't know is named as not kept, so its absence is not taken for an empty one", async () => {
    const { log } = await call(400, refusal("invalid_request_error", "max_tokens: too large"));
    expect(log.refused()[0]).toMatchObject({ message: "not kept: a message we don't know, 21 characters" });
  });
  it("the caller still gets the whole answer, and an answered call logs nothing here", async () => {
    const body = refusal("overloaded_error", "Overloaded");
    expect(JSON.parse((await call(529, body)).text)).toEqual(body);
    vi.restoreAllMocks();
    expect((await call(200, { id: "msg_1" })).log.refused()).toEqual([]);
  });
});

it("the search's second check: a 400 from the model says why in the log, and its error stays without the reason", async () => {
  const log = listen();
  const ai = { fetch: async () => Response.json(refusal("invalid_request_error", LIMIT), { status: 400 }) };
  const check = checkThroughGateway({ ai: ai as never, gateway: "g", key: KEY, spend: { mayStart: async () => ({ ok: true }), recordUsage: async () => ({ allowed: true, month: "2026-12" }) }, registry: MODEL_REGISTRY, now: () => new Date("2026-12-25T13:58:00Z") });
  await expect(check("firm-a", { correlationId: "job-2", jobKind: "mcp_call", clientId: "client-1" })(CUSTOMER, ["Fuel is paid."])).rejects.toThrow("The second check's model answered 400.");
  expect(log.refused()).toEqual([expect.objectContaining({ correlation: "job-2", worker: "search", message: LIMIT })]);
  expect(log.lines.join("\n")).not.toMatch(/Zelda|test-only/);
});

// Assumed by Claude:
// - None.
