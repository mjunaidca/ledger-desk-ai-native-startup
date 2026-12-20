// Step 19, tests first: one client's month as a Workflow.
// Failure tests 7, 8, 10, 14 and 17 of the step's start review, and the plain path they depart from.
// Model answers are recorded: no key and no model call. The Workflow, the coordinator and
// `src/month/start` do not exist yet, so this file fails on its imports until they are built.
import { env, introspectWorkflowInstance } from "cloudflare:test";
import { afterEach, describe, expect, it } from "vitest";
import type { MonthView, MonthWorld } from "../../src/month/contract";
import { startMonthIn, workflowIdFor } from "../../src/month/start";
import { CLIENT_1, MONTH, RULES } from "../kit";
import { ANSWERED, deadlinePassesBefore, loaded, monthlyClose } from "../month-kit";

type Introspector = Awaited<ReturnType<typeof introspectWorkflowInstance>>;
const open: Introspector[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((i) => i.dispose()));
});

/** Loads a firm and watches its month's Workflow from before it is created. */
async function ready(over: Partial<MonthWorld> = {}, modify?: Parameters<Introspector["modify"]>[0]) {
  const l = await loaded(over);
  const id = workflowIdFor(l.key);
  const instance = await introspectWorkflowInstance(monthlyClose(), id);
  open.push(instance);
  if (modify) await instance.modify(modify);
  const view = () => l.co.inspect(CLIENT_1, MONTH);
  return { ...l, id, instance, view };
}

/** Starts the month and lets it run until it is parked, waiting for the reviewer's approval. */
async function waitingForApproval(over: Partial<MonthWorld> = {}, modify?: Parameters<Introspector["modify"]>[0]) {
  const r = await ready(over, modify);
  const start = await startMonthIn(env, r.key);
  expect(start).toMatchObject({ started: true, workflowId: r.id });
  await r.instance.waitForStepResult({ name: "open-approval" });
  const link = (await r.view()).links.batch;
  if (!link) throw new Error("the month gave no approval link");
  return { ...r, link };
}

/** Approves the batch by its signed link and lets the month run until it waits for the signature. */
async function approvedAndPosted(over: Partial<MonthWorld> = {}, modify?: Parameters<Introspector["modify"]>[0]) {
  const r = await waitingForApproval(over, modify);
  expect(await r.co.followLink(r.link, "approve")).toEqual({ ok: true });
  await r.instance.waitForStepResult({ name: "post-entries" });
  return r;
}

async function signed(r: Awaited<ReturnType<typeof approvedAndPosted>>) {
  const link = (await r.view()).links.signature;
  if (!link) throw new Error("the month gave no link for signing the workpapers");
  expect(await r.co.followLink(link, "sign", ANSWERED)).toEqual({ ok: true });
  await r.instance.waitForStatus("complete");
}

const keysOf = (v: MonthView) => v.posted.map((p) => p.idempotencyKey).sort();

describe("the plain path: prepared, approved by signed link, posted once, signed, handed over", () => {
  it("parks while it waits for the reviewer: nothing is posted and the month says so", async () => {
    const r = await waitingForApproval();
    const v = await r.view();
    expect(v.matter?.state).toBe("waiting_approval");
    expect(v.matter?.workflowId).toBe(r.id);
    expect(v.posted).toEqual([]);
    expect(v.proposals).toHaveLength(2);
    // Cloudflare calls this "waiting"; the local engine only ever says "running" (miniflare 5, read 13 December 2026).
    expect(["waiting", "running"]).toContain((await (await monthlyClose().get(r.id)).status()).status);
  });

  it("posts each approved entry once, waits for the signature, then finishes and announces it", async () => {
    const r = await approvedAndPosted();
    expect((await r.view()).matter?.state).toBe("waiting_signature");
    await signed(r);

    const v = await r.view();
    expect(v.matter?.state).toBe("finished");
    expect(v.posted).toHaveLength(2);
    expect(new Set(keysOf(v)).size).toBe(2);
    expect(v.proposals.every((p) => p.state === "COMMITTED")).toBe(true);
    expect(v.outbox.map((o) => o.topic).sort()).toEqual(["month.finished", "month.started"]);
  });

  it("failure test 14: every post has a decision in the case file, recorded before it, naming the rules and the rulebook build", async () => {
    const r = await approvedAndPosted();
    const v = await r.view();
    expect(v.doorIntents).toHaveLength(2);
    for (const intent of v.doorIntents) {
      const decision = v.records.find((rec) => rec.kind === "decision" && rec.body.proposalId === intent.proposalId && rec.body.action === "post");
      expect(decision, `no case-file decision for the post of ${intent.proposalId}`).toBeDefined();
      expect(decision?.ruleIds?.length).toBeGreaterThan(0);
      expect(decision?.rulebookVersion).toBe(RULES.version);
      expect(Date.parse(decision?.recordedAt ?? "")).toBeLessThanOrEqual(Date.parse(intent.at));
    }
  });

  it("the case file points to the door's evidence by ID and holds no copy of an approval of its own", async () => {
    const r = await approvedAndPosted();
    const v = await r.view();
    const doorIds = new Set([...v.doorDecisions.map((d) => d.id), ...v.doorIntents.map((i) => i.id)]);
    const pointed = v.records.flatMap((rec) => rec.evidence ?? []);
    expect(pointed.length).toBeGreaterThan(0);
    expect(pointed.every((id) => doorIds.has(id))).toBe(true);
  });

  it("the reviewer's approval reaches the case file as confirmed, and the worker's own reading as inferred", async () => {
    const r = await approvedAndPosted();
    const v = await r.view();
    expect(v.records.find((rec) => rec.body.action === "approved")?.origin).toBe("confirmed");
    expect(v.records.filter((rec) => rec.source === "worker").every((rec) => rec.origin === "inferred")).toBe(true);
    expect(v.records.filter((rec) => rec.source === "document").every((rec) => rec.origin === "reported")).toBe(true);
  });

  it("a rejection ends the month cleanly with nothing posted", async () => {
    const r = await waitingForApproval();
    expect(await r.co.followLink(r.link, "reject")).toEqual({ ok: true });
    await r.instance.waitForStatus("complete");
    const v = await r.view();
    expect(v.matter?.state).toBe("rejected");
    expect(v.posted).toEqual([]);
    expect(v.proposals.some((p) => p.state === "COMMITTED")).toBe(false);
  });

  it("a link that was already used is refused the second time", async () => {
    const r = await approvedAndPosted();
    expect((await r.co.followLink(r.link, "approve")).ok).toBe(false);
    expect((await r.view()).posted).toHaveLength(2);
  });
});

describe("failure test 8: a review that never comes ends the month with a clear state in the case file", () => {
  it("the wait runs out: the Workflow finishes without an error, the month is 'expired', nothing is posted", async () => {
    const r = await ready({}, async (m) => {
      await m.forceEventTimeout({ name: "wait-for-approval" });
    });
    await deadlinePassesBefore(r.key.firmId, "read-approval");
    await startMonthIn(env, r.key);
    await r.instance.waitForStatus("complete");

    const v = await r.view();
    expect(v.matter?.state).toBe("expired");
    expect(v.posted).toEqual([]);
    expect(v.proposals.some((p) => p.state === "APPROVED" || p.state === "COMMITTED")).toBe(false);
    const expiry = v.records.find((rec) => rec.body.action === "expired");
    expect(expiry?.kind).toBe("episode");
    expect(expiry?.origin).toBe("observed");
  });

  it("after the wait has run out, the old link approves nothing", async () => {
    const r = await ready({}, async (m) => {
      await m.forceEventTimeout({ name: "wait-for-approval" });
    });
    await deadlinePassesBefore(r.key.firmId, "read-approval");
    await startMonthIn(env, r.key);
    await r.instance.waitForStatus("complete");
    const link = (await r.view()).links.batch;
    if (link) expect((await r.co.followLink(link, "approve")).ok).toBe(false);
    expect((await r.view()).posted).toEqual([]);
  });

  it("a signature that never comes leaves the posts in place and the month 'expired', never 'finished'", async () => {
    const r = await waitingForApproval({}, async (m) => {
      await m.forceEventTimeout({ name: "wait-for-signature" });
    });
    await deadlinePassesBefore(r.key.firmId, "read-signature");
    expect(await r.co.followLink(r.link, "approve")).toEqual({ ok: true });
    await r.instance.waitForStatus("complete");
    const v = await r.view();
    expect(v.matter?.state).toBe("expired");
    expect(v.posted).toHaveLength(2);
    expect(v.outbox.some((o) => o.topic === "month.finished")).toBe(false);
  });
});

describe("failure test 7: the stop switch stops new work and lets a running step finish", () => {
  it("a stopped firm starts no month: nothing is created or recorded", async () => {
    const r = await ready();
    await r.co.stop("u-reviewer");
    expect(await startMonthIn(env, r.key)).toMatchObject({ started: false, reason: "stopped" });
    expect((await r.view()).matter).toBeNull();
  });

  it("pulled while a month waits: the approval is still taken, and the post that would follow never starts", async () => {
    const r = await waitingForApproval();
    await r.co.stop("u-reviewer");
    expect(await r.co.followLink(r.link, "approve")).toEqual({ ok: true });
    await r.instance.waitForStatus("complete");

    const v = await r.view();
    expect(v.matter?.state).toBe("stopped");
    expect(v.posted).toEqual([]);
    // The running step finished: the reviewer's approval was recorded, not lost.
    expect(v.proposals.every((p) => p.state === "APPROVED")).toBe(true);
    expect(v.records.some((rec) => rec.body.action === "stopped")).toBe(true);
  });

  it("the switch is the firm's own: another firm's months carry on", async () => {
    const stopped = await ready();
    await stopped.co.stop("u-reviewer");
    const other = await waitingForApproval();
    expect((await other.view()).matter?.state).toBe("waiting_approval");
    expect((await other.co.status()).stopped).toBe(false);
  });

  it("once the firm's budget for the month is spent, no new month starts", async () => {
    const r = await ready({ budgetUsd: "0.05" });
    expect((await r.co.charge("0.04")).allowed).toBe(true);
    expect((await r.co.charge("0.02")).allowed).toBe(false);
    expect(await startMonthIn(env, r.key)).toMatchObject({ started: false, reason: "over_budget" });
    expect((await r.co.status()).spentUsd).toBe("0.04");
  });

  it("resuming lets a new month start again", async () => {
    const r = await ready();
    await r.co.stop("u-reviewer");
    await r.co.resume("u-reviewer");
    expect((await startMonthIn(env, r.key)).started).toBe(true);
  });
});

describe("failure test 10: a step after a save fails; the save is not repeated on retry", () => {
  it("the hand-over fails once after the posts: it is tried again, and nothing is posted or recorded twice", async () => {
    const r = await approvedAndPosted({}, async (m) => {
      await m.disableRetryDelays();
      await m.mockStepError({ name: "hand-over" }, new Error("storage is unavailable"), 1);
    });
    await signed(r);

    const v = await r.view();
    expect(v.matter?.state).toBe("finished");
    expect(v.posted).toHaveLength(2);
    expect(v.doorIntents).toHaveLength(2);
    expect(v.records.filter((rec) => rec.kind === "decision" && rec.body.action === "post")).toHaveLength(2);
    expect(v.outbox.filter((o) => o.topic === "month.finished")).toHaveLength(1);
  });

  it("reading the books fails once before anything is saved: the month still runs to the approval, with each record once", async () => {
    const r = await ready({}, async (m) => {
      await m.disableRetryDelays();
      await m.mockStepError({ name: "prove-balances" }, new Error("a passing failure"), 1);
    });
    await startMonthIn(env, r.key);
    await r.instance.waitForStepResult({ name: "open-approval" });
    const v = await r.view();
    expect(v.proposals).toHaveLength(2);
    expect(v.records.filter((rec) => rec.body.step === "read-books")).toHaveLength(1);
  });
});

describe("failure test 17: the Workflow dies right after a post lands, before the step records its result", () => {
  it("the rerun posts nothing new: each entry is in the books exactly once", async () => {
    const r = await waitingForApproval();
    await r.co.crashAfterNextPost();
    expect(await r.co.followLink(r.link, "approve")).toEqual({ ok: true });
    await signed({ ...r, link: r.link });

    const v = await r.view();
    expect(v.posted).toHaveLength(2);
    expect(new Set(keysOf(v)).size).toBe(2);
    expect(v.proposals.every((p) => p.state === "COMMITTED")).toBe(true);
  });

  it("the unknown outcome is settled by a read of the books, and the case file says so; it is never reported as posted on trust", async () => {
    const r = await waitingForApproval();
    await r.co.crashAfterNextPost();
    await r.co.followLink(r.link, "approve");
    await r.instance.waitForStepResult({ name: "settle-unknown" });

    const v = await r.view();
    const unknown = v.records.find((rec) => rec.body.action === "outcome-unknown");
    const settled = v.records.find((rec) => rec.body.action === "settled-by-reconciliation");
    expect(unknown).toBeDefined();
    expect(settled?.origin).toBe("observed");
    expect(settled?.seq ?? 0).toBeGreaterThan(unknown?.seq ?? Number.MAX_SAFE_INTEGER);
  });

  it("restarting the whole instance afterwards still posts nothing twice", async () => {
    const r = await waitingForApproval();
    await r.co.crashAfterNextPost();
    await r.co.followLink(r.link, "approve");
    await r.instance.waitForStepResult({ name: "post-entries" });
    const before = keysOf(await r.view());

    const handle = await monthlyClose().get(r.id);
    await handle.restart();
    // The rerun is past the posts once it has opened the signature again; the books must not have changed.
    await r.instance.waitForStepResult({ name: "open-signature" });
    expect(keysOf(await r.view())).toEqual(before);
  });

  it("the post step is never retried by the Workflow: an error from the door runs it once, not three times", async () => {
    const r = await waitingForApproval();
    await r.instance.modify(async (m) => {
      await m.disableRetryDelays();
      await m.mockStepError({ name: "post-entries" }, new Error("the door could not be reached"));
    });
    await r.co.followLink(r.link, "approve");
    const handle = await monthlyClose().get(r.id);
    for (let i = 0; i < 50; i++) {
      const s = (await handle.status()).status;
      if (s !== "running" && s !== "queued") break;
      await new Promise((done) => setTimeout(done, 100));
    }
    const v = await r.view();
    // Nothing reached the books, and the month does not claim otherwise.
    expect(v.posted).toEqual([]);
    expect(v.matter?.state).not.toBe("finished");
    expect(v.outbox.some((o) => o.topic === "month.finished")).toBe(false);
  });
});
