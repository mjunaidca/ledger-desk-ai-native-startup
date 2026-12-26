// Step 33: one row of the owner's activity log, in plain words. Used by the owner's page only, and kept here so that
// it is tested. It says only what the row shows: where we do not know who pressed, it says nobody.
import type { ActivityRow } from "./types";

const LOG: Record<string, (them: string, r: ActivityRow) => string> = {
  entered: () => "started working in this firm (signed in, or switched to it)",
  joined: (_t, r) => `joined the firm as ${r.detail ?? "a member"}`,
  left: (t) => `${t} was removed from the firm`,
  roles_changed: (t, r) => `${t}: roles changed (${r.detail ?? "not kept"})`,
  invited: (_t, r) => `invited someone as ${r.detail ?? "a member"}`,
  invitation_cancelled: () => "an invitation was cancelled",
  passkey_added: () => "added a passkey",
  passkey_removed: () => "removed a passkey",
  password_changed: () => "changed their password",
  reviewer_confirmed: (t, r) => (r.detail ? "confirmed themselves as a reviewer" : `confirmed ${t} as a reviewer`),
  app_connected: (_t, r) => `connected an AI app (${r.about ?? "unknown"})`,
  app_disconnected: (_t, r) => `an AI app was disconnected (${r.about ?? "unknown"})`,
  ask_change_role: (t) => `asked to change the role of ${t}`,
  ask_remove_member: (t) => `asked to remove ${t}`,
  searched: () => "searched the client's documents",
  opened_document: () => "opened a document",
  worker_changed: (_t, r) => `changed the AI's work (${r.about ?? "all"})`,
  stopped: () => "stopped the firm's AI work",
  webhook_added: (_t, r) => `added an address that is told when a month is ready (${r.about ?? "unknown"})`,
  webhook_removed: (_t, r) => `removed an address that was told when a month is ready (${r.about ?? "unknown"})`,
  access_confirmed: (_t, r) => `confirmed the access list of ${r.about ?? "a month"}`,
  skill_written: (_t, r) => `wrote a draft of the skill ${r.about ?? ""}`,
  skill_approved: (_t, r) => `approved the skill ${r.about ?? ""}`,
  skill_refused: (_t, r) => `tried to approve the skill ${r.about ?? ""} and was refused; nothing was approved`,
  skill_withdrawn: (_t, r) => `took back the skill ${r.about ?? ""}`,
  connect_rule_set: (_t, r) => `chose who may connect an AI app: ${r.detail ?? "not kept"}`,
  lesson_approve: () => "approved a lesson the worker had proposed",
  lesson_revoke: () => "took back a lesson of the worker",
  lesson_case: () => "added a test case for the worker's lessons",
  lesson_make: (_t, r) => `put the approved lessons in release ${r.about ?? ""}`,
  lesson_try: (_t, r) => `chose to try release ${r.about ?? ""} of the lessons on some months`,
  lesson_promote: (_t, r) => `chose release ${r.about ?? ""} of the lessons for every month`,
  lesson_back: (_t, r) => `took back release ${r.about ?? ""} of the lessons`,
  lesson_critical: () => "reported a critical error in a month",
  lesson_stopped: (_t, r) => `took release ${r.about ?? ""} of the lessons out of use (${({ worse: "it did worse than the one before", cases: "it failed a newer test case", critical: "a critical error was reported" } as Record<string, string>)[r.detail ?? ""] ?? "Ledger Desk's founder did it"})`,
  key_made: (_t, r) => `made a company key "${r.about ?? ""}" (${r.detail ?? ""})`,
  key_cancelled: (_t, r) => `cancelled the company key "${r.about ?? ""}"`,
  conversation_deleted: () => "Ledger Desk began deleting one conversation",
};
const DOOR: Record<string, string> = {
  read: "read the client's books", propose: "proposed an entry", month: "looked at the month", approve_batch: "approved the month's entries",
  reject_batch: "rejected the month's entries", reject_one: "rejected one entry of the month", expire_batch: "the wait for approval ran out", expire_exception: "the wait for a decision ran out",
  decide_exception: "decided on one entry", execute: "posted an approved entry", sign_workpaper: "signed a balance", import_month: "brought a month in",
  confirm_source: "confirmed the books' source", mapping_check: "checked the account list", confirm_mapping: "confirmed the account list",
  attach_document: "gave a document", reconcile_unknown: "checked whether an entry reached the books", settle_by_hand: "looked in the client's books and said what became of an entry",
};

/** Who a row is about, by name where there is one. */
export function personOf(id: string | null, names: Record<string, string>): string | null {
  if (id === null) return null;
  if (id.startsWith("key:")) return "Your own software (a company key)";
  if (id.startsWith("system:")) return "Ledger Desk";
  return names[id] ?? (id.startsWith("ai:") ? "The AI preparer" : `someone whose account is gone or unnamed (${id})`);
}
export function inWords(r: ActivityRow, names: Record<string, string>): { who: string | null; did: string } {
  const did = r.source === "door" ? (DOOR[r.what] ?? r.what) : (LOG[r.what]?.(personOf(r.about, names) ?? "someone", r) ?? r.what);
  // A refused approval is not an approval, so the refusal comes first.
  const refused = r.source === "door" ? /^refused: (.*)$/.exec(r.detail ?? "") : null;
  const said = refused ? `tried, was refused, and nothing happened (${refused[1]}): ${did}` : r.source === "door" && r.detail ? `${did} (${r.detail})` : did;
  return { who: personOf(r.who, names), did: `${said}${r.clientId ? `, client ${r.clientId}` : ""}` };
}

// Assumed by Claude:
// - The words are Claude's; the founder has not confirmed them.
// Assumed by Claude (25 December 2026, one entry rejected by itself):
// - The control-room words for it are Claude's.
