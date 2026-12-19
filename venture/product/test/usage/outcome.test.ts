// Step 25, items 3 and 4: the small pure pieces under the usage rows, written before src/usage/usage.ts and
// src/usage/outcome.ts. Exact cost per call, the month's job ID, and the default rule for "accepted or corrected"
// (a default the founder may change: venture/product/docs/usage-and-report.md). Everything is made up.
import { describe, expect, it } from "vitest";
import { costMicros, microsToDecimal, monthJobId } from "../../src/usage/usage";
import { jobOutcomes, monthSigned, OUTCOME_RULE, type OutcomeFacts } from "../../src/usage/outcome";
import { isSampleClient } from "../../src/usage/usage";
import { SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID } from "../../src/sample/template";

describe("cost per model call", () => {
  it("is exact, in millionths of a dollar, from the recorded list price", () => {
    // claude-sonnet-5-5: $2 in and $10 out per million tokens (src/prices.ts).
    expect(costMicros("claude-sonnet-5-5", { input: 1000, output: 200, cacheRead: 0, cacheWrite: 0 })).toBe(4000n);
    expect(microsToDecimal(4000n)).toBe("0.004000");
    // claude-haiku-5-5 cache reads are $0.01 per million: 1 token is a hundredth of a millionth, and is rounded UP to one.
    expect(costMicros("claude-haiku-5-5", { input: 0, output: 0, cacheRead: 1, cacheWrite: 0 })).toBe(1n);
    // 0.1 + 0.2 in floating point is not 0.3; here it is.
    expect(costMicros("claude-haiku-5-5", { input: 1_000_000, output: 0, cacheRead: 0, cacheWrite: 0 }) + costMicros("claude-haiku-5-5", { input: 2_000_000, output: 0, cacheRead: 0, cacheWrite: 0 })).toBe(300_000n);
    expect(microsToDecimal(300_000n)).toBe("0.300000");
    expect(microsToDecimal(12_345_678n)).toBe("12.345678");
  });

  it("refuses a model with no recorded price, as the budget does", () => {
    expect(() => costMicros("some-unpriced-model", { input: 1, output: 1, cacheRead: 0, cacheWrite: 0 })).toThrow(/no price recorded/);
  });
});

describe("the month's job ID", () => {
  const key = { firmId: "firm-sample-alder", clientId: "client-sample-birch", month: "2026-11" };
  it("is the same every time it is worked out, so the Workflow, the coordinator and the month's worker agree", async () => {
    expect(await monthJobId(key)).toBe(await monthJobId({ ...key }));
  });
  it("differs for another month or client, and names neither the firm nor the client, so it can go on a log line", async () => {
    const id = await monthJobId(key);
    expect(id).not.toBe(await monthJobId({ ...key, month: "2026-12" }));
    expect(id).not.toBe(await monthJobId({ ...key, clientId: "client-sample-cedar" }));
    expect(id).toMatch(/^month-[0-9a-f]{32}$/);
    expect(id).not.toMatch(/alder|birch|2026/);
  });
});

describe("accepted or corrected (the default rule)", () => {
  const MONTH_JOB = "month-job";
  const CHAT_JOB = "chat-job";
  const base = (over: Partial<OutcomeFacts> = {}): OutcomeFacts => ({
    clientId: "client-1",
    month: "2026-11",
    monthJob: MONTH_JOB,
    links: [{ correlationId: CHAT_JOB, proposalId: "p-chat" }],
    proposals: [{ id: "p-1", state: "COMMITTED" }, { id: "p-2", state: "COMMITTED" }, { id: "p-chat", state: "COMMITTED" }],
    requested: [{ at: "2026-12-05T09:00:00.000Z", ids: ["p-1", "p-2", "p-chat"] }],
    decided: [{ at: "2026-12-05T09:30:00.000Z", ids: ["p-1", "p-2", "p-chat"] }],
    now: "2026-12-06T00:00:00.000Z",
    ...over,
  });
  const of = (rows: ReturnType<typeof jobOutcomes>, id: string) => rows.find((r) => r.correlationId === id);

  it("a job whose every entry a person approved as proposed is accepted, with the minutes from request to decision", () => {
    const rows = jobOutcomes(base());
    expect(of(rows, MONTH_JOB)).toMatchObject({ outcome: "accepted", entries: 2, correctedEntries: 0, reviewMinutes: "30.00", decidedAt: "2026-12-05T09:30:00.000Z", rule: OUTCOME_RULE, clientId: "client-1" });
    expect(of(rows, CHAT_JOB)).toMatchObject({ outcome: "accepted", entries: 1, correctedEntries: 0 });
  });

  it("the month's job holds every entry of its month that no other job drafted", () => {
    const rows = jobOutcomes(base({ proposals: [{ id: "p-1", state: "COMMITTED" }, { id: "p-chat", state: "REJECTED" }] }));
    expect(of(rows, MONTH_JOB)).toMatchObject({ outcome: "accepted", entries: 1 });
    expect(of(rows, CHAT_JOB)).toMatchObject({ outcome: "corrected", entries: 1, correctedEntries: 1 });
  });

  it("rejected, expired, cancelled, or proposed again in its place: corrected", () => {
    for (const state of ["REJECTED", "EXPIRED", "CANCELLED"] as const) {
      expect(of(jobOutcomes(base({ proposals: [{ id: "p-1", state }, { id: "p-2", state: "COMMITTED" }] })), MONTH_JOB), state).toMatchObject({ outcome: "corrected", entries: 2, correctedEntries: 1 });
    }
    const replaced = jobOutcomes(base({ proposals: [{ id: "p-1", state: "COMMITTED" }, { id: "p-2", state: "COMMITTED" }, { id: "p-3", state: "COMMITTED", supersedes: "p-1" }], links: [{ correlationId: CHAT_JOB, proposalId: "p-3" }] }));
    expect(of(replaced, MONTH_JOB)).toMatchObject({ outcome: "corrected", correctedEntries: 1 });
  });

  it("approved and then held back by the books or the door (invalidated, failed, unknown, handed over as a file): still accepted", () => {
    for (const state of ["INVALIDATED", "FAILED", "OUTCOME_UNKNOWN", "HANDED_OVER", "APPROVED", "EXECUTING"] as const) {
      expect(of(jobOutcomes(base({ proposals: [{ id: "p-1", state }] })), MONTH_JOB)?.outcome, state).toBe("accepted");
    }
  });

  it("a job with an entry nobody has decided yet has no outcome; a job that proposed nothing has none either", () => {
    const rows = jobOutcomes(base({ proposals: [{ id: "p-1", state: "PENDING_APPROVAL" }, { id: "p-2", state: "COMMITTED" }, { id: "p-chat", state: "COMMITTED" }] }));
    expect(of(rows, MONTH_JOB)).toBeUndefined();
    expect(of(rows, CHAT_JOB)?.outcome).toBe("accepted");
    expect(jobOutcomes(base({ proposals: [], links: [] }))).toEqual([]);
  });

  it("a link to an entry of another month is that month's to judge", () => {
    expect(of(jobOutcomes(base({ links: [{ correlationId: CHAT_JOB, proposalId: "p-elsewhere" }] })), CHAT_JOB)).toBeUndefined();
  });

  it("with no approval request or no decision on record, the minutes are unknown, not zero", () => {
    const rows = jobOutcomes(base({ requested: [], decided: [] }));
    expect(of(rows, MONTH_JOB)).toMatchObject({ outcome: "accepted", reviewMinutes: null, decidedAt: "2026-12-06T00:00:00.000Z" });
  });

  it("the minutes run from the first request that held one of the job's entries to the last decision on them", () => {
    const rows = jobOutcomes(base({
      requested: [{ at: "2026-12-05T09:00:00.000Z", ids: ["p-1"] }, { at: "2026-12-05T10:00:00.000Z", ids: ["p-2", "p-chat"] }],
      decided: [{ at: "2026-12-05T09:10:00.000Z", ids: ["p-1"] }, { at: "2026-12-05T11:15:30.000Z", ids: ["p-2"] }, { at: "2026-12-05T12:00:00.000Z", ids: ["p-chat"] }],
    }));
    expect(of(rows, MONTH_JOB)?.reviewMinutes).toBe("135.50");
    expect(of(rows, CHAT_JOB)?.reviewMinutes).toBe("120.00");
  });

  it("the same facts give the same row key, so writing them twice is one row", () => {
    expect(jobOutcomes(base()).map((r) => r.key)).toEqual(jobOutcomes(base({ now: "2027-01-01T00:00:00.000Z" })).map((r) => r.key));
  });
});

// Activation, the founder's rule of 19 December 2026: a firm is activated when its first client month is prepared,
// approved and signed by its reviewer. A month counts as signed once it is handed over (src/month/end-state.ts: "signed
// with N open items"), which the month reaches only after the reviewer's signature.
describe("a signed month (for activation)", () => {
  const rec = (occurredAt: string, body: Record<string, unknown>) => ({ occurredAt, body });
  const approved = rec("2026-12-05T09:30:00.000Z", { action: "approved", items: ["p-1"] });
  const signed = rec("2026-12-05T11:00:00.000Z", { action: "signed", what: "workpapers", items: ["w-1"] });
  const handOver = (body: Record<string, unknown> = {}) => rec("2026-12-05T11:00:05.000Z", { step: "hand-over", signed: ["cash"], open: [], notPosted: [], unanswered: [], openItems: 0, ...body });

  it("is the signature's time, with the hand-over's open items, once the month is handed over", () => {
    expect(monthSigned([approved, signed, handOver()])).toEqual({ signedAt: "2026-12-05T11:00:00.000Z", openItems: 0, selfConfirmed: false });
  });
  it("signed with open items counts as signed, and says how many", () => {
    expect(monthSigned([approved, signed, handOver({ openItems: 3, open: [{}, {}], notPosted: ["p-9"] })])).toMatchObject({ openItems: 3 });
  });
  it("a self-confirmed reviewer's signature counts, and says so", () => {
    expect(monthSigned([approved, { ...signed, body: { ...signed.body, selfConfirmed: true } }, handOver({ signedBySelfConfirmed: true })])).toMatchObject({ selfConfirmed: true });
  });
  it("only started, or only approved: not signed", () => {
    expect(monthSigned([rec("2026-12-05T08:00:00.000Z", { action: "started-by", by: "u-1" })])).toBeNull();
    expect(monthSigned([approved])).toBeNull();
  });
  // The founder's row 8 (19 December 2026, "all defaults"): a month whose Workflow stops between the reviewer's
  // signature and the hand-over counts as signed from the signature. Its open items are not known: no hand-over counted them.
  it("signed by the reviewer and stopped before the hand-over: signed from the signature, open items not known", () => {
    expect(monthSigned([approved, signed])).toEqual({ signedAt: "2026-12-05T11:00:00.000Z", openItems: null, selfConfirmed: false });
    expect(monthSigned([approved, { ...signed, body: { ...signed.body, selfConfirmed: true } }])).toMatchObject({ selfConfirmed: true });
  });
  it("once handed over, the hand-over still decides: a signature it held back is not a signed month", () => {
    expect(monthSigned([approved, signed, handOver({ signed: [] })])).toBeNull();
  });
  it("a hand-over with no balance signed is not a signature", () => {
    expect(monthSigned([approved, handOver({ signed: [] })])).toBeNull();
  });
  it("the made-up sample clients are known by their fixed IDs, so their months never count as a client's", () => {
    expect([SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID].map(isSampleClient)).toEqual([true, true]);
    expect(isSampleClient("client-sample-1")).toBe(false);
  });
});

// Assumed by Claude:
// - Activation: the hand-over episode (step "hand-over", a "signed" list, openItems, signedBySelfConfirmed) and the
//   "signed" decision are written as src/month/work.ts writes them today.
// - The proposal states here are the door's (src/dsor/types.ts ProposalState); the rule's grouping of them is the
//   default the founder may change (venture/product/docs/usage-and-report.md).
