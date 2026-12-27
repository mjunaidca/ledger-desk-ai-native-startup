// Step 20, stage 5: carrying on one stopped month. Written before the code.
// The firm's stop switch (coordinator.resume) lets the firm's work go on; this carries on ONE month that
// ended "stopped", by running its Workflow again. Only a reviewer assigned to the client may do it; the
// approval page adds the passkey touch in front of it (test/approval/page.test.ts).
// Model answers are recorded: no key and no model call. Everything is made up.
import { env, introspectWorkflowInstance, runInDurableObject } from "cloudflare:test";
import { afterEach, describe, expect, it } from "vitest";
import type { BooksRef, LedgerPort } from "../../src/dsor/types";
import { SETTLING } from "../../src/dsor/door";
import type { DoorStore } from "../../src/dsor/store";
import type { Coordinator, MonthView } from "../../src/month/contract";
import { startMonthIn, workflowIdFor } from "../../src/month/start";
import { CLIENT_1, CLIENT_2, MONTH, PREPARER, REVIEWER, REVIEWER_2 } from "../kit";
import { coordinator, loaded, monthlyClose } from "../month-kit";

type Introspector = Awaited<ReturnType<typeof introspectWorkflowInstance>>;
const open: Introspector[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((i) => i.dispose()));
});

const until = async (ok: () => Promise<boolean>) => {
  for (let i = 0; i < 80; i++) {
    if (await ok()) return true;
    await new Promise((done) => setTimeout(done, 50));
  }
  return false;
};
const batch = (v: MonthView) => {
  if (!v.links.batch) throw new Error("no approval link");
  return v.links.batch;
};
const resumed = (v: MonthView) => v.records.filter((r) => r.body.action === "resumed");

/** A month that the firm's stop switch stopped while it waited for approval; the switch is then let go. */
async function stoppedMonth() {
  const l = await loaded();
  const id = workflowIdFor(l.key);
  const instance = await introspectWorkflowInstance(monthlyClose(), id);
  open.push(instance);
  expect((await startMonthIn(env, l.key)).started).toBe(true);
  await instance.waitForStepResult({ name: "open-approval" });
  const view = () => coordinator(l.key.firmId).inspect(CLIENT_1, MONTH);
  await l.co.stop(REVIEWER.userId);
  await l.co.followLink(batch(await view()), "approve");
  await instance.waitForStatus("complete");
  expect((await view()).matter?.state).toBe("stopped");
  await l.co.resume(REVIEWER.userId);
  return { ...l, id, instance, view };
}

describe("carrying on one stopped month", () => {
  it("a reviewer assigned to the client carries it on: the month runs again from where it stopped and posts once", async () => {
    const m = await stoppedMonth();
    expect(await m.co.resumeMonth(m.key, REVIEWER.userId)).toEqual({ ok: true });
    expect(await until(async () => (await m.view()).matter?.state === "waiting_signature")).toBe(true);
    const v = await m.view();
    expect(v.posted).toHaveLength(2);
    // On record before the Workflow ran again, as the reviewer's own act.
    expect(resumed(v)).toMatchObject([{ kind: "episode", source: "reviewer_link", origin: "confirmed", body: { action: "resumed", by: REVIEWER.userId } }]);
  });

  it("a preparer cannot carry a month on, and nothing runs", async () => {
    const m = await stoppedMonth();
    expect(await m.co.resumeMonth(m.key, PREPARER.userId)).toEqual({ ok: false, reason: "not_allowed" });
    const v = await m.view();
    expect(v.matter?.state).toBe("stopped");
    expect(resumed(v)).toEqual([]);
  });

  it("a reviewer not assigned to the client cannot, even though a reviewer", async () => {
    const m = await stoppedMonth();
    // REVIEWER_2 is assigned to client 1 only.
    expect(await m.co.resumeMonth({ ...m.key, clientId: CLIENT_2 }, REVIEWER_2.userId)).toEqual({ ok: false, reason: "not_allowed" });
  });

  it("while the firm's stop switch is on, no month carries on", async () => {
    const m = await stoppedMonth();
    await m.co.stop(PREPARER.userId);
    expect(await m.co.resumeMonth(m.key, REVIEWER.userId)).toEqual({ ok: false, reason: "firm_stopped" });
    expect((await m.view()).matter?.state).toBe("stopped");
  });

  it("a month that has not stopped is not run again", async () => {
    const l = await loaded();
    const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
    open.push(instance);
    await startMonthIn(env, l.key);
    await instance.waitForStepResult({ name: "open-approval" });
    expect(await l.co.resumeMonth(l.key, REVIEWER.userId)).toEqual({ ok: false, reason: "not_stopped" });
    expect(resumed(await l.co.inspect(CLIENT_1, MONTH))).toEqual([]);
  });

  it("two presses at the same moment carry the month on once", async () => {
    const m = await stoppedMonth();
    const both = await runInDurableObject(m.co as unknown as DurableObjectStub, (o) => {
      const co = o as unknown as Coordinator;
      return Promise.all([co.resumeMonth(m.key, REVIEWER.userId), co.resumeMonth(m.key, REVIEWER.userId)]);
    });
    expect(both.filter((r) => r.ok)).toHaveLength(1);
    expect(both.find((r) => !r.ok)).toEqual({ ok: false, reason: "already_resumed" });
    expect(await until(async () => (await m.view()).matter?.state === "waiting_signature")).toBe(true);
    expect(resumed(await m.view())).toHaveLength(1);
    expect((await m.view()).posted).toHaveLength(2);
  });

  it("another firm's month cannot be named through this firm's coordinator", async () => {
    const m = await stoppedMonth();
    const err = await m.co.resumeMonth({ ...m.key, firmId: "firm-somebody-else" }, REVIEWER.userId).then(() => "no error", (e) => String((e as Error).message));
    expect(err).toMatch(/another firm/);
  });
});

describe("a month that ended because nobody knew whether an entry arrived (step 45)", () => {
  /** The post is cut off, and the read that should settle it fails every time the month tries. */
  async function lostSight(how: "step" | "before-landing") {
    const l = await loaded();
    const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
    open.push(instance);
    await instance.modify((m) => m.disableRetryDelays());
    await startMonthIn(env, l.key);
    await instance.waitForStepResult({ name: "open-approval" });
    const view = () => coordinator(l.key.firmId).inspect(CLIENT_1, MONTH);
    // The books stop answering when asked for one entry by its key. `books.answer` lets them answer again.
    const books = { answer: false };
    await runInDurableObject(l.co as unknown as DurableObjectStub, (o) => {
      const s = (o as unknown as { standInWorld: { adapterFor(b: BooksRef, name?: string): LedgerPort } }).standInWorld;
      const real = s.adapterFor.bind(s);
      s.adapterFor = (b, name) => new Proxy(real(b, name), { get: (t, k) => (k === "findByKey" && !books.answer ? async () => { throw new Error("the books do not answer"); } : Reflect.get(t, k, t)) });
    });
    await l.co.crashAfterNextPost(how);
    await l.co.followLink(batch(await view()), "approve");
    await instance.waitForStatus("complete");
    const v = await view();
    expect(v.matter?.state).toBe("outcome_unknown");
    return { ...l, books, view, lost: v.proposals.find((p) => p.state === "EXECUTING" || p.state === "OUTCOME_UNKNOWN")!.id };
  }
  const settled = (v: MonthView) => v.records.filter((r) => r.body.action === "settled-by-reconciliation").map((r) => r.body);

  it("the books answer again: carried on, it finds the entry there, sends it no second time, and posts the rest", async () => {
    const m = await lostSight("step");
    expect((await m.view()).posted).toHaveLength(1);
    m.books.answer = true;
    expect(await m.co.resumeMonth(m.key, REVIEWER.userId)).toEqual({ ok: true });
    expect(await until(async () => (await m.view()).matter?.state === "waiting_signature")).toBe(true);
    const v = await m.view();
    expect(v.posted).toHaveLength(2);
    expect(new Set(v.posted.map((p) => p.idempotencyKey)).size).toBe(2);
    expect(settled(v)).toMatchObject([{ proposalId: m.lost, landed: true, by: SETTLING }]);
  });

  it("a reviewer said it is not there: the month doesn't call that its own finding, never sends it, names it, and can then go on", async () => {
    const m = await lostSight("before-landing");
    await runInDurableObject(m.co as unknown as DurableObjectStub, (o) => (o as unknown as { standInWorld: { store: DoorStore } }).standInWorld.store.moveProposal(m.key.firmId, m.lost, ["EXECUTING", "OUTCOME_UNKNOWN"], "FAILED", REVIEWER.userId, "a reviewer looked in the books and says it is not there"));
    await m.co.work(m.key, "settle-unknown");
    expect(await m.co.resumeMonth(m.key, REVIEWER.userId)).toEqual({ ok: true });
    expect(await until(async () => (await m.view()).matter?.state === "stopped")).toBe(true);
    const v = await m.view();
    expect(JSON.stringify(v.records.filter((r) => r.body.action === "stopped"))).toContain(m.lost);
    expect(settled(v)).toMatchObject([{ proposalId: m.lost, landed: false, by: "the door's records" }]);
    expect(await m.co.resumeMonth(m.key, REVIEWER.userId)).toEqual({ ok: true });
    expect(await until(async () => (await m.view()).matter?.state === "waiting_signature")).toBe(true);
    expect((await m.view()).posted).toHaveLength(1);
  });
});

describe("the person who started it (step 24, F-14)", () => {
  async function startedBy(who: string) {
    const l = await loaded();
    const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
    open.push(instance);
    expect((await startMonthIn(env, l.key, who)).started).toBe(true);
    return { ...l, instance, view: () => l.co.inspect(CLIENT_1, MONTH) };
  }
  it("still a preparer of this client: the month goes on to its approval, and their start is on record", async () => {
    const m = await startedBy(PREPARER.userId);
    await m.instance.waitForStepResult({ name: "open-approval" });
    const v = await m.view();
    expect(v.matter?.state).toBe("waiting_approval");
    expect(v.records.filter((r) => r.body.action === "started-by")).toMatchObject([{ source: "door", origin: "observed", body: { by: PREPARER.userId } }]);
  });
  it("gone from the firm: the month stops before it reads the books, and a reviewer can carry it on", async () => {
    const m = await startedBy("u-left-the-firm");
    await m.instance.waitForStatus("complete");
    const v = await m.view();
    expect(v.matter?.state).toBe("stopped");
    expect(v.records.some((r) => r.body.step === "read-books")).toBe(false);
    expect(v.proposals).toEqual([]);
    expect(await m.co.resumeMonth(m.key, REVIEWER.userId)).toEqual({ ok: true });
    expect(await until(async () => (await m.view()).matter?.state === "waiting_approval")).toBe(true);
  });
  it("still in the firm, but no longer assigned to this client: the same", async () => {
    // REVIEWER_2 is assigned to client 1 only.
    const l = await loaded();
    const key = { ...l.key, clientId: CLIENT_2 };
    const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(key));
    open.push(instance);
    await startMonthIn(env, key, REVIEWER_2.userId);
    await instance.waitForStatus("complete");
    const v = await l.co.inspect(CLIENT_2, MONTH);
    expect(v.matter?.state).toBe("stopped");
    // For this reason, and before anything was read: the made-up client two could stop for others.
    expect(JSON.stringify(v.records)).toContain("can no longer do that in this firm");
    expect(v.records.some((r) => r.body.step === "read-books")).toBe(false);
  });
});

// Assumed by Claude: None.
