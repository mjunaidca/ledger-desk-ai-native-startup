// Step 19, job 13: an expense told in a chat while the client's month is under way. The chat's worker
// drafts it through the door and tells the month; the month asks the reviewer about it.
// Model answers are recorded: no key and no model call. Everything is made up.
import { draftArgs, proposeArgs, type Reading } from "../draft-kit";
import { env, introspectWorkflowInstance, runInDurableObject } from "cloudflare:test";
import { afterEach, describe, expect, it } from "vitest";
import type { MonthKey, MonthView, MonthWorld } from "../../src/month/contract";
import { startMonthIn, workflowIdFor } from "../../src/month/start";
import type { CloseScript, CloseWorker } from "../../src/worker/contract";
import { payloadHash } from "../../src/dsor/door";
import type { Proposal } from "../../src/dsor/types";
import { CLIENT_1, CLIENT_2, MONTH, NOW, REVIEWER } from "../kit";
import { ANSWERED, loaded, monthlyClose, SCRIPT } from "../month-kit";

type Introspector = Awaited<ReturnType<typeof introspectWorkflowInstance>>;
const open: Introspector[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((i) => i.dispose()));
});

const TELL = "I paid for this, here is the receipt.";
const receipt = (over: { clientId?: string; month?: string } = {}, reading: Partial<Reading> = {}, sha = "a") => ({
  toolCall: { name: "propose_entries", args: proposeArgs({ clientId: CLIENT_1, month: MONTH, ...over }, sha.repeat(64 / sha.length), { vendor: "Sample Supply Co", date: "2026-11-21", total: "18.75", currency: "USD", account: "51000", ...reading }) },
});
const telling = (call: ReturnType<typeof receipt>): CloseScript => ({ ...SCRIPT, [TELL]: [call, { text: "Recorded." }] });
/** A vendor this client has never paid needs its own decision. */
const NEW_VENDOR = { vendor: "Never Seen Before Ltd" };

async function ready(over: Partial<MonthWorld> = {}) {
  const l = await loaded({ script: telling(receipt()), ...over });
  const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
  open.push(instance);
  const view = () => l.co.inspect(CLIENT_1, MONTH);
  return { ...l, instance, view };
}
async function waiting(over: Partial<MonthWorld> = {}) {
  const r = await ready(over);
  expect((await startMonthIn(env, r.key)).started).toBe(true);
  await r.instance.waitForStepResult({ name: "open-approval" });
  return r;
}
const chatOf = (key: MonthKey, who = "one") => {
  const ns = (env as Env).CLOSE_WORKER;
  return ns.get(ns.idFromName(`chat:${key.firmId}:${who}`)) as unknown as DurableObjectStub & CloseWorker;
};
const tell = (key: MonthKey, who = "one", requestId = "m1") => chatOf(key, who).askForMonth(key, { text: TELL, requestId });
const until = async (view: () => Promise<MonthView>, ready: (v: MonthView) => boolean) => {
  for (let i = 0; i < 100; i++) {
    const v = await view();
    if (ready(v)) return v;
    await new Promise((done) => setTimeout(done, 50));
  }
  throw new Error(`never happened; the month is ${(await view()).matter?.state}`);
};
const arrivals = (v: MonthView) => v.records.filter((r) => r.body.action === "entry-arrived");
const stateOf = (state: string) => (v: MonthView) => v.matter?.state === state;

describe("an expense told while the month waits for approval", () => {
  // Since 26 December 2026 nothing our chat drafts is routine. A person's own AI app still drafts with draft_entry, which can be.
  it("a routine one from an AI app joins the batch: the batch gets a new link, and the old one approves nothing", async () => {
    const r = await waiting();
    const old = (await r.view()).links.batch as string;
    const { firmId } = r.key;
    const kept = (await r.co.shared(r.key, "store", "proposalsFor", [firmId, CLIENT_1, MONTH])) as unknown as { value: Proposal[] };
    const model = kept.value[0]!;
    const entry = { ...model.entry, vendor: undefined, memo: "From an AI app", evidenceIds: undefined, subject: "document:app" };
    const hash = await payloadHash(entry);
    const made = (await r.co.shared(r.key, "store", "claimProposal", [{ firmId, clientId: CLIENT_1, callerId: model.preparedBy, operation: "propose", key: "app" }, hash, { clientId: CLIENT_1, month: MONTH, entry, payloadHash: hash, state: "PENDING_APPROVAL", lane: "batch", exceptionReasons: [], preparedBy: model.preparedBy, books: "fake" }])) as unknown as { value: { proposal: { id: string } } };
    expect(await r.co.entryArrived(r.key, made.value.proposal.id)).toBe("told");
    const v = await until(r.view, (x) => !!x.links.batch && x.links.batch !== old);
    expect(v.proposals).toHaveLength(3);
    expect(v.posted).toEqual([]);
    expect(await r.co.followLink(old, "approve")).toEqual({ ok: false, reason: "already_closed" });
    expect(await r.co.followLink(v.links.batch as string, "approve")).toEqual({ ok: true });
    const after = await until(r.view, stateOf("waiting_signature"));
    expect(after.posted).toHaveLength(3);
    expect(new Set(after.posted.map((p) => p.idempotencyKey)).size).toBe(3);
  });

  it("a routine one told in our chat gets its own link: what the AI drafts never rides in the batch", async () => {
    const r = await waiting();
    const old = (await r.view()).links.batch as string;
    await tell(r.key);
    const v = await until(r.view, (x) => x.links.exceptions.length === 1);
    expect(v.links.batch).toBe(old);
    expect(await r.co.followLink(old, "approve")).toEqual({ ok: true });
    expect((await r.view()).posted.length).toBeLessThan(3);
    expect(await r.co.followLink(v.links.exceptions[0]?.link as string, "approve")).toEqual({ ok: true });
    expect((await until(r.view, stateOf("waiting_signature"))).posted).toHaveLength(3);
  });

  it("one that needs its own decision gets its own link, and the batch's link stays as it was", async () => {
    const r = await waiting({ script: telling(receipt({}, NEW_VENDOR)) });
    const old = (await r.view()).links.batch as string;
    await tell(r.key);
    const v = await until(r.view, (x) => x.links.exceptions.length === 1);
    expect(v.links.batch).toBe(old);
    expect(await r.co.followLink(old, "approve")).toEqual({ ok: true });
    expect(await r.co.followLink(v.links.exceptions[0]?.link as string, "approve")).toEqual({ ok: true });
    expect((await until(r.view, stateOf("waiting_signature"))).posted).toHaveLength(3);
  });

  it("the case file says that it arrived, once, as something a person reported", async () => {
    const r = await waiting();
    await tell(r.key);
    const v = await until(r.view, (x) => x.proposals.length === 3 && arrivals(x).length > 0);
    expect(arrivals(v)).toHaveLength(1);
    expect(arrivals(v)[0]).toMatchObject({ source: "person_message", origin: "reported" });
    expect(v.proposals.map((p) => p.id)).toContain(arrivals(v)[0]?.body.proposalId);
  });

  it("the same message again is the same expense: one entry, one arrival", async () => {
    const r = await waiting();
    const first = await tell(r.key);
    expect(await tell(r.key)).toBe(first);
    const v = await r.view();
    expect(v.proposals).toHaveLength(3);
    expect(arrivals(v)).toHaveLength(1);
  });

  it("many of them do not stop the month: an arrival is news, not an empty wake", async () => {
    // Each is another cost: the same cost told again goes to the reviewer by its own link (duplicates.test.ts).
    const script: CloseScript = { ...SCRIPT };
    // Each has its own receipt: since step 21 one document makes one entry.
    const sha = (i: number) => `${10 + i}`.repeat(32);
    for (let i = 0; i < 23; i++) script[`${TELL} ${i}`] = [receipt({}, { total: `${100 + i}.75` }, sha(i)), { text: "Recorded." }];
    const r = await waiting({ script });
    for (let i = 0; i < 23; i++) await r.co.shared(r.key, "store", "saveDocument", [r.key.firmId, CLIENT_1, { name: `receipt-${i}.png`, mediaType: "image/png", sha256: sha(i) }]);
    for (let i = 0; i < 23; i++) await chatOf(r.key, `chat-${i}`).askForMonth(r.key, { text: `${TELL} ${i}`, requestId: "m1" });
    const v = await until(r.view, (x) => x.proposals.length === 25 && x.matter?.state === "waiting_approval" && Object.keys(x.links).length > 0 && arrivals(x).length === 23);
    expect(v.matter?.state).toBe("waiting_approval");
    // The last one may still be on its way into the newest link.
    for (let i = 0; i < 20; i++) {
      const now = await r.view();
      if (now.matter?.state === "waiting_signature") break;
      if (now.links.batch) await r.co.followLink(now.links.batch, "approve");
      for (const x of now.links.exceptions) await r.co.followLink(x.link, "approve");
      await new Promise((done) => setTimeout(done, 100));
    }
    expect((await until(r.view, stateOf("waiting_signature"))).posted).toHaveLength(25);
  }, 60_000);

  it("rejecting a late one does not undo a batch that was approved before it", async () => {
    const r = await waiting();
    await r.co.followLink((await r.view()).links.batch as string, "approve");
    await until(r.view, stateOf("waiting_signature"));
    await tell(r.key);
    const v = await until(r.view, (x) => x.matter?.state === "waiting_approval" && x.links.exceptions.length === 1);
    expect(await r.co.followLink(v.links.exceptions[0]!.link, "reject")).toEqual({ ok: true });
    const after = await until(r.view, (x) => x.matter?.state === "waiting_signature" && !!x.links.signature);
    expect(after.posted).toHaveLength(2);
    await r.co.followLink(after.links.signature as string, "sign", ANSWERED);
    expect((await until(r.view, stateOf("finished"))).matter?.state).toBe("finished");
  });
});

describe("an expense told while the month waits for the signature", () => {
  it("the month goes back to ask about it, posts it once, and asks for the signature again on what the books now show", async () => {
    const r = await waiting();
    await r.co.followLink((await r.view()).links.batch as string, "approve");
    const before = await until(r.view, (v) => v.matter?.state === "waiting_signature" && !!v.links.signature);
    await tell(r.key);
    const asked = await until(r.view, (v) => v.matter?.state === "waiting_approval" && v.links.exceptions.length === 1);
    expect(await r.co.followLink(before.links.signature as string, "sign", ANSWERED)).toMatchObject({ ok: false });
    await r.co.followLink(asked.links.exceptions[0]!.link, "approve");
    const again = await until(r.view, (v) => v.matter?.state === "waiting_signature" && !!v.links.signature);
    expect(again.posted).toHaveLength(3);
    expect(again.links.signature).not.toBe(before.links.signature);
    // No balance that can be signed is out of date.
    expect(await r.co.followLink(again.links.signature as string, "sign", ANSWERED)).toEqual({ ok: true });
    const done = await until(r.view, stateOf("finished"));
    expect(done.workpapers.filter((w) => w.signedBy && w.booksMoved)).toEqual([]);
    expect(new Set(done.posted.map((p) => p.idempotencyKey)).size).toBe(3);
  });

  it("the month was never told: the signature is refused, because an entry nobody was asked about is waiting", async () => {
    const r = await waiting();
    await r.co.followLink((await r.view()).links.batch as string, "approve");
    const v = await until(r.view, (x) => x.matter?.state === "waiting_signature" && !!x.links.signature);
    // The telling is lost: the coordinator keeps the entry and the event never reaches the month.
    await runInDurableObject(r.co, (o) => { (o as unknown as { entryArrived: unknown }).entryArrived = async () => { throw new Error("lost"); }; });
    await tell(r.key);
    expect((await r.view()).proposals).toHaveLength(3);
    expect(await r.co.followLink(v.links.signature as string, "sign", ANSWERED)).toEqual({ ok: false, reason: "new_entry" });
    // And the refusal itself sends the month back to ask.
    const asked = await until(r.view, (x) => x.matter?.state === "waiting_approval" && !!x.links.batch);
    expect(asked.workpapers.some((w) => w.signedBy)).toBe(false);
  });
});

describe("the books change between the signing link and the signature (step 24, F-22)", () => {
  it("that balance is not signed; it is checked again, and a new link asks for what still agrees", async () => {
    const r = await waiting();
    await r.co.followLink((await r.view()).links.batch as string, "approve");
    const before = await until(r.view, (v) => v.matter?.state === "waiting_signature" && !!v.links.signature);
    await runInDurableObject(r.co, (o) => (o as unknown as { standInWorld: { books: { changeBalance(a: string, b: string): void } } }).standInWorld.books.changeBalance("10100", "1.23"));
    expect(await r.co.followLink(before.links.signature as string, "sign", ANSWERED)).toEqual({ ok: false, reason: "books_changed" });
    expect((await r.view()).workpapers.filter((w) => w.signedBy)).toEqual([]);
    const again = await until(r.view, (v) => v.matter?.state === "waiting_signature" && v.links.signature !== before.links.signature);
    expect(await r.co.followLink(again.links.signature as string, "sign", ANSWERED)).toEqual({ ok: true });
    const done = await until(r.view, stateOf("finished"));
    expect(done.workpapers.filter((w) => w.recon === "R01" && w.signedBy)).toEqual([]);
    expect(done.workpapers.filter((w) => w.signedBy && w.booksMoved)).toEqual([]);
    expect(done.workpapers.some((w) => w.signedBy)).toBe(true);
  });
});

describe("a later balance moves (step 24, F-27, Codex)", () => {
  it("none is signed, also not the ones before it", async () => {
    const r = await waiting();
    await r.co.followLink((await r.view()).links.batch as string, "approve");
    const before = await until(r.view, (v) => v.matter?.state === "waiting_signature" && !!v.links.signature);
    expect(before.workpapers.find((w) => w.recon === "R08")?.status).toBe("proved"); // It comes after R01 and others.
    await runInDurableObject(r.co, (o) => (o as unknown as { standInWorld: { books: { changeBalance(a: string, b: string): void } } }).standInWorld.books.changeBalance("23100", "1.23"));
    expect(await r.co.followLink(before.links.signature as string, "sign", ANSWERED)).toEqual({ ok: false, reason: "books_changed" });
    expect((await r.view()).workpapers.filter((w) => w.signedBy)).toEqual([]);
  });
});

describe("when the month cannot take it", () => {
  it("a finished month: nothing is drafted, and the person is told", async () => {
    const r = await waiting();
    await r.co.followLink((await r.view()).links.batch as string, "approve");
    const v = await until(r.view, (x) => x.matter?.state === "waiting_signature" && !!x.links.signature);
    await r.co.followLink(v.links.signature as string, "sign", ANSWERED);
    await until(r.view, stateOf("finished"));
    await tell(r.key);
    const after = await r.view();
    expect(after.proposals).toHaveLength(2);
    expect(arrivals(after)).toEqual([]);
    expect(await toolSaid(r.key)).toContain("This month is over");
  });

  it("the stop switch is on: the chat's worker drafts nothing", async () => {
    const r = await waiting();
    await r.co.stop(REVIEWER.userId);
    await tell(r.key);
    expect((await r.view()).proposals).toHaveLength(2);
    expect(await toolSaid(r.key)).toContain("stop switch");
  });

  it("the month has not started: the entry is drafted, and the month asks about it when it starts", async () => {
    const r = await ready();
    await tell(r.key);
    expect((await r.view()).matter).toBeNull();
    expect((await r.view()).proposals).toHaveLength(1);
    await startMonthIn(env, r.key);
    await r.instance.waitForStepResult({ name: "open-approval" });
    const v = await r.view();
    expect(v.proposals).toHaveLength(3);
    await r.co.followLink(v.links.batch as string, "approve");
    await r.co.followLink(v.links.exceptions[0]!.link, "approve");
    expect((await until(r.view, stateOf("waiting_signature"))).posted).toHaveLength(3);
  });

  it("a chat about one client's month drafts nothing for another client or another month, whatever the receipt says", async () => {
    for (const other of [{ clientId: CLIENT_2 }, { month: "2026-10" }]) {
      const r = await waiting({ script: telling(receipt(other)) });
      await tell(r.key);
      expect((await r.view()).proposals).toHaveLength(2);
      expect((await r.co.inspect(CLIENT_2, MONTH)).proposals).toEqual([]);
      expect(await toolSaid(r.key)).toContain("another client or month");
    }
  });
});

describe("what the month believes when it is told", () => {
  const refusal = (p: Promise<unknown>) => p.then(() => "no error", (e) => String((e as Error).message));
  it("an entry that is not in the door's records for this month is refused, and nothing is noted", async () => {
    const r = await waiting();
    const real = (await r.view()).proposals[0]?.id as string;
    expect(await refusal(r.co.entryArrived(r.key, "prop_made_up"))).toContain("no such entry");
    expect(await refusal(r.co.entryArrived({ ...r.key, clientId: CLIENT_2 }, real))).toContain("no such entry");
    expect(await refusal(r.co.entryArrived({ ...r.key, firmId: "firm-other" }, real))).toContain("another firm");
    expect(arrivals(await r.view())).toEqual([]);
  });

  it("the month's own worker is not a person in a chat: what it drafts is not recorded as an arrival", async () => {
    const r = await ready({ script: { [Object.keys(SCRIPT)[0] as string]: [{ toolCall: { name: "draft_entry", args: draftArgs({ clientId: CLIENT_1, month: MONTH }, "a".repeat(64), { vendor: "Sample Supply Co", date: "2026-11-21", total: "18.75", currency: "USD", account: "51000" }) } }, { text: "One expense is recorded." }] } });
    await startMonthIn(env, r.key);
    await r.instance.waitForStepResult({ name: "open-approval" });
    const v = await r.view();
    expect(v.proposals).toHaveLength(3);
    expect(arrivals(v)).toEqual([]);
  });

  it("told twice before it has looked, the month is woken once", async () => {
    const l = await loaded();
    await l.co.standIn("openMatter", [l.key, NOW.toISOString()]);
    for (const s of ["record-started", "read-books", "prove-balances", "prepare-entries", "open-approval"] as const) await l.co.work(l.key, s);
    const id = (await l.co.inspect(CLIENT_1, MONTH)).proposals[0]?.id as string;
    let sent = 0;
    await runInDurableObject(l.co, (o) => {
      Object.assign((o as unknown as { env: Record<string, unknown> }).env, { MONTHLY_CLOSE: { get: async () => ({ sendEvent: async () => void sent++ }) } });
    });
    await l.co.entryArrived(l.key, id);
    await l.co.entryArrived(l.key, id);
    expect(sent).toBe(1);
    expect(arrivals(await l.co.inspect(CLIENT_1, MONTH))).toHaveLength(1);
    // It looks, finds nothing decided, and can be woken again.
    await l.co.work(l.key, "read-approval", { suffix: "" });
    await l.co.entryArrived(l.key, id);
    expect(sent).toBe(2);
  });
});

/** The last thing a tool told the model in a chat. */
async function toolSaid(key: MonthKey): Promise<string> {
  return runInDurableObject(chatOf(key), async (o) => JSON.stringify(await (o as unknown as { harness: { messages(): Promise<unknown[]> } }).harness.messages()));
}
