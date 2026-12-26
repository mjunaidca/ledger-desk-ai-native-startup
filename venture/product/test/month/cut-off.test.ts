// Codex's review of the new design, 25 December 2026, findings 1 and 3: what is left when the server stops part-way through
// a decision, and whether a second press recovers it. The links table is the coordinator's own, in a real Durable Object.
import { runInDurableObject } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { MonthLinks } from "../../src/month/links";
import { MonthDesk } from "../../src/month/work";
import { memoryCaseFile } from "../../src/ssor/case-file";
import { AI, CLIENT_1, CLIENT_2, FIRM_A, LINK_SECRET, MONTH, NOW, proposed, REVIEWER, routineEntry, RULES, world } from "../kit";
import { coordinator } from "../month-kit";

const WHY = "This is the owner's own fuel, not the firm's.";
const KEY = { firmId: FIRM_A, clientId: CLIENT_1, month: MONTH };
const cost = (n: number) => routineEntry({ memo: `Part ${n}`, lines: [{ account: "51000", amount: `${100 + n}.10` }, { account: "20000", amount: `-${100 + n}.10` }] });

/** A month that waits for its batch of two, over the real links table. */
const withMonth = (fn: (m: Awaited<ReturnType<typeof build>>) => Promise<void>) =>
  runInDurableObject(coordinator(`firm-cut-off-${crypto.randomUUID()}`) as DurableObjectStub, async (_o, state) => fn(await build(state.storage.sql)));
async function build(sql: SqlStorage) {
  const w = await world();
  const [a, b] = [await proposed(w, cost(0)), await proposed(w, cost(1))];
  const caseFile = memoryCaseFile(() => NOW);
  await caseFile.openMatter(KEY, NOW.toISOString());
  const links = new MonthLinks(sql);
  let now = NOW;
  const desk = new MonthDesk(KEY, { door: w.door, settler: {} as never, store: w.store, caseFile, ai: AI, reviewer: REVIEWER, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: () => now, documents: [], prepared: [], links, mayWork: () => ({ ok: true }) });
  await desk.run("open-approval");
  const latest = () => links.latest(CLIENT_1, MONTH, "batch")!;
  const states = async () => Promise.all([a, b].map(async (p) => (await w.store.proposal(FIRM_A, p.id))?.state));
  const said = async (action: string) => (await caseFile.records(FIRM_A, (await caseFile.matter(KEY))!.id)).filter((r) => r.body.action === action).map((r) => r.body);
  return { w, a, b, links, desk, latest, states, said, first: latest(), later: () => void (now = new Date(latest().expiresAt + 1)) };
}

describe("the server stops part-way through a decision", () => {
  it("after an entry is rejected and before the new link is kept: the old link stays, and a second press gets the rest their link", () =>
    withMonth(async (m) => {
      const tool = m.links.forTool.bind(m.links);
      m.links.forTool = () => ({ ...tool(), open: async () => { throw new Error("test: the server stopped"); } });
      await expect(m.desk.rejectEntry(m.first, m.a.id, WHY)).rejects.toThrow("the server stopped");
      m.links.forTool = tool;
      expect(await m.states()).toEqual(["REJECTED", "PENDING_APPROVAL"]);
      expect(m.latest()).toMatchObject({ token: m.first.token, status: "open" });
      // The page now lists only the other entry. Approving it is refused once, because the link names the rejected one too.
      expect(await m.desk.follow(m.latest(), "approve")).toEqual({ ok: false, reason: "batch_changed", wake: false });
      expect(await m.states()).toEqual(["REJECTED", "PENDING_APPROVAL"]);
      expect(Object.keys(m.latest().payloadHashes)).toEqual([m.b.id]);
      expect(m.links.byToken(m.first.token)?.status).toBe("closed");
      expect((await m.desk.follow(m.latest(), "approve")).ok).toBe(true);
      expect(await m.states()).toEqual(["REJECTED", "APPROVED"]);
    }));
  it("a new batch link and the end of the old one are kept in one act, for that client's month only", () =>
    withMonth(async (m) => {
      const add = (token: string, clientId: string) => m.links.add({ token, kind: "batch", clientId, month: MONTH, payloadHashes: { x: "h" }, expiresAt: m.first.expiresAt });
      add("other-client", CLIENT_2);
      m.links.add({ token: "held-back", kind: "exception", clientId: CLIENT_1, month: MONTH, proposalId: "y", payloadHashes: { y: "h" }, expiresAt: m.first.expiresAt });
      add("newer", CLIENT_1);
      expect([m.first.token, "other-client", "held-back", "newer"].map((t) => m.links.byToken(t)?.status)).toEqual(["closed", "open", "open", "open"]);
      add("newer", CLIENT_1);
      expect(m.links.byToken("newer")?.status).toBe("open");
    }));
  it("a closed link with nothing in its place expires nobody's entry at its deadline: the month asks again", () =>
    withMonth(async (m) => {
      m.links.mark(m.first.token, "closed");
      expect((await m.desk.run("read-approval", {})).again).toBe(true);
      m.later();
      const told = await m.desk.run("read-approval", {});
      expect([told.again, told.decision]).toEqual([true, undefined]);
      expect(await m.states()).toEqual(["PENDING_APPROVAL", "PENDING_APPROVAL"]);
    }));
  it("when no new link can be made, the month is woken to say why, and the old link counts no more", () =>
    withMonth(async (m) => {
      const month = m.w.door.month;
      m.w.door.month = async (caller, req) => {
        const r = await month(caller, req);
        return r.ok ? { ...r, value: { ...r.value, reviewers: [] } } : r;
      };
      expect(await m.desk.rejectEntry(m.first, m.a.id, WHY)).toEqual({ ok: true, wake: true });
      expect((await m.desk.run("read-approval", {})).again).toBe(true);
      expect((await m.desk.run("open-approval")).halt?.reason).toMatch(/No assigned reviewer/);
    }));
});

describe("a batch that was approved in part", () => {
  const partly = async (m: Parameters<Parameters<typeof withMonth>[0]>[0]) => void (await m.w.store.moveProposal(FIRM_A, m.a.id, ["PENDING_APPROVAL"], "APPROVED", REVIEWER.userId, "an approval that was cut off"));
  it("is not rejected whole, is never recorded as rejected, and the entry that waits can be rejected by itself", () =>
    withMonth(async (m) => {
      await partly(m);
      expect(await m.desk.follow(m.first, "reject")).toEqual({ ok: false, reason: "partly_approved" });
      expect(await m.states()).toEqual(["APPROVED", "PENDING_APPROVAL"]);
      expect(await m.said("rejected")).toEqual([]);
      expect(m.latest().status).toBe("open");
      expect((await m.desk.rejectEntry(m.latest(), m.b.id, WHY)).ok).toBe(true);
      expect(await m.states()).toEqual(["APPROVED", "REJECTED"]);
    }));
  it("a batch whose entries were all rejected is never recorded as approved", () =>
    withMonth(async (m) => {
      for (const p of [m.a, m.b]) await m.w.store.moveProposal(FIRM_A, p.id, ["PENDING_APPROVAL"], "REJECTED", REVIEWER.userId, "test");
      expect(await m.desk.follow(m.first, "approve")).toEqual({ ok: false, reason: "nothing_waiting", wake: true });
      expect(await m.said("approved")).toEqual([]);
    }));
  it("read back by the month, only the approved entry is on record as approved, and the other is asked about again", () =>
    withMonth(async (m) => {
      await partly(m);
      expect(await m.desk.run("read-approval", {})).toMatchObject({ decision: "approved", again: true });
      expect((await m.said("approved")).map((r) => r.items)).toEqual([[m.a.id]]);
      await m.desk.run("open-approval");
      expect(Object.keys(m.latest().payloadHashes)).toEqual([m.b.id]);
      expect(m.latest().status).toBe("open");
    }));
});

// Assumed by Claude:
// - The tests stop the server by making the write of the new link fail once; a real stop at the same place leaves the same records.
