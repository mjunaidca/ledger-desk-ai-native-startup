// Step 40: every tool the connector offers, called as an unpaid made-up firm and as a paid one. The bills, the paid check
// and the tools are the real ones, over a throwaway Postgres and a made-up Stripe; the month's Workflow is a stand-in.
import { describe, expect, it } from "vitest";

import { billingGate, paidEntries } from "../../src/billing/gate";
import type { MonthKey } from "../../src/month/contract";
import { draftArgs } from "../draft-kit";
import { CLIENT_1, FIRM_A, MONTH, PREPARER } from "../kit";
import { longWorkFirm, NEW, rpc } from "../long-work/kit";
import { world } from "./kit";

const SHA = "a".repeat(64);
const LATE = "2027-01-15T00:00:00Z";
const M = { clientId: CLIENT_1, month: MONTH };
const CAPS = { elicitation: { form: {}, url: {} } };

async function firm(paid: boolean) {
  const w = await world();
  await w.paying(FIRM_A);
  await w.signed(FIRM_A, "client-2", "2026-10", "2026-11-10T10:00:00Z");
  await w.run(FIRM_A, "2026-12-01T03:00:00Z");
  if (paid) {
    w.stripe.pay(String(w.stripe.invoices[0]!.id));
    await w.run(FIRM_A, "2026-12-29T03:02:00Z");
  }
  const ask = (key: MonthKey, why: "ask" | "draft" = "ask") => billingGate({ on: true, store: w.store, now: () => new Date(LATE) }, key, why);
  const f = await longWorkFirm({ billing: (clientId, month) => ask({ firmId: FIRM_A, clientId, month }) });
  await f.store.saveDocument(FIRM_A, CLIENT_1, { name: "receipt.png", mediaType: "image/png", sha256: SHA });
  const plain = f.connection(PREPARER);
  // As the firm's coordinator answers it (src/month/coordinator.ts, takesEntries).
  const c = { ...plain, file: async () => new Uint8Array([0x89, 0x50, 0x4e, 0x47]), desk: (clientId: string, month: string) => { const d = plain.desk(clientId, month); return { ...d, desk: { ...d.desk, takesEntries: async (key: MonthKey) => paidEntries(await ask(key, "draft")) } }; } };
  const call = async (name: string, args: object, more: object = {}, over: object = {}) => (await rpc({ ...c, ...over }, "tools/call", { name, arguments: args, ...more }, NEW, CAPS)).result;
  const names = ((await rpc(c, "tools/list", {}, NEW, CAPS)).result.tools as Array<{ name: string }>).map((t) => t.name);
  const work = async () => ({ started: f.months.started.length, drafted: (await f.store.proposalsFor(FIRM_A, CLIENT_1, MONTH)).length });
  return { call, names, work };
}
const ARGS: Record<string, object> = {
  what_needs_me: M, open_document: { ...M, sha256: SHA }, ask_books: { clientId: CLIENT_1, ask: "spend", from: MONTH, to: MONTH, account: null, supplier: null, compareWith: null }, explain_balance: { ...M, recon: null },
  draft_entry: draftArgs(M, SHA, { vendor: "Sample Supply Co", date: "2026-11-21", total: "18.75", currency: "USD", account: "51000" }), start_month: M,
  answer_question: { ...M, questionId: "q-1", answer: "Parts for the van", moveTo: null, nothingToBook: false }, send_feedback: { kind: "praise", description: "Made up", correlationId: null }, search_documents: { clientId: CLIENT_1, question: "refunds" }, my_clients: {}, show_dashboard: { parts: [{ part: "status_board", show: "month_progress", month: MONTH, clients: null }] }, get_job_status: { jobId: "unknown" },
};
const start = async (f: Awaited<ReturnType<typeof firm>>) => {
  const asked = await f.call("start_month", M);
  return asked.inputRequests?.confirm ? f.call("start_month", M, { requestState: asked.requestState, inputResponses: { confirm: { action: "accept", content: { confirm: true } } } }) : asked;
};

describe("every tool, by whether the firm pays", () => {
  it("an unpaid firm: ten rounds of every tool start no month and draft nothing; it is told where to pay, except in ChatGPT", async () => {
    const f = await firm(false);
    // A new tool must be added here, so somebody asks what an unpaid firm gets from it.
    expect(f.names.sort()).toEqual(Object.keys(ARGS).sort());
    for (let round = 1; round <= 10; round++) {
      const said = await Promise.all(f.names.filter((n) => n !== "start_month").map((n) => f.call(n, ARGS[n]!)));
      // Each call got past the check of its input, so it reached the tool itself.
      expect(JSON.stringify(said)).not.toContain("Input validation error");
      const claude = await start(f);
      expect(claude.inputRequests.billing.params.url, `round ${round}`).toContain("/billing?firm=firm-a");
      const chatgpt = await f.call("start_month", M, {}, { noPayPage: true });
      expect(JSON.stringify(chatgpt)).not.toMatch(/billing|https?:/);
      expect(await f.work(), `round ${round}`).toEqual({ started: 0, drafted: 0 });
    }
    // Reading stays open, as the terms promise.
    expect((await f.call("what_needs_me", M)).isError).toBeFalsy();
    expect((await f.call("open_document", ARGS.open_document!)).isError).toBeFalsy();
    expect(JSON.stringify(await f.call("draft_entry", ARGS.draft_entry!))).toContain("this month has not started");
  });
  it("the same firm once it has paid: the entry is drafted and the month starts", async () => {
    const f = await firm(true);
    await f.call("draft_entry", ARGS.draft_entry!);
    await start(f);
    expect(await f.work()).toEqual({ started: 1, drafted: 1 });
    for (const n of ["my_clients", "what_needs_me", "open_document", "explain_balance"]) expect((await f.call(n, ARGS[n]!)).isError, n).toBeFalsy();
  });
});

// Assumed by Claude:
// - "Paid work" means a month started or an entry drafted. Reading, keeping an answer and sending feedback are not.
// - try_sample_client is offered to an owner or admin only and is free by the founder's rule, so it is not in the preparer's list here.
