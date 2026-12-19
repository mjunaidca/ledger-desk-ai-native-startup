// Step 20, stage 8: one set of rules for where links, codes and message IDs are kept. The same suite
// runs over the in-memory stand-in (Workers tests) and over Postgres as the app's role (native tests),
// as test/contract/ does for the door's adapters. Written before the Postgres store. All made up.
import { describe, expect, it } from "vitest";
import type { Caller } from "../../src/dsor/types";
import { type ChannelStore, codeHash, MAX_MISSES, myLinks, unlinkMine } from "../../src/channels/links";
import { confirmLink } from "./link-kit";

const NOW = Date.parse("2026-12-14T03:00:00.000Z");
const A: Caller = { firmId: "firm-a", userId: "u-pat", roles: ["preparer"], kind: "human" };
const A2: Caller = { firmId: "firm-a", userId: "u-rev", roles: ["reviewer"], kind: "human" };
const B: Caller = { firmId: "firm-b", userId: "u-bo", roles: ["reviewer"], kind: "human" };

export function channelStoreSuite(name: string, make: () => Promise<ChannelStore>) {
  describe(`channel store: ${name}`, () => {
    it("a message ID is claimed once per channel; the other channel has its own IDs", async () => {
      const s = await make();
      expect(await s.claimMessage("whatsapp", "m1")).toBe(true);
      expect(await s.claimMessage("whatsapp", "m1")).toBe(false);
      expect(await s.claimMessage("telegram", "m1")).toBe(true);
    });

    it("twelve deliveries of one message at the same moment: exactly one is claimed", async () => {
      const s = await make();
      const got = await Promise.all(Array.from({ length: 12 }, () => s.claimMessage("whatsapp", "same")));
      expect(got.filter(Boolean)).toHaveLength(1);
    });

    it("a code is taken once, then is gone; a live code is not replaced, and a run-out one is (step 24, F-04)", async () => {
      const s = await make();
      await s.putCode("whatsapp", "1555", await codeHash("AAAA-AAAA"), NOW + 60_000, NOW);
      await s.putCode("whatsapp", "1555", await codeHash("BBBB-BBBB"), NOW + 60_000, NOW);
      expect(await s.takeCode("whatsapp", await codeHash("BBBB-BBBB"))).toBeNull();
      expect(await s.putCode("whatsapp", "1555", await codeHash("BBBB-BBBB"), NOW + 120_000, NOW + 60_000)).toBe(true);
      expect(await s.takeCode("whatsapp", await codeHash("AAAA-AAAA"))).toBeNull();
      expect(await s.peekCode("whatsapp", await codeHash("BBBB-BBBB"))).toEqual({ address: "1555", expiresAt: NOW + 120_000 });
      expect(await s.takeCode("whatsapp", await codeHash("BBBB-BBBB"))).toEqual({ address: "1555", expiresAt: NOW + 120_000 });
      expect(await s.takeCode("whatsapp", await codeHash("BBBB-BBBB"))).toBeNull();
    });

    it("a code for WhatsApp does not link a Telegram account", async () => {
      const s = await make();
      await s.putCode("whatsapp", "1555", await codeHash("CCCC-CCCC"), NOW + 60_000, NOW);
      expect(await s.takeCode("telegram", await codeHash("CCCC-CCCC"))).toBeNull();
    });

    it("two people typing one code at the same moment: one gets it", async () => {
      const s = await make();
      await s.putCode("whatsapp", "1555", await codeHash("DDDD-DDDD"), NOW + 60_000, NOW);
      const h = await codeHash("DDDD-DDDD");
      const got = await Promise.all(Array.from({ length: 8 }, () => s.takeCode("whatsapp", h)));
      expect(got.filter((g) => g !== null)).toHaveLength(1);
    });

    it("one number, one member: a second member, in this firm or another, is refused", async () => {
      const s = await make();
      expect(await s.link("whatsapp", "1555", A)).toBe("linked");
      expect(await s.link("whatsapp", "1555", A)).toBe("linked");
      expect(await s.link("whatsapp", "1555", A2)).toBe("taken");
      expect(await s.link("whatsapp", "1555", B)).toBe("taken");
      expect(await s.linkOf("whatsapp", "1555")).toEqual({ firmId: A.firmId, userId: A.userId });
      expect(await s.linkOf("telegram", "1555")).toBeNull();
    });

    it("twelve messages from one new number at once get one code between them (step 24, F-04)", async () => {
      const s = await make();
      const got = await Promise.all(Array.from({ length: 12 }, async (_, i) => s.putCode("whatsapp", "1555", await codeHash(`MANY-${i}`), NOW + 60_000, NOW)));
      expect(got.filter(Boolean)).toHaveLength(1);
    });

    it("a member sees and removes only their own numbers, and a removed number is nobody's (step 24, F-03)", async () => {
      const s = await make();
      await s.link("whatsapp", "15550001111", A);
      await s.link("telegram", "42424242", A2);
      await s.link("whatsapp", "15550009999", B);
      const mine = await myLinks(s, A);
      expect(mine).toEqual([{ id: expect.stringMatching(/^[0-9a-f]{64}$/), channel: "whatsapp", number: "•••1111" }]);
      for (const other of [A2, B, { ...B, userId: A.userId }]) expect(await unlinkMine(s, other, mine[0]!.id)).toBe(false);
      // The store itself checks the member too, not only the code that calls it.
      for (const other of [A2, B]) expect(await s.unlink("whatsapp", "15550001111", other)).toBe(false);
      expect(await s.linkOf("whatsapp", "15550001111")).toEqual({ firmId: A.firmId, userId: A.userId });
      expect(await unlinkMine(s, A, mine[0]!.id)).toBe(true);
      expect(await s.linkOf("whatsapp", "15550001111")).toBeNull();
      expect(await unlinkMine(s, A, mine[0]!.id)).toBe(false);
      expect(await s.linkOf("whatsapp", "15550009999")).toEqual({ firmId: B.firmId, userId: B.userId });
    });

    it("too many wrong codes in an hour: the member is refused, even with the right code, until the hour passes", async () => {
      const s = await make();
      for (let i = 0; i < MAX_MISSES; i++) expect(await confirmLink(s, A, "whatsapp", `WRNG-${String(i).padStart(4, "Z")}`, NOW + i)).toEqual({ ok: false, reason: "no_code" });
      await s.putCode("whatsapp", "1555", await codeHash("EEEE-EEEE"), NOW + 60_000, NOW);
      expect(await confirmLink(s, A, "whatsapp", "EEEE-EEEE", NOW + 100)).toEqual({ ok: false, reason: "too_many_tries" });
      // The code was not used up by the refused try, and another member of the firm is not held back.
      expect(await confirmLink(s, A2, "whatsapp", "EEEE-EEEE", NOW + 200)).toEqual({ ok: true });
      // An hour later the member may try again.
      await s.putCode("telegram", "tg-1", await codeHash("FFFF-FFFF"), NOW + 2 * 3600_000, NOW);
      expect(await confirmLink(s, A, "telegram", "FFFF-FFFF", NOW + 3600_000 + 1_000)).toEqual({ ok: true });
    });

    it("one member's wrong tries are not counted against another firm's member with the same user ID", async () => {
      const s = await make();
      const sameId: Caller = { ...B, userId: A.userId };
      for (let i = 0; i < MAX_MISSES; i++) await confirmLink(s, A, "whatsapp", `XXXX-${i}`, NOW);
      await s.putCode("whatsapp", "1666", await codeHash("GGGG-GGGG"), NOW + 60_000, NOW);
      expect(await confirmLink(s, sameId, "whatsapp", "GGGG-GGGG", NOW)).toEqual({ ok: true });
    });
  });
}

// Assumed by Claude:
// - Five wrong codes an hour per member (MAX_MISSES) is Claude's number; with 40-bit codes it only slows a guesser who is already signed in.
