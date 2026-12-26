// Step 29: a company key as a caller. The shared tools, the door, the start of a month and the month's own steps ask our
// records who a caller is and which clients they have. For a key those answers come from its own row, read each time;
// every other question goes to the same records as always. So no rule is written a second time for the public API, and a
// month a key started, or an entry it reported, is checked later exactly as a person's is.
import type { DoorStore } from "../dsor/store";
import type { Caller } from "../dsor/types";
import type { KeyUse } from "./api-keys";

export const KEY_USER = "key:";
export const keyUser = (keyId: string) => `${KEY_USER}${keyId}`;

/** "human" here means "not the AI": what a key sends is the firm's own, as a person's message is, and is recorded under the key. */
export const keyPerson = (k: Pick<KeyUse, "keyId" | "firmId" | "scope">): Caller => ({ userId: keyUser(k.keyId), firmId: k.firmId, roles: [k.scope], kind: "human" });

/** The key, if it is this firm's and was not cancelled. */
export type FindKey = (firmId: string, keyId: string) => Promise<Pick<KeyUse, "scope" | "clientIds"> | null>;

export function withCompanyKeys(store: DoorStore, find: FindKey): DoorStore {
  const key = (firmId: string, userId: string) => (userId.startsWith(KEY_USER) ? find(firmId, userId.slice(KEY_USER.length)) : undefined);
  return {
    ...store,
    async member(firmId, userId) {
      const asked = key(firmId, userId);
      if (!asked) return store.member(firmId, userId);
      const k = await asked;
      return k ? { roles: [k.scope], kind: "human" } : null;
    },
    async assigned(firmId, userId, clientId) {
      const asked = key(firmId, userId);
      return asked ? ((await asked)?.clientIds.includes(clientId) ?? false) : store.assigned(firmId, userId, clientId);
    },
    async memberFor(firmId, userId, clientId) {
      const asked = key(firmId, userId);
      if (!asked) return store.memberFor(firmId, userId, clientId);
      const k = await asked;
      return k?.clientIds.includes(clientId) ? { roles: [k.scope], kind: "human" } : null;
    },
    async clientsOf(firmId, userId) {
      const asked = key(firmId, userId);
      return asked ? [...((await asked)?.clientIds ?? [])] : store.clientsOf(firmId, userId);
    },
  };
}

// Assumed by Claude: no person's user ID starts with "key:"; Better Auth makes them from letters and digits only.
