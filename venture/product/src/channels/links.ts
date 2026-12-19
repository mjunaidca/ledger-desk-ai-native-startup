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
  /** Keeps a code for this address, unless an earlier one still works: then false (step 24, F-04). Only the code's hash is kept. */
  putCode(channel: Channel, address: string, codeHash: string, expiresAt: number, now: number): Promise<boolean>;
  /** Which address a code is for, leaving the code as it is (step 24, F-02). */
  peekCode(channel: Channel, codeHash: string): Promise<{ address: string; expiresAt: number } | null>;
  /** Removes the code and returns it, once. */
  takeCode(channel: Channel, codeHash: string): Promise<{ address: string; expiresAt: number } | null>;
  /** One address, one member: "taken" if it is linked to someone else already. */
  link(channel: Channel, address: string, member: { firmId: string; userId: string }): Promise<"linked" | "taken">;
  /** This member's own links (step 24, F-03). */
  linksOf(firmId: string, userId: string): Promise<Array<{ channel: Channel; address: string }>>;
  /** Removes this member's own link. False when it is not theirs, or not there. */
  unlink(channel: Channel, address: string, member: { firmId: string; userId: string }): Promise<boolean>;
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

async function sha256(text: string): Promise<string> {
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
/** The end of a phone number or account ID: enough for its owner to know it, not enough to learn it. */
export const masked = (address: string) => `•••${address.slice(-4)}`;

type Refused = { ok: false; reason: "no_code" | "taken" | "not_allowed" | "too_many_tries" };
async function mayTry(store: ChannelStore, caller: Caller, now: number): Promise<Refused | null> {
  if (caller.kind !== "human" || !may(caller.roles, "link_channel")) return { ok: false, reason: "not_allowed" };
  // Checked before the code is looked at, so a refused try does not use up someone's real code.
  return (await store.missesSince(caller.firmId, caller.userId, now - 3600_000)) >= MAX_MISSES ? { ok: false, reason: "too_many_tries" } : null;
}

/** Step 24 (F-02): the member enters the code and is shown which number it is for. Nothing is linked yet. */
export async function previewLink(store: ChannelStore, caller: Caller, channel: Channel, code: string, now: number): Promise<{ ok: true; number: string } | Refused> {
  const no = await mayTry(store, caller, now);
  if (no) return no;
  const kept = await store.peekCode(channel, await codeHash(code));
  if (!kept || kept.expiresAt <= now) {
    await store.missed(caller.firmId, caller.userId, now);
    return { ok: false, reason: "no_code" };
  }
  return { ok: true, number: masked(kept.address) };
}

/** The member, signed in, says the number they were shown is theirs. Without that number nothing is linked. */
export async function confirmLink(store: ChannelStore, caller: Caller, channel: Channel, code: string, number: string, now: number): Promise<{ ok: true } | Refused> {
  const no = await mayTry(store, caller, now);
  if (no) return no;
  const kept = await store.takeCode(channel, await codeHash(code));
  if (!kept || kept.expiresAt <= now || masked(kept.address) !== number) {
    await store.missed(caller.firmId, caller.userId, now);
    return { ok: false, reason: "no_code" };
  }
  const r = await store.link(channel, kept.address, { firmId: caller.firmId, userId: caller.userId });
  return r === "linked" ? { ok: true } : { ok: false, reason: "taken" };
}

/** Step 24 (F-03): links the number, then tells the member's other numbers, so a link they did not make is seen. */
export async function linkAndTell(d: { store: ChannelStore; send(channel: Channel, to: string, text: string): Promise<void>; appOrigin: string }, caller: Caller, channel: Channel, code: string, number: string, now: number): ReturnType<typeof confirmLink> {
  const before = await d.store.linksOf(caller.firmId, caller.userId);
  // The whole address, never only its last four digits: two numbers can end the same (F-28).
  const address = (await d.store.peekCode(channel, await codeHash(code)))?.address;
  const r = await confirmLink(d.store, caller, channel, code, number, now);
  if (!r.ok) return r;
  const name = channel === "whatsapp" ? "WhatsApp number" : "Telegram account";
  const text = `A ${name} ending ${number} was just linked to your Ledger Desk account. If that was not you, remove it now at ${d.appOrigin}/link and tell your firm's admin.`;
  // A notice that cannot be sent does not undo the link: the page lists every linked number.
  await Promise.allSettled(before.filter((l) => l.channel !== channel || l.address !== address).map((l) => d.send(l.channel, l.address, text)));
  return r;
}

const linkId = (l: { channel: Channel; address: string }) => sha256(`channel-link:${l.channel}:${l.address}`);
/** The member's own numbers, for their own page: the end of each, and an ID to remove it by. */
export async function myLinks(store: ChannelStore, caller: Pick<Caller, "firmId" | "userId">): Promise<Array<{ id: string; channel: Channel; number: string }>> {
  return Promise.all((await store.linksOf(caller.firmId, caller.userId)).map(async (l) => ({ id: await linkId(l), channel: l.channel, number: masked(l.address) })));
}
/** Looks only among the member's own links, so an ID of someone else's removes nothing. */
export async function unlinkMine(store: ChannelStore, caller: Pick<Caller, "firmId" | "userId">, id: string): Promise<boolean> {
  for (const l of await store.linksOf(caller.firmId, caller.userId)) {
    if ((await linkId(l)) === id) return store.unlink(l.channel, l.address, { firmId: caller.firmId, userId: caller.userId });
  }
  return false;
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
    async putCode(channel, address, hash, expiresAt, now) {
      for (const [h, c] of codes) {
        if (c.channel !== channel || c.address !== address) continue;
        if (c.expiresAt > now) return false;
        codes.delete(h);
      }
      codes.set(hash, { channel, address, expiresAt });
      return true;
    },
    async peekCode(channel, hash) {
      const c = codes.get(hash);
      return c && c.channel === channel ? { address: c.address, expiresAt: c.expiresAt } : null;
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
    linksOf: async (firmId, userId) => [...links].filter(([, m]) => m.firmId === firmId && m.userId === userId).map(([key]) => ({ channel: key.slice(0, key.indexOf(":")) as Channel, address: key.slice(key.indexOf(":") + 1) })),
    async unlink(channel, address, member) {
      const held = links.get(k(channel, address));
      return held?.firmId === member.firmId && held.userId === member.userId ? links.delete(k(channel, address)) : false;
    },
    missed: async (firmId, userId, at) => void misses.push({ firmId, userId, at }),
    missesSince: async (firmId, userId, since) => misses.filter((m) => m.firmId === firmId && m.userId === userId && m.at > since).length,
  };
}

// Assumed by Claude:
// - Ten minutes and 40 bits make guessing a live code hopeless; the limit of five wrong codes an hour per member (stage 8) is Claude's number.
