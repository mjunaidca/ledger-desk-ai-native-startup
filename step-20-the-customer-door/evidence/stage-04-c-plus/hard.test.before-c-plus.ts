// The four hard tests, at the level of the worker (a Durable Object on Pi Durable):
// a crash after the post, two messages at once, a rejection, and a deadline that passes.
// Model answers are recorded: no key and no model call. The binding CLOSE_WORKER does not
// exist until stage 5, so each test fails on its first line until then.
import { abortAllDurableObjects, env, runDurableObjectAlarm } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import type { CloseScript, CloseWorker } from "../src/worker/contract";
import type { DevWorld } from "../src/worker/contract";
import { agreeingDocuments, AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, NOW, REVIEWER, routineEntry, RULES } from "./kit";

/** The made-up firm, client and month each conversation is loaded with: two routine entries already prepared. */
const WORLD: DevWorld = {
  firm: firmSeed(FIRM_A),
  books: booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }),
  documents: agreeingDocuments(),
  linkSecret: LINK_SECRET,
  conversationCaller: AI,
  signedInReviewer: REVIEWER,
  prepared: [routineEntry(), routineEntry({ memo: "Fuel", vendor: "Sample Fuel Stop", lines: [{ account: "51100", amount: "40.00" }, { account: "20000", amount: "-40.00" }] })],
};

const START = "Start November for the sample client.";
const POST = "Post the approved entries.";
const STATUS = "Where does the month stand?";

/** Hand-written recorded answers: they test the worker's plumbing, not the model's judgement. */
const SCRIPT: CloseScript = {
  [START]: [
    { toolCall: { name: "start_month", args: { clientId: CLIENT_1, month: "2026-11" } } },
    { toolCall: { name: "open_approval", args: { clientId: CLIENT_1, month: "2026-11" } } },
    { text: "November is prepared. The batch is waiting for the reviewer's approval." },
  ],
  [POST]: [
    { toolCall: { name: "approve_batch", args: { clientId: CLIENT_1, month: "2026-11" } } },
    { text: "The approved entries were sent to the books." },
  ],
  [STATUS]: [
    { toolCall: { name: "month_status", args: { clientId: CLIENT_1, month: "2026-11" } } },
    { text: "Here is where November stands." },
  ],
};

let n = 0;
function conversation() {
  const ns = (env as unknown as Record<string, DurableObjectNamespace | undefined>).CLOSE_WORKER;
  if (!ns) throw new Error("CLOSE_WORKER is not bound yet: the close worker is built at stage 5");
  const id = ns.idFromName(`company:${FIRM_A}:conversation:hard-${Date.now()}-${n++}`);
  return { id, stub: () => ns.get(id) as unknown as DurableObjectStub & CloseWorker };
}

async function waiting() {
  const c = conversation();
  await c.stub().setUp(SCRIPT, WORLD);
  await c.stub().setClock(NOW.getTime());
  const reply = await c.stub().ask({ text: START, requestId: "start" });
  expect(reply.status).toBe("waiting_approval");
  if (!reply.approvalLink) throw new Error("the worker gave no approval link");
  return { ...c, link: reply.approvalLink };
}

describe("hard test 1: the worker is killed after the post lands and before the outcome is saved", () => {
  it("the entry is in the books once, the worker says the outcome is unknown, and it does not post again", async () => {
    const c = await waiting();
    await c.stub().followLink(c.link, "approve");
    await c.stub().holdAfterPost();
    await c.stub().ask({ text: POST, requestId: "post" }).catch(() => undefined);
    await abortAllDurableObjects();

    const after = await c.stub().ask({ text: POST, requestId: "post" });
    expect(after.status).toBe("outcome_unknown");
    expect(after.answer.toLowerCase()).not.toContain("posted successfully");
    expect(after.answer.toLowerCase()).not.toContain("failed");
    // The recorded model says the entries were sent. The worker's reply must not repeat it.
    expect(after.answer.toLowerCase()).not.toContain("sent to the books");
    const rec = await c.stub().record();
    expect(rec.posted).toHaveLength(1);
    expect(rec.proposals.every((p) => p.state === "OUTCOME_UNKNOWN" || p.state === "APPROVED")).toBe(true);
  });

  it("reconciliation settles it by reading the books, still with one entry", async () => {
    const c = await waiting();
    await c.stub().followLink(c.link, "approve");
    await c.stub().holdAfterPost();
    await c.stub().ask({ text: POST, requestId: "post" }).catch(() => undefined);
    await abortAllDurableObjects();
    await c.stub().reconcile();
    const rec = await c.stub().record();
    expect(rec.posted).toHaveLength(1);
    expect(rec.proposals.some((p) => p.state === "COMMITTED")).toBe(true);
    expect(rec.proposals.some((p) => p.state === "OUTCOME_UNKNOWN")).toBe(false);
  });
});

describe("hard test 2: two messages arrive at once", () => {
  it("two requests to post the same approved batch post each entry once", async () => {
    const c = await waiting();
    await c.stub().followLink(c.link, "approve");
    const [a, b] = await Promise.all([c.stub().ask({ text: POST, requestId: "post-a" }), c.stub().ask({ text: POST, requestId: "post-b" })]);
    expect([a.status, b.status]).not.toContain("outcome_unknown");
    const rec = await c.stub().record();
    const keys = rec.posted.map((p) => p.idempotencyKey);
    expect(keys.length).toBeGreaterThan(0);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("the same request delivered twice runs its tools once and answers once", async () => {
    const c = await waiting();
    const before = await c.stub().record();
    const [a, b] = await Promise.all([c.stub().ask({ text: STATUS, requestId: "same" }), c.stub().ask({ text: STATUS, requestId: "same" })]);
    expect(b.answer).toBe(a.answer);
    const rec = await c.stub().record();
    expect(rec.toolRuns.filter((t) => t === "month_status")).toHaveLength(1);
    expect(rec.answers).toBe(before.answers + 1);
  });
});

describe("hard test 3: the reviewer rejects", () => {
  it("nothing posts, the proposals read rejected, and the worker says so without proposing them again", async () => {
    const c = await waiting();
    const r = await c.stub().followLink(c.link, "reject");
    expect(r.ok).toBe(true);
    const reply = await c.stub().ask({ text: POST, requestId: "post" });
    expect(reply.answer.toLowerCase()).toContain("reject");
    expect(reply.answer.toLowerCase()).not.toContain("sent to the books");
    expect(reply.status).toBe("stopped");
    const rec = await c.stub().record();
    expect(rec.posted).toEqual([]);
    expect(rec.proposals.length).toBeGreaterThan(0);
    expect(rec.proposals.every((p) => p.state === "REJECTED")).toBe(true);
  });

  it("the link cannot be used again to approve after the rejection", async () => {
    const c = await waiting();
    await c.stub().followLink(c.link, "reject");
    const again = await c.stub().followLink(c.link, "approve");
    expect(again.ok).toBe(false);
    expect((await c.stub().record()).posted).toEqual([]);
  });
});

describe("asking to post before the reviewer has decided", () => {
  it("nothing posts, the worker says approval is not given in the chat, and gives the same link again", async () => {
    const c = await waiting();
    const reply = await c.stub().ask({ text: POST, requestId: "post" });
    expect(reply.status).toBe("waiting_approval");
    expect(reply.approvalLink).toBe(c.link);
    expect(reply.answer.toLowerCase()).toContain("never in this chat");
    const rec = await c.stub().record();
    expect(rec.posted).toEqual([]);
    expect(rec.proposals.every((p) => p.state === "PENDING_APPROVAL")).toBe(true);
  });
});

describe("hard test 4: the approval deadline passes", () => {
  it("while waiting, nothing is running and an alarm is set for the deadline", async () => {
    const c = await waiting();
    const rec = await c.stub().record();
    expect(rec.running).toBe(false);
    expect(rec.alarmAt).toBeGreaterThan(NOW.getTime());
  });

  it("after the deadline the link is refused, the proposals read expired, and nothing posts", async () => {
    const c = await waiting();
    const { alarmAt } = await c.stub().record();
    await c.stub().setClock((alarmAt ?? NOW.getTime()) + 1);
    expect(await runDurableObjectAlarm(c.stub())).toBe(true);
    const late = await c.stub().followLink(c.link, "approve");
    expect(late.ok).toBe(false);
    expect(late.reason).toBe("expired");
    const rec = await c.stub().record();
    expect(rec.posted).toEqual([]);
    expect(rec.proposals.every((p) => p.state === "EXPIRED")).toBe(true);
  });

  it("the alarm alone marks the proposals expired, before anyone touches the link", async () => {
    const c = await waiting();
    const { alarmAt } = await c.stub().record();
    await c.stub().setClock((alarmAt ?? NOW.getTime()) + 1);
    expect(await runDurableObjectAlarm(c.stub())).toBe(true);
    const rec = await c.stub().record();
    expect(rec.proposals.length).toBeGreaterThan(0);
    expect(rec.proposals.every((p) => p.state === "EXPIRED")).toBe(true);
    const reply = await c.stub().ask({ text: POST, requestId: "post" });
    expect(reply.answer.toLowerCase()).toContain("expired");
    expect((await c.stub().record()).posted).toEqual([]);
  });

  it("an alarm that fires before the deadline expires nothing", async () => {
    const c = await waiting();
    await runDurableObjectAlarm(c.stub());
    expect((await c.stub().record()).proposals.every((p) => p.state === "PENDING_APPROVAL")).toBe(true);
  });

  it("a link with a changed signature is refused", async () => {
    const c = await waiting();
    const forged = c.link.slice(0, -2) + (c.link.endsWith("aa") ? "bb" : "aa");
    const r = await c.stub().followLink(forged, "approve");
    expect(r.ok).toBe(false);
    expect((await c.stub().record()).posted).toEqual([]);
  });
});

// Stage 6: approval by exception. The batch has one link; each exception has its own.
describe("approval by exception: each exception has its own signed link", () => {
  const POST_ONE = "Post the new vendor's entry.";
  const WORLD_X: DevWorld = { ...WORLD, prepared: [routineEntry(), routineEntry({ memo: "First bill from a new vendor", vendor: "A Vendor Never Seen", lines: [{ account: "51000", amount: "310.00" }, { account: "20000", amount: "-310.00" }] })] };

  async function waitingWithException() {
    const c = conversation();
    // The entry numbers moved by one on 12 December 2026, when the door began recording its decision before saving the entry.
    await c.stub().setUp({ ...SCRIPT, [POST_ONE]: [{ toolCall: { name: "decide_exception", args: { proposalId: "prop_4" } } }, { text: "The new vendor's entry was sent to the books." }] }, WORLD_X);
    await c.stub().setClock(NOW.getTime());
    const reply = await c.stub().ask({ text: START, requestId: "start" });
    const one = reply.exceptionLinks?.[0];
    if (!reply.approvalLink || !one) throw new Error("the worker gave no link for the batch or for the exception");
    expect(reply.exceptionLinks).toHaveLength(1);
    expect(one.proposalId).toBe("prop_4");
    expect(one.link).not.toBe(reply.approvalLink);
    return { ...c, batchLink: reply.approvalLink, exceptionLink: one.link };
  }
  const states = async (c: { stub: () => DurableObjectStub & CloseWorker }) => Object.fromEntries((await c.stub().record()).proposals.map((p) => [p.id, p.state]));

  it("approving the batch leaves the exception waiting, and posting the batch does not post it", async () => {
    const c = await waitingWithException();
    expect((await c.stub().followLink(c.batchLink, "approve")).ok).toBe(true);
    expect(await states(c)).toEqual({ prop_2: "APPROVED", prop_4: "PENDING_APPROVAL" });
    await c.stub().ask({ text: POST, requestId: "post" });
    const one = await c.stub().ask({ text: POST_ONE, requestId: "post-one" });
    expect(one.status).toBe("waiting_approval");
    expect(one.answer.toLowerCase()).not.toContain("sent to the books");
    expect((await c.stub().record()).posted).toHaveLength(1);
    expect(await states(c)).toEqual({ prop_2: "COMMITTED", prop_4: "PENDING_APPROVAL" });
  });

  it("the exception's own link approves it alone, and then it posts once", async () => {
    const c = await waitingWithException();
    expect((await c.stub().followLink(c.exceptionLink, "approve")).ok).toBe(true);
    expect(await states(c)).toEqual({ prop_2: "PENDING_APPROVAL", prop_4: "APPROVED" });
    const one = await c.stub().ask({ text: POST_ONE, requestId: "post-one" });
    expect(one.status).toBe("done");
    const rec = await c.stub().record();
    expect(rec.posted.map((p) => p.lines[0]?.amount)).toEqual(["310.00"]);
    expect((await c.stub().followLink(c.exceptionLink, "approve")).ok).toBe(false);
  });

  it("rejecting the exception leaves the batch untouched, and the exception never posts", async () => {
    const c = await waitingWithException();
    expect((await c.stub().followLink(c.exceptionLink, "reject")).ok).toBe(true);
    expect(await states(c)).toEqual({ prop_2: "PENDING_APPROVAL", prop_4: "REJECTED" });
    const one = await c.stub().ask({ text: POST_ONE, requestId: "post-one" });
    expect(one.answer.toLowerCase()).toContain("rejected");
    expect((await c.stub().record()).posted).toEqual([]);
  });

  it("after the deadline the alarm marks the exception expired too, and its link is refused", async () => {
    const c = await waitingWithException();
    const { alarmAt } = await c.stub().record();
    await c.stub().setClock((alarmAt ?? NOW.getTime()) + 1);
    expect(await runDurableObjectAlarm(c.stub())).toBe(true);
    expect(await states(c)).toEqual({ prop_2: "EXPIRED", prop_4: "EXPIRED" });
    const late = await c.stub().followLink(c.exceptionLink, "approve");
    expect(late.ok).toBe(false);
    expect(late.reason).toBe("expired");
  });
});
