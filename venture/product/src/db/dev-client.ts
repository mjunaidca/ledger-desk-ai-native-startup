// Adds one made-up client to a firm that signed up on the DEV branch, so a month can run end to end before a
// screen for clients exists (step 20, stage 8b; a leftover). Run by the database's owner only
// (scripts/dev-add-client.sh), because the Worker's login cannot write clients, members or assignments.
// It adds, in one transaction:
// - the client "madeup-hvac-1" on our own ledger (native-postgres), with made-up books for one month;
// - the client's AI preparer, a member of kind "ai" (never a person, never a reviewer);
// - the made-up statements the month proves against (document intake is not built yet);
// - assignments for the named reviewer (and preparer, if named), who must already be members with that role.
// Nothing is changed if any check fails, or if the firm already has the client.
import { aRoleWords, hasRole, rolesOf } from "../auth/roles";
import type { BooksSeed } from "../dsor/adapters";
import type { SourceDocument } from "../prove/types";

export type Q = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;

export const DEV_CLIENT_ID = "madeup-hvac-1";
export const DEV_AI_ID = `ai-${DEV_CLIENT_ID}`;

const cents = (t: string) => {
  const neg = t.startsWith("-");
  const [w, f = ""] = (neg ? t.slice(1) : t).split(".");
  const c = BigInt(w!) * 100n + BigInt(f.padEnd(2, "0"));
  return neg ? -c : c;
};
const money = (c: bigint) => `${c < 0n ? "-" : ""}${(c < 0n ? -c : c) / 100n}.${((c < 0n ? -c : c) % 100n).toString().padStart(2, "0")}`;
const previous = (month: string) => {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
};
const lastDay = (month: string) => {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
};
const daysBefore = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) - days * 86_400_000).toISOString().slice(0, 10);

/** Only made-up clients can be added this way: madeup-hvac-1 to madeup-hvac-999. */
const MADE_UP_CLIENT = /^madeup-hvac-[1-9]\d{0,2}$/;

/**
 * The account the tests' made-up books (test/kit.ts) keep their equity and results in, and the dev script with them.
 * The sample clients (src/sample/template.ts) use the approved chart's 33000 Retained Earnings and pass it in.
 */
export const MADE_UP_EQUITY = "30000";

/**
 * The card statement says 990.10 where the books say 940.10: one break of 50.00 on R03 that no reconciling item
 * explains, so the month has something for the AI preparer and the reviewer to find. Every other statement is unchanged.
 */
export const oneCardBreak = (statements: SourceDocument[]): SourceDocument[] =>
  statements.map((d) => (d.recon === "R03" ? { ...d, balance: "-990.10", fingerprint: `${d.fingerprint}-one-break` } : { ...d }));

/**
 * The books hold the first bank payment twice, a day apart, so the bank account is lower than its statement by that
 * amount and "why doesn't the bank agree?" has a real line to name (step 21). The cost sits in the equity account
 * (`equity`), as the made-up books keep all their costs there; every other account is unchanged.
 *
 * The copy's memo says whose copy it is (the founder, 19 December 2026: the AI's note listed "L1" and "L1-again" and
 * read as one line shown twice). Our own ledger keeps the supplier on the entry, not the line, and the made-up month
 * is one entry with none, so the "recorded twice" check (src/prove/explain.ts) cannot pair the two; without these
 * words, every answer named two lines that each fit the difference and nothing said the second was a copy.
 */
export function costTwice(books: BooksSeed, equity: string = MADE_UP_EQUITY): BooksSeed {
  const line = books.lines.find((l) => l.account === "10100");
  if (!line) throw new Error("The made-up books have no line in the bank account.");
  if (!books.accounts.some((a) => a.account === equity)) throw new Error(`The made-up books have no equity account ${equity} to carry the copy's cost.`);
  const again = {
    ...line,
    id: `${line.id}-again`,
    date: new Date(Date.parse(`${line.date}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10),
    memo: `${line.memo} (the same payment as line ${line.id}, entered a second time)`,
  };
  return { ...books, accounts: books.accounts.map((a) => (a.account === "10100" ? { ...a, balance: money(cents(a.balance) + cents(line.amount)) } : a.account === equity ? { ...a, balance: money(cents(a.balance) - cents(line.amount)) } : a)), lines: [...books.lines, again] };
}

/**
 * The same made-up books and statements moved to another month (step 20, Telegram on staging): a chat message is
 * about the current month, and the made-up books are November's. Every date and month in them is moved; nothing else.
 */
export function inMonth<T>(x: T, from: string, to: string): T {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(to)) throw new Error(`${to} is not a month (YYYY-MM). Nothing was changed.`);
  return JSON.parse(JSON.stringify(x).replaceAll(from, to)) as T;
}

export interface DevClient {
  firmId: string;
  /** madeup-hvac-<1 to 999>; DEV_CLIENT_ID when left out. Its AI preparer is ai-<client ID>. */
  clientId?: string;
  reviewerEmail: string;
  preparerEmail?: string;
  /** Made-up books for the month; their firm and client are replaced with this firm and DEV_CLIENT_ID. */
  books: BooksSeed;
  statements: SourceDocument[];
  knownVendors: string[];
  /** Step 45: the client's books are in QuickBooks. It gets no books here, and none until the firm's owner connects one of Intuit's practice companies. */
  quickbooks?: boolean;
}

/** Runs inside one transaction the caller opens (BEGIN) and closes (COMMIT, or ROLLBACK on a throw). */
export async function addMadeUpClient(q: Q, c: DevClient): Promise<string[]> {
  const report: string[] = [];
  const firmId = c.firmId;
  const clientId = c.clientId ?? DEV_CLIENT_ID;
  if (!MADE_UP_CLIENT.test(clientId)) throw new Error(`${clientId} is not a made-up client ID (madeup-hvac-1 to madeup-hvac-999). Nothing was changed.`);
  const aiId = `ai-${clientId}`;
  if (!(await q("SELECT 1 FROM door_firms WHERE firm_id = $1", [firmId])).length) throw new Error(`No firm ${firmId} in the records. Create the firm on the sign-in screen first.`);
  if ((await q("SELECT 1 FROM door_clients WHERE firm_id = $1 AND client_id = $2", [firmId, clientId])).length) throw new Error(`The firm already has ${clientId}. Nothing was changed.`);

  const memberWith = async (email: string, role: "reviewer" | "preparer") => {
    const rows = await q(`SELECT u.id AS user_id, m.roles FROM "user" u JOIN door_members m ON m.user_id = u.id AND m.firm_id = $1 WHERE lower(u.email) = lower($2)`, [firmId, email]);
    const row = rows[0];
    if (!row) throw new Error(`${email} is not a member of this firm. Invite them as ${role} and have them accept first.`);
    // Step 24 (founder's decision, 18 December 2026): roles are a list; a member holding this role among others counts.
    const roles = rolesOf(row.roles);
    if (!hasRole(roles, role)) throw new Error(`${email} is ${aRoleWords(roles)} in this firm, not a ${role}. Change their role first.`);
    return String(row.user_id);
  };
  const reviewer = await memberWith(c.reviewerEmail, "reviewer");
  const preparer = c.preparerEmail ? await memberWith(c.preparerEmail, "preparer") : undefined;

  const statements = c.statements.map((d) => ({ ...d }));
  const settings = { adapter: c.quickbooks ? "quickbooks-online" : "native-postgres", knownVendors: c.knownVendors, madeUpStatements: statements };
  await q("INSERT INTO door_clients (firm_id, client_id, settings) VALUES ($1, $2, $3::jsonb)", [firmId, clientId, JSON.stringify(settings)]);
  report.push(`client ${clientId}: added, ${c.quickbooks ? "on QuickBooks and not connected yet" : "on our own ledger"}, with ${statements.length} made-up statements`);
  await q(
    "INSERT INTO door_members (firm_id, user_id, roles, kind, position) VALUES ($1, $2, ARRAY['preparer'], 'ai', (SELECT coalesce(max(position), 0) + 1 FROM door_members WHERE firm_id = $1))",
    [firmId, aiId],
  );
  report.push(`AI preparer ${aiId}: added`);
  // Codex's review of the solo change, 18 December 2026, finding 4: one person may be both the reviewer and the preparer; they are assigned once.
  for (const userId of new Set([aiId, reviewer, ...(preparer ? [preparer] : [])])) {
    await q("INSERT INTO door_assignments (firm_id, user_id, client_id) VALUES ($1, $2, $3)", [firmId, userId, clientId]);
  }
  report.push(`assigned: the AI preparer, the reviewer${preparer ? ", the preparer" : ""}`);

  if (c.quickbooks) return report;

  // The books: last month closed with opening balances, this month open with the made-up activity.
  const seed = c.books;
  const rows = ledgerRows(seed);
  for (const a of rows.accounts) {
    await q("INSERT INTO ledger_accounts (firm_id, client_id, code, name, currency, control_kind) VALUES ($1, $2, $3, $4, $5, $6)", [firmId, clientId, a.code, a.name, a.currency, a.control]);
  }
  await q("INSERT INTO ledger_periods (firm_id, client_id, month) VALUES ($1, $2, $3), ($1, $2, $4)", [firmId, clientId, rows.closed, rows.open]);
  for (const e of rows.entries) {
    const [row] = await q(
      "INSERT INTO ledger_entries (firm_id, client_id, month, entry_date, memo, currency, idempotency_key, payload_hash, rule_id, rulebook_version) VALUES ($1, $2, $3, $4::date, $5, $6, $7, 'made-up', 'made-up', 'made-up') RETURNING entry_id",
      [firmId, clientId, e.month, e.date, e.memo, rows.currency, e.key],
    );
    let no = 0;
    for (const l of e.lines) {
      await q("INSERT INTO ledger_lines (entry_id, line_no, firm_id, client_id, account, amount, line_ref, memo, cleared) VALUES ($1, $2, $3, $4, $5, $6::numeric, $7, $8, $9)", [row!.entry_id, ++no, firmId, clientId, l.account, l.amount, l.ref, l.memo, l.cleared]);
    }
    if (e.month === rows.closed) await q("UPDATE ledger_periods SET status = 'closed' WHERE firm_id = $1 AND client_id = $2 AND month = $3", [firmId, clientId, rows.closed]);
  }
  for (const o of rows.openItems) {
    await q("INSERT INTO ledger_open_items (firm_id, client_id, kind, party, amount, doc_date) VALUES ($1, $2, $3, $4, $5::numeric, $6::date)", [firmId, clientId, o.kind, o.party, o.amount, o.date]);
  }
  report.push(`books for ${seed.month}: ${seed.accounts.length} accounts, ${rows.closed} closed, ${seed.month} open with ${seed.lines.length} made-up lines`);
  return report;
}

/** The rows a made-up month becomes on our own ledger: last month closed with opening balances, this month open. Pure, so the sample client (step 22) and the dev script share one copy. */
export interface LedgerRows {
  currency: string;
  closed: string;
  open: string;
  accounts: Array<{ code: string; name: string; currency: string; control: string | null }>;
  entries: Array<{ month: string; date: string; memo: string; key: string; lines: Array<{ account: string; amount: string; ref: string | null; memo: string | null; cleared: boolean | null }> }>;
  openItems: Array<{ kind: "receivable" | "payable"; party: string; amount: string; date: string }>;
}

export function ledgerRows(seed: BooksSeed, equity: string = MADE_UP_EQUITY): LedgerRows {
  const prev = previous(seed.month);
  const control: Record<string, string> = { 11000: "receivable", 20000: "payable" };
  const activity = new Map<string, bigint>();
  for (const l of seed.lines) activity.set(l.account, (activity.get(l.account) ?? 0n) + cents(l.amount));
  const total = [...activity.values()].reduce((s, x) => s + x, 0n);
  // The balancing line goes to an account on the made-up chart, or nowhere: our own ledger refuses a line in an account it does not hold.
  if (total !== 0n && !seed.accounts.some((a) => a.account === equity)) throw new Error(`The made-up month needs a balancing line in ${equity}, which is not on its chart.`);
  if (total !== 0n) activity.set(equity, (activity.get(equity) ?? 0n) - total);
  const line = (l: { account: string; amount: string; id?: string; memo?: string; cleared?: boolean }) => ({ account: l.account, amount: l.amount, ref: l.id ?? null, memo: l.memo ?? null, cleared: l.cleared ?? null });
  const opening = seed.accounts.map((a) => ({ account: a.account, amount: money(cents(a.balance) - (activity.get(a.account) ?? 0n)) })).filter((l) => cents(l.amount) !== 0n);
  const entries: LedgerRows["entries"] = [{ month: prev, date: lastDay(prev), memo: "Opening balances (made up)", key: "made-up-opening", lines: opening.map(line) }];
  if (seed.lines.length) {
    const lines = seed.lines.map(line);
    if (total !== 0n) lines.push({ account: equity, amount: money(-total), ref: "", memo: "Balancing line for the made-up month", cleared: null });
    entries.push({ month: seed.month, date: seed.lines[0]!.date, memo: "Made-up activity for the month", key: "made-up-activity", lines });
  }
  const end = lastDay(seed.month);
  const openItems: LedgerRows["openItems"] = [
    ...seed.receivables.map((r) => ({ kind: "receivable" as const, party: r.party, amount: r.amount, date: daysBefore(end, r.ageDays) })),
    ...seed.payables.map((r) => ({ kind: "payable" as const, party: r.party, amount: r.amount, date: daysBefore(end, r.ageDays) })),
  ];
  return { currency: seed.currency, closed: prev, open: seed.month, accounts: seed.accounts.map((a) => ({ code: a.account, name: a.name, currency: a.currency, control: control[a.account] ?? null })), entries, openItems };
}

// Assumed by Claude:
// - The made-up books and statements are the tests' own (test/kit.ts booksSeed and agreeingDocuments), so a month run on the dev branch can be compared with the tests.
// - A second made-up client (stage 8j) gets its own AI preparer, ai-<client ID>, as the first one does; one AI member per client.
// - The 50.00 card break has no receipt in the records, so the AI preparer cannot draft an entry for it (draft_entry needs a document); it can only report it or ask.
// - No close day is set, so the twice-daily schedule leaves the client alone; a person starts the month.
// - The copy's memo gives the answer away to the AI preparer as well as the reviewer. That is accepted for made-up
//   books, whose point is to be understood; a real client's duplicate carries no such words, and finding it there
//   rests on the checks in src/prove/explain.ts. Clients already added keep the old memo ("Parts"); only new ones change.
