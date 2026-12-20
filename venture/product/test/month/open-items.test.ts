// The founder's decision of 18 December 2026 (the co-founder's suggestion they accepted; their expert to confirm):
// a balance in a holding account is not signed while a question about one of its lines is open. It is handed over
// as an open item, with the question and the amount, like a balance that does not agree. The other balances are
// signed, and the month ends "signed with N open items", never only "finished".
import { env, introspectWorkflowInstance } from "cloudflare:test";
import { afterEach, describe, expect, it } from "vitest";
import type { MonthWorld } from "../../src/month/contract";
import { startMonthIn, workflowIdFor } from "../../src/month/start";
import { CLIENT_1, MONTH } from "../kit";
import { ANSWERED, loaded, monthlyClose } from "../month-kit";

type Introspector = Awaited<ReturnType<typeof introspectWorkflowInstance>>;
const open: Introspector[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((i) => i.dispose()));
});

const HOLDING_LINE = { id: "L9", date: "2026-11-20", account: "14100", amount: "310.25", memo: "Processor payout, no category", vendor: "Sample Processor", cleared: true };
/** Client one keeps account 14100 as a holding account, and a line sits in it, so a question is open all month. */
const withQuestion = (w: MonthWorld): MonthWorld => ({
  ...w,
  firm: { ...w.firm, clients: w.firm.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, holdingAccounts: ["14100"] } : c)) },
  books: w.books.map((b) => (b.books.clientId === CLIENT_1 ? { ...b, lines: [...b.lines, HOLDING_LINE] } : b)),
});

/** Runs a month to its end: approved by its link, posted, signed by its link, handed over. */
async function toTheEnd(shape?: (w: MonthWorld) => MonthWorld) {
  const l = await loaded({}, shape);
  const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
  open.push(instance);
  const view = () => l.co.inspect(CLIENT_1, MONTH);
  expect(await startMonthIn(env, l.key)).toMatchObject({ started: true });
  await instance.waitForStepResult({ name: "open-approval" });
  expect(await l.co.followLink((await view()).links.batch!, "approve")).toEqual({ ok: true });
  await instance.waitForStepResult({ name: "post-entries" });
  const signature = (await view()).links.signature;
  if (!signature) throw new Error("the month gave no link for signing the workpapers");
  expect(await l.co.followLink(signature, "sign", ANSWERED)).toEqual({ ok: true });
  await instance.waitForStatus("complete");
  const v = await view();
  const handOver = v.records.find((r) => r.body.step === "hand-over")?.body as { signed: string[]; open: Array<Record<string, unknown>>; openItems: number };
  return { ...l, v, handOver };
}

describe("a balance with an open holding-account question is handed over, not signed", () => {
  it("Codex finding 1: a signing link made before the question opened does not sign the held balance; the month asks again without it", async () => {
    const l = await loaded({}, (w) => ({ ...w, books: w.books.map((b) => (b.books.clientId === CLIENT_1 ? { ...b, lines: [...b.lines, HOLDING_LINE] } : b)) }));
    const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
    open.push(instance);
    const view = () => l.co.inspect(CLIENT_1, MONTH);
    await startMonthIn(env, l.key);
    await instance.waitForStepResult({ name: "open-approval" });
    expect(await l.co.followLink((await view()).links.batch!, "approve")).toEqual({ ok: true });
    await instance.waitForStepResult({ name: "post-entries" });
    const first = (await view()).links.signature!;
    // The firm makes 14100 a holding account after the link was made: line L9 in it is now an open question.
    const firm = { ...l.world.firm, clients: l.world.firm.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, holdingAccounts: ["14100"] } : c)) };
    expect(await l.co.shared(l.key, "store", "seed", [firm])).toMatchObject({ ok: true });
    expect(await l.co.followLink(first, "sign", ANSWERED)).toMatchObject({ ok: false, reason: "holding_question_open" });
    let again = first;
    for (let i = 0; i < 100 && again === first; i++) {
      await new Promise((r) => setTimeout(r, 50));
      again = (await view()).links.signature ?? first;
    }
    expect(again).not.toBe(first);
    expect(await l.co.followLink(again, "sign", ANSWERED)).toEqual({ ok: true });
    await instance.waitForStatus("complete");
    const handOver = (await view()).records.find((r) => r.body.step === "hand-over")?.body as { signed: string[]; open: Array<Record<string, unknown>> };
    expect(handOver.signed).not.toContain("R05");
    expect(handOver.open.find((o) => o.account === "14100")).toMatchObject({ recon: "R05", questions: [{ lineId: "L9" }] });
   }, 30000);

  it("the holding balance stays unsigned and goes over with its question and amount; the others are signed", async () => {
    const { v, handOver } = await toTheEnd(withQuestion);
    expect(v.matter?.state).toBe("finished");
    expect(handOver.signed).not.toContain("R05");
    expect(handOver.signed.length).toBeGreaterThan(0);
    const held = handOver.open.find((o) => o.account === "14100");
    expect(held).toMatchObject({ recon: "R05", status: "proved", questions: [{ lineId: "L9", date: "2026-11-20", amount: "310.25" }] });
    expect(String((held?.questions as Array<{ question: string }>)[0]!.question)).toContain("holding account 14100");
    // R05 held back, and R11, which does not agree in the test books.
    expect(handOver.open.map((o) => o.recon)).toEqual(["R05", "R11"]);
    expect(handOver.openItems).toBe(2);
  });

  it("a holding account with no balance of its own (the sample's 14900): its question goes over as an item of its own", async () => {
    const line = { ...HOLDING_LINE, account: "14900", amount: "87.50", memo: "Card charge, no category" };
    const { handOver } = await toTheEnd((w) => ({
      ...w,
      firm: { ...w.firm, clients: w.firm.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, holdingAccounts: ["14900"] } : c)) },
      books: w.books.map((b) => (b.books.clientId === CLIENT_1 ? { ...b, lines: [...b.lines, line] } : b)),
    }));
    expect(handOver.signed).toContain("R05");
    expect(handOver.open).toContainEqual({ account: "14900", status: "question_open", questions: [expect.objectContaining({ lineId: "L9", date: "2026-11-20", amount: "87.50" })], outcome: ANSWERED.outcomes["14900"] });
    expect(handOver.openItems).toBe(2);
  });

  it("with no question open, only what does not agree goes over, and the count says so", async () => {
    const { handOver } = await toTheEnd();
    expect(handOver.signed).toContain("R05");
    expect(handOver.open.some((o) => o.questions)).toBe(false);
    // The test books leave one balance that does not agree (R11), so one item is open.
    expect(handOver.open.map((o) => o.recon)).toEqual(["R11"]);
    expect(handOver.openItems).toBe(1);
  });
});
