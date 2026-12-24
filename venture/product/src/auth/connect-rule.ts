// Step 39: whom the firm's owner lets connect an AI app, by role. Asked at sign-in (src/auth/auth.ts) and again on every
// call (src/auth/connector.ts). Kept in firm_connect_rules (src/skills/schema.sql).
import { type FirmRole, isFirmRole } from "./roles";

/** Null: the owner has not chosen. */
export type ConnectRule = { roles: FirmRole[] } | null;

/** The rule as the database keeps it. Not a membership's roles, so not rolesOf: a rule may name the client's contact beside staff. */
export function connectRuleFrom(stored: unknown): ConnectRule {
  if (stored === null || stored === undefined) return null;
  // Something we can't read lets nobody in.
  return { roles: Array.isArray(stored) && stored.every(isFirmRole) ? [...stored] : [] };
}

/** Until the owner chooses, every member may, as before step 39. */
export const mayConnect = (rule: ConnectRule, roles: readonly FirmRole[]): boolean => (rule === null ? roles.length > 0 : roles.some((r) => rule.roles.includes(r)));

export const NOT_LET_IN = "The firm's owner has not let your role connect an AI app. Ask them to change it in Ledger Desk.";

// Assumed by Claude: a person with several roles may connect when any one of them is allowed, as everywhere else.
