// Step 20, stage 5: a passkey touch at the moment of approving or signing (his design point, 13
// December 2026: an AI driving a signed-in browser must not be able to approve). Better Auth 1.7.30
// has no step-up of its own (it is in the 1.8 beta), so this is ours, over Better Auth's own passkey
// and verification tables, with @simplewebauthn/server. Written before the code.
import { describe, expect, it } from "vitest";
import { betterAuthChallenges, betterAuthPasskeys, createStepUp } from "../../src/auth/step-up";
import { authWorld } from "./auth-kit";
import { softPasskey } from "./soft-passkey";

const RP = { rpID: "ledger.test", origin: "https://ledger.test" };

async function setUp(minutes = 5) {
  const a = await authWorld();
  const ctx = await a.auth.$context;
  const ana = await a.person("Ana");
  const bo = await a.person("Bo");
  const key = await softPasskey();
  const bosKey = await softPasskey();
  await ctx.adapter.create({ model: "passkey", data: key.row(ana.userId) });
  await ctx.adapter.create({ model: "passkey", data: bosKey.row(bo.userId) });
  let now = new Date("2026-12-14T02:00:00.000Z");
  const stepUp = createStepUp({ ...RP, passkeys: betterAuthPasskeys(a.auth), challenges: betterAuthChallenges(a.auth), now: () => now, minutes });
  return { a, ana, bo, key, bosKey, stepUp, later: (ms: number) => void (now = new Date(now.getTime() + ms)) };
}
const challengeOf = (r: Awaited<ReturnType<ReturnType<typeof createStepUp>["begin"]>>) => {
  if (!r.ok) throw new Error(`no challenge: ${r.reason}`);
  return r.options.challenge;
};

describe("a passkey touch for one act, by the person themselves", () => {
  it("the person's own passkey, touched with a fingerprint or PIN for this very act, passes", async () => {
    const s = await setUp();
    const c = challengeOf(await s.stepUp.begin(s.ana.userId, "approve:link-1"));
    expect(await s.stepUp.finish(s.ana.userId, "approve:link-1", await s.key.answer(c))).toEqual({ ok: true });
  });

  it("the same touch cannot be used twice", async () => {
    const s = await setUp();
    const c = challengeOf(await s.stepUp.begin(s.ana.userId, "approve:link-1"));
    // Counter 0, as synced passkeys (phone or password-manager keys) report: only the single-use challenge stops the replay.
    const touch = await s.key.answer(c, { counter: 0 });
    expect((await s.stepUp.finish(s.ana.userId, "approve:link-1", touch)).ok).toBe(true);
    expect((await s.stepUp.finish(s.ana.userId, "approve:link-1", touch)).ok).toBe(false);
  });

  it("two answers sent at the same moment: only one counts", async () => {
    const s = await setUp();
    const c = challengeOf(await s.stepUp.begin(s.ana.userId, "approve:link-1"));
    const touch = await s.key.answer(c, { counter: 0 });
    const both = await Promise.all([s.stepUp.finish(s.ana.userId, "approve:link-1", touch), s.stepUp.finish(s.ana.userId, "approve:link-1", touch)]);
    expect(both.filter((r) => r.ok).length).toBe(1);
  });

  it("a touch for one act does not count for another", async () => {
    const s = await setUp();
    const c = challengeOf(await s.stepUp.begin(s.ana.userId, "approve:link-1"));
    expect((await s.stepUp.finish(s.ana.userId, "sign:link-2", await s.key.answer(c))).ok).toBe(false);
  });

  it("another person's passkey does not count, even answering this person's challenge", async () => {
    const s = await setUp();
    const c = challengeOf(await s.stepUp.begin(s.ana.userId, "approve:link-1"));
    expect((await s.stepUp.finish(s.ana.userId, "approve:link-1", await s.bosKey.answer(c))).ok).toBe(false);
  });

  it("a touch with no fingerprint or PIN does not count", async () => {
    const s = await setUp();
    const c = challengeOf(await s.stepUp.begin(s.ana.userId, "approve:link-1"));
    expect((await s.stepUp.finish(s.ana.userId, "approve:link-1", await s.key.answer(c, { uv: false }))).ok).toBe(false);
  });

  it("a touch made for another website does not count", async () => {
    const s = await setUp();
    const c = challengeOf(await s.stepUp.begin(s.ana.userId, "approve:link-1"));
    expect((await s.stepUp.finish(s.ana.userId, "approve:link-1", await s.key.answer(c, { origin: "https://ledger.example" }))).ok).toBe(false);
  });

  it("a challenge left too long runs out", async () => {
    const s = await setUp(5);
    const c = challengeOf(await s.stepUp.begin(s.ana.userId, "approve:link-1"));
    s.later(6 * 60_000);
    expect(await s.stepUp.finish(s.ana.userId, "approve:link-1", await s.key.answer(c))).toEqual({ ok: false, reason: "no_challenge" });
  });

  it("a device whose counter goes backwards (a copied key) is refused", async () => {
    const s = await setUp();
    const c1 = challengeOf(await s.stepUp.begin(s.ana.userId, "approve:link-1"));
    expect((await s.stepUp.finish(s.ana.userId, "approve:link-1", await s.key.answer(c1, { counter: 7 }))).ok).toBe(true);
    const c2 = challengeOf(await s.stepUp.begin(s.ana.userId, "approve:link-2"));
    expect((await s.stepUp.finish(s.ana.userId, "approve:link-2", await s.key.answer(c2, { counter: 3 }))).ok).toBe(false);
  });

  it("a person with no passkey gets no challenge, and is told to add one", async () => {
    const s = await setUp();
    const cy = await s.a.person("Cy");
    expect(await s.stepUp.begin(cy.userId, "approve:link-1")).toEqual({ ok: false, reason: "no_passkey" });
  });

  it("a made-up answer with no challenge behind it is refused", async () => {
    const s = await setUp();
    expect((await s.stepUp.finish(s.ana.userId, "approve:link-1", await s.key.answer("bm90LWEtcmVhbC1jaGFsbGVuZ2U"))).ok).toBe(false);
  });
});
