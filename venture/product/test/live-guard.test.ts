// The live endpoints spend money on model calls, so they answer only when LIVE_RUNS=on
// (set only in the git-ignored .dev.vars on the founder's computer). Tests never set it.
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import worker from "../src/index";

describe("live endpoints", () => {
  it("answer 404 and call no worker when LIVE_RUNS is not on", async () => {
    const req = new Request("http://localhost/live/ask?foundation=pi&conversation=x", {
      method: "POST",
      body: JSON.stringify({ text: "What did we spend on parts and materials last month?", requestId: "r1" }),
    });
    const res = await worker.fetch(req, { ...env, LIVE_RUNS: undefined } as Env);
    expect(res.status).toBe(404);
  });
});
