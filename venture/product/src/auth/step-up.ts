// A passkey touch for one act (step 20, his design point of 13 December 2026): approving, rejecting,
// signing or resuming needs the person's own passkey, touched with a fingerprint or PIN, for that very
// act. A signed-in browser alone is not enough, because an AI driving that browser could click.
//
// Better Auth 1.7.30 has no step-up option (its docs describe one that exists only in the 1.8 beta,
// checked 14 December 2026), so this is ours: it reads the passkeys Better Auth's passkey plugin
// registered, keeps each challenge in Better Auth's own verification table, and checks the answer
// with @simplewebauthn/server, the library that plugin uses. One auth layer, as he asked.
import { generateAuthenticationOptions, verifyAuthenticationResponse } from "@simplewebauthn/server";
import type { AuthenticationResponseJSON } from "@simplewebauthn/server";
import type { DBAdapter } from "@better-auth/core/db/adapter";

/** Better Auth's own records, all this file needs of it: the sign-in itself, or a request inside it. Not named after
 *  LedgerAuth, whose type is made from the plugins that use this file. */
export interface AuthRecords {
  $context: Promise<{ adapter: Pick<DBAdapter, "create" | "findOne" | "findMany" | "update" | "deleteMany" | "incrementOne"> }>;
}

export interface StoredPasskey {
  id: string;
  credentialID: string;
  /** The COSE public key, base64, as Better Auth's passkey plugin stores it. */
  publicKey: string;
  counter: number;
  transports?: string | null;
}
export interface PasskeyStore {
  forUser(userId: string): Promise<StoredPasskey[]>;
  setCounter(id: string, counter: number): Promise<void>;
}
export interface ChallengeStore {
  put(key: string, challenge: string, expiresAt: Date): Promise<void>;
  /** Removes the challenge and returns it, once. A second take, at any moment, gets nothing. */
  take(key: string): Promise<{ challenge: string; expiresAt: Date } | null>;
}

export type Began = { ok: true; options: Awaited<ReturnType<typeof generateAuthenticationOptions>> } | { ok: false; reason: "no_passkey" };
export type Finished = { ok: true } | { ok: false; reason: "no_challenge" | "not_their_passkey" | "not_verified" };

const keyOf = (userId: string, purpose: string) => `step-up:${userId}:${purpose}`;
const fromBase64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export function createStepUp(deps: { rpID: string; origin: string; passkeys: PasskeyStore; challenges: ChallengeStore; now(): Date; minutes?: number }) {
  const minutes = deps.minutes ?? 5;
  return {
    /** A challenge for this person and this act only, kept for a few minutes. `only`: the credential IDs that count for it. */
    async begin(userId: string, purpose: string, only?: readonly string[]): Promise<Began> {
      const mine = (await deps.passkeys.forUser(userId)).filter((p) => !only || only.includes(p.credentialID));
      if (mine.length === 0) return { ok: false, reason: "no_passkey" };
      const options = await generateAuthenticationOptions({
        rpID: deps.rpID,
        userVerification: "required",
        allowCredentials: mine.map((p) => ({ id: p.credentialID, ...(p.transports ? { transports: p.transports.split(",") as never } : {}) })),
        timeout: minutes * 60_000,
      });
      await deps.challenges.put(keyOf(userId, purpose), options.challenge, new Date(deps.now().getTime() + minutes * 60_000));
      return { ok: true, options };
    },
    /** True only for this person's own passkey, with a fingerprint or PIN, answering this act's challenge, once. */
    async finish(userId: string, purpose: string, response: unknown, only?: readonly string[]): Promise<Finished> {
      // Taken first, whatever happens next: a challenge is never tried twice.
      const kept = await deps.challenges.take(keyOf(userId, purpose));
      if (!kept || kept.expiresAt.getTime() <= deps.now().getTime()) return { ok: false, reason: "no_challenge" };
      const r = response as AuthenticationResponseJSON;
      const passkey = (await deps.passkeys.forUser(userId)).find((p) => p.credentialID === r?.id && (!only || only.includes(p.credentialID)));
      if (!passkey) return { ok: false, reason: "not_their_passkey" };
      try {
        const v = await verifyAuthenticationResponse({
          response: r,
          expectedChallenge: kept.challenge,
          expectedOrigin: deps.origin,
          expectedRPID: deps.rpID,
          requireUserVerification: true,
          credential: { id: passkey.credentialID, publicKey: fromBase64(passkey.publicKey), counter: passkey.counter },
        });
        if (!v.verified) return { ok: false, reason: "not_verified" };
        await deps.passkeys.setCounter(passkey.id, v.authenticationInfo.newCounter);
        return { ok: true };
      } catch {
        // A wrong origin, a missing fingerprint or PIN, a bad signature or a counter that went backwards.
        return { ok: false, reason: "not_verified" };
      }
    },
  };
}
export type StepUp = ReturnType<typeof createStepUp>;

/** The passkeys Better Auth's passkey plugin registered, read through its own adapter. */
export function betterAuthPasskeys(auth: AuthRecords): PasskeyStore {
  return {
    async forUser(userId) {
      const { adapter } = await auth.$context;
      const rows = await adapter.findMany<Record<string, unknown>>({ model: "passkey", where: [{ field: "userId", value: userId }] });
      return rows.map((p) => ({ id: String(p.id), credentialID: String(p.credentialID), publicKey: String(p.publicKey), counter: Number(p.counter ?? 0), transports: (p.transports as string | null) ?? null }));
    },
    async setCounter(id, counter) {
      const { adapter } = await auth.$context;
      await adapter.update({ model: "passkey", where: [{ field: "id", value: id }], update: { counter } });
    },
  };
}

/** Challenges kept in Better Auth's own verification table. Taking one deletes it; only the call that deleted it gets it. */
export function betterAuthChallenges(auth: AuthRecords): ChallengeStore {
  return {
    async put(key, challenge, expiresAt) {
      const { adapter } = await auth.$context;
      // A new challenge for the same act replaces the old one.
      await adapter.deleteMany({ model: "verification", where: [{ field: "identifier", value: key }] });
      await adapter.create({ model: "verification", data: { identifier: key, value: challenge, expiresAt, createdAt: new Date(), updatedAt: new Date() } });
    },
    async take(key) {
      const { adapter } = await auth.$context;
      const row = await adapter.findOne<Record<string, unknown>>({ model: "verification", where: [{ field: "identifier", value: key }] });
      if (!row) return null;
      const gone = await adapter.deleteMany({ model: "verification", where: [{ field: "id", value: String(row.id) }] });
      // Two answers at the same moment both read the row; only one of them deletes it.
      if (gone !== 1) return null;
      return { challenge: String(row.value), expiresAt: new Date(row.expiresAt as string | Date) };
    },
  };
}

// Assumed by Claude:
// - Five minutes is long enough to find a phone and touch it; the page can ask again.
// - @simplewebauthn/server refuses a counter that does not go up when the stored one is above zero; a device that always reports 0 is allowed, as the WebAuthn spec allows.
