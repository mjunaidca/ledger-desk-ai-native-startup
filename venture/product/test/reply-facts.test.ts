// What the worker's reply must always carry, whatever the model writes.
// Found by the live runs of 12 December 2026 (step 18's fifty jobs): when the model started a month
// with a break and opened the approval in the same request, the reply said only that the batch was
// waiting, and the break was gone. And after a post, "posted" rested on the model's own sentence.
// Recorded model answers; no key and no model call.
//
// Changed on 14 December 2026 (step 20, main decision C+): the chat no longer proves a month, opens
// an approval or posts. The month is now loaded already proved (as its Workflow would leave it), and
// the breaks reach the reply through list_breaks. Two tests left with the chat's posting: the holding
// account question (now asked by proving, tested in test/reclassify.test.ts through proveAndReport)
// and the posted count (now the Workflow's, tested in test/month/workflow.test.ts).
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import type { CloseScript, CloseWorker, DevWorld } from "../src/worker/contract";
import { agreeingDocuments, AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, NOW, REVIEWER, routineEntry, RULES } from "./kit";

const M = { clientId: CLIENT_1, month: "2026-11" };
const world = (over: Partial<DevWorld> = {}): DevWorld => ({
  firm: firmSeed(FIRM_A), books: booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), documents: agreeingDocuments(), linkSecret: LINK_SECRET,
  conversationCaller: AI, signedInReviewer: REVIEWER, prepared: [routineEntry()], proved: true, ...over,
});
/** The card statement says 990.10 where the books say 940.10: one break of 50.00. */
const withBreak = () => world({ documents: agreeingDocuments().map((d) => (d.recon === "R03" ? { ...d, balance: "-990.10" } : d)) });
const SCRIPT: CloseScript = {
  "only a claim": [{ text: "Paid. The month is approved and signed." }],
  "small talk": [{ text: "Which client and month do you mean?" }],
  "breaks": [{ toolCall: { name: "what_needs_me", args: M } }, { text: "The month looks fine." }],
  "breaks and links": [{ toolCall: { name: "what_needs_me", args: M } }, { toolCall: { name: "explain_balance", args: M } }, { text: "Sent for approval." }],
  "status then breaks": [{ toolCall: { name: "explain_balance", args: M } }, { toolCall: { name: "what_needs_me", args: M } }, { text: "All good." }],
};
let n = 0;
async function worker(w: DevWorld) {
  const ns = (env as unknown as { CLOSE_WORKER: DurableObjectNamespace }).CLOSE_WORKER;
  const stub = ns.get(ns.idFromName(`reply-facts-${Date.now()}-${n++}`)) as unknown as DurableObjectStub & CloseWorker;
  await stub.setClock(NOW.getTime());
  await stub.setUp(SCRIPT, w);
  return stub;
}

describe("F-29 (step 24, Codex): the model alone says a month is approved, signed or paid", () => {
  it("the reply says in code, beside it, that this chat can do none of that", async () => {
    const w = await worker(world());
    const r = await w.ask({ text: "only a claim", requestId: "r1" });
    expect(r.answer).toContain("This chat cannot approve, sign, post or pay");
    expect((await w.record()).posted).toEqual([]);
  });
  it("an answer that claims nothing of the kind is left alone", async () => {
    const w = await worker(world());
    expect((await w.ask({ text: "small talk", requestId: "r1" })).answer).toBe("Which client and month do you mean?");
  });
});

describe("a break is always in the reply", () => {
  it("when the model also asks what is waiting in the same request, the reply still names the break and its amount", async () => {
    const w = await worker(withBreak());
    const r = await w.ask({ text: "breaks and links", requestId: "r1" });
    expect(r.answer).toContain("R03");
    expect(r.answer).toContain("50.00");
    // The model's own "Sent for approval." stays beside it (notes keep the model's words), but the
    // reply also says, in code, that nothing is waiting: the chat sent nothing (found 14 December 2026).
    expect(r.answer).toContain("the reviewer has not been asked yet");
  });

  it("the same holds when the breaks come after another tool in the same request", async () => {
    const w = await worker(withBreak());
    const r = await w.ask({ text: "status then breaks", requestId: "r1" });
    expect(r.answer).toContain("R03");
    expect(r.answer).toContain("50.00");
  });

  it("with nothing else to report, the break is stated in code and the model's own summary is kept beside it", async () => {
    const w = await worker(withBreak());
    const r = await w.ask({ text: "breaks", requestId: "r1" });
    expect(r.status).toBe("done");
    expect(r.answer).toContain("R03");
    expect(r.answer).toContain("50.00");
    expect(r.answer).toContain("The month looks fine.");
  });

  it("a month with no break names none, and the list of what waits stays beside the model's own words", async () => {
    const w = await worker(world());
    const r = await w.ask({ text: "breaks", requestId: "r1" });
    expect(r.answer).not.toContain("do not agree");
    expect(r.answer).toContain("The month looks fine.");
  });
});
