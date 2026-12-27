// what_needs_me (step 21): everything in one client's month that waits for a person, what blocks first.
// Each line comes from a record. Nothing is summed up by the model and nothing is decided here.
import { signable } from "../approval/describe";
import { describeDuplicates } from "../dsor/duplicates";
import type { DoorStore, SavedQuestion } from "../dsor/store";
import type { Caller, Door, DoorErr, Proposal } from "../dsor/types";
import type { Suggester } from "../learning/suggest";
import { holdingCheck } from "../prepare/reclassify";
import { otherMonth, type Workpaper } from "../prove/types";
import { type MonthRead, monthOnce } from "./month-read";
import { entryItem, type MonthView } from "./view";

const many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
const entry = (p: Proposal) => `${p.id}: ${p.entry.date}, ${p.entry.memo}, ${p.entry.lines.map((l) => `${l.account} ${l.amount}`).join(" / ")} ${p.entry.currency}`;

/** For each document, its newest question, unless an entry was drafted from it or a person said there is nothing to book. */
function openQuestions(questions: SavedQuestion[], used: Set<string>): SavedQuestion[] {
  const newest = new Map(questions.map((q) => [q.sha256, q]));
  return [...newest.values()].filter((q) => !used.has(q.sha256) && !q.answer?.nothingToBook);
}

export async function whatNeedsMe(deps: { door: Door; store: DoorStore; suggest?: Suggester }, caller: Caller, on: { clientId: string; month: string }, countsOnly = false, read?: MonthRead): Promise<{ ok: true; say: string; view: Omit<MonthView, "view" | "clientId" | "month" | "stage" | "land" | "roles" | "totalsOnly" | "asOf" | "links"> } | DoorErr> {
  // The door first: nothing is looked up for a client the caller may not see.
  const month = await monthOnce(deps.door, caller, on, read);
  if (!month.ok) return month;
  const { proposals } = month.value;
  const papers: Workpaper[] = [...new Map(month.value.workpapers.map((w) => [w.recon, w])).values()];
  const [questions, documents, holding] = await Promise.all([
    deps.store.questionsFor(caller.firmId, on.clientId, on.month),
    deps.store.documentsFor(caller.firmId, on.clientId),
    // The same read goes on, so one answer reads the month once (status board, 25 December 2026).
    holdingCheck(deps, caller, on, { by: caller, on, result: month }),
  ]);
  // The database was lost at that moment: a list without the holding accounts would look whole, so none is given.
  if (holding.notRead?.code === "EVIDENCE_STORE_UNAVAILABLE") return holding.notRead;
  const used = new Set(documents.filter((d) => d.usedBy).map((d) => d.sha256));
  const open = openQuestions(questions, used);
  const waiting = proposals.filter((p) => p.state === "PENDING_APPROVAL");
  const unsure = proposals.filter((p) => p.state === "OUTCOME_UNKNOWN");
  // A document is untouched when no entry rests on it and the worker never asked about it, in any month it was looked at.
  const spoken = new Set(questions.map((q) => q.sha256));
  const untouched = [...new Map(documents.filter((d) => !used.has(d.sha256) && !spoken.has(d.sha256)).map((d) => [d.sha256, d])).values()];
  // A line whose move already waits for the reviewer is off the list of questions.
  const moving = new Set(waiting.flatMap((p) => p.entry.subject?.startsWith(`reclassify:${on.month}:`) ? [p.entry.subject.slice(`reclassify:${on.month}:`.length)] : []));
  const apart = papers.filter((w) => w.status !== "proved" || otherMonth(w));
  // Codex finding 4 (18 December 2026): a balance held by the signing decision does not wait for a signature.
  const misfiled = holding.found;
  // What could not be checked is said and counted, so the month does not look finished: the lines, or else the balances, where
  // an amount left from an earlier month would show (Codex, 26 December 2026). Whoever may not see this client learns nothing.
  const mayNotSee = holding.notRead?.code === "RESOURCE_NOT_FOUND" || holding.notRead?.code === "AUTHORIZATION_DENIED";
  const unchecked = misfiled.lines.length === 0 && misfiled.questions.length > 0 ? misfiled.questions : holding.notChecked && !mayNotSee ? [`${holding.notChecked}.`] : [];
  const heldBack = papers.filter((w) => !w.signedBy && holding.held.has(w.account));
  const toSign = papers.filter((w) => signable(w) && !w.signedBy && !holding.held.has(w.account));
  const heldAccounts = [...new Set(heldBack.map((w) => w.account))];
  const recheck = papers.filter((w) => w.booksMoved && !w.signedBy);

  // For a reader who may see totals only, how many there are and nothing of what they say: any of them may name a person's pay.
  const part = (title: string, lines: string[]) => (!lines.length ? [] : countsOnly ? [`${title.replace(/ \(.*\):$|:$/, "")}${/^\d/.test(title) ? "." : `: ${lines.length}.`}`] : [[title, ...lines.map((l) => `- ${l}`)].join("\n")]);
  const parts = [
    ...part("Not known whether these reached the books (it is being checked; do not post them again):", unsure.map(entry)),
    ...part("Questions to answer:", [
      ...open.filter((q) => !q.answer).map((q) => `${q.id}: ${q.ask} Read from the document: ${q.seen}${q.suggestion ? ` Suggested: ${q.suggestion}` : ""}`),
      ...misfiled.lines.filter((l) => !moving.has(l.lineId)).map((l) => `line:${l.lineId}: the line of ${l.date} for ${l.amount} ("${l.memo}") sits in holding account ${l.account}, which must be empty before the month can close. Which account does it belong to, and which document shows it?${l.suggestion || l.notReady ? ` ${l.suggestion ?? l.notReady}` : ""}`),
      ...unchecked,
    ]),
    ...part("Answered, but not drafted yet:", open.filter((q) => q.answer).map((q) => `${q.id}: ${q.ask} Answer${q.answer?.viaApp ? ", as written down by an AI app" : ""}: "${q.answer?.text}". The document's sha256 is ${q.sha256}.`)),
    ...part(`${many(waiting.length, "entry waits", "entries wait")} for the reviewer's approval:`, waiting.map((p) => `${entry(p)}${p.lane === "exception" ? ` (decided on its own: ${p.exceptionReasons.join(", ").replace(/_/g, " ")})` : ""}${p.possibleDuplicates ? ` ${describeDuplicates(p.possibleDuplicates)}` : ""}`)),
    ...part("Balances that do not agree (ask why for any of them):", apart.map((w) => (otherMonth(w) ? `${w.recon}, account ${w.account}: the document on file is dated ${otherMonth(w)}, not in ${on.month}` : w.status === "missing_document" ? `${w.recon}, account ${w.account}: no document on file` : `${w.recon}, account ${w.account}: difference ${w.difference}`))),
    ...part("Documents that arrived and were not looked at:", untouched.map((d) => `${d.name} (sha256 ${d.sha256})`)),
    ...part("Balances to prove again, because the books changed:", recheck.map((w) => `${w.recon}, account ${w.account}`)),
    ...part(`Not signed while holding account${heldAccounts.length === 1 ? "" : "s"} ${heldAccounts.join(", ")} ${heldAccounts.length === 1 ? "is" : "are"} not settled (handed over as open items):`, heldBack.map((w) => `${w.recon}, account ${w.account}`)),
    ...(toSign.length ? [`${many(toSign.length, "balance agrees and waits", "balances agree and wait")} for the reviewer to sign.`] : []),
  ];
  // The reviewer answers for the month, so what left the list without an entry is still shown.
  const closed = part("Closed with nothing to book (for the reviewer to know):", [...new Map(questions.map((q) => [q.sha256, q])).values()].filter((q) => q.answer?.nothingToBook && !used.has(q.sha256)).map((q) => `${q.id}: ${q.ask} Answer under ${q.answer?.by}${q.answer?.viaApp ? ", as written down by an AI app" : ""}: "${q.answer?.text}"`));
  const after = closed.length ? `\n\n${closed.join("\n")}` : "";
  // The same month as fields, for a screen. A reader who may see totals only gets the counts and nothing else.
  const asked = [
    ...open.filter((q) => !q.answer).map((q) => ({ id: q.id, ask: q.ask, seen: q.seen, suggestion: q.suggestion })),
    ...misfiled.lines.filter((l) => !moving.has(l.lineId)).map((l) => ({ id: `line:${l.lineId}`, ask: `The line of ${l.date} for ${l.amount} sits in holding account ${l.account}. Which account does it belong to?${l.notReady ? ` ${l.notReady}` : ""}`, seen: l.memo, suggestion: l.suggestion?.replace(/^Suggestion from past months: /, "") ?? null })),
    // No answer is taken to this one ("line:").
    ...unchecked.map((ask) => ({ id: "line:not-read", ask, seen: "", suggestion: null })),
  ];
  const view = {
    counts: { questions: asked.length, untouched: untouched.length, waiting: waiting.length, breaks: apart.length, toSign: toSign.length, unsure: unsure.length },
    questions: countsOnly ? [] : asked,
    entries: countsOnly ? [] : waiting.map(entryItem),
    breaks: countsOnly ? [] : apart.map((w) => ({ recon: w.recon, account: w.account, difference: w.status === "missing_document" || otherMonth(w) ? null : w.difference, note: otherMonth(w) ? `The document on file is dated ${otherMonth(w)}, not in ${on.month}.` : w.status === "missing_document" ? "No document on file." : "No line explains the difference." })),
    untouched: countsOnly ? [] : untouched.map((d) => ({ name: d.name, sha256: d.sha256 })),
  };
  if (!parts.length) return { ok: true, view, say: papers.length || proposals.length ? `Nothing needs a person for ${on.month}.${after}` : `Nothing needs a person for ${on.month}. The month has not been proved yet.${after}` };
  return { ok: true, view, say: `${parts.join("\n\n")}${after}` };
}

// Assumed by Claude:
// - The order (unknown posts, questions, approvals, differences, untouched documents, signing) is Claude's. A real firm has not seen it.
// - Documents carry no month, so one that arrived for another month shows in each month until something is done with it.
// - An entry the reviewer rejected is off the list, and so is its document: the reviewer has decided it.
