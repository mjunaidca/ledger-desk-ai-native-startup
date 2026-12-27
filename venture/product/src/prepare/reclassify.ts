// Preparing the month, first piece: a line filed in the wrong account (rulebook D3.16).
// Two jobs, both through the door. Finding: list the lines that sit in an account the firm marked
// as a holding account, which the rulebook says must be empty at the close (B3), and ask a person
// about each. Proposing: on a person's answer and a document, propose the journal D3.16 describes.
// The worker never picks the right account itself (A4.4.4), and this file holds no rule: which
// accounts are holding accounts and which are corrected through a form are the firm's settings
// for the client, and D3.16 must be in the admitted rulebook or the door refuses.
import { accountOn } from "../draft/chart";
import { LIVE } from "../dsor/duplicates";
import { fromCents, toCents } from "../dsor/money";
import type { DoorStore } from "../dsor/store";
import type { AccountBalance, Caller, DocumentInput, Door, DoorErr, EntryInput, LedgerLine, Proposal } from "../dsor/types";
import { NOT_READY_SAYS, type Suggester } from "../learning/suggest";
import { type MonthRead, monthOnce } from "../needs/month-read";
import { type OpenQuestion, openQuestionsOf } from "../month/end-state";

export interface MisfiledLine {
  lineId: string;
  date: string;
  account: string;
  amount: string;
  memo: string;
  /** Step 43: where the reviewer put such lines in past months, when a lesson says so. Only ever a suggestion. */
  suggestion?: string;
  /** Said instead when a lesson names the line and could not be looked up this time. It is no suggestion, so nobody can use it as one. */
  notReady?: string;
}

export interface ReclassifyDeps {
  door: Door;
  store: DoorStore;
  rulebookVersion: string;
  /** Step 43: approved lessons for the client's lines. Absent: lines are asked about without a suggestion. */
  suggest?: Suggester;
}

export const RECLASSIFICATION_RULE = "D3.16";
const MEMO_START = "Reclassify line ";
const memoStart = (lineId: string) => `${MEMO_START}${lineId}: `;
/** Step 43: whether a memo is one this file wrote for a move, so it holds the reason a person typed. */
export const isMoveMemo = (memo: string) => memo.startsWith(MEMO_START);

/** An invoice number as the books' memos write it. Other words in a memo say too little to look up. */
const INVOICE = /\bINV-\d+\b/gi;
const invoicesIn = (memo: string) => new Set((memo.match(INVOICE) ?? []).map((n) => n.toUpperCase()));
const SHOWN = 3;

/**
 * Where else this month's books name the invoice a held line names (step 26; heard in rehearsal cycle 3, an AI-played
 * client, not a pilot, 20 December 2026: the reviewer matched each one by hand). Facts from the ledger lines only: it
 * never says which account is right, nor that an invoice is open or paid. Empty when the line names no invoice.
 */
export function alsoNamed(line: LedgerLine, lines: LedgerLine[]): string {
  const side = (l: LedgerLine) => toCents(l.amount) < 0n;
  const entry = (l: LedgerLine) => l.entryId ?? `${l.date}|${l.memo}`;
  return [...invoicesIn(line.memo)]
    .map((invoice) => {
      const named = lines.filter((l) => l.id !== line.id && invoicesIn(l.memo).has(invoice));
      // This payment's own other side is the bank's line, which says nothing about the invoice. In another entry the
      // other side is left out only beside a line on this side (Codex finding 7: one that stands alone is shown).
      const others = named.filter((l) => side(l) === side(line) || (entry(l) !== entry(line) && !named.some((o) => entry(o) === entry(l) && side(o) === side(line))));
      if (others.length === 0) return ` Apart from this payment's own lines, nothing in this month's books names ${invoice}.`;
      const shown = others.slice(0, SHOWN).map((l) => `line ${l.id} of ${l.date}: ${l.amount} in ${l.account}${toCents(l.amount) === toCents(line.amount) ? ", the same amount" : ""}`);
      const more = others.length - shown.length;
      return ` ${invoice} is also on ${shown.join("; ")}${more > 0 ? `; and ${more} more line${more === 1 ? "" : "s"}` : ""}.`;
    })
    .join("");
}

/** Step 43: a line's words for a lesson: the supplier the books name, and the memo. */
export const wordsOfLine = (l: Pick<LedgerLine, "vendor" | "memo">) => [l.vendor, l.memo].filter(Boolean).join(" ").trim();

/** A move that may be posted at any moment (one that waits can be approved between two reads), so the ledger lines may already hold it when the month read says it is not. */
const ON_ITS_WAY: ReadonlySet<string> = new Set(["PENDING_APPROVAL", "APPROVED", "EXECUTING", "OUTCOME_UNKNOWN"]);

/**
 * The month's lines that sit in one of this client's holding accounts, and a question for a person about each.
 * `monthRead` is this answer's own read of the month, when it has one. Whoever signs or posts passes none, so it is read again.
 */
export async function findMisfiled(deps: Pick<ReclassifyDeps, "door" | "store" | "suggest">, caller: Caller, req: { clientId: string; month: string }, monthRead?: MonthRead): Promise<{ lines: MisfiledLine[]; questions: string[]; notRead?: DoorErr }> {
  const holding = (await deps.store.client(caller.firmId, req.clientId))?.holdingAccounts ?? [];
  if (holding.length === 0) return { lines: [], questions: [] };
  // The door checks the caller's assignment to this client before anything is read.
  const read = await deps.door.read(caller, { clientId: req.clientId, month: req.month, what: "ledger_lines" });
  // Whoever may not see this client learns nothing about it, not even that something was not read.
  if (!read.ok && (read.code === "RESOURCE_NOT_FOUND" || read.code === "AUTHORIZATION_DENIED")) return { lines: [], questions: [] };
  if (!read.ok) return { lines: [], notRead: read, questions: [`The month's ledger lines could not be read, so holding accounts were not checked: ${read.message}`] };
  // Found on staging, 18 December 2026: a line already moved (its move waiting or posted) is not asked about again,
  // and neither is the posted move's own line in the holding account (same memo, the opposite amount, from a real move).
  const month = await monthOnce(deps.door, caller, req, monthRead);
  const moves = month.ok ? month.value.proposals.filter((p) => p.entry.ruleId === RECLASSIFICATION_RULE && LIVE.has(p.state)) : [];
  // The line a move is for, from the proposal's own subject (a line ID may hold colons: Codex finding 2).
  const subjectOf = `reclassify:${req.month}:`;
  const movedIds = new Set(moves.flatMap((p) => (p.entry.subject?.startsWith(subjectOf) ? [p.entry.subject.slice(subjectOf.length)] : [])));
  // A posted move's own lines, by the ledger entry it was posted as, never by memo or amount (Codex finding 3).
  // One on its way is looked up again: a month read before the lines may not know yet that it was posted.
  const posted = await Promise.all(moves.filter((p) => p.state === "COMMITTED" || ON_ITS_WAY.has(p.state)).map(async (p) => (await deps.store.proposal(caller.firmId, p.id))?.entryId));
  const postedEntries = new Set(posted.filter((e): e is string => Boolean(e)));
  const ownLine = (l: LedgerLine) => Boolean(l.entryId && postedEntries.has(l.entryId));
  const all = read.value.data as LedgerLine[];
  const inHolding = all.filter((l) => holding.includes(l.account) && !movedIds.has(l.id) && !ownLine(l));
  const said = await deps.suggest?.({ firmId: caller.firmId, clientId: req.clientId }, req.month, inHolding.map((l) => ({ lineId: l.id, words: wordsOfLine(l) })));
  const lines: MisfiledLine[] = inHolding.map((l) => ({ lineId: l.id, date: l.date, account: l.account, amount: l.amount, memo: l.memo, ...(said?.has(l.id) ? { suggestion: said.get(l.id)! } : said?.notReady?.has(l.id) ? { notReady: NOT_READY_SAYS } : {}) }));
  return {
    lines,
    questions: lines.map((l, i) => `Line ${l.lineId} of ${l.date} for ${l.amount} ("${l.memo}") sits in holding account ${l.account}, which must be empty before the month can close. Which account does it belong to, and which document shows it?${alsoNamed(inHolding[i]!, all)}${l.suggestion || l.notReady ? ` ${l.suggestion ?? l.notReady}` : ""}`),
  };
}

/** The holding accounts that may not be signed now, and why (the founder's signing decision, 18 December 2026). */
export interface HoldingCheck {
  /** Lines of this month nobody has placed, each with its question. */
  questions: OpenQuestion[];
  /** Holding accounts with a balance and no line of this month to ask about: an amount left from an earlier month (Codex finding 3). */
  notEmpty: Array<{ account: string; balance: string }>;
  /** Why the holding accounts could not be checked. Then every one of them is held (Codex finding 2). */
  notChecked?: string;
  held: Set<string>;
  /** The door's own refusal behind `notChecked`. */
  notRead?: DoorErr;
  /** findMisfiled's own answer, for the month screen's questions. */
  found: { lines: MisfiledLine[]; questions: string[] };
}

/**
 * One answer for every path that signs or shows a signature: the month's link, the moment the reviewer signs, the
 * signing page and the month screen (Codex's second review, 18 December 2026). A holding account is held when a line
 * of this month in it is unplaced, when its balance is not zero, or when it could not be checked.
 */
export async function holdingCheck(deps: Pick<ReclassifyDeps, "door" | "store" | "suggest">, caller: Caller, req: { clientId: string; month: string }, monthRead?: MonthRead): Promise<HoldingCheck> {
  const holding = (await deps.store.client(caller.firmId, req.clientId))?.holdingAccounts ?? [];
  const found = await findMisfiled(deps, caller, req, monthRead);
  if (holding.length === 0) return { questions: [], notEmpty: [], held: new Set(), found };
  const questions = openQuestionsOf(found);
  const asked = new Set(questions.map((q) => q.account));
  const linesNotRead = found.lines.length === 0 && found.questions.length > 0 ? found.questions[0]!.replace(/\.$/, "") : undefined;
  // The balance is read to the month's end, so an amount left from an earlier month shows here.
  const read = await deps.door.read(caller, { clientId: req.clientId, month: req.month, what: "trial_balance" });
  const notEmpty = read.ok
    ? (read.value.data as AccountBalance[]).filter((a) => holding.includes(a.account) && !asked.has(a.account) && toCents(a.balance) !== 0n).map((a) => ({ account: a.account, balance: a.balance }))
    : [];
  const balancesNotRead = read.ok ? undefined : `The balances could not be read, so holding accounts were not checked: ${read.message.replace(/\.$/, "")}`;
  const notChecked = linesNotRead ?? balancesNotRead;
  // A lost database is told before the books' own refusal: it is the one that makes the whole answer useless.
  const refusals = [found.notRead, read.ok ? undefined : read].filter((r): r is DoorErr => r !== undefined);
  const notRead = refusals.find((r) => r.code === "EVIDENCE_STORE_UNAVAILABLE") ?? refusals[0];
  return { questions, notEmpty, ...(notChecked ? { notChecked } : {}), ...(notRead ? { notRead } : {}), held: notChecked ? new Set(holding) : new Set([...asked, ...notEmpty.map((a) => a.account)]), found };
}

export interface ReclassifyResult {
  status: "proposed" | "question";
  proposal?: Proposal;
  questions: string[];
  documentId?: string;
}

/**
 * Proposes moving one line to the account a person named, with the document that shows it.
 * The entry is the exact opposite of the line in the wrong account and the same amount in the
 * right one, on the line's own date. It waits for the reviewer; nothing is posted here.
 */
export async function proposeReclassification(
  deps: ReclassifyDeps,
  caller: Caller,
  // Step 24 (founder's decision, 18 December 2026): `reportedBy` is the person whose answer this is, set by the tool
  // from the session or the answer's author, never from its input. Absent: nobody did. The door checks it.
  req: { clientId: string; month: string; lineId: string; toAccount: string; reason: string; document?: DocumentInput; reportedBy?: string },
): Promise<ReclassifyResult> {
  const question = (...questions: string[]): ReclassifyResult => ({ status: "question", questions });
  // The answer and its evidence come first: without both there is nothing to act on.
  if (!req.reason.trim()) return question(`What did the person say about line ${req.lineId}? A reclassification needs their answer.`);
  if (!req.document) return question(`Which document or written answer shows where line ${req.lineId} belongs? Nothing is reclassified without one.`);

  const read = await deps.door.read(caller, { clientId: req.clientId, month: req.month, what: "ledger_lines" });
  if (!read.ok) return question(read.message);
  const line = (read.value.data as LedgerLine[]).find((l) => l.id === req.lineId);
  if (!line) return question(`There is no line ${req.lineId} in ${req.month} for this client. Which line do you mean?`);
  const chart = await deps.door.read(caller, { clientId: req.clientId, month: req.month, what: "trial_balance" });
  if (!chart.ok) return question(chart.message);
  const rows = chart.value.data as AccountBalance[];
  const named = accountOn(rows, req.toAccount);
  if (!named.ok && named.known) return question(named.say);
  const toAccount = named.ok ? named.account : req.toAccount;
  if (line.account === toAccount) return question(`Line ${req.lineId} is already in account ${toAccount}.`);

  const client = await deps.store.client(caller.firmId, req.clientId);
  if (client?.holdingAccounts.includes(toAccount)) return question(`Account ${toAccount} is itself a holding account. Which account does line ${req.lineId} really belong to?`);
  // Receivables and payables are the client's control accounts; the firm lists any others corrected through a form.
  const formOnly = new Set([client?.mappingCheckAccounts[1], client?.mappingCheckAccounts[2], ...(client?.formOnlyAccounts ?? [])]);
  const viaForm = [line.account, toAccount].find((a) => formOnly.has(a));
  if (viaForm) return question(`Account ${viaForm} is corrected through its form, not by a journal entry (rulebook D3.16). Please correct the original transaction in the books.`);

  const currency = rows.find((a) => a.account === toAccount)?.currency;
  if (!currency) return question(`Account ${toAccount} is not on this client's trial balance, so it cannot be confirmed as one of its accounts. Which account should line ${req.lineId} go to?`);

  // One line is reclassified once. The same answer again gives back the entry already waiting.
  const month = await deps.door.month(caller, { clientId: req.clientId, month: req.month });
  if (!month.ok) return question(month.message);
  const cents = toCents(line.amount);
  const lines = [{ account: line.account, amount: fromCents(-cents) }, { account: toAccount, amount: fromCents(cents) }];
  const earlier = month.value.proposals.find((p) => p.entry.ruleId === RECLASSIFICATION_RULE && p.entry.memo.startsWith(memoStart(req.lineId)) && LIVE.has(p.state));
  if (earlier) {
    if (JSON.stringify(earlier.entry.lines) === JSON.stringify(lines)) return { status: "proposed", proposal: earlier, questions: [] };
    return question(`Line ${req.lineId} already has a reclassification waiting, to account ${earlier.entry.lines[1]?.account}. The reviewer must reject that one before another is proposed.`);
  }

  const attached = await deps.door.attachDocument(caller, { clientId: req.clientId, doc: req.document });
  if (!attached.ok) return question(attached.message);
  const documentId = attached.value.documentId;
  const entry: EntryInput = {
    clientId: req.clientId,
    month: req.month,
    date: line.date,
    memo: `${memoStart(req.lineId)}${req.reason.trim()}`,
    currency,
    lines,
    ruleId: RECLASSIFICATION_RULE,
    rulebookVersion: deps.rulebookVersion,
    evidenceIds: [documentId],
    // The door lets one entry about this line wait at a time, whoever asks and however close together.
    subject: `reclassify:${req.month}:${req.lineId}`,
  };
  const proposed = await deps.door.propose(caller, { entry, idempotencyKey: `reclassify:${req.month}:${req.lineId}`, ...(req.reportedBy !== undefined ? { reportedBy: req.reportedBy } : {}) });
  if (!proposed.ok) {
    if (proposed.code !== "IDEMPOTENCY_CONFLICT") return { status: "question", questions: [proposed.message], documentId };
    // Someone else's entry for this line got there first. The same move is that entry; a different one must wait.
    const now = await deps.door.month(caller, { clientId: req.clientId, month: req.month });
    const held = now.ok ? now.value.proposals.find((p) => p.entry.subject === entry.subject && LIVE.has(p.state)) : undefined;
    if (held && JSON.stringify(held.entry.lines) === JSON.stringify(lines)) return { status: "proposed", proposal: held, questions: [] };
    return { status: "question", questions: [`Line ${req.lineId} already has a reclassification waiting. The reviewer must reject that one before another is proposed.`], documentId };
  }
  await deps.store.markDocumentUsed(caller.firmId, documentId, proposed.value.id);
  return { status: "proposed", proposal: proposed.value, questions: [], documentId };
}

// Assumed by Claude: none in the change of 27 December 2026 (an account given with its name).
