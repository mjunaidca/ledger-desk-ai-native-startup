// What the approval page shows before a passkey is touched (step 20, stage 8k, 14 December 2026).
// Found in the first live month on staging: the signing page asked a reviewer to sign without showing the
// balances, the break left out or what the AI preparer said. Pure: the app reads the month, this words it.
import type { OpenQuestion } from "../month/end-state";
import type { Proposal } from "../dsor/types";
import { otherMonth, type Workpaper } from "../prove/types";
import { entryItem, type EntryDocument, type EntryItem } from "../needs/view";
import type { LinkClaims } from "./link";

export interface MonthRead {
  /** The month's workpapers in the order they were made; a balance proved again appears again, later. */
  workpapers: Workpaper[];
  proposals: Proposal[];
  /** The AI preparer's own answer when asked to prepare the month, from the case file. */
  said?: string;
  /** The client's documents, each with who sent it (step 24, F-20). */
  documents?: Array<EntryDocument & { documentId: string }>;
  /** Holding-account lines nobody has placed yet (the founder's decision, 18 December 2026). Their accounts are not signed. */
  openQuestions?: OpenQuestion[];
  /** Every holding account not signed now, from the same check as the month (Codex's second review). */
  held?: string[];
  /** Holding accounts with an amount left from an earlier month. */
  notEmpty?: Array<{ account: string; balance: string }>;
  /** Why the holding accounts could not be checked, when they could not. */
  holdingNotChecked?: string;
  /** The client's account names by code. */
  accounts?: Record<string, string>;
  /**
   * Step 24 (founder's decision, 18 December 2026): each entry's reporter (Proposal.reportedBy) in words, by user ID,
   * named by the app as it names a document's sender: "Name (roles)", or "someone no longer in the firm".
   */
  reporters?: Record<string, string>;
}

/** The line beside an entry a person reported. It does not start with the entry's ID and a comma: the page hides those once it draws the entry's card. */
function reportedLine(p: Proposal, m: MonthRead): string[] {
  if (p.reportedBy === undefined) return [];
  return [`Entry ${p.id}. Reported by ${m.reporters?.[p.reportedBy] ?? "a person whose name was not looked up"}.`];
}

/** The newest workpaper for each balance. */
export const newest = (papers: Workpaper[]) => [...new Map(papers.map((w) => [w.recon, w])).values()];
/** A balance a reviewer may sign: it agrees with a document that can be relied on, and the books have not moved since. */
export const signable = (w: Workpaper) => w.status === "proved" && !w.draft && !w.booksMoved && !otherMonth(w);

const MAX_SAID = 1000;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function paperLine(w: Workpaper): string {
  const items = w.reconcilingItems.length ? `, reconciling items ${w.reconcilingItems.map((i) => `${i.amount} (${i.memo})`).join(", ")}` : "";
  const doc = w.document ? `document ${w.document.balance}` : "no document";
  const why = otherMonth(w) ? ` (the document is dated ${otherMonth(w)}, not in ${w.month})` : w.status === "break" ? " (break)" : w.status === "missing_document" ? " (no document)" : w.draft ? " (a draft: a figure is only reported)" : w.booksMoved ? " (the books moved since it was proved)" : "";
  return `${w.recon}, account ${w.account}: books ${w.bookBalance}, ${doc}${items}. Difference ${w.difference}${why}.`;
}

function entryLine(p: Proposal): string {
  const e = p.entry;
  const who = e.vendor ? `${e.vendor}, ` : "";
  return `${p.id}, ${e.date}, ${who}${e.memo}: ${e.lines.map((l) => `${l.account} ${l.amount}`).join(", ")} (${e.currency}).`;
}

/** The entry's card with what the AI did not write: the document itself, who sent it and what each account is called. */
function evidenced(p: Proposal, m: MonthRead): EntryItem {
  const e = entryItem(p);
  const ids = new Set(p.entry.evidenceIds ?? []);
  return {
    ...e,
    ...(m.accounts ? { lines: e.lines.map((l) => ({ ...l, name: m.accounts![l.account] ?? "name not found" })) } : {}),
    ...(m.documents ? { documents: m.documents.filter((d) => ids.has(d.documentId)).map(({ documentId: _d, ...d }) => d) } : {}),
  };
}

function saidLine(said: string | undefined): string {
  const text = said?.trim();
  if (!text) return "The AI preparer's words are not in the month's record.";
  const cut = text.length > MAX_SAID ? `${text.slice(0, MAX_SAID)}… (cut)` : text;
  return `What the AI preparer said (its words, not checked): "${cut}"`;
}

export interface Described {
  title: string;
  /** The client the link is for, so the page can open its documents. */
  clientId: string;
  lines: string[];
  /** The entries this link decides, as the month screen's card shows them (step 22). Empty for signing. */
  entries: EntryItem[];
}

export function describeLink(c: LinkClaims, m: MonthRead): Described {
  const where = `${c.month}, client ${c.clientId}`;
  if (c.target.kind === "workpapers") {
    const papers = newest(m.workpapers);
    const questions = m.openQuestions ?? [];
    const held = new Set([...(m.held ?? []), ...questions.map((q) => q.account)]);
    const ready = papers.filter((w) => signable(w) && !w.signedBy && !held.has(w.account));
    const signed = papers.filter((w) => w.signedBy);
    const out = papers.filter((w) => !w.signedBy && !ready.includes(w));
    const drafted = m.proposals.filter((p) => p.clientId === c.clientId && p.month === c.month);
    return {
      clientId: c.clientId,
      title: `Sign the workpapers: ${where}`,
      lines: [
        ready.length === 1 ? "You sign 1 balance that agrees with its document:" : `You sign ${ready.length} balances that agree with their documents:`,
        ...ready.map(paperLine),
        ...(out.length ? ["Not part of this signature, handed over as they are:", ...out.map(paperLine)] : []),
        ...(questions.length ? ["Open questions, handed over with the month as open items:", ...questions.map((q) => `Holding account ${q.account}, ${q.amount}: ${q.question}`)] : []),
        ...(m.notEmpty ?? []).map((a) => `Holding account ${a.account} is not empty (${a.balance}), with no line of this month to ask about: an amount left from an earlier month. Handed over as an open item.`),
        ...(m.holdingNotChecked ? [`${m.holdingNotChecked}. Their balances are not part of this signature.`] : []),
        ...(signed.length ? [`Already signed: ${signed.map((w) => w.recon).join(", ")}.`] : []),
        saidLine(m.said),
        drafted.length ? `Entries drafted this month: ${drafted.length} (${drafted.map((p) => `${p.id} ${p.state}`).join(", ")}).` : "Entries drafted this month: none.",
      ],
      entries: [],
    };
  }
  if (c.target.kind === "batch") {
    const waiting = m.proposals.filter((p) => p.lane === "batch" && p.state === "PENDING_APPROVAL" && p.clientId === c.clientId && p.month === c.month);
    return {
      clientId: c.clientId,
      title: `Approve the month's entries: ${where}`,
      lines: [`${plural(waiting.length, "entry waits", "entries wait")} in this batch:`, ...waiting.flatMap((p) => [entryLine(p), ...reportedLine(p, m)]), saidLine(m.said)],
      entries: waiting.map((p) => evidenced(p, m)),
    };
  }
  const id = c.target.proposalId;
  const p = m.proposals.find((x) => x.id === id && x.clientId === c.clientId && x.month === c.month);
  return {
    clientId: c.clientId,
    title: `One entry held back: ${where}`,
    lines: p ? [entryLine(p), ...reportedLine(p, m), `Held back because: ${p.exceptionReasons.join(", ") || "not given"}.`] : [`Entry ${id} is not in this month's record. Do not approve; tell us.`],
    entries: p ? [evidenced(p, m)] : [],
  };
}

// Assumed by Claude:
// - The page lists the balances that are signable now; the link itself is bound to their hashes, so a list that
//   no longer matches the link is refused when the passkey is touched (the coordinator re-checks the hash).
// - The model's answer is shown as its own words, labelled unchecked, cut at 1,000 characters.
