// Step 24, F-28 (Codex, 16 December 2026): a stolen session links no phone. Someone who has a passkey touches it for
// the very number being linked. Made-up people and numbers; software passkeys; Better Auth's own records.
import { describe, expect, it } from "vitest";
import { betterAuthChallenges, betterAuthPasskeys, createStepUp } from "../../src/auth/step-up";
import { codeHash, memoryChannelStore } from "../../src/channels/links";
import { touchedLinking } from "../../src/channels/link-touch";
import type { Caller } from "../../src/dsor/types";
import { authWorld, BASE } from "../tenant/auth-kit";
import { softPasskey } from "../tenant/soft-passkey";

const NOW = Date.now();
async function setUp(withPasskey = true) {
  const a = await authWorld();
  const pat = await a.person("Pat");
  const firmId = await a.firm((await a.person("Olu")).headers, "Firm A");
  const me: Caller = { userId: pat.userId, firmId, roles: ["preparer"], kind: "human" };
  const key = await softPasskey();
  if (withPasskey) await (await a.auth.$context).adapter.create({ model: "passkey", data: key.row(pat.userId) });
  const store = memoryChannelStore();
  const offer = async (code: string, address: string) => store.putCode("whatsapp", address, await codeHash(code), NOW + 600_000, NOW);
  await offer("AAAA-AAAA", "15550002222");
  const passkeys = betterAuthPasskeys(a.auth);
  const links = touchedLinking({ store, send: async () => undefined, appOrigin: BASE, passkeys, now: () => NOW, stepUp: createStepUp({ rpID: new URL(BASE).hostname, origin: BASE, passkeys, challenges: betterAuthChallenges(a.auth), now: () => new Date(NOW) }) });
  const look = async (code = "AAAA-AAAA") => {
    const r = await links.preview(me, "whatsapp", code);
    if (!r.ok) throw new Error(r.reason);
    return r;
  };
  return { me, key, store, offer, links, look, linked: () => store.linkOf("whatsapp", "15550002222") };
}

describe("linking a phone needs the person's own passkey, when they have one", () => {
  it("without a touch nothing is linked and the code still works; with it, the number is linked", async () => {
    const s = await setUp();
    const seen = await s.look();
    expect(await s.links.confirm(s.me, "whatsapp", "AAAA-AAAA", seen.number, undefined)).toEqual({ ok: false, reason: "touch_needed" });
    expect(await s.linked()).toBeNull();
    const again = await s.look();
    expect(await s.links.confirm(s.me, "whatsapp", "AAAA-AAAA", again.number, await s.key.answer(again.touch!.challenge))).toEqual({ ok: true });
    expect(await s.linked()).toMatchObject({ userId: s.me.userId });
  });
  it("a touch for one code does not link another, and a stranger's key links nothing", async () => {
    const s = await setUp();
    await s.offer("BBBB-BBBB", "15550003333");
    const mine = await s.look();
    const other = await s.look("BBBB-BBBB"); // Asked for last, so a touch not tied to its code would pass here.
    expect(await s.links.confirm(s.me, "whatsapp", "AAAA-AAAA", mine.number, await s.key.answer(other.touch!.challenge))).toEqual({ ok: false, reason: "touch_needed" });
    const fresh = await s.look();
    expect(await s.links.confirm(s.me, "whatsapp", "AAAA-AAAA", fresh.number, await (await softPasskey()).answer(fresh.touch!.challenge))).toEqual({ ok: false, reason: "touch_needed" });
    expect(await s.linked()).toBeNull();
  });
  it("someone with no passkey yet is asked for none, as before", async () => {
    const s = await setUp(false);
    const seen = await s.look();
    expect(seen.touch).toBeUndefined();
    expect(await s.links.confirm(s.me, "whatsapp", "AAAA-AAAA", seen.number, undefined)).toEqual({ ok: true });
  });
});
