// Who may do what, in one table (step 20). Every tool, every process start and every page checks
// this table in code, with the role read from the database on that same request, never from the
// model, a message or the caller's claim. The roles are his picks (14 December 2026, 01:23 UTC: the
// five firm roles, and a limited role for the client's own owner); what each role may do is drafted
// by Claude, for him to challenge in the step's talk-it-through.

/** A person's role in their firm. The AI is never one of these people: it acts as a service identity. */
export const FIRM_ROLES = ["owner", "admin", "reviewer", "preparer", "viewer", "client"] as const;
export type FirmRole = (typeof FIRM_ROLES)[number];

const STAFF = ["owner", "admin", "reviewer", "preparer", "viewer"] as const satisfies readonly FirmRole[];

/**
 * The single table. A role not listed for an action may not do it.
 * - viewer: reads its assigned clients and nothing else.
 * - client: the client's own owner, assigned to one client: sends documents and asks how the month stands.
 * - reviewer: approves and signs, only on the approval page, signed in and with a passkey touch.
 * - owner and admin: run the firm (people, roles, clients, settings); they approve nothing unless also a reviewer.
 */
export const CAN = {
  // The chat's tools (both faces).
  list_months: [...STAFF, "client"],
  month_status: [...STAFF, "client"],
  list_breaks: STAFF,
  list_accounts: STAFF,
  get_workpaper: STAFF,
  ask_month: STAFF,
  explain_balance: STAFF,
  ask_books: STAFF,
  // A client contact hears one line: where the month stands (the tool itself holds back the rest).
  what_needs_me: [...STAFF, "client"],
  answer_question: ["reviewer", "preparer"],
  start_month: ["reviewer", "preparer"],
  approval_links: ["reviewer", "preparer"],
  // The Workflow's own step that signs the approval links, run as the client's service identity. Not a chat tool (C+).
  open_approval: ["preparer"],
  open_document: ["reviewer", "preparer"],
  draft_entry: ["preparer"],
  reclassify_line: ["preparer"],
  sign_workpaper: ["reviewer"],
  send_document: ["client", "preparer"],
  // Processes and pages.
  workflow_start: ["reviewer", "preparer"],
  approve: ["reviewer"],
  sign: ["reviewer"],
  resume_month: ["reviewer"],
  stop_switch_on: ["owner", "admin", "reviewer", "preparer"],
  // Running the firm.
  invite_member: ["owner", "admin"],
  change_role: ["owner", "admin"],
  remove_member: ["owner", "admin"],
  assign_client: ["owner", "admin"],
  change_settings: ["owner", "admin"],
  // The firm's front page in an AI app (step 22): which clients are mine, and a made-up one to try.
  my_clients: STAFF,
  try_sample_client: ["owner", "admin"],
  // Step 22: the month screen keeps a reviewer's marks; the screen only, never the model.
  save_review_marks: ["reviewer"],
  // Step 23: how a started month stands, by its handle. Staff only; a client contact asks what_needs_me.
  get_job_status: STAFF,
  // Linking a phone or a Telegram account to oneself.
  link_channel: [...STAFF, "client"],
} as const satisfies Record<string, readonly FirmRole[]>;

export type Action = keyof typeof CAN;

export const isFirmRole = (r: unknown): r is FirmRole => typeof r === "string" && (FIRM_ROLES as readonly string[]).includes(r);

/** True only when the table lists this role for this action. */
export function may(role: string | null | undefined, action: Action): boolean {
  return isFirmRole(role) && (CAN[action] as readonly string[]).includes(role);
}

// Assumed by Claude:
// - Owners and admins approve nothing unless they are also a reviewer, so running a firm and checking its work stay apart.
// - A client contact is assigned to exactly one client, like any member, through the firm's assignments.
// - The AI service identity is a preparer in our own records and never appears in this table as a person.
