import { FIRM_ROLES, type FirmRole } from "../../../src/auth/roles";

// What a person has typed or chosen on the skills page and not saved yet. It is kept under the person and the firm it
// was typed for, so when another tab moves them to another firm, that firm's page can't show it or save it.
// Kept apart from the page so it can be tested without a browser (test/skills/typed-rules.test.ts).

export interface Typed {
  /** The client the rules are about. Null: the whole firm. */
  client: string | null;
  words: string;
  /** Who may connect, as chosen here, and the saved rule that choice was made from. "dropped": the rule changed since. Null: nobody touched the boxes. */
  roles: { chosen: FirmRole[]; from: FirmRole[] } | "dropped" | null;
}
export type Drafts = Readonly<Record<string, Typed>>;
export interface Place { userId: string; firmId: string }

export const EMPTY: Typed = { client: null, words: "", roles: null };
const at = (p: Place) => JSON.stringify([p.userId, p.firmId]);
/** In one order, so two lists of the same roles are equal. A firm that has not chosen allows everyone. */
const inOrder = (roles: readonly FirmRole[] | null) => FIRM_ROLES.filter((r) => !roles || roles.includes(r));
const same = (a: readonly FirmRole[], b: readonly FirmRole[]) => a.join() === b.join();

export const typedFor = (d: Drafts, p: Place): Typed => d[at(p)] ?? EMPTY;
export const typing = (d: Drafts, p: Place, change: Partial<Typed>): Drafts => ({ ...d, [at(p)]: { ...typedFor(d, p), ...change } });

/** What the role boxes show. A choice made from a rule that is no longer the saved one is dropped, never offered for saving. */
export function connecting(t: Typed, rule: FirmRole[] | null): { roles: FirmRole[]; changed: boolean; overtaken: boolean } {
  const now = inOrder(rule);
  if (!t.roles) return { roles: now, changed: false, overtaken: false };
  if (t.roles === "dropped" || !same(t.roles.from, now)) return { roles: now, changed: false, overtaken: true };
  return { roles: t.roles.chosen, changed: true, overtaken: false };
}
/** The page was read again. A choice made from another rule is gone for good, also when that rule is saved again later. */
export const readAgain = (d: Drafts, p: Place, rule: FirmRole[] | null): Drafts => (connecting(typedFor(d, p), rule).overtaken ? typing(d, p, { roles: "dropped" }) : d);
/** One box pressed. A choice that is back to what is saved is no choice. */
export function choose(d: Drafts, p: Place, role: FirmRole, rule: FirmRole[] | null): Drafts {
  const { roles } = connecting(typedFor(d, p), rule);
  const from = inOrder(rule);
  const chosen = inOrder(roles.includes(role) ? roles.filter((r) => r !== role) : [...roles, role]);
  return typing(d, p, { roles: same(chosen, from) ? null : { chosen, from } });
}
/** After a save that worked. Words typed while it was on its way are not lost. */
export function saved(d: Drafts, p: Place, what: "words" | "roles", words?: string): Drafts {
  if (what === "roles") return typing(d, p, { roles: null });
  return typedFor(d, p).words === words ? typing(d, p, { words: "" }) : d;
}

// Assumed by Claude:
// - A draft lives only as long as the open page, as before. Nothing typed is kept in the browser's storage.
