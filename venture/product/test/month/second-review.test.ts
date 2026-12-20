// Step 19, what the second independent review of 13 December 2026 found. Everything is made up; no key, no model call.
import { createExecutionContext, createMessageBatch, env, getQueueResult, introspectWorkflowInstance, runInDurableObject } from "cloudflare:test";
import { afterEach, describe, expect, it } from "vitest";
import { exportFileFrom } from "../../src/dsor/adapters";
import type { DoorStore } from "../../src/dsor/store";
import { AdapterError, type AdapterName, type LedgerPort } from "../../src/dsor/types";
import worker from "../../src/index";
import type { Coordinator, MonthWorld, WorkInput, WorkStep } from "../../src/month/contract";
import { queueDueMonths } from "../../src/month/schedule";
import { startMonthIn, workflowIdFor } from "../../src/month/start";
import { booksSeed, CLIENT_1, FIRM_A, MONTH, NOW } from "../kit";
import { ANSWERED, exportArrived, loaded, monthlyClose, monthWorld } from "../month-kit";

type Inside = Coordinator & { standInWorld: { store: DoorStore; books: LedgerPort } };
const inside = <T>(co: unknown, run: (o: Inside) => Promise<T>) => runInDurableObject(co as DurableObjectStub, (o) => run(o as unknown as Inside));

async function approvedByHand(over: Partial<MonthWorld> = {}) {
  const l = await loaded(over);
  await l.co.standIn("openMatter", [l.key, NOW.toISOString()]);
  const work = (step: WorkStep, input?: WorkInput) => l.co.work(l.key, step, input);
  for (const s of ["record-started", "read-books", "prove-balances", "prepare-entries", "open-approval"] as const) expect((await work(s)).halt, s).toBeUndefined();
  const view = () => l.co.inspect(CLIENT_1, MONTH);
  expect(await l.co.followLink((await view()).links.batch as string, "approve")).toEqual({ ok: true });
  return { ...l, work, view };
}
/** The books refuse one post and take the next ones. */
const refuseNextPost = (co: unknown) => inside(co, async (o) => {
  const books = o.standInWorld.books;
  // The function underneath: read through the stand-in it would be one that calls back into itself.
  const post = Object.getOwnPropertyDescriptor(books, "postEntry")?.value as LedgerPort["postEntry"];
  if (!post) throw new Error("the stand-in books have no post of their own");
  Object.assign(books, { postEntry: async () => {
    Object.assign(books, { postEntry: post });
    throw new AdapterError("PERIOD_CLOSED", "The month is closed.");
  } });
});
const states = (v: { proposals: Array<{ state: string }> }) => v.proposals.map((p) => p.state).sort();

describe("finding 1: the client moves to other books after the approval", () => {
  it("nothing is posted or handed over, and the month asks the reviewer again, for the new books", async () => {
    const w = monthWorld();
    const using = (adapter: AdapterName) => ({ ...w.firm, clients: w.firm.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, adapter } : c)) });
    const sheet = JSON.parse(JSON.stringify(exportFileFrom(booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }))).replaceAll(`"${FIRM_A}"`, `"${w.firm.firmId}"`));
    const m = await approvedByHand({ ...w, firm: using("spreadsheet-export"), exports: [sheet] });
    await inside(m.co, (o) => o.standInWorld.store.seed(using("fake")));
    expect((await m.work("post-entries")).halt).toBeUndefined();
    const held = await m.view();
    expect(states(held)).toEqual(["INVALIDATED", "INVALIDATED", "PENDING_APPROVAL", "PENDING_APPROVAL"]);
    expect(held.posted).toEqual([]);
    const asked = await m.work("open-approval");
    expect(asked.waits?.[0]).toMatchObject({ batch: true });
    expect(asked.waits?.[0]?.decision).toBeUndefined();
    await m.co.followLink((await m.view()).links.batch as string, "approve");
    expect((await m.work("post-entries")).halt).toBeUndefined();
    expect((await m.view()).posted).toHaveLength(2);
  });
});

describe("finding 2: a post that did not land never drops out of sight", () => {
  it("settling run again after its answer was lost stops the month again, with the same entry named", async () => {
    const m = await approvedByHand();
    await m.co.crashAfterNextPost("before-landing");
    await m.work("post-entries").catch(() => undefined);
    const first = await m.work("settle-unknown");
    expect(first.halt?.state).toBe("stopped");
    // The engine never heard that answer, so it runs the step again.
    expect(await m.work("settle-unknown")).toEqual(first);
    expect(states(await m.view())).toEqual(["APPROVED", "FAILED"]);
  });

  it("an entry the books refused is told too, when the posting step's own answer was lost", async () => {
    const m = await approvedByHand();
    await refuseNextPost(m.co);
    expect((await m.work("post-entries")).halt?.state).toBe("stopped");
    const failed = (await m.view()).proposals.find((p) => p.state === "FAILED");
    const settled = await m.work("settle-unknown");
    expect(settled.halt?.state).toBe("stopped");
    expect(settled.halt?.reason).toContain(failed?.id);
  });

  it("the posting step run again says the same and posts nothing more, until the stop is on record", async () => {
    const m = await approvedByHand();
    await refuseNextPost(m.co);
    const first = await m.work("post-entries");
    const again = await m.work("post-entries");
    expect(again.halt?.entries).toEqual(first.halt?.entries);
    expect(first.halt?.entries).toHaveLength(1);
    expect((await m.view()).posted).toEqual([]);
    await m.work("end-month", { halt: again.halt as NonNullable<typeof again.halt>, run: 0 });
    await m.work("record-started");
    expect((await m.work("post-entries")).halt).toBeUndefined();
    expect((await m.view()).posted).toHaveLength(1);
  });

  it("once the month has stopped and said so, a later run is not stopped by the same old entry", async () => {
    const m = await approvedByHand();
    await m.co.crashAfterNextPost("before-landing");
    await m.work("post-entries").catch(() => undefined);
    const told = await m.work("settle-unknown");
    await m.work("end-month", { halt: told.halt as NonNullable<typeof told.halt>, run: 0 });
    await m.work("record-started");
    expect(await m.work("settle-unknown")).toEqual({ left: 1 });
  });

  it("the hand-over lists every entry that did not reach the books", async () => {
    const m = await approvedByHand();
    await m.co.crashAfterNextPost("before-landing");
    await m.work("post-entries").catch(() => undefined);
    await m.work("settle-unknown");
    await m.work("post-entries");
    await m.work("hand-over");
    const v = await m.view();
    const failed = v.proposals.filter((p) => p.state === "FAILED").map((p) => p.id);
    expect(failed).toHaveLength(1);
    expect(v.records.find((r) => r.body.step === "hand-over")?.body).toMatchObject({ notPosted: failed });
  });

  // Codex's review of 20 December 2026, finding 5 (step 26): words for an entry have no balance to stand beside.
  it("what the reviewer wrote for an entry that did not reach the books is in the hand-over too", async () => {
    const m = await approvedByHand();
    await m.co.crashAfterNextPost("before-landing");
    await m.work("post-entries").catch(() => undefined);
    await m.work("settle-unknown");
    await m.work("post-entries");
    const id = (await m.view()).proposals.find((p) => p.state === "FAILED")!.id;
    const matterId = (await m.view()).records[0]!.matterId;
    await runInDurableObject(m.co as unknown as DurableObjectStub, (o) =>
      (o as unknown as { standInFile: { append(firmId: string, r: object): Promise<unknown> } }).standInFile.append(m.key.firmId, {
        matterId, kind: "episode", source: "reviewer_link", occurredAt: NOW.toISOString(), idempotencyKey: "answered:test",
        body: { action: "open-items-answered", outcomes: [{ key: `entry:${id}`, what: id, outcome: "Proposed again in December." }], by: "u-reviewer" },
      }));
    await m.work("hand-over");
    expect((await m.view()).records.find((r) => r.body.step === "hand-over")?.body.otherOutcomes).toEqual([{ key: `entry:${id}`, outcome: "Proposed again in December." }]);
  });
});

describe("finding 5: a wait that ends before the link's own deadline", () => {
  const week = 7 * 24 * 3600_000;
  const running: Array<Awaited<ReturnType<typeof introspectWorkflowInstance>>> = [];
  afterEach(async () => {
    await Promise.all(running.splice(0).map((i) => i.dispose()));
  });
  /** A real month whose first wait of this name is ended by the engine at once, long before the deadline. */
  async function endedEarly(wait: string) {
    const l = await loaded();
    const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
    running.push(instance);
    await instance.modify(async (m) => void (await m.forceEventTimeout({ name: wait })));
    await startMonthIn(env, l.key);
    await instance.waitForStepResult({ name: "open-approval" });
    return { ...l, instance, view: () => l.co.inspect(CLIENT_1, MONTH) };
  }

  it("the word of the engine expires nothing: the month is told how long to wait, up to the deadline itself", async () => {
    const l = await loaded();
    await l.co.standIn("openMatter", [l.key, NOW.toISOString()]);
    for (const s of ["record-started", "read-books", "prove-balances", "prepare-entries", "open-approval"] as const) await l.co.work(l.key, s);
    const read = () => l.co.work(l.key, "read-approval", { suffix: "", timedOut: true });
    const early = await read();
    expect(early.decision).toBeUndefined();
    expect(early.waitMs).toBeGreaterThan(week);
    await l.co.setClock(NOW.getTime() + week - 1);
    expect((await read()).decision).toBeUndefined();
    expect((await l.co.inspect(CLIENT_1, MONTH)).proposals.every((p) => p.state === "PENDING_APPROVAL")).toBe(true);
    await l.co.setClock(NOW.getTime() + week);
    expect((await read()).decision).toBe("expired");
  });

  it("a real month goes on waiting, and the approval that comes after it still counts", async () => {
    const r = await endedEarly("wait-for-approval");
    await r.instance.waitForStepResult({ name: "read-approval" });
    expect((await r.view()).matter?.state).toBe("waiting_approval");
    expect(await r.co.followLink((await r.view()).links.batch as string, "approve")).toEqual({ ok: true });
    await r.instance.waitForStepResult({ name: "post-entries" });
    expect((await r.view()).posted).toHaveLength(2);
  });

  it("the same for the signature: the month is finished, not expired", async () => {
    const r = await endedEarly("wait-for-signature");
    await r.co.followLink((await r.view()).links.batch as string, "approve");
    await r.instance.waitForStepResult({ name: "read-signature" });
    expect((await r.view()).matter?.state).toBe("waiting_signature");
    expect(await r.co.followLink((await r.view()).links.signature as string, "sign", ANSWERED)).toEqual({ ok: true });
    await r.instance.waitForStatus("complete");
    expect((await r.view()).matter?.state).toBe("finished");
  });
});

describe("the third review, finding 2: the engine ends the wait for the signature early, again and again", () => {
  it("the month stops for a person; it is not called expired, and the link still counts", async () => {
    const l = await loaded();
    const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
    try {
      await instance.modify(async (m) => {
        for (let i = 1; i <= 20; i++) await m.forceEventTimeout({ name: i === 1 ? "wait-for-signature" : `wait-for-signature-${i}` });
      });
      await startMonthIn(env, l.key);
      await instance.waitForStepResult({ name: "open-approval" });
      await l.co.followLink((await l.co.inspect(CLIENT_1, MONTH)).links.batch as string, "approve");
      await instance.waitForStatus("complete");
      const v = await l.co.inspect(CLIENT_1, MONTH);
      expect(v.matter?.state).toBe("stopped");
      expect(v.records.some((r) => r.body.action === "expired")).toBe(false);
      expect(v.links.signature).toBeTruthy();
    } finally {
      await instance.dispose();
    }
  });
});

describe("the third review, finding 3: the firm is stopped while one entry's outcome is not known", () => {
  it("what was already sent is settled by a read first, and only then does the month stop", async () => {
    const m = await approvedByHand();
    await m.co.crashAfterNextPost("step");
    await m.work("post-entries").catch(() => undefined);
    expect(states(await m.view())).toEqual(["APPROVED", "EXECUTING"]);
    await m.co.stop(m.world.reviewer.userId);
    expect(await m.work("post-entries")).toEqual({ unknown: true });
    expect(await m.work("settle-unknown")).toEqual({ left: 1 });
    expect(states(await m.view())).toEqual(["APPROVED", "COMMITTED"]);
    // Nothing new goes out while the firm is stopped.
    expect((await m.work("post-entries")).halt?.state).toBe("stopped");
    expect((await m.view()).posted).toHaveLength(1);
  });
});

describe("finding 4: an event for an older month, while the firm is stopped", () => {
  const app = worker as unknown as { queue(b: MessageBatch<unknown>, e: Env, c: ExecutionContext): Promise<void> };
  const deliver = async (body: unknown) => {
    const batch = createMessageBatch("month-events", [{ id: `m-${crypto.randomUUID()}`, timestamp: new Date(), attempts: 1, body }]);
    const ctx = createExecutionContext();
    await app.queue(batch, env as Env, ctx);
    return getQueueResult(batch, ctx);
  };

  it("the schedule queues it again at every run, and it starts after the firm resumes", async () => {
    const { world, co, key } = await loaded();
    await co.stop(world.reviewer.userId);
    await deliver({ kind: "export-arrived", event: exportArrived(key) });
    expect((await co.inspect(CLIENT_1, MONTH)).matter?.state).toBe("starting");
    const run = async () => {
      const sent: unknown[] = [];
      // Three months later, and the client has no day of its own.
      await queueDueMonths({
        at: new Date("2027-03-05T12:00:00.000Z"),
        firmIds: async () => [key.firmId],
        due: (_f, at) => co.dueClients(at.getTime()),
        waitingToStart: async (f) => (await co.standIn("monthsToCheck", [f, "2027-03-05T12:00:00.000Z"])).filter((x) => x.matter.state === "starting").map((x) => x.matter),
        send: async (m) => void sent.push(...m),
      });
      return sent;
    };
    const message = { kind: "month-due", firmId: key.firmId, clientId: CLIENT_1, month: MONTH };
    expect(await run()).toEqual([message]);
    await deliver(message);
    expect((await co.inspect(CLIENT_1, MONTH)).matter?.state).toBe("starting");
    await co.resume(world.reviewer.userId);
    for (const m of await run()) await deliver(m);
    expect((await co.inspect(CLIENT_1, MONTH)).matter?.state).not.toBe("starting");
    expect(await run()).toEqual([]);
  });

  it("a month that is due by its day as well is queued once, and one firm's failure does not hold up another", async () => {
    const sent: unknown[] = [];
    const send = async (m: unknown[]) => void sent.push(...m);
    const at = new Date("2026-12-05T12:00:00.000Z");
    const both = { clientId: CLIENT_1, month: MONTH };
    expect(await queueDueMonths({ at, firmIds: async () => ["firm-a"], due: async () => [CLIENT_1], waitingToStart: async () => [both, { clientId: CLIENT_1, month: "2026-08" }], send })).toEqual({ queued: 2 });
    expect(sent).toEqual([MONTH, "2026-08"].map((month) => ({ kind: "month-due", firmId: "firm-a", clientId: CLIENT_1, month })));
    sent.length = 0;
    const waitingToStart = async (f: string) => { if (f === "firm-a") throw new Error("down"); return [both]; };
    await expect(queueDueMonths({ at, firmIds: async () => ["firm-a", "firm-b"], due: async (f) => (f === "firm-a" ? [CLIENT_1] : []), waitingToStart, send })).rejects.toThrow(/1 of 2 firms/);
    // What the day says is due does not wait for the other look.
    expect(sent).toHaveLength(2);
  });
});
