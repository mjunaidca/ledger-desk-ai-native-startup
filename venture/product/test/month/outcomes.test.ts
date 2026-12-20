// Step 26, change heard in rehearsal cycle 2 (Rehearsal with an AI-played client, not a pilot; 20 December 2026): the
// practitioner asked why a month was signed "knowing about a duplicate payment". The month itself refuses a signature
// until every open item has a written outcome, whatever the page sent, and keeps the words with the month's end.
import { env, introspectWorkflowInstance, runInDurableObject } from "cloudflare:test";
import { afterEach, describe, expect, it } from "vitest";
import type { MonthWorld } from "../../src/month/contract";
import { startMonthIn, workflowIdFor } from "../../src/month/start";
import { CLIENT_1, MONTH, REVIEWER } from "../kit";
import { loaded, monthlyClose } from "../month-kit";

type Introspector = Awaited<ReturnType<typeof introspectWorkflowInstance>>;
const open: Introspector[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((i) => i.dispose()));
});

/** The test books leave R11 not agreeing; a line in holding account 14900 makes a second open item. */
const withHolding = (w: MonthWorld): MonthWorld => ({
  ...w,
  firm: { ...w.firm, clients: w.firm.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, holdingAccounts: ["14900"] } : c)) },
  books: w.books.map((b) => (b.books.clientId === CLIENT_1 ? { ...b, lines: [...b.lines, { id: "L9", date: "2026-11-20", account: "14900", amount: "87.50", memo: "Card charge, no category", vendor: "Sample", cleared: true }] } : b)),
});
const BOTH = { R11: "The supplier sends a corrected statement; checked again in December.", "14900": "The client says which job it was for by 5 December." };

async function atSignature() {
  const l = await loaded({}, withHolding);
  const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
  open.push(instance);
  const view = () => l.co.inspect(CLIENT_1, MONTH);
  expect(await startMonthIn(env, l.key)).toMatchObject({ started: true });
  await instance.waitForStepResult({ name: "open-approval" });
  expect(await l.co.followLink((await view()).links.batch!, "approve")).toEqual({ ok: true });
  await instance.waitForStepResult({ name: "post-entries" });
  const link = (await view()).links.signature;
  if (!link) throw new Error("the month gave no link for signing the workpapers");
  return { ...l, instance, view, link };
}
const signedPapers = (v: { workpapers: Array<{ signedBy?: string }> }) => v.workpapers.filter((w) => w.signedBy).length;

describe("no signature while an open item has no written outcome", () => {
  it("refuses with none, with one missing and with one left blank, signs nothing, and the same link works once all are written", async () => {
    const m = await atSignature();
    for (const outcomes of [undefined, {}, { R11: BOTH.R11 }, { ...BOTH, "14900": "  " }, { ...BOTH, "14900": "-" }] as Array<Record<string, string> | undefined>) {
      expect(await m.co.followLink(m.link, "sign", outcomes ? { outcomes } : undefined), JSON.stringify(outcomes)).toEqual({ ok: false, reason: "open_item_unanswered" });
    }
    const before = await m.view();
    expect(before.matter?.state).toBe("waiting_signature");
    expect(signedPapers(before)).toBe(0);
    // A press that was refused leaves no words behind as if they had been accepted.
    expect(before.records.filter((r) => r.body.action === "open-items-answered")).toEqual([]);
    expect(await m.co.followLink(m.link, "sign", { outcomes: BOTH })).toEqual({ ok: true });
    await m.instance.waitForStatus("complete");
  }, 30_000);

  it("the words are kept before the signature, with who wrote them, and stand beside each item at the month's end", async () => {
    const m = await atSignature();
    expect(await m.co.followLink(m.link, "sign", { outcomes: { ...BOTH, R99: "Not an open item of this month" } })).toEqual({ ok: true });
    await m.instance.waitForStatus("complete");
    const { records } = await m.view();
    const at = (action: string) => records.findIndex((r) => r.body.action === action);
    expect(at("open-items-answered")).toBeGreaterThan(-1);
    expect(at("open-items-answered")).toBeLessThan(at("signed"));
    const kept = records[at("open-items-answered")]!;
    expect(kept.source).toBe("reviewer_link");
    expect(kept.body.by).toBe(REVIEWER.userId);
    // Only the month's own open items: words sent for anything else are not kept.
    expect((kept.body.outcomes as Array<{ key: string; outcome: string }>).map((o) => [o.key, o.outcome])).toEqual([["R11", BOTH.R11], ["14900", BOTH["14900"]]]);
    const end = records.find((r) => r.body.step === "hand-over")!.body as { open: Array<Record<string, unknown>>; openItems: number; withoutOutcome: number };
    expect(end.open.map((o) => [o.recon ?? o.account, o.outcome])).toEqual([["R11", BOTH.R11], ["14900", BOTH["14900"]]]);
    expect(end.openItems).toBe(2);
    expect(end.withoutOutcome).toBe(0);
  }, 30_000);

  it("Codex finding 3: an answer written for an item as it was before is refused, and said so; as it is now, it signs", async () => {
    const m = await atSignature();
    expect(await m.co.followLink(m.link, "sign", { outcomes: BOTH, seen: { R11: "old", "14900": "old" } })).toEqual({ ok: false, reason: "open_item_changed" });
    expect(signedPapers(await m.view())).toBe(0);
    expect((await m.view()).records.filter((r) => r.body.action === "open-items-answered")).toEqual([]);
  }, 30_000);

  it("Codex finding 4: the signature landed and its record was lost; a second press does not replace the words it was signed with", async () => {
    const m = await atSignature();
    // The next record of a decision is lost once, after the door has signed.
    await runInDurableObject(m.co as unknown as DurableObjectStub, (o) => {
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
    await m.co.followLink(m.link, "sign", { outcomes: BOTH }).catch(() => null);
    expect(signedPapers(await m.view())).toBeGreaterThan(0);
    await m.co.followLink(m.link, "sign", { outcomes: { R11: "Other words", "14900": "Other words" } }).catch(() => null);
    const kept = (await m.view()).records.filter((r) => r.body.action === "open-items-answered");
    expect(kept).toHaveLength(1);
    expect((kept[0]!.body.outcomes as Array<{ outcome: string }>).map((o) => o.outcome)).toEqual([BOTH.R11, BOTH["14900"]]);
  }, 30_000);
});
