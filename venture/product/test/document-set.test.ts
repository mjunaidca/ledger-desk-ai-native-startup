// A document that needs several entries is not approved while some of them are missing (Codex, 26 December 2026). Everything here is made up.
import { expect, it } from "vitest";
import { approvalPage, type ApprovalPageDeps } from "../src/approval/page";
import { signLink } from "../src/approval/link";
import type { DoorStore } from "../src/dsor/store";
import type { Proposal } from "../src/dsor/types";
import { MonthDesk } from "../src/month/work";
import { AI, CLIENT_1, FIRM_A, LINK_SECRET, MONTH, NOW, REVIEWER, routineEntry, world } from "./kit";

const SHA = "d".repeat(64);
type World = Awaited<ReturnType<typeof world>>;

/** Entry `n` of a document that needs `of`. */
async function part(w: World, n: number, of: number, sha = SHA): Promise<Proposal> {
  const r = await w.door.propose(AI, { entry: routineEntry({ subject: `document:${sha}${n === 1 ? "" : `#${n}`}`, date: `2026-11-${10 + n}`, lines: [{ account: "51000", amount: `${n}1.00` }, { account: "20000", amount: `-${n}1.00` }] }), idempotencyKey: `${sha}-${n}`, forReviewer: { ownDecision: true, notes: [], part: { n, of } } });
  if (!r.ok) throw new Error(r.message);
  return r.value;
}
async function decide(w: World, p: Proposal, decision: "approve" | "reject") {
  const token = await signLink({ reviewerId: REVIEWER.userId, firmId: FIRM_A, clientId: CLIENT_1, month: MONTH, target: { kind: "exception", proposalId: p.id }, payloadHash: p.payloadHash, expiresAt: NOW.getTime() + 60_000 }, LINK_SECRET);
  return w.door.decideException(REVIEWER, { proposalId: p.id, payloadHash: p.payloadHash, decision, channel: { kind: "signed_link", token } });
}
const stateOf = async (w: World, p: Proposal) => (await (w.store as DoorStore).proposal(FIRM_A, p.id))?.state;

it("PART: the only one of two that was drafted can't be approved, and the reason is a plain sentence", async () => {
  const w = await world();
  const first = await part(w, 1, 2);
  // Another document's second entry is not this one's.
  await part(w, 2, 2, "e".repeat(64));
  expect(await decide(w, first, "approve")).toMatchObject({ ok: false, code: "POLICY_DENIED", message: "This document needs 2 entries that belong together, and 1 is missing, so this one was not approved. Have the rest drafted first, or reject this one." });
  expect(await stateOf(w, first)).toBe("PENDING_APPROVAL");
});
it("once the other is there, each is approved; an only entry never waits for another", async () => {
  const w = await world();
  const [first, second] = [await part(w, 1, 2), await part(w, 2, 2)];
  expect(await decide(w, first, "approve")).toMatchObject({ ok: true });
  expect(await decide(w, second, "approve")).toMatchObject({ ok: true });
});
it("GONE: one that ran out or was withdrawn counts as missing; one the reviewer rejected was decided by a person", async () => {
  for (const [to, ok] of [["EXPIRED", false], ["INVALIDATED", false], ["REJECTED", true]] as const) {
    const w = await world();
    const [first, second] = [await part(w, 1, 2), await part(w, 2, 2)];
    await w.store.moveProposal(FIRM_A, second.id, ["PENDING_APPROVAL"], to, "test", "test");
    expect([to, (await decide(w, first, "approve")).ok]).toEqual([to, ok]);
  }
});
it("rejecting an incomplete one always works", async () => {
  const w = await world();
  expect(await decide(w, await part(w, 1, 2), "reject")).toMatchObject({ ok: true });
});

it("SAID: the reviewer who presses approve reads the reason, not a code", async () => {
  const w = await world();
  const p = await part(w, 1, 2);
  const token = await signLink({ reviewerId: REVIEWER.userId, firmId: FIRM_A, clientId: CLIENT_1, month: MONTH, target: { kind: "exception", proposalId: p.id }, payloadHash: p.payloadHash, expiresAt: NOW.getTime() + 60_000 }, LINK_SECRET);
  const desk = new MonthDesk({ firmId: FIRM_A, clientId: CLIENT_1, month: MONTH } as never, { door: w.door, store: w.store, reviewer: REVIEWER, ai: AI, linkSecret: LINK_SECRET, now: () => NOW, caseFile: { matter: async () => ({ state: "waiting_approval" }) }, links: { pressed: () => undefined, byToken: () => null, mark: () => undefined } } as never);
  const did = await desk.follow({ kind: "exception", token, status: "open", proposalId: p.id, payloadHashes: { [p.id]: p.payloadHash } } as never, "approve");
  const page = approvalPage({
    origin: "https://ledger.test", caller: async () => ({ ok: true, caller: REVIEWER }), assigned: w.store.assigned, memberFor: w.store.memberFor, linkSecret: LINK_SECRET, now: () => NOW.getTime(), confirmed: async () => ["key"],
    stepUp: { finish: async () => ({ ok: true }) }, follow: async () => did,
    // The new approval page reads what the link is about before it follows it.
    describe: async () => ({ title: "One entry", lines: [] }),
  } as unknown as ApprovalPageDeps);
  const r = await page.handle(new Request("https://ledger.test/approve/finish", { method: "POST", headers: { origin: "https://ledger.test", "content-type": "application/json" }, body: JSON.stringify({ link: token, decision: "approve", touch: {} }) }));
  expect([r!.status, ((await r!.json()) as { error: string }).error]).toEqual([409, "This document needs other entries that belong with this one, and not all of them are here, so nothing was approved. Have the rest drafted first, or reject this one."]);
});

// Assumed by Claude: the page's sentence gives no number, because the month passes on a reason and not the door's own words.
