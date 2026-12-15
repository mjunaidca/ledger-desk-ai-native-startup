// Step 16's /live endpoints are removed; the close worker's live set-up still answers only when LIVE_RUNS=on
// (set only in the git-ignored .dev.vars on the founder's computer). Tests never set it for a real model.
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import worker from "../src/index";

describe("step 16's live endpoints (removed 15 December 2026)", () => {
  it("answer 404 even with LIVE_RUNS on, because the spend workers are gone", async () => {
    const req = new Request("http://localhost/live/ask?foundation=pi&conversation=x", {
      method: "POST",
      body: JSON.stringify({ text: "What did we spend on parts and materials last month?", requestId: "r1" }),
    });
    const res = await worker.fetch(req, { ...env, LIVE_RUNS: "on" } as Env);
    expect(res.status).toBe(404);
  });
});

// The close worker can be loaded with a real model only where live runs are switched on.
describe("the close worker's live set-up", () => {
  it("refuses unless LIVE_RUNS is on, so a test or a deployed Worker can never spend", async () => {
    const ns = (env as unknown as { CLOSE_WORKER: DurableObjectNamespace }).CLOSE_WORKER;
    const stub = ns.get(ns.idFromName("live-guard")) as unknown as { setUpLive(world: unknown, model: string): Promise<{ ok: boolean; reason?: string }> };
    const r = await stub.setUpLive({}, "claude-sonnet-5-5");
    expect(r.ok).toBe(false);
    expect(r.reason).toContain("Live runs are off");
  });
});
