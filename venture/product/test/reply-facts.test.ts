// What the worker's reply must always carry, whatever the model writes.
// Found by the live runs of 12 December 2026 (step 18's fifty jobs): when the model started a month
// with a break and opened the approval in the same request, the reply said only that the batch was
// waiting, and the break was gone. And after a post, "posted" rested on the model's own sentence.
// Recorded model answers; no key and no model call.
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import type { CloseScript, CloseWorker, DevWorld } from "../src/worker/contract";
import { agreeingDocuments, AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, NOW, REVIEWER, routineEntry, RULES } from "./kit";

const M = { clientId: CLIENT_1, month: "2026-11" };
const world = (over: Partial<DevWorld> = {}): DevWorld => ({
  firm: firmSeed(FIRM_A), books: booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), documents: agreeingDocuments(), linkSecret: LINK_SECRET,
  conversationCaller: AI, signedInReviewer: REVIEWER, prepared: [routineEntry()], ...over,
});
/** The card statement says 990.10 where the books say 940.10: one break of 50.00. */
const withBreak = () => world({ documents: agreeingDocuments().map((d) => (d.recon === "R03" ? { ...d, balance: "-990.10" } : d)) });
const SCRIPT: CloseScript = {
  "start": [{ toolCall: { name: "start_month", args: M } }, { text: "The month is started and everything looks fine." }],
  "start and send": [{ toolCall: { name: "start_month", args: M } }, { toolCall: { name: "open_approval", args: M } }, { text: "Sent for approval." }],
  "breaks and send": [{ toolCall: { name: "list_breaks", args: M } }, { toolCall: { name: "open_approval", args: M } }, { text: "Sent for approval." }],
  "post": [{ toolCall: { name: "approve_batch", args: M } }, { text: "I think three entries went through." }],
};
let n = 0;
async function worker(w: DevWorld) {
  const ns = (env as unknown as { CLOSE_WORKER: DurableObjectNamespace }).CLOSE_WORKER;
  const stub = ns.get(ns.idFromName(`reply-facts-${Date.now()}-${n++}`)) as unknown as DurableObjectStub & CloseWorker;
  await stub.setUp(SCRIPT, w);
  await stub.setClock(NOW.getTime());
  return stub;
}

describe("a break is always in the reply", () => {
  it("when the model opens the approval in the same request, the reply still names the break and its amount", async () => {
    const w = await worker(withBreak());
    const r = await w.ask({ text: "start and send", requestId: "r1" });
    expect(r.status).toBe("waiting_approval");
    expect(r.answer).toContain("R03");
    expect(r.answer).toContain("50.00");
    expect(r.answer).toContain("waiting for the reviewer's decision");
  });

  it("the same holds when the breaks are listed in a later request", async () => {
    const w = await worker(withBreak());
    await w.ask({ text: "start", requestId: "r1" });
    const r = await w.ask({ text: "breaks and send", requestId: "r2" });
    expect(r.answer).toContain("R03");
    expect(r.answer).toContain("50.00");
  });

  it("with nothing else to report, the break is stated in code and the model's own summary is kept beside it", async () => {
    const w = await worker(withBreak());
    const r = await w.ask({ text: "start", requestId: "r1" });
    expect(r.status).toBe("done");
    expect(r.answer).toContain("R03");
    expect(r.answer).toContain("50.00");
    expect(r.answer).toContain("The month is started");
  });

  it("a line sitting in a holding account is asked about in the reply, even when the model only says it sent the month", async () => {
    const w0 = world();
    Object.assign(w0.firm.clients.find((c) => c.clientId === CLIENT_1) as object, { holdingAccounts: ["69999"] });
    w0.books.accounts.push({ account: "69999", name: "Uncategorized Expense", balance: "87.50", currency: "USD" });
    w0.books.lines.push({ id: "L4", date: "2026-11-14", account: "69999", amount: "87.50", memo: "Card charge, no category" });
    const w = await worker(w0);
    const r = await w.ask({ text: "start and send", requestId: "r1" });
    expect(r.answer).toContain("Line L4 of 2026-11-14 for 87.50");
    expect(r.answer).toContain("Which account does it belong to");
  });

  it("a month with no break adds nothing", async () => {
    const w = await worker(world());
    const r = await w.ask({ text: "start", requestId: "r1" });
    expect(r.answer).toBe("The month is started and everything looks fine.");
  });
});

describe("what was posted is stated in code, not in the model's words", () => {
  it("after an approved batch posts, the reply gives the count the door reported and drops the model's sentence", async () => {
    const w = await worker(world());
    const sent = await w.ask({ text: "start and send", requestId: "r1" });
    await w.followLink(sent.approvalLink as string, "approve");
    const r = await w.ask({ text: "post", requestId: "r2" });
    expect(r.status).toBe("done");
    expect(r.answer).toContain("1 entry posted to the books.");
    expect(r.answer).not.toContain("three entries");
    expect((await w.record()).posted.length).toBe(1);
  });
});
