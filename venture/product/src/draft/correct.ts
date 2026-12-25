// Step 45, found on staging on 25 December 2026: moving a booked entry to the right account because a person at the firm says
// where it belongs. The rulebook takes a person's answer for that (D3.16, A4.4.4) and wants a missing paper flagged, not made
// up (A4.8.1). So no document is claimed, the reviewer reads the person's own words, which our code kept, and the entry may
// only move what was booked: it can add nothing, and it can't touch money, what we owe or are owed, or a holding account.
// Anything more still needs a document, through proposeEntries.
import { LIVE } from "../dsor/duplicates";
import { fromCents, isDecimal, toCents } from "../dsor/money";
import type { AccountBalance, Caller, EntryInput, LedgerLine, Proposal } from "../dsor/types";
import { DEFAULT_CONFIDENCE } from "./entry";
import { type FreeEntry, PAYS, type ProposeDeps, type ProposeResult, sameFigures } from "./propose";

/** The rulebook's rule for moving an entry inside an open month. */
const MOVES = "D3.16";

export interface CorrectRequest {
  clientId: string;
  month: string;
  /** The booked entry's ID, as the books gave it. */
  corrects: string;
  entry: FreeEntry;
  attemptId: string;
  /** The person at the firm who says so, from the session. */
  reportedBy: string;
  /** What they wrote in this conversation, from our own record of it, with personal details taken out. Never the AI's account of it. */
  said: string[];
}

/** One correction of one booked entry at a time: the door lets a second one in only when the first was rejected or ran out. */
const subjectOf = (month: string, entryId: string) => `corrects:${month}:${entryId}`;
const oneLine = (s: string) => s.replace(/[\s\p{Cc}\p{Cf}]+/gu, " ").trim();
const totals = (lines: Array<{ account: string; amount: string }>) => {
  const sum = new Map<string, bigint>();
  for (const l of lines) sum.set(l.account, (sum.get(l.account) ?? 0n) + toCents(l.amount));
  return sum;
};
const size = (n: bigint) => (n < 0n ? -n : n);

/**
 * Whether the lines only move what the booked entry put somewhere: one of its accounts gives back at most what it got, and
 * accounts it never touched take exactly that, on the same side.
 */
function onlyMoves(lines: EntryInput["lines"], booked: LedgerLine[]): boolean {
  const was = totals(booked);
  const now = totals(lines);
  const from = [...now].filter(([account]) => was.has(account));
  const to = [...now].filter(([account]) => !was.has(account));
  const [wrong] = from;
  if (from.length !== 1 || !wrong || !to.length || lines.length !== now.size) return false;
  const [account, back] = wrong;
  const got = was.get(account)!;
  // The lines balance, so when every other account takes the booked side, this one gives back.
  return size(back) <= size(got) && to.every(([, n]) => n !== 0n && n > 0n === got > 0n);
}

export async function correctEntry(deps: ProposeDeps, caller: Caller, r: CorrectRequest): Promise<ProposeResult> {
  const no = (say: string): ProposeResult => ({ ok: false, say: `${say} Nothing was drafted.` });
  const on = { clientId: r.clientId, month: r.month };
  // The door first: it checks the firm, the client and the assignment before anything is compared or looked up.
  const read = await deps.door.read(caller, { ...on, what: "trial_balance" });
  if (!read.ok) return no(read.message);
  const chart = read.value.data as AccountBalance[];
  const books = await deps.door.read(caller, { ...on, what: "ledger_lines" });
  if (!books.ok) return no(books.message);
  const booked = (books.value.data as LedgerLine[]).filter((l) => l.entryId === r.corrects);
  const first = booked[0];
  if (!first) return no(`There is no booked entry ${r.corrects} in ${r.month}. Find its ID with month_entries.`);

  const e = r.entry;
  if (!r.said.length) return no("There are no words of a person here that say so.");
  if (e.ruleId !== MOVES) return no(`Moving a booked entry follows rule ${MOVES}, not ${e.ruleId}.`);
  if (e.date !== first.date) return no(`A move is dated as the entry it corrects, ${first.date}.`);
  if (e.lines.length < 2 || e.lines.some((l) => !isDecimal(l.amount) || toCents(l.amount) <= 0n)) return no("The entry needs two lines or more, each an exact amount of more than zero with its side.");
  const lines = e.lines.map((l) => ({ account: l.account, amount: l.side === "credit" ? `-${l.amount}` : l.amount }));
  const off = lines.reduce((n, l) => n + toCents(l.amount), 0n);
  if (off !== 0n) return no(`The entry does not balance: it is off by ${fromCents(size(off))}.`);
  const unknown = lines.find((l) => !chart.some((a) => a.account === l.account));
  if (unknown) return no(`Account ${unknown.account} is not on this client's chart. The accounts it has: ${chart.map((a) => `${a.account} ${oneLine(a.name)}`).join("; ")}. Use the one that fits what the person said. If none does, tell them the client has no such account.`);
  const client = await deps.store.client(caller.firmId, r.clientId);
  const papersOnly = new Set([client?.mappingCheckAccounts[1], client?.mappingCheckAccounts[2], ...(client?.formOnlyAccounts ?? []), ...(client?.holdingAccounts ?? [])]);
  const guarded = lines.find((l) => PAYS.test(l.account) || papersOnly.has(l.account));
  if (guarded) return no(`Account ${guarded.account} can't be changed on a person's word: it takes a document, its own form or an answer to its open question.`);
  if (!onlyMoves(lines, booked)) return no(`Without a document an entry only moves an amount entry ${r.corrects} booked, out of the account it was put in and into others, and never more than was booked. Anything else needs its document.`);
  const currencies = new Set(chart.filter((a) => lines.some((l) => l.account === a.account)).map((a) => a.currency));
  if (currencies.size !== 1) return no(`The entry mixes accounts in ${[...currencies].join(" and ")}. Ask a person.`);

  const vendor = booked.find((l) => l.vendor)?.vendor;
  const wanted: EntryInput = {
    ...on,
    subject: subjectOf(r.month, r.corrects),
    date: first.date,
    memo: `${vendor ? `${vendor}: ` : ""}${e.reason}${e.openQuestion ? ` Open question: ${e.openQuestion}` : ""} (Corrects the entry of ${first.date}. No document.)`,
    currency: [...currencies][0]!,
    lines,
    ruleId: MOVES,
    rulebookVersion: deps.rulebookVersion,
    ...(vendor ? { vendor } : {}),
  };

  const month = await deps.door.month(caller, on);
  if (!month.ok) return no(month.message);
  const standing = (all: Proposal[]): ProposeResult | null => {
    const held = all.find((p) => LIVE.has(p.state) && p.entry.subject === wanted.subject);
    if (!held) return null;
    if (sameFigures(held.entry, wanted)) return { ok: true, proposals: [{ proposal: held, already: true }], chart };
    return no(held.state === "PENDING_APPROVAL" ? `Entry ${r.corrects} already has a correction waiting for the reviewer (${held.id}). If that one is wrong, the reviewer must reject it before another is drafted.` : `Entry ${r.corrects} was already corrected by ${held.id}, which was approved or posted. If that is wrong too, correct that one.`);
  };
  const before = standing(month.value.proposals);
  if (before) return before;

  const back = lines.find((l) => booked.some((b) => b.account === l.account))!;
  // Another way to the same move: with a document, or as the answer to a question.
  const alike = month.value.proposals.filter((p) => LIVE.has(p.state) && p.entry.lines.some((l) => l.account === back.account && toCents(l.amount) === toCents(back.amount)));
  const needed = client?.rulebookSettings?.S18 ?? DEFAULT_CONFIDENCE;
  const notes = [
    "No document: nobody has sent a paper that shows this (A4.8.1). It rests on what the person who reported it wrote. Ask for the paper, or reject it.",
    ...r.said.map((s) => `They wrote in the chat: "${s}"`),
    `It corrects this booked entry: ${first.date}, "${oneLine(first.memo)}", ${booked.map((l) => `${l.account} ${l.amount}`).join(" / ")}.${await behind(deps, caller, r, month.value.proposals)}`,
    ...(e.working ? [`The AI's working: ${e.working}`] : []),
    ...(e.confidence >= Number(needed) ? [] : [`The AI is ${e.confidence} sure of it, below the ${needed} the rulebook asks for (A2.6).`]),
    ...alike.map((p) => `Entry ${p.id} already takes ${back.amount} from ${back.account}. Check that this isn't the same correction twice.`),
  ];
  const proposed = await deps.door.propose(caller, { entry: wanted, idempotencyKey: `corrects:${r.attemptId}`, reportedBy: r.reportedBy, forReviewer: { ownDecision: true, notes } });
  if (proposed.ok) return { ok: true, proposals: [{ proposal: proposed.value, already: false }], chart };
  // Another call drafted it between the look and the save: the door let only one through.
  const now = proposed.code === "IDEMPOTENCY_CONFLICT" ? await deps.door.month(caller, on) : null;
  return (now?.ok ? standing(now.value.proposals) : null) ?? no(proposed.message);
}

/** What the booked entry itself rests on, when we posted it: its document's name, so the reviewer can compare. */
async function behind(deps: ProposeDeps, caller: Caller, r: CorrectRequest, proposals: Proposal[]): Promise<string> {
  for (const p of proposals.filter((x) => x.state === "COMMITTED" && x.entry.evidenceIds?.length)) {
    if ((await deps.store.proposal(caller.firmId, p.id))?.entryId !== r.corrects) continue;
    const names = (await deps.store.documentsFor(caller.firmId, r.clientId)).filter((d) => p.entry.evidenceIds!.includes(d.documentId)).map((d) => oneLine(d.name));
    if (names.length) return ` It was booked from ${names.join(" and ")} (${p.id}), which doesn't show this correction.`;
  }
  return "";
}

// Assumed by Claude:
// - A person's written word in the chat is the "answer" D3.16 and A4.4.4 ask for. The expert has not been asked about this reading.
// - Money, card, payables and holding accounts are left out because a statement, a form or an open question decides those.
// - The last three messages of the conversation are enough for the reviewer to see what was said.
