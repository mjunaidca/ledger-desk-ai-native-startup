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
 * - reviewer: approves and signs, only on the approval page, signed in and with a passkey touch. Step 24 (founder's
 *   decision, 18 December 2026): a reviewer in any firm may also report facts (an expense, a receipt, an answer about
 *   a line), so draft_entry, reclassify_line and send_document are open to them. The AI still prepares every entry:
 *   in a chat the reviewer is the speaker and the door proposes as the client's AI service identity, so the entry's
 *   preparer is the AI and rulebook 0.3.1 (the reviewer of a month prepared no entry in it) still holds. The entry
 *   records the reviewer as the person who reported it (reportedBy), and the approval page says so.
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
  // Step 24 (founder's decision, 18 December 2026): a reviewer reports facts too; the AI still prepares the entry.
  draft_entry: ["reviewer", "preparer"],
  reclassify_line: ["reviewer", "preparer"],
  // Step 45: any entry a document calls for, and the booked entries and rules it is worked out from. As draft_entry: the
  // reviewer still decides each one.
  propose_entries: ["reviewer", "preparer"],
  month_entries: ["reviewer", "preparer"],
  read_rules: ["reviewer", "preparer"],
  sign_workpaper: ["reviewer"],
  send_document: ["client", "reviewer", "preparer"],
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
  // Step 38: a screen across the person's own clients. Staff only, as ask_books and what each part reads.
  show_dashboard: STAFF,
  // Step 22: the month screen keeps a reviewer's marks; the screen only, never the model.
  save_review_marks: ["reviewer"],
  // Step 23: how a started month stands, by its handle. Staff only; a client contact asks what_needs_me.
  get_job_status: STAFF,
  // Linking a phone or a Telegram account to oneself.
  link_channel: [...STAFF, "client"],
  // Step 26, item 3 of the founder's brief (19 December 2026): one feedback item for the founder. A default the founder
  // may change: the firm's staff, not the client's own contact; the tool itself refuses the AI's service identity.
  send_feedback: STAFF,
  // Step 32: the lines of a client's own documents and our approved rules that answer a question. Default: as ask_books.
  search_documents: STAFF,
  // Step 32: a document given to the search changes what everyone is told, so not a preparer. A default the founder may change.
  add_document: ["owner", "admin", "reviewer"],
  // Step 26 (the founder's yes of 20 December 2026): bringing a client's month in as a package, and confirming that
  // package as the client's books. Defaults the founder may change; the door and the database check them again.
  import_month: ["owner", "admin", "preparer"],
  confirm_source: ["reviewer"],
  // Step 29 (docs/platform-policy.md sections 5 and 6): company keys and webhook addresses for the firm's own software.
  manage_company_api: ["owner"],
  // Step 33 (its README asks for it): the activity log and the monthly access list. The database checks the owner again.
  read_activity: ["owner"],
  // Step 37: the firm's price, bills and disputes.
  manage_billing: ["owner"],
  // Step 39: a skill is the firm's own method, so the client's contact gets none. Approving one, and who may connect an
  // AI app, are the owner's (the step's README).
  load_skills: STAFF,
  // Typing a draft. A reviewer does so only for the clients they work on (src/skills/schema.sql checks it).
  write_skill: ["owner", "admin", "reviewer"],
  manage_skills: ["owner"],
  // Step 45: signing in to a client's QuickBooks for the firm, and ending that. Then what became of an entry that can't be found there.
  connect_books: ["owner"],
  settle_by_hand: ["reviewer"],
  // Step 44: approving what the worker may suggest, and which release of it the firm's jobs get. As approving an entry.
  review_lessons: ["reviewer"],
} as const satisfies Record<string, readonly FirmRole[]>;

export type Action = keyof typeof CAN;

export const isFirmRole = (r: unknown): r is FirmRole => typeof r === "string" && (FIRM_ROLES as readonly string[]).includes(r);

/**
 * Step 24 (founder's decision, 18 December 2026): roles are a list. One membership may hold several roles, such as
 * owner and reviewer. This is the one function that reads a stored role value: Better Auth's text with commas
 * ("owner,reviewer", spaces trimmed) or a list (our own records keep text[]). The answer is each role once, in the
 * role table's order. Anything else (an unknown or empty part, nothing at all, or the client's own owner combined
 * with another role) is no role: [], which every check below treats as "may do nothing".
 * `npm run check:architecture` (B5) fails any other code that reads a role field directly.
 */
export function rolesOf(stored: unknown): FirmRole[] {
  const parts = typeof stored === "string" ? stored.split(",") : Array.isArray(stored) ? stored : null;
  if (!parts || parts.length === 0) return [];
  const given = new Set<FirmRole>();
  for (const part of parts) {
    const role = typeof part === "string" ? part.trim() : part;
    if (!isFirmRole(role)) return [];
    given.add(role);
  }
  // The client's own owner sees one client's month and sends documents; no firm role goes with that.
  if (given.has("client") && given.size > 1) return [];
  return FIRM_ROLES.filter((r) => given.has(r));
}

/** True when the list holds this role. No list holds nothing. */
export const hasRole = (roles: readonly FirmRole[] | null | undefined, role: FirmRole): boolean => Boolean(roles?.includes(role));

/** True when any of the person's roles is listed for this action. No role may do anything. */
export function may(roles: readonly FirmRole[] | null | undefined, action: Action): boolean {
  return Boolean(roles?.some((r) => (CAN[action] as readonly string[]).includes(r)));
}

/** Step 24, item 5: the roles that may do an act, as a person would say it ("a preparer or reviewer"). */
const SAID_ORDER: readonly FirmRole[] = ["owner", "admin", "preparer", "reviewer", "viewer", "client"];
export function whoMay(action: Action): string {
  const roles = SAID_ORDER.filter((r) => (CAN[action] as readonly string[]).includes(r));
  if (!roles.length) return "nobody";
  const first = roles[0]!;
  return `${/^[aeiou]/.test(first) ? "an" : "a"} ${roles.join(" or ")}`;
}

/** Step 24 (founder's decision, 18 December 2026): the person's roles in words, "owner and reviewer", in the table's order. */
export function roleWords(roles: readonly FirmRole[]): string {
  const said = FIRM_ROLES.filter((r) => roles.includes(r));
  if (!said.length) return "no role";
  return said.length === 1 ? said[0]! : `${said.slice(0, -1).join(", ")} and ${said.at(-1)}`;
}

/** "an owner and reviewer", "a preparer": the roles in words with their article. */
export const aRoleWords = (roles: readonly FirmRole[]): string => {
  const words = roleWords(roles);
  return `${/^[aeiou]/.test(words) ? "an" : "a"} ${words}`;
};

/** What the person's roles do not do of the two acts people ask about most, and who does them. Null when they do both, or hold no role. */
export function yourRole(roles: readonly FirmRole[] | null | undefined): string | null {
  if (!roles?.length) return null;
  const not: string[] = [];
  if (!may(roles, "start_month")) not.push(`start months: ${whoMay("start_month")} does.`);
  if (!may(roles, "approve")) not.push(`approve or sign: ${whoMay("approve")} does.`);
  if (!not.length) return null;
  const [first, ...rest] = not;
  return [`As ${aRoleWords(roles)} you do not ${first}`, ...rest.map((x) => `You do not ${x}`)].join(" ");
}

/** True when two lists hold the same roles, whatever their order. */
export const sameRoles = (a: readonly FirmRole[], b: readonly FirmRole[]): boolean => a.length === b.length && a.every((r) => b.includes(r));

// Assumed by Claude:
// - Owners and admins approve nothing unless they are also a reviewer, so running a firm and checking its work stay apart.
// - Step 24 (founder's decision, 18 December 2026): with several roles, a person may do what any of their roles may.
//   So an owner who is also a reviewer approves and signs, and a viewer who is also a preparer sees the lines.
// - A client contact is assigned to exactly one client, like any member, through the firm's assignments.
// - The AI service identity is a preparer in our own records and never appears in this table as a person.
