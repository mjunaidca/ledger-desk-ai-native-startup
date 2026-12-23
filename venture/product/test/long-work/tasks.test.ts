// Step 23: a month as an MCP Task. Made-up firm, clients and people.
import { describe, expect, it } from "vitest";
import { signLink } from "../../src/approval/link";
import { workflowIdFor } from "../../src/month/ids";
import { CLIENT_1, CLIENT_2, FIRM_A, FIRM_B, LINK_SECRET, MONTH, NOW, PREPARER, REVIEWER } from "../kit";
import { FULL, longWorkFirm, OLD, PLAIN, rpc, startSaidYes } from "./kit";

const M = { clientId: CLIENT_1, month: MONTH };
const HANDLE = workflowIdFor({ firmId: FIRM_A, ...M });

describe("a month as a task", () => {
  it("start_month answers at once with a task whose handle is the month's Workflow ID, started for the right firm and person", async () => {
    const f = await longWorkFirm();
    const r = (await startSaidYes(f.connection(PREPARER), M)).done;
    expect(r.error).toBeUndefined();
    expect(r.result.resultType).toBe("task");
    // Flat, as the 2026-07-28 Tasks schema says (CreateTaskResult = Result & Task): Claude refused the nested shape live.
    expect(r.result.task).toBeUndefined();
    expect(typeof r.result.createdAt).toBe("string");
    expect(r.result.taskId).toBe(HANDLE);
    expect(r.result.status).toBe("working");
    expect(r.result.pollIntervalMs).toBeGreaterThan(0);
    expect(f.months.started).toEqual([{ ...M, by: PREPARER.userId }]);
  });

  it("an app that does not say it knows tasks gets the ordinary answer, with the handle to ask about", async () => {
    const f = await longWorkFirm();
    const r = (await startSaidYes(f.connection(PREPARER), M, undefined, PLAIN)).done;
    expect(r.result.resultType ?? "complete").toBe("complete");
    expect(JSON.stringify(r.result.content)).toContain(HANDLE);
  });

  it("an app on the 2025 revision gets the ordinary answer too", async () => {
    const f = await longWorkFirm();
    const r = (await startSaidYes(f.connection(PREPARER), M, OLD)).done;
    expect(r.result.resultType).toBeUndefined();
    expect(JSON.stringify(r.result.content)).toContain(HANDLE);
  });

  it("starting twice gives the same handle, and starts nothing twice", async () => {
    const f = await longWorkFirm();
    await startSaidYes(f.connection(PREPARER), M);
    // A month that started asks nothing the second time: starting it again changes nothing.
    const r = await f.ask(PREPARER, "tools/call", { name: "start_month", arguments: M });
    expect(r.result.taskId).toBe(HANDLE);
    expect(f.months.rows.size).toBe(1);
  });

  it("tasks/get and get_job_status report the same status", async () => {
    const f = await longWorkFirm();
    await startSaidYes(f.connection(PREPARER), M);
    const t = (await f.ask(PREPARER, "tasks/get", { taskId: HANDLE })).result;
    const j = (await f.ask(PREPARER, "tools/call", { name: "get_job_status", arguments: { jobId: HANDLE } }, undefined)).result;
    expect(t.status).toBe("working");
    expect(j.structuredContent.job.status).toBe(t.status);
    expect(j.structuredContent.job.statusMessage).toBe(t.statusMessage);
  });

  // 19 December 2026 (the founder's choice after staging): no input request, so no app calls it "a question for you".
  it("a month waiting for the reviewer stays working and gives our own approval page's address in its status, never a form", async () => {
    const f = await longWorkFirm();
    f.months.rows.set(`${CLIENT_1}:${MONTH}`, { state: "waiting_approval", startedAt: "2026-12-05T08:00:00.000Z" });
    // 19 December 2026 (the founder's item 6): the page's token was "tok-1". A wait now asks only the reviewer its
    // signed link is made out to (test/long-work/who-is-asked.test.ts), so the token is a real link for this reviewer.
    const token = await signLink({ reviewerId: REVIEWER.userId, firmId: FIRM_A, ...M, target: { kind: "batch" }, payloadHash: "made-up-hash", expiresAt: NOW.getTime() + 3_600_000 }, LINK_SECRET);
    f.months.pages.set(`${CLIENT_1}:${MONTH}`, [{ decision: "approve", token }]);
    const t = (await f.ask(REVIEWER, "tasks/get", { taskId: HANDLE })).result;
    expect([t.status, t.inputRequests]).toEqual(["working", undefined]);
    expect(t.statusMessage).toContain(`/approve?decision=approve#link=${encodeURIComponent(token)}`);
    expect(JSON.stringify(t)).not.toContain('"form"');
    expect(JSON.stringify(t)).not.toContain("elicitation");
  });

  it("a finished month is completed, a rejected one failed with its reason", async () => {
    const f = await longWorkFirm();
    f.months.rows.set(`${CLIENT_1}:${MONTH}`, { state: "finished", startedAt: "2026-12-05T08:00:00.000Z" });
    f.months.facts = new Map([[`${CLIENT_1}:${MONTH}`, [{ kind: "episode", origin: "observed", body: { step: "hand-over", openItems: 1 } }]]]);
    const done = (await f.ask(PREPARER, "tasks/get", { taskId: HANDLE })).result;
    expect(done.status).toBe("completed");
    // The founder's decision, 18 December 2026: never only "finished".
    expect(done.statusMessage).toBe("The month is signed with 1 open item and handed over. Each open item is in the handover, with what is missing.");
    // Codex finding 7: the result says where the work is, not only the status sentence again.
    expect(done.result.structuredContent).toMatchObject({ state: "signed with 1 open item", openItems: 1 });
    expect(done.result.content[0].text).toMatch(/what_needs_me/);
    // Codex finding 6 (18 December 2026): the signed-in line is on this answer too.
    expect(done.result.content[0].text).toMatch(/^Signed in as preparer at your firm\./);
    expect(done.result.structuredContent.signed_in_as).toBe("Signed in as preparer at your firm.");
    // Step 24 (founder's decision, 18 December 2026): a month signed by a self-confirmed reviewer says so here too.
    f.months.facts = new Map([[`${CLIENT_1}:${MONTH}`, [{ kind: "episode", origin: "observed", body: { step: "hand-over", openItems: 1, signedBySelfConfirmed: true } }]]]);
    const self = (await f.ask(PREPARER, "tasks/get", { taskId: HANDLE })).result;
    expect(self.statusMessage).toBe("The month is signed by a self-confirmed reviewer with 1 open item and handed over. Each open item is in the handover, with what is missing.");
    expect(self.result.structuredContent).toMatchObject({ state: "signed by a self-confirmed reviewer with 1 open item", openItems: 1, signedBySelfConfirmed: true });
    f.months.rows.set(`${CLIENT_1}:${MONTH}`, { state: "rejected", startedAt: "2026-12-05T08:00:00.000Z" });
    const t = (await f.ask(PREPARER, "tasks/get", { taskId: HANDLE })).result;
    expect(t.status).toBe("failed");
    expect(t.error.message).toMatch(/rejected/);
  });

  it("tasks/update and tasks/cancel are acknowledged and change nothing", async () => {
    const f = await longWorkFirm();
    await startSaidYes(f.connection(PREPARER), M);
    expect((await f.ask(PREPARER, "tasks/update", { taskId: HANDLE, inputResponses: { "approve-1": { action: "accept" } } })).error).toBeUndefined();
    expect((await f.ask(PREPARER, "tasks/cancel", { taskId: HANDLE })).error).toBeUndefined();
    expect(f.months.rows.get(`${CLIENT_1}:${MONTH}`)?.state).toBe("started");
  });
});

describe("tenant isolation: a handle is only its own firm's and its assigned people's", () => {
  const same = async (reply: Promise<{ result?: any; error?: { message: string } }>) => {
    const r = await reply;
    expect(r.result?.status).toBeUndefined();
    return r.error?.message ?? r.result?.structuredContent?.returned;
  };
  it("another firm's handle, a client the person is not assigned to, and a made-up handle all get one answer", async () => {
    const f = await longWorkFirm();
    f.months.rows.set(`${CLIENT_2}:${MONTH}`, { state: "started", startedAt: "2026-12-05T08:00:00.000Z" });
    f.months.rows.set(`${CLIENT_1}:${MONTH}`, { state: "started", startedAt: "2026-12-05T08:00:00.000Z" });
    const otherFirm = workflowIdFor({ firmId: FIRM_B, clientId: CLIENT_1, month: MONTH });
    const notAssigned = workflowIdFor({ firmId: FIRM_A, clientId: CLIENT_2, month: MONTH });
    const answers = [
      await same(f.ask(PREPARER, "tasks/get", { taskId: otherFirm })),
      await same(f.ask(PREPARER, "tasks/get", { taskId: notAssigned })),
      await same(f.ask(PREPARER, "tasks/get", { taskId: "close-made-up-1" })),
      await same(f.ask(PREPARER, "tasks/get", { taskId: workflowIdFor({ firmId: FIRM_A, clientId: CLIENT_1, month: "2025-01" }) })),
    ];
    expect(new Set(answers).size).toBe(1);
    const viaTool = await f.ask(PREPARER, "tools/call", { name: "get_job_status", arguments: { jobId: otherFirm } });
    expect(viaTool.result.isError).toBe(true);
    expect(JSON.stringify(viaTool.result)).not.toContain('"job"');
  });
});

// Assumed by Claude:
// - CLIENT_2 has only the reviewer assigned in the shared made-up firm (test/kit.ts), so the preparer may not see it.
