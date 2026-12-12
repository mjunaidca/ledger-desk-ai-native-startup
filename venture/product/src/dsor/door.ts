// The governed door (DSoR): the only way to a client's books.
// Step 18, stage 3 (tests first): a stub. Nothing here works yet.
import { NotBuiltYet } from "../contract";
import type { DoorStore } from "./store";
import type { AdmittedRules, BooksRef, Door, LedgerPort } from "./types";

export interface DoorDeps {
  store: DoorStore;
  /** Picks the adapter from the client's settings in the store. Never from tool input. */
  adapterFor(books: BooksRef): LedgerPort;
  rules: AdmittedRules;
  /** The secret that signs approval links. A Worker secret in the product; a public test value in tests. */
  linkSecret: string;
  now(): Date;
}

export function createDoor(_deps: DoorDeps): Door {
  throw new NotBuiltYet("createDoor");
}

/** sha256 over the canonical JSON (RFC 8785) of a value, as "sha256:<hex>". */
export async function payloadHash(_value: unknown): Promise<string> {
  throw new NotBuiltYet("payloadHash");
}
