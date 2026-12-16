// Step 20, written before the fix (13 December 2026). Once a reviewer can sign in to a chat, the
// model could call the door in the reviewer's name. A signature must be the reviewer's own act: the
// door signs a workpaper only through that reviewer's signed link for that workpaper, as it is now.
import { describe, expect, it } from "vitest";
import { signable } from "../../src/approval/describe";
import { signLink } from "../../src/approval/link";
import { fingerprintOf } from "../../src/dsor/money";
import { proveMonth } from "../../src/prove/prove";
import type { Workpaper } from "../../src/prove/types";
import { AI, agreeingDocuments, CLIENT_1, FIRM_A, LINK_SECRET, MONTH, REVIEWER, REVIEWER_2, RULES, world } from "../kit";

type W = Awaited<ReturnType<typeof world>>;
const M = { clientId: CLIENT_1, month: MONTH };
// The same fingerprint the month's Workflow puts in a signing link (src/month/work.ts).
const hashOf = (w: Workpaper) => fingerprintOf({ recon: w.recon, account: w.account, bookBalance: w.bookBalance, document: w.document?.fingerprint ?? "", difference: w.difference });

async function proved(w: W) {
  const r = await proveMonth({ door: w.door, store: w.store, rulebookVersion: RULES.version, now: w.now }, AI, { ...M, documents: agreeingDocuments() });
  const papers = r.workpapers.filter((p) => p.status === "proved");
  if (papers.length < 2) throw new Error("the made-up month should prove at least two balances");
  return papers;
}
async function linkFor(w: W, reviewerId: string, papers: Workpaper[]) {
  const payloadHashes = Object.fromEntries(await Promise.all(papers.map(async (p) => [p.id, await hashOf(p)] as const)));
  const token = await signLink({ reviewerId, firmId: FIRM_A, ...M, target: { kind: "workpapers" }, payloadHash: await fingerprintOf(payloadHashes), expiresAt: w.now().getTime() + 60_000 }, LINK_SECRET);
  return { token, payloadHashes };
}
const signedBy = async (w: W, id: string) => (await w.store.workpaper(FIRM_A, id))?.signedBy;
// Cast: the request before the fix has no channel; these calls are what a chat could send.
const sign = (w: W, caller: typeof REVIEWER, req: Record<string, unknown>) => w.door.signWorkpaper(caller, req as never);

describe("a signature is the reviewer's own act, by their signed link", () => {
  it("the reviewer's identity alone, as a chat would send it, signs nothing", async () => {
    const w = await world();
    const [first] = await proved(w);
    const r = await sign(w, REVIEWER, { workpaperId: first!.id });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("AUTHORIZATION_DENIED");
    expect(await signedBy(w, first!.id)).toBeUndefined();
  });

  it("a signature typed into a chat and relayed signs nothing", async () => {
    const w = await world();
    const [first] = await proved(w);
    const r = await sign(w, REVIEWER, { workpaperId: first!.id, channel: { kind: "relayed" } });
    expect(r.ok).toBe(false);
    expect(await signedBy(w, first!.id)).toBeUndefined();
  });

  it("a link signed for another reviewer signs nothing", async () => {
    const w = await world();
    const papers = await proved(w);
    const link = await linkFor(w, REVIEWER_2.userId, papers);
    const r = await sign(w, REVIEWER, { workpaperId: papers[0]!.id, channel: { kind: "signed_link", token: link.token }, payloadHashes: link.payloadHashes });
    expect(r.ok).toBe(false);
    expect(await signedBy(w, papers[0]!.id)).toBeUndefined();
  });

  it("a balance proved against another month's document cannot be signed, not even one saved before that was checked", async () => {
    const w = await world();
    const [first] = await proved(w);
    const { id: _id, ...kept } = first!;
    const old = await w.store.saveWorkpaper(FIRM_A, { ...kept, document: { ...kept.document!, asOf: "2026-12-30" } });
    const link = await linkFor(w, REVIEWER.userId, [old]);
    const r = await sign(w, REVIEWER, { workpaperId: old.id, channel: { kind: "signed_link", token: link.token }, payloadHashes: link.payloadHashes });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/dated 2026-12-30/);
    expect(await signedBy(w, old.id)).toBeUndefined();
    expect(signable(old)).toBe(false);
    expect(signable(first!)).toBe(true);
  });

  it("a link for other workpapers does not sign this one", async () => {
    const w = await world();
    const [first, ...others] = await proved(w);
    const link = await linkFor(w, REVIEWER.userId, others);
    const r = await sign(w, REVIEWER, { workpaperId: first!.id, channel: { kind: "signed_link", token: link.token }, payloadHashes: link.payloadHashes });
    expect(r.ok).toBe(false);
    expect(await signedBy(w, first!.id)).toBeUndefined();
  });

  it("a link whose list of fingerprints was changed after signing signs nothing", async () => {
    const w = await world();
    const papers = await proved(w);
    const link = await linkFor(w, REVIEWER.userId, papers.slice(1));
    const forged = { ...link.payloadHashes, [papers[0]!.id]: await hashOf(papers[0]!) };
    const r = await sign(w, REVIEWER, { workpaperId: papers[0]!.id, channel: { kind: "signed_link", token: link.token }, payloadHashes: forged });
    expect(r.ok).toBe(false);
    expect(await signedBy(w, papers[0]!.id)).toBeUndefined();
  });

  it("a balance that moved after the link was made is not signed, though nothing marked it (step 24, F-22)", async () => {
    const w = await world();
    const papers = await proved(w);
    const link = await linkFor(w, REVIEWER.userId, papers);
    const [first, second] = papers;
    w.fake.changeBalance(first!.account, "1.23");
    const r = await sign(w, REVIEWER, { workpaperId: first!.id, channel: { kind: "signed_link", token: link.token }, payloadHashes: link.payloadHashes });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("STALE_STATE");
    expect(await signedBy(w, first!.id)).toBeUndefined();
    // One that did not move is still good.
    expect((await sign(w, REVIEWER, { workpaperId: second!.id, channel: { kind: "signed_link", token: link.token }, payloadHashes: link.payloadHashes })).ok).toBe(true);
  });

  it("several are signed together or not at all: one that moved leaves none signed (step 24, F-27, Codex)", async () => {
    const w = await world();
    const papers = await proved(w);
    const link = await linkFor(w, REVIEWER.userId, papers);
    const req = { workpaperIds: papers.map((p) => p.id), channel: { kind: "signed_link" as const, token: link.token }, payloadHashes: link.payloadHashes };
    const moved = papers.find((p) => p.account === "23100")!; // Not the first: the ones before it pass.
    expect(papers.indexOf(moved)).toBeGreaterThan(0);
    w.fake.changeBalance(moved.account, "1.23");
    const r = await w.door.signWorkpapers(REVIEWER, req);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("STALE_STATE");
    for (const p of papers) expect(await signedBy(w, p.id)).toBeUndefined();
    w.fake.changeBalance(moved.account, moved.bookBalance);
    expect((await w.door.signWorkpapers(REVIEWER, req)).ok).toBe(true);
    for (const p of papers) expect(await signedBy(w, p.id)).toBe(REVIEWER.userId);
    expect((await w.door.signWorkpapers(REVIEWER, { ...req, workpaperIds: [] })).ok).toBe(false);
  });

  it("the named reviewer, with their own link for this workpaper, signs it", async () => {
    const w = await world();
    const papers = await proved(w);
    const link = await linkFor(w, REVIEWER.userId, papers);
    const r = await sign(w, REVIEWER, { workpaperId: papers[0]!.id, channel: { kind: "signed_link", token: link.token }, payloadHashes: link.payloadHashes });
    expect(r.ok).toBe(true);
    expect(await signedBy(w, papers[0]!.id)).toBe(REVIEWER.userId);
  });
});
