// 28 December 2026, found by step 25's five whole months: a month could be signed while the worker's question about a torn
// receipt had no answer. The month itself holds the signature until the reviewer writes what happens to it, so a month that
// already waits for its signature is held too, and none is stuck. Everything is made up and no model runs.
import { env, introspectWorkflowInstance } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import app from "../../src/app.ts?raw";
import { describeLink } from "../../src/approval/describe";
import { fakeAdapter } from "../../src/dsor/adapters";
import { createDoor } from "../../src/dsor/door";
import { memoryStore, type SavedQuestion } from "../../src/dsor/store";
import type { Proposal } from "../../src/dsor/types";
import { papersFor } from "../../src/month/paper-questions";
import { startMonthIn, workflowIdFor } from "../../src/month/start";
import { whatNeedsMe } from "../../src/needs/needs";
import type { Workpaper } from "../../src/prove/types";
import { admittedRules } from "../../src/rules/admitted";
import { proposeEntriesTool } from "../../src/tools/accounting";
import { runTool, type ToolContext } from "../../src/tools/index";
import { AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, REVIEWER } from "../kit";
import { loaded, monthlyClose } from "../month-kit";
import { testClean } from "../privacy/kit";

type Introspector = Awaited<ReturnType<typeof introspectWorkflowInstance>>;
const open: Introspector[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((i) => i.dispose()));
});
const TORN = "What was the total on the torn receipt?";
const R11 = { R11: "The supplier sends a corrected statement in December." };
const NOT_WRITTEN = { ok: false, reason: "open_item_unanswered" };

async function atSignature() {
  const l = await loaded();
  const { firmId } = l.key;
  const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
  open.push(instance);
  const view = () => l.co.inspect(CLIENT_1, MONTH);
  const store = async <T>(op: string, ...args: unknown[]) => ((await l.co.shared(l.key, "store", op, args)) as unknown as { value: T }).value;
  const ask = (sha256 = "a".repeat(64), question = TORN) => store<SavedQuestion>("saveQuestion", firmId, { clientId: CLIENT_1, month: MONTH, sha256, ask: question, seen: "A torn receipt", suggestion: null, askedBy: AI.userId, at: NOW.toISOString() });
  const answer = (id: string, nothingToBook: boolean) => store("answerQuestion", firmId, id, { text: "Made-up answer", by: REVIEWER.userId, at: NOW.toISOString(), nothingToBook });
  const toSignature = async () => {
    expect(await startMonthIn(env, l.key)).toMatchObject({ started: true });
    await instance.waitForStepResult({ name: "open-approval" });
    expect(await l.co.followLink((await view()).links.batch!, "approve")).toEqual({ ok: true });
    await instance.waitForStepResult({ name: "post-entries" });
    return (await view()).links.signature!;
  };
  return { ...l, instance, view, store, ask, answer, toSignature };
}
const signed = (v: { workpapers: Array<{ signedBy?: string }> }) => v.workpapers.filter((w) => w.signedBy).length;

describe("a question about a paper holds the month's signature", () => {
  it("asked before the month starts: refused without words for it, nothing is signed; with words it signs, and goes over as an open item", async () => {
    const m = await atSignature();
    const q = await m.ask();
    const link = await m.toSignature();
    expect(await m.co.followLink(link, "sign", { outcomes: R11 })).toEqual(NOT_WRITTEN);
    expect(signed(await m.view())).toBe(0);
    expect(await m.co.followLink(link, "sign", { outcomes: { ...R11, [q.id]: "The client looks for the whole receipt; booked in December." } })).toEqual({ ok: true });
    await m.instance.waitForStatus("complete");
    const end = (await m.view()).records.find((r) => r.body.step === "hand-over")!.body;
    expect(end).toMatchObject({ openItems: 2, withoutOutcome: 0, papers: [{ id: q.id, ask: TORN, answered: false }], otherOutcomes: [{ key: q.id }] });
  }, 30_000);

  it("a month that already waits for its signature is held by the same link, and isn't stuck", async () => {
    const m = await atSignature();
    const link = await m.toSignature();
    const q = await m.ask();
    expect(await m.co.followLink(link, "sign", { outcomes: R11 })).toEqual(NOT_WRITTEN);
    expect(await m.co.followLink(link, "sign", { outcomes: { ...R11, [q.id]: "Left out, too small to matter." } })).toEqual({ ok: true });
    await m.instance.waitForStatus("complete");
  }, 30_000);

  it("an answer with nothing drafted from it still holds; a paper closed with nothing to book holds nothing", async () => {
    const m = await atSignature();
    const [first, second] = [await m.ask(), await m.ask("b".repeat(64), "Is this yours?")];
    await m.answer(first.id, false);
    await m.answer(second.id, true);
    const link = await m.toSignature();
    expect(await m.co.followLink(link, "sign", { outcomes: R11 })).toEqual(NOT_WRITTEN);
    expect(await m.co.followLink(link, "sign", { outcomes: { ...R11, [first.id]: "Drafted by hand in December." } })).toEqual({ ok: true });
    await m.instance.waitForStatus("complete");
  }, 30_000);

  it("the page and the month name the same item with the same mark, so words written on the page are taken", async () => {
    const m = await atSignature();
    const q = await m.ask();
    const link = await m.toSignature();
    const claims = { reviewerId: REVIEWER.userId, firmId: m.key.firmId, clientId: CLIENT_1, month: MONTH, target: { kind: "workpapers" as const }, payloadHash: "x", expiresAt: 0 };
    const [workpapers, proposals] = [await m.store<Workpaper[]>("workpapersFor", m.key.firmId, CLIENT_1, MONTH), await m.store<Proposal[]>("proposalsFor", m.key.firmId, CLIENT_1, MONTH)];
    const page = describeLink(claims, { workpapers, proposals, papers: { open: [{ id: q.id, ask: TORN, answered: false }], closed: [] } });
    const items = page.signing!.openItems;
    expect(items.map((i) => i.key)).toEqual(["R11", q.id]);
    expect(items[1]!.what).toBe(`Question ${q.id} about a paper: ${TORN} It has no answer, and nothing is booked from the paper`);
    expect(page.lines.join("\n")).toContain(`About a paper (${q.id}): ${TORN}`);
    const [seen, outcomes] = [Object.fromEntries(items.map((i) => [i.key, i.mark])), { ...R11, [q.id]: "The client looks for it." }];
    expect(await m.co.followLink(link, "sign", { outcomes, seen: { ...seen, [q.id]: "old" } })).toEqual({ ok: false, reason: "open_item_changed" });
    expect(await m.co.followLink(link, "sign", { outcomes, seen })).toEqual({ ok: true });
  }, 30_000);

  // Without this the month would refuse the signature and the page would not show what to write: a month nobody can sign.
  it("the Worker gives the page the same read of the papers as the month makes", () => {
    expect(app).toContain("const papers = await papersFor(store, { firmId, clientId: c.clientId, month: c.month });");
    expect(app).toMatch(/return describeLink\(c, \{[^\n]* papers,/);
  });
});

describe("a paper that is already in the books is closed without asking anyone", () => {
  const SHA = "c".repeat(64);
  let t: { store: ReturnType<typeof memoryStore>; ctx: ToolContext };
  beforeEach(async () => {
    const store = memoryStore();
    await store.seed(firmSeed(FIRM_A));
    const books = fakeAdapter([booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 })]);
    const rules = admittedRules();
    const door = createDoor({ store, adapterFor: () => books, rules, linkSecret: LINK_SECRET, now: () => NOW });
    await store.saveDocument(FIRM_A, CLIENT_1, { name: "bill.pdf", mediaType: "application/pdf", sha256: SHA });
    t = { store, ctx: { door, store, caller: AI, rulebookVersion: rules.version, linkSecret: LINK_SECRET, now: () => NOW, documents: async () => [], attempt: { id: "a1", resumed: false }, clean: testClean } as unknown as ToolContext };
  });
  const close = (over: object = {}) => runTool(proposeEntriesTool, t.ctx, { clientId: CLIENT_1, month: MONTH, sha256: SHA, entries: null, question: null, alreadyBooked: { date: "2026-11-03", amount: "420.00" }, ...over });
  const papers = () => papersFor(t.store, { firmId: FIRM_A, clientId: CLIENT_1, month: MONTH });

  it("closed once, no question stays open, no entry is made, and the reviewer is told on the page and in the list", async () => {
    expect((await close()).text).toContain("already in the books, as the entry of 2026-11-03 for 420.00");
    await close();
    const p = await papers();
    expect(p.open).toEqual([]);
    expect(p.closed).toHaveLength(1);
    expect(await t.store.proposalsFor(FIRM_A, CLIENT_1, MONTH)).toEqual([]);
    const page = describeLink({ reviewerId: REVIEWER.userId, firmId: FIRM_A, clientId: CLIENT_1, month: MONTH, target: { kind: "workpapers" }, payloadHash: "x", expiresAt: 0 }, { workpapers: [], proposals: [], papers: p });
    expect(page.signing!.handedOver.notes).toEqual(p.closed);
    expect(page.signing!.openItems).toEqual([]);
    const needs = await whatNeedsMe({ door: t.ctx.door, store: t.store }, AI, { clientId: CLIENT_1, month: MONTH });
    expect(needs.ok && needs.say).toContain("Closed with nothing to book");
  });
  it.each<[string, object]>([
    ["another amount", { alreadyBooked: { date: "2026-11-03", amount: "420.01" } }],
    ["another day", { alreadyBooked: { date: "2026-11-04", amount: "420.00" } }],
    ["a question beside it", { question: { seen: "A bill", ask: "Is it booked?", suggestion: null } }],
    ["a document nobody sent", { sha256: "d".repeat(64) }],
    ["no document", { sha256: null }],
  ])("not closed: %s", async (_n, over) => {
    expect((await close(over)).text).toContain("Not drafted:");
    expect(await papers()).toEqual({ open: [], closed: [] });
  });
});

// Assumed by Claude: the made-up answers and outcomes stand for what a reviewer would write.
