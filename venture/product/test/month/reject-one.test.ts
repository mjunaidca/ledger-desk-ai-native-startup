// 25 December 2026: a reviewer rejects one wrong entry of a batch and approves the rest. Before this, one wrong entry
// meant rejecting every entry, and a month whose first batch was rejected ended for good. Everything is made up; model
// answers are recorded.
import { env, introspectWorkflowInstance, runInDurableObject } from "cloudflare:test";
import { afterEach, describe, expect, it } from "vitest";
import type { MonthView } from "../../src/month/contract";
import { startMonthIn, workflowIdFor } from "../../src/month/start";
import { signLink } from "../../src/approval/link";
import { payloadHash } from "../../src/dsor/door";
import { memoryCaseFile } from "../../src/ssor/case-file";
import { MonthDesk } from "../../src/month/work";
import { AI, CLIENT_1, FIRM_A, LINK_SECRET, MONTH, NOW, proposed, REVIEWER, REVIEWER_2, routineEntry, world } from "../kit";
import { ANSWERED, coordinator, loaded, monthlyClose } from "../month-kit";

type Introspector = Awaited<ReturnType<typeof introspectWorkflowInstance>>;
const open: Introspector[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((i) => i.dispose()));
});
const WHY = "This is the owner's own fuel, not the firm's.";

async function waiting(entries?: number) {
  const prepared = entries === undefined ? {} : { prepared: { [CLIENT_1]: Array.from({ length: entries }, (_, i) => routineEntry({ memo: `Part ${i}`, lines: [{ account: "51000", amount: `${100 + i}.10` }, { account: "20000", amount: `-${100 + i}.10` }] })) } };
  const l = await loaded(prepared);
  const instance = await introspectWorkflowInstance(monthlyClose(), workflowIdFor(l.key));
  open.push(instance);
  expect((await startMonthIn(env, l.key)).started).toBe(true);
  await instance.waitForStepResult({ name: "open-approval" });
  const view = () => l.co.inspect(CLIENT_1, MONTH);
  const v = await view();
  return { ...l, instance, view, link: v.links.batch as string, ids: v.proposals.map((p) => p.id).sort() };
}
const until = async (view: () => Promise<MonthView>, state: string) => {
  for (let i = 0; i < 100; i++) {
    const v = await view();
    if (v.matter?.state === state) return v;
    await new Promise((done) => setTimeout(done, 50));
  }
  throw new Error(`never ${state}; the month is ${(await view()).matter?.state}`);
};
const about = (v: MonthView, action: string) => v.records.filter((r) => r.body.action === action).map((r) => r.body);
const stateOf = (v: MonthView, id: string) => v.proposals.find((p) => p.id === id)?.state;

describe("rejecting one entry of a batch", () => {
  it("the rest get a new link, are approved by it alone, and the month goes on to its end", async () => {
    const r = await waiting();
    const [bad, good] = r.ids as [string, string];
    const done = await r.co.rejectEntry(r.link, bad, WHY);
    expect(done.ok).toBe(true);
    const v = await r.view();
    expect([stateOf(v, bad), stateOf(v, good)]).toEqual(["REJECTED", "PENDING_APPROVAL"]);
    expect(v.matter?.state).toBe("waiting_approval");
    expect(v.links.batch).toBe(done.next);
    expect(done.next).not.toBe(r.link);
    expect(await r.co.followLink(done.next!, "approve")).toEqual({ ok: true });
    const signing = await until(r.view, "waiting_signature");
    expect(signing.posted).toHaveLength(1);
    expect(stateOf(signing, bad)).toBe("REJECTED");
    await r.co.followLink(signing.links.signature as string, "sign", ANSWERED);
    expect((await until(r.view, "finished")).posted).toHaveLength(1);
  });

  it("who and why are on record, once, with the mark of a self-confirmed reviewer", async () => {
    const r = await waiting();
    await r.co.rejectEntry(r.link, r.ids[0]!, `  ${WHY} `, { selfConfirmed: true });
    expect(about(await r.view(), "rejected")).toEqual([{ action: "rejected", what: "entry", items: [r.ids[0]], proposalId: r.ids[0], why: WHY, by: REVIEWER.userId, selfConfirmed: true }]);
  });

  it("pressed twice at the same moment, or again later, it is rejected once and nothing else moves", async () => {
    const r = await waiting();
    const both = await Promise.all([r.co.rejectEntry(r.link, r.ids[0]!, WHY), r.co.rejectEntry(r.link, r.ids[0]!, WHY)]);
    expect(both.filter((x) => x.ok)).toHaveLength(1);
    expect(both.find((x) => !x.ok)).toEqual({ ok: false, reason: "already_closed" });
    expect(await r.co.rejectEntry(r.link, r.ids[1]!, WHY)).toEqual({ ok: false, reason: "already_closed" });
    const v = await r.view();
    expect(about(v, "rejected")).toHaveLength(1);
    expect(stateOf(v, r.ids[1]!)).toBe("PENDING_APPROVAL");
  });

  it("the old link approves nothing, and the new one cannot bring the rejected entry back", async () => {
    const r = await waiting();
    const { next } = await r.co.rejectEntry(r.link, r.ids[0]!, WHY);
    expect(await r.co.followLink(r.link, "approve")).toEqual({ ok: false, reason: "already_closed" });
    expect((await r.view()).proposals.map((p) => p.state).sort()).toEqual(["PENDING_APPROVAL", "REJECTED"]);
    expect(await r.co.rejectEntry(next!, r.ids[0]!, WHY)).toEqual({ ok: false, reason: "wrong_link" });
    await r.co.followLink(next!, "approve");
    expect(stateOf(await until(r.view, "waiting_signature"), r.ids[0]!)).toBe("REJECTED");
  });

  it("a press cut off after the door decided: the old link approves nothing, and the month asks for the rest", async () => {
    const r = await waiting();
    // The door and the case file have the rejection, and the link was never closed.
    await runInDurableObject(coordinator(r.key.firmId) as DurableObjectStub, (_o, state) => {
      state.storage.sql.exec("CREATE TABLE kept AS SELECT * FROM month_links");
    });
    await r.co.rejectEntry(r.link, r.ids[0]!, WHY);
    await runInDurableObject(coordinator(r.key.firmId) as DurableObjectStub, (_o, state) => {
      state.storage.sql.exec("DELETE FROM month_links");
      state.storage.sql.exec("INSERT INTO month_links SELECT * FROM kept");
      state.storage.sql.exec("DROP TABLE kept");
    });
    expect((await r.view()).links.batch).toBe(r.link);
    expect(await r.co.followLink(r.link, "approve")).toEqual({ ok: false, reason: "batch_changed" });
    const v = await r.view();
    expect(stateOf(v, r.ids[1]!)).toBe("PENDING_APPROVAL");
    expect(v.links.batch).not.toBe(r.link);
    expect(await r.co.followLink(v.links.batch as string, "approve")).toEqual({ ok: true });
    expect((await until(r.view, "waiting_signature")).posted).toHaveLength(1);
  });

  it("every entry rejected one by one, more of them than the month has wakes: it goes on to its signature with nothing posted", async () => {
    const r = await waiting(24);
    expect(r.ids).toHaveLength(24);
    let link: string | undefined = r.link;
    for (const id of r.ids) {
      const done = await r.co.rejectEntry(link!, id, WHY);
      expect(done.ok, done.reason).toBe(true);
      link = done.next;
    }
    expect(link).toBeUndefined();
    const v = await until(r.view, "waiting_signature");
    expect(v.posted).toEqual([]);
    expect(about(v, "rejected")).toHaveLength(24);
  }, 60_000);

  it("rejecting the whole of what is left still ends the month, as it did", async () => {
    const r = await waiting();
    const { next } = await r.co.rejectEntry(r.link, r.ids[0]!, WHY);
    expect(await r.co.followLink(next!, "reject")).toEqual({ ok: true });
    await until(r.view, "rejected");
  });

  it("no reason, an entry that is not in the batch, and a signing link are refused, and nothing moves", async () => {
    const r = await waiting();
    expect(await r.co.rejectEntry(r.link, r.ids[0]!, " - ")).toEqual({ ok: false, reason: "no_reason_given" });
    expect(await r.co.rejectEntry(r.link, "prop_of_another", WHY)).toEqual({ ok: false, reason: "wrong_link" });
    expect(await r.co.rejectEntry("made-up", r.ids[0]!, WHY)).toEqual({ ok: false, reason: "unknown_link" });
    const v = await r.view();
    expect(v.links.batch).toBe(r.link);
    expect(about(v, "rejected")).toEqual([]);
    await r.co.followLink(r.link, "approve");
    const signature = (await until(r.view, "waiting_signature")).links.signature as string;
    expect((await r.co.rejectEntry(signature, r.ids[0]!, WHY)).ok).toBe(false);
  });

  it("a link that names an earlier reviewer rejects nothing, and leaves no word of it in the case file", async () => {
    const w = await world();
    const p = await proposed(w, routineEntry());
    const key = { firmId: FIRM_A, clientId: CLIENT_1, month: MONTH };
    const caseFile = memoryCaseFile(() => NOW);
    await caseFile.openMatter(key, NOW.toISOString());
    await caseFile.setState(key, "waiting_approval", NOW.toISOString());
    const desk = new MonthDesk(key, { door: w.door, settler: {} as never, store: w.store, caseFile, ai: AI, reviewer: REVIEWER, rulebookVersion: "test", linkSecret: LINK_SECRET, now: () => NOW, documents: [], prepared: [], links: {} as never, mayWork: () => ({ ok: true }) });
    const payloadHashes = { [p.id]: p.payloadHash };
    const expiresAt = NOW.getTime() + 86_400_000;
    const token = await signLink({ ...key, reviewerId: REVIEWER_2.userId, target: { kind: "batch" }, payloadHash: await payloadHash(payloadHashes), expiresAt }, LINK_SECRET);
    expect(await desk.rejectEntry({ token, kind: "batch", clientId: CLIENT_1, month: MONTH, payloadHashes, expiresAt, status: "open" } as never, p.id, WHY)).toEqual({ ok: false, reason: "not_this_reviewer" });
    expect((await w.store.proposal(FIRM_A, p.id))?.state).toBe("PENDING_APPROVAL");
    const matter = (await caseFile.matter(key))!;
    expect(await caseFile.records(FIRM_A, matter.id)).toEqual([]);
  });
});

// Assumed by Claude: none.
