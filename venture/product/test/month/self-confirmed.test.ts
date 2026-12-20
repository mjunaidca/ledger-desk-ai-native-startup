// Step 24 (founder's decision, 18 December 2026): an owner who works alone, or also reviews, confirms themselves as
// reviewer with their own passkey touch. Everything they approve or sign says so: each decision in the case file,
// the hand-over, and the words for the month's end. A reviewer the owner confirmed leaves no such mark.
import { env, introspectWorkflowInstance, runInDurableObject } from "cloudflare:test";
import { afterEach, describe, expect, it } from "vitest";
import type { PressMarks } from "../../src/month/contract";
import { openItemsOf, selfSignedOf, signedWith } from "../../src/month/end-state";
import { startMonthIn, workflowIdFor } from "../../src/month/start";
import { CLIENT_1, MONTH, NOW } from "../kit";
import { ANSWERED, loaded, monthlyClose } from "../month-kit";

type Introspector = Awaited<ReturnType<typeof introspectWorkflowInstance>>;
const open: Introspector[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((i) => i.dispose()));
});

/** Runs a month to its end, each press carrying the marks given. */
async function toTheEnd(marks?: PressMarks) {
  const l = await loaded({});
  const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
  open.push(instance);
  const view = () => l.co.inspect(CLIENT_1, MONTH);
  expect(await startMonthIn(env, l.key)).toMatchObject({ started: true });
  await instance.waitForStepResult({ name: "open-approval" });
  expect(await l.co.followLink((await view()).links.batch!, "approve", marks)).toEqual({ ok: true });
  await instance.waitForStepResult({ name: "post-entries" });
  const signature = (await view()).links.signature;
  if (!signature) throw new Error("the month gave no link for signing the workpapers");
  expect(await l.co.followLink(signature, "sign", { ...marks, ...ANSWERED })).toEqual({ ok: true });
  await instance.waitForStatus("complete");
  const records = (await view()).records;
  const decided = records.filter((r) => r.source === "reviewer_link").map((r) => r.body as Record<string, unknown>);
  const facts = records.map((r) => ({ kind: r.kind, body: r.body as Record<string, unknown> }));
  return { decided, facts, handOver: facts.find((f) => f.body.step === "hand-over")?.body };
}

describe("a self-confirmed reviewer's decisions say so", () => {
  it("each approval and signature in the case file, the hand-over and the month's end are marked", async () => {
    const { decided, facts, handOver } = await toTheEnd({ selfConfirmed: true });
    expect(decided.map((d) => [d.action, d.selfConfirmed])).toEqual([
      ["approved", true],
      // Step 26: what they wrote for each open item, kept just before the signature.
      ["open-items-answered", true],
      ["signed", true],
    ]);
    expect(handOver).toMatchObject({ signedBySelfConfirmed: true });
    expect(signedWith(openItemsOf(facts), selfSignedOf(facts))).toMatch(/^signed by a self-confirmed reviewer with \d+ open items?$/);
  }, 30_000);

  it("a reviewer the owner confirmed leaves no mark", async () => {
    const { decided, facts, handOver } = await toTheEnd();
    expect(decided.map((d) => [d.action, d.selfConfirmed])).toEqual([["approved", undefined], ["open-items-answered", undefined], ["signed", undefined]]);
    expect(handOver?.signedBySelfConfirmed).toBeUndefined();
    expect(signedWith(openItemsOf(facts), selfSignedOf(facts))).toMatch(/^signed with \d+ open items?$/);
  }, 30_000);
});

// Codex's review of the solo change, 18 December 2026, finding 1: the door had decided, but the case-file record of
// the press was lost. The month reads the decision back from the door later, and the mark must survive that.
describe("a self-confirmed decision read back from the door", () => {
  it("keeps the mark when the record of the press was lost", async () => {
    const l = await loaded({});
    await l.co.standIn("openMatter", [l.key, NOW.toISOString()]);
    for (const s of ["record-started", "read-books", "prove-balances", "prepare-entries", "open-approval"] as const) expect((await l.co.work(l.key, s)).halt, s).toBeUndefined();
    const view = () => l.co.inspect(CLIENT_1, MONTH);
    // The next record of a decision is lost once, after the door has decided.
    await runInDurableObject(l.co as unknown as DurableObjectStub, (o) => {
      const file = (o as unknown as { standInFile: { append(firmId: string, r: { idempotencyKey?: string }): Promise<unknown> } }).standInFile;
      const real = file.append.bind(file);
      let lost = false;
      file.append = async (firmId, r) => {
        if (!lost && String(r?.idempotencyKey ?? "").startsWith("decided:")) {
          lost = true;
          throw new Error("the record was lost");
        }
        return real(firmId, r);
      };
    });
    await l.co.followLink((await view()).links.batch as string, "approve", { selfConfirmed: true }).catch(() => null);
    expect((await view()).records.some((r) => r.source === "reviewer_link")).toBe(false);
    // The month looks again and finds the door's decision.
    await l.co.work(l.key, "open-approval");
    const decided = (await view()).records.filter((r) => r.source === "reviewer_link").map((r) => r.body as Record<string, unknown>);
    expect(decided).toHaveLength(1);
    expect(decided[0]).toMatchObject({ action: "approved", selfConfirmed: true });
  }, 30_000);
});

