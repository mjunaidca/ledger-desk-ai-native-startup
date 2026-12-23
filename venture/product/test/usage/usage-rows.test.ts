// Step 25, item 3, tests first: every job writes one usage row per model call, all with that job's one correlation ID;
// the ID is on every log line of the job; and the firm's spending and its usage rows agree. Written before the worker
// and the coordinator wrote any usage row, and seen failing first.
// Model answers are recorded: no key and no model call. Where a test needs a cost, the worker's per-call meter is set
// by hand, as test/month/desk-and-budget.test.ts does. Everything is made up.
import { env, introspectWorkflowInstance, runInDurableObject } from "cloudflare:test";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Caller } from "../../src/dsor/types";
import type { MonthKey } from "../../src/month/contract";
import { startMonthIn, workflowIdFor } from "../../src/month/start";
import { monthJobId, type CallRow, type UsageBatch } from "../../src/usage/usage";
import { toOtlp } from "../../src/trace/otlp";
import { openItemsOf } from "../../src/month/end-state";
import type { CloseWorker as CloseWorkerClass, ModelCall } from "../../src/worker/close-worker";
import { CLIENT_1, MONTH, REVIEWER } from "../kit";
import { ANSWERED, loaded, monthlyClose, SCRIPT } from "../month-kit";
/** Step 29: the router hands every request to Pi's recorded answers. */
const RECORDED_ONLY = [{ id: "recorded-claude", host: "anthropic", status: "active", contextLimit: 1_000_000, priceIn: 0, priceOut: 0, dataClasses: ["personal"], passed: ["chat", "prepare_month"] }];

const ASK = Object.keys(SCRIPT)[0]!;
const MODEL = "claude-sonnet-5-5"; // $2 per million input tokens (src/prices.ts)
const TWO_CALLS = "Show me this client's open items.";

type Introspector = Awaited<ReturnType<typeof introspectWorkflowInstance>>;
const watching: Introspector[] = [];
afterEach(async () => {
  vi.restoreAllMocks();
  await Promise.all(watching.splice(0).map((i) => i.dispose()));
});

let n = 0;
const staff = (firmId: string): Caller => ({ ...REVIEWER, firmId });
function chatFor(key: MonthKey, person: Caller) {
  const ns = (env as Env).CLOSE_WORKER;
  return ns.get(ns.idFromName(`chat:${key.firmId}:${person.userId}:${key.clientId}:${key.month}:u${n++}`));
}
type Co = Awaited<ReturnType<typeof loaded>>["co"] & { usageRows(): Promise<UsageBatch>; recordUsage(firmId: string, u: unknown): Promise<{ allowed: boolean; month: string }> };
const rowsOf = async (co: unknown) => (co as Co).usageRows();
const sum = (rows: CallRow[]) => rows.reduce((s, r) => s + BigInt(r.cost.replace(".", "")), 0n);
const usd = (micros: bigint) => `${micros / 1_000_000n}.${(micros % 1_000_000n).toString().padStart(6, "0")}`;

/** A conversation whose script makes the model call a tool and then answer: two model calls in one turn. */
async function chatWithTwoCalls() {
  const l = await loaded();
  const person = staff(l.world.firm.firmId);
  const stub = chatFor(l.key, person);
  const chat = stub as unknown as CloseWorkerClass;
  await chat.askAsIn(person, l.key, { text: ASK, requestId: "warm-up" });
  await runInDurableObject(stub, async (_o, state) => {
    const script = (state.storage.kv.get("recorded-script") ?? {}) as Record<string, unknown>;
    state.storage.kv.put("recorded-script", { ...script, [TWO_CALLS]: [{ toolCall: { name: "what_needs_me", args: { clientId: l.key.clientId, month: l.key.month } } }, { text: "Done." }] });
  });
  return { ...l, person, stub, chat };
}

/** Every line written to the console while `fn` runs. */
async function linesDuring<T>(fn: () => Promise<T>): Promise<{ out: T; lines: string[] }> {
  const lines: string[] = [];
  for (const level of ["log", "warn", "error", "info", "debug"] as const) vi.spyOn(console, level).mockImplementation((...a: unknown[]) => void lines.push(a.map(String).join(" ")));
  const out = await fn();
  vi.restoreAllMocks();
  return { out, lines };
}

describe("a chat turn is one job", () => {
  it("writes exactly one usage row per model call, all with the turn's one correlation ID, and one job row", async () => {
    const c = await chatWithTwoCalls();
    const before = await rowsOf(c.co);
    const callsBefore = (await c.chat.usage()).calls;
    await c.chat.askAsIn(c.person, c.key, { text: TWO_CALLS, requestId: "r-two" });
    const made = (await c.chat.usage()).calls - callsBefore;
    expect(made).toBe(2);

    const after = await rowsOf(c.co);
    const fresh = after.calls.filter((r) => !before.calls.some((b) => b.callId === r.callId));
    expect(fresh).toHaveLength(made);
    expect(new Set(fresh.map((r) => r.correlationId)).size).toBe(1);
    const correlation = fresh[0]!.correlationId;
    expect(fresh.every((r) => r.jobKind === "chat_turn" && r.clientId === CLIENT_1 && r.cost === "0.000000" && r.currency === "USD")).toBe(true);
    expect(after.jobs.filter((j) => j.correlationId === correlation)).toEqual([expect.objectContaining({ kind: "chat_turn", clientId: CLIENT_1, month: MONTH })]);
    // The warm-up was its own job, with its own ID.
    expect(before.calls.map((r) => r.correlationId)).not.toContain(correlation);
  });

  it("the same request asked again is the same job: no new row", async () => {
    const c = await chatWithTwoCalls();
    await c.chat.askAsIn(c.person, c.key, { text: TWO_CALLS, requestId: "r-again" });
    const once = await rowsOf(c.co);
    await c.chat.askAsIn(c.person, c.key, { text: TWO_CALLS, requestId: "r-again" });
    const twice = await rowsOf(c.co);
    expect(twice.calls).toHaveLength(once.calls.length);
    expect(twice.jobs).toHaveLength(once.jobs.length);
  });

  it("every log line of the turn carries its correlation ID", async () => {
    const c = await chatWithTwoCalls();
    const { lines } = await linesDuring(() => c.chat.askAsIn(c.person, c.key, { text: TWO_CALLS, requestId: "r-logged" }));
    const mine = (await rowsOf(c.co)).calls.findLast((r) => r.jobKind === "chat_turn")!.correlationId;
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) expect(line).toContain(mine);
  });
});

describe("a month close is one job", () => {
  it("its worker's model calls each write one row with the month's correlation ID, and the month writes one job row", async () => {
    const l = await loaded();
    const id = workflowIdFor(l.key);
    const instance = await introspectWorkflowInstance(monthlyClose(), id);
    watching.push(instance);
    expect(await startMonthIn(env, l.key)).toMatchObject({ started: true });
    await instance.waitForStepResult({ name: "open-approval" });

    const job = await monthJobId(l.key);
    const worker = (env as Env).CLOSE_WORKER.get((env as Env).CLOSE_WORKER.idFromName(`month:${id}`)) as unknown as CloseWorkerClass;
    const calls = (await worker.usage()).calls;
    expect(calls).toBeGreaterThan(0);
    const rows = await rowsOf(l.co);
    expect(rows.calls.filter((r) => r.correlationId === job)).toHaveLength(calls);
    expect(rows.calls.every((r) => r.correlationId === job && r.jobKind === "month_close")).toBe(true);
    expect(rows.jobs).toEqual([expect.objectContaining({ correlationId: job, kind: "month_close", clientId: CLIENT_1, month: MONTH })]);
  });

  it("every log line of the month carries the month's correlation ID", async () => {
    const l = await loaded();
    const id = workflowIdFor(l.key);
    const instance = await introspectWorkflowInstance(monthlyClose(), id);
    watching.push(instance);
    const job = await monthJobId(l.key);
    const { lines } = await linesDuring(async () => {
      await startMonthIn(env, l.key);
      await instance.waitForStepResult({ name: "open-approval" });
      // Approve, so the month posts, asks for the signature and logs those steps too.
      const link = (await l.co.inspect(CLIENT_1, MONTH)).links.batch!;
      await l.co.followLink(link, "approve");
      await instance.waitForStepResult({ name: "post-entries" });
    });
    // Step 35: the same lines give one trace: the Workflow's calls, the coordinator's work, the worker's and the person's approval.
    const file = toOtlp(lines, job)!;
    expect(file.resourceSpans.map((r) => r.resource.attributes[0]!.value.stringValue).sort()).toEqual(["ledger-desk.coordinator", "ledger-desk.job", "ledger-desk.worker", "ledger-desk.workflow"]);
    const spans = file.resourceSpans.flatMap((r) => r.scopeSpans[0]!.spans);
    expect(new Set(spans.map((x) => x.traceId)).size).toBe(1);
    expect(spans.map((x) => x.name)).toContain("month_link");
    // The link is a secret: no line holds it.
    expect(lines.join("\n")).not.toContain((await l.co.inspect(CLIENT_1, MONTH)).links.batch!);
    // One line for each step at least: recorded, read, proved, prepared, asked, posted.
    expect(lines.length).toBeGreaterThanOrEqual(6);
    for (const line of lines) expect(line).toContain(job);
  });

  it("at the month's end the job's outcome is written: every entry approved as proposed, so accepted", async () => {
    const l = await loaded();
    const id = workflowIdFor(l.key);
    const instance = await introspectWorkflowInstance(monthlyClose(), id);
    watching.push(instance);
    await startMonthIn(env, l.key);
    await instance.waitForStepResult({ name: "open-approval" });
    await l.co.followLink((await l.co.inspect(CLIENT_1, MONTH)).links.batch!, "approve");
    await instance.waitForStepResult({ name: "post-entries" });
    // Approved and posted, not yet signed: the month is not signed, so no firm is activated by it.
    expect((await rowsOf(l.co)).signed).toEqual([]);
    await l.co.followLink((await l.co.inspect(CLIENT_1, MONTH)).links.signature!, "sign", ANSWERED);
    await instance.waitForStatus("complete");
    const out = (await rowsOf(l.co)).outcomes;
    expect(out).toEqual([expect.objectContaining({ correlationId: await monthJobId(l.key), outcome: "accepted", entries: 2, correctedEntries: 0, reviewMinutes: "0.00" })]);
    // Activation (the founder's rule, 19 December 2026): the signed month is one row, written at its hand-over.
    const signedRows = (await rowsOf(l.co)).signed;
    expect(signedRows).toEqual([{ correlationId: await monthJobId(l.key), clientId: CLIENT_1, month: MONTH, signedAt: expect.any(String), openItems: expect.any(Number), selfConfirmed: false, sample: false }]);
    // The same open items as the month's own hand-over says.
    const v = await l.co.inspect(CLIENT_1, MONTH);
    expect(signedRows[0]!.openItems).toBe(openItemsOf(v.records));
  });

  it("a rejected month's job is corrected", async () => {
    const l = await loaded();
    const id = workflowIdFor(l.key);
    const instance = await introspectWorkflowInstance(monthlyClose(), id);
    watching.push(instance);
    await startMonthIn(env, l.key);
    await instance.waitForStepResult({ name: "open-approval" });
    await l.co.followLink((await l.co.inspect(CLIENT_1, MONTH)).links.batch!, "reject");
    await instance.waitForStatus("complete");
    expect((await rowsOf(l.co)).outcomes).toEqual([expect.objectContaining({ correlationId: await monthJobId(l.key), outcome: "corrected", entries: 2, correctedEntries: 2 })]);
    // A rejected month was never signed.
    expect((await rowsOf(l.co)).signed).toEqual([]);
  });
});

describe("who started a month, and when its entries were proposed (the founder's Day 7 and Day 30, 19 December 2026)", () => {
  const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
  async function started(by?: string) {
    const l = await loaded();
    const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
    watching.push(instance);
    expect(await startMonthIn(env, l.key, by)).toMatchObject({ started: true });
    await instance.waitForStepResult({ name: "open-approval" });
    return { ...l, job: await monthJobId(l.key) };
  }

  it("a month a person at the firm started says so on its job row", async () => {
    const l = await started(REVIEWER.userId);
    expect((await rowsOf(l.co)).jobs).toEqual([expect.objectContaining({ correlationId: l.job, kind: "month_close", startedBy: "person" })]);
  });

  it("a month nobody started by hand (the schedule, or a message from outside) says the system started it", async () => {
    const l = await started();
    expect((await rowsOf(l.co)).jobs).toEqual([expect.objectContaining({ correlationId: l.job, kind: "month_close", startedBy: "system" })]);
  });

  it("the month's own entries are linked to its job as they are proposed, each with the time", async () => {
    const l = await started();
    const mine = (await rowsOf(l.co)).entries.filter((e) => e.correlationId === l.job);
    // The made-up month proposes two entries (the outcome tests above count the same two).
    expect(mine).toHaveLength(2);
    expect(new Set(mine.map((e) => e.proposalId)).size).toBe(2);
    for (const e of mine) expect(e).toMatchObject({ clientId: CLIENT_1, month: MONTH, proposedAt: expect.stringMatching(ISO) });
  });

  it("an entry a chat turn or a tool call links is stamped with the time the firm's coordinator took it", async () => {
    const l = await loaded();
    await (l.co as unknown as Co).recordUsage(l.key.firmId, { jobs: [], calls: [], entries: [{ correlationId: "chat-made-up", proposalId: "p-made-up", clientId: CLIENT_1, month: MONTH }] });
    expect((await rowsOf(l.co)).entries.find((e) => e.proposalId === "p-made-up")).toMatchObject({ correlationId: "chat-made-up", proposedAt: expect.stringMatching(ISO) });
  });

  it("linking the month's entries to its job leaves its outcome as it was: one job, the same two entries", async () => {
    const l = await started();
    await l.co.followLink((await l.co.inspect(CLIENT_1, MONTH)).links.batch!, "reject");
    const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
    watching.push(instance);
    await instance.waitForStatus("complete");
    expect((await rowsOf(l.co)).outcomes).toEqual([expect.objectContaining({ correlationId: l.job, outcome: "corrected", entries: 2, correctedEntries: 2 })]);
  });
});

describe("a signed month whose outcome could not be read at its end (Codex's review of step 25)", () => {
  it("is found by the daily check and written once; running the check again adds nothing", async () => {
    const l = await loaded();
    const id = workflowIdFor(l.key);
    const instance = await introspectWorkflowInstance(monthlyClose(), id);
    watching.push(instance);
    // Every read of the month's outcome fails, at the hand-over and as the month is announced: nothing is written.
    let reads = 0;
    let real: ((key: MonthKey, job: string) => Promise<void>) | undefined;
    await runInDurableObject(l.co as unknown as DurableObjectStub, (o) => {
      const co = o as unknown as { monthOutcomes(key: MonthKey, job: string): Promise<void> };
      real = co.monthOutcomes.bind(co);
      co.monthOutcomes = async () => void reads++;
    });
    await startMonthIn(env, l.key);
    await instance.waitForStepResult({ name: "open-approval" });
    await l.co.followLink((await l.co.inspect(CLIENT_1, MONTH)).links.batch!, "approve");
    await instance.waitForStepResult({ name: "post-entries" });
    await l.co.followLink((await l.co.inspect(CLIENT_1, MONTH)).links.signature!, "sign", ANSWERED);
    await instance.waitForStatus("complete");
    expect(reads).toBeGreaterThanOrEqual(2);
    expect((await rowsOf(l.co)).signed).toEqual([]);
    // The reads work again. The daily check finds the signed month with no row and writes it.
    await runInDurableObject(l.co as unknown as DurableObjectStub, (o) => {
      (o as unknown as { monthOutcomes: typeof real }).monthOutcomes = real;
    });
    await l.co.checkMonths();
    const signed = (await rowsOf(l.co)).signed;
    expect(signed).toEqual([expect.objectContaining({ correlationId: await monthJobId(l.key), clientId: CLIENT_1, month: MONTH })]);
    expect((await rowsOf(l.co)).outcomes).toEqual([expect.objectContaining({ correlationId: await monthJobId(l.key), outcome: "accepted" })]);
    await l.co.checkMonths();
    expect((await rowsOf(l.co)).signed).toHaveLength(1);
    expect((await rowsOf(l.co)).outcomes).toHaveLength(1);
  });
});

// The founder's row 8 (19 December 2026, "all defaults"): a month whose Workflow stops between the reviewer's signature
// and the hand-over counts as signed (activation) from the signature, with its open items not known.
describe("a month signed by the reviewer and stopped before its hand-over", () => {
  async function signedThenStopped(failReads = false) {
    const l = await loaded();
    const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
    watching.push(instance);
    await instance.modify(async (m) => {
      await m.disableRetryDelays();
      await m.mockStepError({ name: "hand-over" }, new Error("the hand-over could not be written"));
    });
    let real: ((key: MonthKey, job: string) => Promise<void>) | undefined;
    if (failReads) {
      await runInDurableObject(l.co as unknown as DurableObjectStub, (o) => {
        const co = o as unknown as { monthOutcomes(key: MonthKey, job: string): Promise<void> };
        real = co.monthOutcomes.bind(co);
        co.monthOutcomes = async () => undefined;
      });
    }
    await startMonthIn(env, l.key);
    await instance.waitForStepResult({ name: "open-approval" });
    await l.co.followLink((await l.co.inspect(CLIENT_1, MONTH)).links.batch!, "approve");
    await instance.waitForStepResult({ name: "post-entries" });
    await l.co.followLink((await l.co.inspect(CLIENT_1, MONTH)).links.signature!, "sign", ANSWERED);
    await instance.waitForStatus("complete");
    expect((await l.co.inspect(CLIENT_1, MONTH)).matter?.state).toBe("stopped");
    const restore = () => runInDurableObject(l.co as unknown as DurableObjectStub, (o) => {
      (o as unknown as { monthOutcomes: typeof real }).monthOutcomes = real;
    });
    return { l, restore };
  }

  it("counts as signed from the signature, written as the month ends, with its open items not known", async () => {
    const { l } = await signedThenStopped();
    expect((await rowsOf(l.co)).signed).toEqual([{ correlationId: await monthJobId(l.key), clientId: CLIENT_1, month: MONTH, signedAt: expect.any(String), openItems: null, selfConfirmed: false, sample: false }]);
  });

  it("when the read at its end failed, the daily check finds it and writes it once", async () => {
    const { l, restore } = await signedThenStopped(true);
    expect((await rowsOf(l.co)).signed).toEqual([]);
    await restore();
    await l.co.checkMonths();
    expect((await rowsOf(l.co)).signed).toEqual([expect.objectContaining({ clientId: CLIENT_1, month: MONTH, openItems: null })]);
    await l.co.checkMonths();
    expect((await rowsOf(l.co)).signed).toHaveLength(1);
  });
});

describe("the firm's spending and its usage rows agree", () => {
  /**
   * Asks once on a "live" model without switching Pi away from its recorded answers. The meter lists the calls of
   * every request so far; this request's own call appears only once the model has been asked, as a real one would.
   */
  async function askAs(stub: DurableObjectStub, requestId: string, plan: Array<{ requestId: string; input: number }>) {
    return runInDurableObject(stub, async (o, state) => {
      const w = o as unknown as { modelCalls(): Promise<ModelCall[]>; askNow(input: { text: string; requestId: string }): Promise<unknown>; ask: CloseWorkerClass["ask"] };
      state.storage.kv.put("live-model", MODEL);
      Object.assign(o, { registryRows: RECORDED_ONLY, providerOf: () => "recorded" });
      let asked = false;
      w.modelCalls = async (): Promise<ModelCall[]> =>
        plan.flatMap((c, i) => (asked || c.requestId !== requestId ? [{ callId: `metered-${i}`, requestId: c.requestId, model: MODEL, provider: "anthropic", input: c.input, output: 0, cacheRead: 0, cacheWrite: 0, at: "2026-12-05T09:00:00.000Z" }] : []));
      const real = w.askNow.bind(w);
      w.askNow = async (input) => {
        const r = await real(input);
        asked = true;
        return r;
      };
      return w.ask({ text: ASK, requestId });
    });
  }

  it("counted rows add up to the budget's spending, to the millionth; a refused charge's row is kept, marked not counted", async () => {
    const l = await loaded({ budgetUsd: "1.00" });
    const person = staff(l.world.firm.firmId);
    const stub = chatFor(l.key, person);
    await (stub as unknown as CloseWorkerClass).askAsIn(person, l.key, { text: ASK, requestId: "q1" });
    const plan = [{ requestId: "q2", input: 100_000 }]; // $0.20
    await askAs(stub, "q2", plan);
    plan.push({ requestId: "q3", input: 200_000 }); // $0.40 more
    await askAs(stub, "q3", plan);
    plan.push({ requestId: "q4", input: 300_000 }); // $0.60 more would pass $1.00: refused
    await askAs(stub, "q4", plan);

    const status = await l.co.status();
    const rows = (await rowsOf(l.co)).calls;
    const counted = rows.filter((r) => r.counted);
    expect(status.spentUsd).toBe("0.60");
    expect(usd(sum(counted))).toBe("0.600000");
    expect(rows.filter((r) => !r.counted).map((r) => r.cost)).toEqual(["0.600000"]);
    expect(usd(sum(rows))).toBe("1.200000");
    expect(await l.co.mayStart()).toEqual({ ok: false, reason: "over_budget" });
    // Each row names its own request's job.
    const jobOf = (i: number) => rows.find((r) => r.callId.endsWith(`metered-${i}`))!.correlationId;
    expect(new Set([jobOf(0), jobOf(1), jobOf(2)]).size).toBe(3);
  });

  it("a call sent twice is counted once", async () => {
    const l = await loaded();
    const co = l.co as unknown as Co;
    const call = { callId: "conv-x:entry-1", correlationId: "job-x", jobKind: "chat_turn", clientId: CLIENT_1, model: MODEL, provider: "anthropic", tokensIn: 50_000, tokensOut: 0, cacheRead: 0, cacheWrite: 0, costMicros: "100000", currency: "USD", calledAt: "2026-12-05T09:00:00.000Z" };
    await co.recordUsage(l.world.firm.firmId, { jobs: [], calls: [call], entries: [] });
    await co.recordUsage(l.world.firm.firmId, { jobs: [], calls: [call], entries: [] });
    expect((await l.co.status()).spentUsd).toBe("0.10");
    expect((await rowsOf(co)).calls).toHaveLength(1);
  });

  // Codex's review of step 25 (19 December 2026): the charge, the rows and the duplicate check are one transaction. A
  // write that fails part way leaves neither the charge nor any row, and the same calls sent again are charged once.
  it("a write that fails part way leaves neither the charge nor any row", async () => {
    const l = await loaded();
    const co = l.co as unknown as Co;
    const firmId = l.world.firm.firmId;
    const call = { callId: "conv-y:entry-1", correlationId: "job-y", jobKind: "chat_turn", clientId: CLIENT_1, model: MODEL, provider: "anthropic", tokensIn: 50_000, tokensOut: 0, cacheRead: 0, cacheWrite: 0, costMicros: "100000", currency: "USD", calledAt: "2026-12-05T09:00:00.000Z" };
    // An entry link that cannot be stored: its insert comes after the charge and the call's row.
    const broken = { correlationId: "job-y", proposalId: undefined, clientId: CLIENT_1, month: MONTH };
    const err = await co.recordUsage(firmId, { jobs: [], calls: [call], entries: [broken] }).then(() => "no error", (e) => String((e as Error).message));
    expect(err).not.toBe("no error");
    expect((await l.co.status()).spentUsd).toBe("0.00");
    expect((await rowsOf(co)).calls).toHaveLength(0);
    await co.recordUsage(firmId, { jobs: [], calls: [call], entries: [] });
    expect((await l.co.status()).spentUsd).toBe("0.10");
    expect((await rowsOf(co)).calls).toHaveLength(1);
  });

  it("a firm's coordinator takes no row for another firm", async () => {
    const l = await loaded();
    // Read with then(), as test/month/workflow-edges.test.ts does: expect().rejects leaves the RPC's rejection unhandled.
    const err = await (l.co as unknown as Co).recordUsage("firm-somebody-else", { jobs: [], calls: [], entries: [] }).then(() => "no error", (e) => String((e as Error).message));
    expect(err).toMatch(/another firm/);
  });
});

// Assumed by Claude:
// - Activation: the signed row's open items are checked against the month's own case file, not a fixed number, so the
//   test does not depend on how many balances the recorded month leaves open.
// - Console output written inside a Durable Object reaches the test's console spy: the objects run in the same isolate
//   as the test in the Workers test pool.
// - The plain path's clock is fixed at the kit's NOW, so the approval request and the decision share one moment and the
//   review minutes are 0.00. The minutes' arithmetic is tested in test/usage/outcome.test.ts.
