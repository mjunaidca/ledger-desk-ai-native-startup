// The clients a person may do something for. A list of clients and a role read apart can add up to a right the person never had
// (Codex, 26 December 2026), so each client in the list is looked at together with the role, in one read.
import type { DoorStore } from "../dsor/store";
import type { Caller } from "../dsor/types";
import { type Action, may } from "./roles";

export async function clientsWhere(store: Pick<DoorStore, "clientsOf" | "memberFor">, person: Pick<Caller, "firmId" | "userId">, action: Action): Promise<string[]> {
  const mine = await store.clientsOf(person.firmId, person.userId);
  const looks = await Promise.all(mine.map((clientId) => store.memberFor(person.firmId, person.userId, clientId)));
  return mine.filter((_, i) => looks[i]?.kind === "human" && may(looks[i].roles, action));
}

// Assumed by Claude: a firm's person has few enough clients that one short read for each is fine.
