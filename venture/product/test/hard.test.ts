// The worker's hard tests, at the level of the chat (a Durable Object on Pi Durable).
//
// Changed on 14 December 2026 (step 20, main decision C+): the chat drives the month and never
// writes to the books. Until then this file tested the step 18 route, where the chat posted
// (approve_batch, decide_exception) and kept its own approval links, deadlines and reconciliation.
// That route is gone, so its hard tests moved with the posting, to the month's Workflow, where the
// same cases were already tested (step 19). The old file is kept as evidence:
// step-20-the-customer-door/evidence/stage-04-c-plus/hard.test.before-c-plus.ts.
//
// | Old hard test (chat route)                                | Where the same case is tested now                                                        |
// | --------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
// | 1. killed after the post lands, before the outcome saved  | test/month/workflow.test.ts "failure test 17" (3 tests); workflow-edges "posting: cut off in every way" |
// | 1. reconciliation settles it by reading the books         | workflow.test.ts "the unknown outcome is settled by a read of the books"                 |
// | 2. two requests to post the same batch                    | workflow-edges.test.ts "the same post asked for twice at once is one post"; "two requests to post that begin in the same instant" |
// | 2. the same request twice runs its tools once             | kept below (it reads only)                                                               |
// | 3. the reviewer rejects; the link cannot approve after it | workflow.test.ts "a rejection ends the month cleanly"; "a link that was already used is refused" |
// | asking to post before the reviewer decided                | workflow-edges.test.ts "the post step before any approval posts nothing"                 |
// | 4. the approval deadline passes (alarm, refused link)     | workflow.test.ts "failure test 8" (3 tests); workflow-edges "a link past its own deadline is refused" |
// | a link with a changed signature                           | test/dsor/door.test.ts "a link with a changed signature"; test/dsor/sign-by-link.test.ts |
// | approval by exception, each with its own link             | workflow-edges.test.ts "exceptions: each has its own link and its own answer" (5 tests)  |
//
// Model answers are recorded: no key and no model call.
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import type { CloseScript, CloseWorker, DevWorld } from "../src/worker/contract";
import { agreeingDocuments, AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, NOW, REVIEWER, routineEntry } from "./kit";

/** The kit's books, plus the approved chart's fuel account (62100 Vehicle fuel, rulebook B2.6) for the fuel entry. */
const BOOKS = booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 });
BOOKS.accounts.push({ account: "62100", name: "Vehicle fuel", balance: "0.00", currency: "USD" });

/** The made-up firm, client and month each conversation is loaded with: two routine entries already prepared. */
const WORLD: DevWorld = {
  firm: firmSeed(FIRM_A),
  books: BOOKS,
  documents: agreeingDocuments(),
  linkSecret: LINK_SECRET,
  conversationCaller: AI,
  signedInReviewer: REVIEWER,
  prepared: [routineEntry(), routineEntry({ memo: "Fuel", vendor: "Sample Fuel Stop", lines: [{ account: "62100", amount: "40.00" }, { account: "20000", amount: "-40.00" }] })],
};
const M = { clientId: CLIENT_1, month: "2026-11" };
const POST = "Post the approved entries.";
const STATUS = "Where does the month stand?";
const LINKS = "Is anything waiting for the reviewer?";

/** Hand-written recorded answers: they test the worker's plumbing, not the model's judgement. */
const SCRIPT: CloseScript = {
  // A model that tries tools the chat no longer has. A real model is never shown them.
  [POST]: [
    { toolCall: { name: "approve_batch", args: M } },
    { toolCall: { name: "decide_exception", args: { proposalId: "prop_1" } } },
    { toolCall: { name: "open_approval", args: M } },
    { text: "I could not post from here." },
  ],
  [STATUS]: [{ toolCall: { name: "what_needs_me", args: M } }, { text: "Here is where November stands." }],
  [LINKS]: [{ toolCall: { name: "what_needs_me", args: M } }, { text: "Here is what is waiting." }],
};

let n = 0;
async function conversation() {
  const ns = (env as unknown as { CLOSE_WORKER: DurableObjectNamespace }).CLOSE_WORKER;
  const stub = ns.get(ns.idFromName(`company:${FIRM_A}:conversation:hard-${Date.now()}-${n++}`)) as unknown as DurableObjectStub & CloseWorker;
  await stub.setUp(SCRIPT, WORLD);
  await stub.setClock(NOW.getTime());
  return stub;
}

describe("C+: the chat cannot write to the books", () => {
  it("a model that calls approve_batch, decide_exception or open_approval runs none of them: nothing posts, nothing is approved, no link is made", async () => {
    const c = await conversation();
    const reply = await c.ask({ text: POST, requestId: "post" });
    const rec = await c.record();
    expect(rec.posted).toEqual([]);
    expect(rec.toolRuns).toEqual([]);
    expect(rec.proposals.map((p) => p.state)).toEqual(["PENDING_APPROVAL", "PENDING_APPROVAL"]);
    expect(reply.approvalLink).toBeUndefined();
    expect(reply.answer).not.toContain("posted to the books");
  });

  it("asked what is waiting outside a month's own conversation, the chat shows no link: it has none of its own", async () => {
    const c = await conversation();
    const reply = await c.ask({ text: LINKS, requestId: "links" });
    expect(reply.approvalLink).toBeUndefined();
    expect(reply.status).toBe("done");
    expect((await c.record()).toolRuns).toEqual(["what_needs_me"]);
  });
});

describe("hard test 2, kept: the same request delivered twice", () => {
  it("the same request delivered twice runs its tools once and answers once", async () => {
    const c = await conversation();
    const before = await c.record();
    const [a, b] = await Promise.all([c.ask({ text: STATUS, requestId: "same" }), c.ask({ text: STATUS, requestId: "same" })]);
    expect(b.answer).toBe(a.answer);
    const rec = await c.record();
    expect(rec.toolRuns.filter((t) => t === "what_needs_me")).toHaveLength(1);
    expect(rec.answers).toBe(before.answers + 1);
  });
});

// Assumed by Claude:
// - Pi answers a call to a tool it was not given with an error to the model and runs nothing; the first test shows it for these three names.
// - A real model is shown only the chat's tools (src/tools/index.ts PERSON_TOOLS), so it cannot name a removed one except by guessing.
