// Linking a phone number or a Telegram account to one member (step 20, stage 7). The number writes in
// and gets a one-time code; the member, signed in to the app, enters it. Only then does the number act
// as that member, and only in that member's firm and role, read again on every message. Nothing a
// message says can link it or change who it is.
import { may } from "../auth/roles";
import type { Caller } from "../dsor/types";
import type { Channel } from "./inbound";

export interface ChannelStore {
  /** True the first time this message ID is seen on this channel; false for every later delivery. */
  claimMessage(channel: Channel, id: string): Promise<boolean>;
  linkOf(channel: Channel, address: string): Promise<{ firmId: string; userId: string } | null>;
  /** A new code for this address replaces any earlier one. Only the code's hash is kept. */
  putCode(channel: Channel, address: string, codeHash: string, expiresAt: number): Promise<void>;
  /** Removes the code and returns it, once. */
  takeCode(channel: Channel, codeHash: string): Promise<{ address: string; expiresAt: number } | null>;
  /** One address, one member: "taken" if it is linked to someone else already. */
  link(channel: Channel, address: string, member: { firmId: string; userId: string }): Promise<"linked" | "taken">;
  /** A wrong or run-out code typed by this member. */
  missed(firmId: string, userId: string, at: number): Promise<void>;
  /** How many wrong codes this member typed since then. */
  missesSince(firmId: string, userId: string, since: number): Promise<number>;
}

export const CODE_MINUTES = 10;
/** Wrong codes a member may type in an hour. */
export const MAX_MISSES = 5;
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Eight characters from 32 (40 bits), shown as XXXX-XXXX. */
export function newCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const s = [...bytes].map((b) => ALPHABET[b % 32]).join("");
  return `${s.slice(0, 4)}-${s.slice(4)}`;
}
export async function codeHash(code: string): Promise<string> {
  const norm = code.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`channel-code:${norm}`));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** The member, signed in, enters the code their number was sent. */
export async function confirmLink(store: ChannelStore, caller: Caller, channel: Channel, code: string, now: number): Promise<{ ok: true } | { ok: false; reason: "no_code" | "taken" | "not_allowed" | "too_many_tries" }> {
  if (caller.kind !== "human" || !may(caller.role, "link_channel")) return { ok: false, reason: "not_allowed" };
  // Checked before the code is looked at, so a refused try does not use up someone's real code.
  if ((await store.missesSince(caller.firmId, caller.userId, now - 3600_000)) >= MAX_MISSES) return { ok: false, reason: "too_many_tries" };
  const kept = await store.takeCode(channel, await codeHash(code));
  if (!kept || kept.expiresAt <= now) {
    await store.missed(caller.firmId, caller.userId, now);
    return { ok: false, reason: "no_code" };
  }
  const r = await store.link(channel, kept.address, { firmId: caller.firmId, userId: caller.userId });
  return r === "linked" ? { ok: true } : { ok: false, reason: "taken" };
}

/** For tests and the stand-in: the same rules as the database tables (stage 8). */
export function memoryChannelStore(): ChannelStore {
  const seen = new Set<string>();
  const links = new Map<string, { firmId: string; userId: string }>();
  const codes = new Map<string, { channel: Channel; address: string; expiresAt: number }>();
  const misses: Array<{ firmId: string; userId: string; at: number }> = [];
  const k = (c: Channel, a: string) => `${c}:${a}`;
  return {
    async claimMessage(channel, id) {
      const key = k(channel, id);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    },
    linkOf: async (channel, address) => links.get(k(channel, address)) ?? null,
    async putCode(channel, address, hash, expiresAt) {
      for (const [h, c] of codes) if (c.channel === channel && c.address === address) codes.delete(h);
      codes.set(hash, { channel, address, expiresAt });
    },
    async takeCode(channel, hash) {
      const c = codes.get(hash);
      if (!c || c.channel !== channel) return null;
      codes.delete(hash);
      return { address: c.address, expiresAt: c.expiresAt };
    },
    async link(channel, address, member) {
      const before = links.get(k(channel, address));
      if (before && (before.firmId !== member.firmId || before.userId !== member.userId)) return "taken";
      links.set(k(channel, address), { firmId: member.firmId, userId: member.userId });
      return "linked";
    },
    missed: async (firmId, userId, at) => void misses.push({ firmId, userId, at }),
    missesSince: async (firmId, userId, since) => misses.filter((m) => m.firmId === firmId && m.userId === userId && m.at > since).length,
  };
}

// Assumed by Claude:
// - Ten minutes and 40 bits make guessing a live code hopeless; the limit of five wrong codes an hour per member (stage 8) is Claude's number.
