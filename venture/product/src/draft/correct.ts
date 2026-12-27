// Step 45, found on staging on 25 December 2026: moving a booked entry to the right account because a person at the firm asks
// for it. Rule D3.16 wants the answer to a flag, a document or the reviewer's written instruction, and a chat message is none
// of these. So the entry claims nothing: our code tells the person the exact move, only their own typed yes files it, and the
// reviewer is told that it is a request with no document (A4.8.1). What it may move is in src/dsor/correction.ts, which the
// door checks too. Anything more needs a document, through proposeEntries.
import { correctionSubject, repeats, sayRepeat, whyNotCorrect } from "../dsor/correction";
import { LIVE } from "../dsor/duplicates";
import { fromCents, isDecimal, toCents } from "../dsor/money";
import type { AccountBalance, Caller, EntryInput, LedgerLine, Proposal } from "../dsor/types";
import { linesOn } from "./chart";
import { DEFAULT_CONFIDENCE } from "./entry";
import { type FreeEntry, type ProposeDeps, type ProposeResult, sameFigures } from "./propose";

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
  /** The person's typed yes to exactly this move, or null: then nothing is saved and the answer is the question to put to them. */
  agreed(key: string): { asked: string; answer: string } | null;
}

export type CorrectResult = ProposeResult | { ok: false; ask: { key: string; say: string } };
const oneLine = (s: string) => s.replace(/[\s\p{Cc}\p{Cf}]+/gu, " ").trim();
const size = (n: bigint) => (n < 0n ? -n : n);

export async function correctEntry(deps: ProposeDeps, caller: Caller, r: CorrectRequest): Promise<CorrectResult> {
  const no = (say: string): ProposeResult & { ok: false } => ({ ok: false, say: `${say} Nothing was drafted.` });
  const on = { clientId: r.clientId, month: r.month };
  // The door first: it checks the firm, the client and the assignment before anything is compared or looked up.
  const read = await deps.door.read(caller, { ...on, what: "trial_balance" });
  if (!read.ok) return no(read.message);
  const chart = read.value.data as AccountBalance[];
  const books = await deps.door.read(caller, { ...on, what: "ledger_lines" });
  if (!books.ok) return no(books.message);
  const inMonth = books.value.data as LedgerLine[];
  const booked = inMonth.filter((l) => l.entryId === r.corrects);
  const first = booked[0];
  if (!first) return no(`There is no booked entry ${r.corrects} in ${r.month}. Find its ID with month_entries.`);

  const e = r.entry;
  if (!r.said.length) return no("Only a message the person typed themselves can ask for this, not a file or a voice note, and there is none here. Ask them to type it.");
  if (e.lines.length < 2 || e.lines.some((l) => !isDecimal(l.amount) || toCents(l.amount) <= 0n)) return no("The entry needs two lines or more, each an exact amount of more than zero with its side.");
  const given = e.lines.map((l) => ({ account: l.account, amount: l.side === "credit" ? `-${l.amount}` : l.amount }));
  const off = given.reduce((n, l) => n + toCents(l.amount), 0n);
  if (off !== 0n) return no(`The entry does not balance: it is off by ${fromCents(size(off))}.`);
  const named = linesOn(chart, given);
  if (!named.ok) return no(named.known ? named.say : `${named.say} The accounts it has: ${chart.map((a) => `${a.account} ${oneLine(a.name)}`).join("; ")}. Use the one that fits what the person said. If none does, tell them the client has no such account.`);
  const { lines } = named;
  const client = await deps.store.client(caller.firmId, r.clientId);
  if (!client) return no("That client was not found.");
  const currencies = new Set(chart.filter((a) => lines.some((l) => l.account === a.account)).map((a) => a.currency));
  if (currencies.size !== 1) return no(`The entry mixes accounts in ${[...currencies].join(" and ")}. Ask a person.`);

  const vendor = booked.find((l) => l.vendor)?.vendor;
  const wanted: EntryInput = {
    ...on,
    subject: correctionSubject(r.month, r.corrects),
    corrects: r.corrects,
    date: e.date,
    memo: `${vendor ? `${vendor}: ` : ""}${e.reason}${e.openQuestion ? ` Open question: ${e.openQuestion}` : ""} (Corrects the entry of ${first.date}. No document.)`,
    currency: [...currencies][0]!,
    lines,
    ruleId: e.ruleId,
    rulebookVersion: deps.rulebookVersion,
    ...(vendor ? { vendor } : {}),
  };

  const wrong = whyNotCorrect(wanted, inMonth, client);
  if (wrong) return no(wrong);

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
  const twice = repeats(wanted, month.value.proposals);
  if (twice) return no(sayRepeat(twice));

  const back = lines.find((l) => booked.some((b) => b.account === l.account))!;
  // Another way to the same move: with a document, or as the answer to a question.
  const alike = month.value.proposals.filter((p) => LIVE.has(p.state) && p.entry.lines.some((l) => l.account === back.account && toCents(l.amount) === toCents(back.amount)));
  const name = (account: string) => `${account} ${oneLine(chart.find((a) => a.account === account)!.name)}`;
  const takes = lines.filter((l) => l !== back).map((l) => `${l.amount.replace(/^-/, "")} to ${name(l.account)}`).join(" and ");
  const say = `You want ${back.amount.replace(/^-/, "")} taken out of ${name(back.account)} and put in another account: ${takes}. It is in the entry of ${first.date} ("${oneLine(first.memo).slice(0, 160)}"). Is that right? Answer yes and I'll give it to the reviewer. Anything else leaves it as it is.`;
  const key = JSON.stringify([r.corrects, r.month, first.date, lines.map((l) => `${l.account} ${toCents(l.amount)}`).sort()]);
  const agreed = r.agreed(key);
  if (!agreed) return { ok: false, ask: { key, say } };

  const needed = client.rulebookSettings.S18 ?? DEFAULT_CONFIDENCE;
  const notes = [
    "No document: nobody has sent a paper that shows this (A4.8.1). Rule D3.16 asks for the answer to a flag, a document or the reviewer's written instruction. This is only a person's request. Ask for the paper, or reject it.",
    `Ledger Desk asked them: "${agreed.asked}" They answered: "${agreed.answer}"`,
    ...r.said.map((s) => `They wrote before that: "${s}"`),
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
// - A preparer may ask for a move that no paper shows, as long as the reviewer is told so. The expert has not been asked, and
//   nothing here says that a request meets D3.16.
// - Only one cost account to another can be asked for this way.
// - The last three messages of the conversation are enough for the reviewer to see what was said.
