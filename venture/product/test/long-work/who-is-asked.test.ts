// 19 December 2026, the founder's item 6: "After start_month Claude said 'a question only you can answer' but showed
// the SIGN link. The task's input-required text must name what it really asks (sign) and the question must reach the
// person who can answer it." A month's link is made out to one reviewer (src/month/work.ts), and the page refuses
// anyone else. So the task asks only that reviewer, in words that name the act; everyone else is told who it waits
// for and is given no link. Signing stays on Ledger Desk's own page, signed in, with the passkey. Written before the fix.
//
// Changed the same day, after the founder's next look at staging: 'Claude still says "has a question for you" when what
// it shows is the sign link', and after the link was used, 'Claude said the question was "no longer open… may have
// expired", which is confusing.' Both words are Claude's own, for any input request. The founder chose to drop the
// input request: the task stays "working", its status says "Waiting for your signature" with the page's address, and
// once the page is used the status says what was done there. Written before the change.
import { describe, expect, it } from "vitest";
import { signLink } from "../../src/approval/link";
import { workflowIdFor } from "../../src/month/ids";
import type { Caller } from "../../src/dsor/types";
import { CLIENT_1, FIRM_A, LINK_SECRET, MONTH, NOW, PREPARER, REVIEWER, REVIEWER_2 } from "../kit";
import { BASE } from "../tenant/auth-kit";
import { longWorkFirm } from "./kit";

const M = { clientId: CLIENT_1, month: MONTH };
const HANDLE = workflowIdFor({ firmId: FIRM_A, ...M });
const link = (kind: "workpapers" | "batch", reviewerId = REVIEWER.userId) =>
  signLink({ reviewerId, firmId: FIRM_A, ...M, target: { kind }, payloadHash: "made-up-hash", expiresAt: NOW.getTime() + 3_600_000 }, LINK_SECRET);

/** A month in the case file at `state`, with its one open page, as the firm's coordinator would list it. */
async function waiting(state: "waiting_signature" | "waiting_approval", token?: string) {
  const f = await longWorkFirm();
  f.months.rows.set(`${CLIENT_1}:${MONTH}`, { state, startedAt: "2026-12-05T08:00:00.000Z" });
  const decision = state === "waiting_signature" ? ("sign" as const) : ("approve" as const);
  const t = token ?? (await link(state === "waiting_signature" ? "workpapers" : "batch"));
  f.months.pages.set(`${CLIENT_1}:${MONTH}`, [{ decision, token: t }]);
  return { f, token: t };
}
const asks = (task: any) => Object.values(task.inputRequests ?? {}) as any[];
/** The words a person and the app read: the status and every input request's message. */
const words = (task: any) => [task.statusMessage, ...asks(task).map((a) => a.params.message)].join(" ");

describe("a month that waits for a signature, after start_month in an app that knows tasks", () => {
  it("tells the reviewer it is made out to, with no input request: sign the workpapers on our own page, with the passkey, at this address", async () => {
    const { f, token } = await waiting("waiting_signature");
    const t = (await f.ask(REVIEWER, "tools/call", { name: "start_month", arguments: M })).result;
    expect(t.taskId).toBe(HANDLE);
    // No input request, so no app labels it "a question for you".
    expect([t.status, t.inputRequests]).toEqual(["working", undefined]);
    expect(t.statusMessage).toMatch(/^Waiting for your signature/);
    expect(t.statusMessage).toContain(`${BASE}/approve?decision=sign#link=${encodeURIComponent(token)}`);
    expect(t.statusMessage).toMatch(/workpapers/);
    expect(t.statusMessage).toMatch(/Ledger Desk's own/);
    expect(t.statusMessage).toMatch(/passkey/);
    // Not a question: nothing is answered in the chat, and the AI does not sign.
    expect(words(t)).not.toMatch(/question|answer/i);
    expect(t.statusMessage).toMatch(/not in this chat/);
    // Asked again by handle, the same.
    const again = (await f.ask(REVIEWER, "tasks/get", { taskId: HANDLE })).result;
    expect([again.status, again.inputRequests, again.statusMessage]).toEqual(["working", undefined, t.statusMessage]);
  });

  it.each<[string, Caller]>([
    ["a preparer", PREPARER],
    ["a second reviewer the link is not made out to", REVIEWER_2],
  ])("is not put to %s: it says it waits for the firm's reviewer, and gives no link", async (_n, person) => {
    const { f, token } = await waiting("waiting_signature");
    const t = (await f.ask(person, "tools/call", { name: "start_month", arguments: M })).result;
    expect(t.status).toBe("working");
    expect(t.inputRequests).toBeUndefined();
    expect(t.statusMessage).toMatch(/waits for the firm's reviewer to sign/);
    expect(t.statusMessage).toMatch(/Nothing is asked of you/);
    expect(t.statusMessage).not.toMatch(/question|answer/i);
    expect(JSON.stringify(t)).not.toContain(encodeURIComponent(token));
    // Asked again later, by handle and by tool, the same.
    const again = (await f.ask(person, "tasks/get", { taskId: HANDLE })).result;
    expect([again.status, again.inputRequests]).toEqual(["working", undefined]);
    const job = (await f.ask(person, "tools/call", { name: "get_job_status", arguments: { jobId: HANDLE } })).result;
    expect(JSON.stringify(job)).not.toContain(encodeURIComponent(token));
    expect(job.structuredContent.job.statusMessage).toBe(t.statusMessage);
  });

  it("a page whose link we did not sign asks nobody, not even a reviewer", async () => {
    const { f } = await waiting("waiting_signature", "made-up-token");
    const t = (await f.ask(REVIEWER, "tasks/get", { taskId: HANDLE })).result;
    expect([t.status, t.inputRequests]).toEqual(["working", undefined]);
  });
});

describe("a month that waits for approval asks the same way", () => {
  it("the reviewer it is made out to is told to approve or reject on our own page; a preparer is told who decides", async () => {
    const { f, token } = await waiting("waiting_approval");
    const r = (await f.ask(REVIEWER, "tasks/get", { taskId: HANDLE })).result;
    expect([r.status, r.inputRequests]).toEqual(["working", undefined]);
    expect(r.statusMessage).toContain(`${BASE}/approve?decision=approve#link=${encodeURIComponent(token)}`);
    expect(r.statusMessage).toMatch(/^Waiting for your decision: approve or reject/);
    expect(words(r)).not.toMatch(/question|answer/i);
    const p = (await f.ask(PREPARER, "tasks/get", { taskId: HANDLE })).result;
    expect([p.status, p.inputRequests]).toEqual(["working", undefined]);
    expect(p.statusMessage).toMatch(/waits for the firm's reviewer to approve or reject/);
  });
});

describe("after the page is used, the task says what was done there", () => {
  /** The month still at `state` a moment after the press, its one link decided with `status`. */
  async function used(state: "waiting_signature" | "waiting_approval", status: "signed" | "approved" | "rejected") {
    const f = await longWorkFirm();
    f.months.rows.set(`${CLIENT_1}:${MONTH}`, { state, startedAt: "2026-12-05T08:00:00.000Z" });
    const token = await link(state === "waiting_signature" ? "workpapers" : "batch");
    f.months.decided = new Map([[`${CLIENT_1}:${MONTH}`, [{ decision: state === "waiting_signature" ? "sign" : "approve", token, status }]]]);
    return { f, token };
  }
  const NOT_SAID = /question|answer|expired|no longer open/i;

  it("the reviewer who signed reads that they signed and the month is being handed over, not that a question expired", async () => {
    const { f, token } = await used("waiting_signature", "signed");
    const t = (await f.ask(REVIEWER, "tasks/get", { taskId: HANDLE })).result;
    expect([t.status, t.inputRequests]).toEqual(["working", undefined]);
    expect(t.statusMessage).toMatch(/^You signed this month's workpapers on Ledger Desk's own signing page/);
    expect(t.statusMessage).toMatch(/handed over/);
    expect(t.statusMessage).not.toMatch(NOT_SAID);
    expect(JSON.stringify(t)).not.toContain(encodeURIComponent(token));
  });

  it("anyone else reads that the firm's reviewer signed, not that it still waits for a signature", async () => {
    const { f } = await used("waiting_signature", "signed");
    const t = (await f.ask(PREPARER, "tasks/get", { taskId: HANDLE })).result;
    expect(t.statusMessage).toMatch(/^The firm's reviewer signed this month's workpapers/);
    expect(t.statusMessage).not.toMatch(/waits for the firm's reviewer to sign/);
    expect(t.statusMessage).not.toMatch(NOT_SAID);
  });

  it.each<["approved" | "rejected", RegExp]>([
    ["approved", /^You approved this month's entries on Ledger Desk's own approval page/],
    ["rejected", /^You rejected entries on Ledger Desk's own approval page, and nothing you rejected is posted/],
  ])("the reviewer who %s the entries reads what they did", async (status, says) => {
    const { f } = await used("waiting_approval", status);
    const t = (await f.ask(REVIEWER, "tasks/get", { taskId: HANDLE })).result;
    expect([t.status, t.inputRequests]).toEqual(["working", undefined]);
    expect(t.statusMessage).toMatch(says);
    expect(t.statusMessage).not.toMatch(NOT_SAID);
  });

  it("a page decided by another reviewer is not reported to this one as theirs", async () => {
    const f = await longWorkFirm();
    f.months.rows.set(`${CLIENT_1}:${MONTH}`, { state: "waiting_signature", startedAt: "2026-12-05T08:00:00.000Z" });
    f.months.decided = new Map([[`${CLIENT_1}:${MONTH}`, [{ decision: "sign", token: await link("workpapers", REVIEWER_2.userId), status: "signed" }]]]);
    const t = (await f.ask(REVIEWER, "tasks/get", { taskId: HANDLE })).result;
    expect(t.statusMessage).toMatch(/^The firm's reviewer signed/);
    expect(t.statusMessage).not.toMatch(/^You/);
  });
});

// Assumed by Claude:
// - How Claude words the status to the person is Claude's own. What is tested here is what we send it: the status,
//   its words and who gets the address. Whether Claude now says "sign" is checked live, after a deploy.
// - We know a page was used only when it was decided there. Opening it without pressing changes nothing we record,
//   so the status still says the month waits for the signature, with the address.
