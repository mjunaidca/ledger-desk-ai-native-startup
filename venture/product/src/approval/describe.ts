// What the approval page shows before a passkey is touched (step 20, stage 8k, 14 December 2026).
// Found in the first live month on staging: the signing page asked a reviewer to sign without showing the
// balances, the break left out or what the AI preparer said. Pure: the app reads the month, this words it.
import { handOverItems, type OpenQuestion } from "../month/end-state";
import { allToAnswer, type PaperQuestion } from "../month/paper-questions";
import { describeDuplicates } from "../dsor/duplicates";
import type { Proposal } from "../dsor/types";
import { describeChange } from "../dsor/category";
import { missingOfSet, othersOfSet } from "../dsor/parts";
import { NOT_AN_ACCOUNT, otherMonth, type Workpaper } from "../prove/types";
import { entryItem, type EntryDocument, type EntryItem } from "../needs/view";
import type { LinkClaims } from "./link";
import type { BalanceRow, Signing } from "./signing";

export type { BalanceRow, Signing } from "./signing";
import { NO_SAID, SAID_HEADING } from "./signing";

export interface MonthRead {
  /** The month's workpapers in the order they were made; a balance proved again appears again, later. */
  workpapers: Workpaper[];
  proposals: Proposal[];
  /** The AI preparer's own answer when asked to prepare the month, from the case file. */
  said?: string;
  /**
   * What the link was made for, each with its hash, as the month kept it (Codex, 25 December 2026, finding 2). The page
   * lists only these. The app always gives it; left out, everything that waits is listed.
   */
  linked?: Record<string, string>;
  /** The client's documents, each with who sent it (step 24, F-20). */
  documents?: Array<EntryDocument & { documentId: string }>;
  /** Holding-account lines nobody has placed yet (the founder's decision, 18 December 2026). Their accounts are not signed. */
  openQuestions?: OpenQuestion[];
  /** Questions about papers that are still open, and what our worker closed because the paper is already in the books (28 December 2026). */
  papers?: { open: PaperQuestion[]; closed: string[] };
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

/** Step 45: what the AI's own accounting gives the reviewer to look at, on lines of their own for the same reason. */
function lookAt(p: Proposal, m: MonthRead): string[] {
  const { part, notes = [] } = p.forReviewer ?? {};
  // The others of the set, with their figures and where each stands: they are decided one at a time, on links of their own.
  const others = othersOfSet(p, m.proposals);
  const missing = missingOfSet(p, m.proposals);
  return [
    ...(missing > 0 ? [`Entry ${p.id}. ${missing} of this document's ${part!.of} entries ${missing === 1 ? "is" : "are"} missing: nothing of this document can be approved until the rest ${missing === 1 ? "is" : "are"} here. You can reject this one.`] : []),
    ...(part ? [`Entry ${p.id}. It is ${part.n} of ${part.of} entries from one document: decide them together.`] : []),
    ...others.map((x) => `Entry ${p.id}. From the same document, number ${x.forReviewer!.part!.n}, ${x.state.toLowerCase().replace(/_/g, " ")}: ${entryLine(x)}`),
    // Every one the door found, not only the first: the approval counts for all of them.
    ...(p.possibleDuplicates?.length ? [`Entry ${p.id}. ${describeDuplicates(p.possibleDuplicates)}`] : []),
    ...(p.categoryChange ? [`Entry ${p.id}. ${describeChange(p.categoryChange)}`] : []),
    ...notes.map((n) => `Entry ${p.id}. ${n}`),
  ];
}

/** The newest workpaper for each balance. */
export const newest = (papers: Workpaper[]) => [...new Map(papers.map((w) => [w.recon, w])).values()];
/** A balance a reviewer may sign: it agrees with a document that can be relied on, and the books have not moved since. */
export const signable = (w: Workpaper) => w.status === "proved" && !w.draft && !w.booksMoved && !otherMonth(w);

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Why a balance cannot be signed now, in words; null when nothing in the workpaper stops it. */
function notSignable(w: Workpaper): string | null {
  const other = otherMonth(w);
  if (other) return `the document is dated ${other}, not in ${w.month}`;
  if (w.status === "break") return "break";
  if (w.status === "missing_document") return "no document";
  if (w.draft) return "a draft: a figure is only reported";
  if (w.booksMoved) return "the books moved since it was proved";
  return null;
}

function paperLine(w: Workpaper): string {
  const items = w.reconcilingItems.length ? `, reconciling items ${w.reconcilingItems.map((i) => `${i.amount} (${i.memo})`).join(", ")}` : "";
  const doc = w.document ? `document ${w.document.balance}` : "no document";
  const why = notSignable(w);
  const what = NOT_AN_ACCOUNT[w.account] ?? `account ${w.account}`;
  return `${w.recon}, ${what}: books ${w.bookBalance}, ${doc}${items}. Difference ${w.difference}${why ? ` (${why})` : ""}.`;
}

const HELD = "a holding account that is not settled";
const LATER = "it came to agree after this link was made";

function row(w: Workpaper, m: MonthRead, why: string | null): BalanceRow {
  return {
    recon: w.recon,
    // A register that is not an account is shown by its name alone (R27, the journal register).
    account: NOT_AN_ACCOUNT[w.account] ? "" : w.account,
    name: NOT_AN_ACCOUNT[w.account] ?? (m.accounts ? (m.accounts[w.account] ?? "name not found") : null),
    books: w.bookBalance,
    document: w.document ? w.document.balance : null,
    difference: w.difference,
    items: w.reconcilingItems.map((i) => `${i.amount} (${i.memo})`),
    why,
  };
}

function entryLine(p: Proposal): string {
  const e = p.entry;
  const who = e.vendor ? `${e.vendor}, ` : "";
  return `${p.id}, ${e.date}, ${who}${e.memo}: ${e.lines.map((l) => `${l.account} ${l.amount}`).join(", ")} (${e.currency}).`;
}

/**
 * The vendor's other category last time (25 December 2026). The door found it in this client's own books and entries when
 * the entry was proposed (src/dsor/category.ts) and stored it with the entry, so nothing is looked up here.
 */
function lastTime(p: Proposal, m: MonthRead): Pick<EntryItem, "lastTime"> {
  const c = p.categoryChange;
  return c ? { lastTime: { date: c.date, memo: c.memo, accounts: c.from.map((a) => (m.accounts?.[a] ? `${a} ${m.accounts[a]}` : a)) } } : {};
}

/** The entry's card with what the AI did not write: the document itself, who sent it, what each account is called and the vendor's category last time. */
function evidenced(p: Proposal, m: MonthRead): EntryItem {
  const e = entryItem(p);
  const ids = new Set(p.entry.evidenceIds ?? []);
  return {
    ...e,
    ...(m.accounts ? { lines: e.lines.map((l) => ({ ...l, name: m.accounts![l.account] ?? "name not found" })) } : {}),
    ...(m.documents ? { documents: m.documents.filter((d) => ids.has(d.documentId)).map(({ documentId: _d, ...d }) => d) } : {}),
    ...lastTime(p, m),
  };
}

/** The AI preparer's words, trimmed of blank space only. Never cut: the founder, 19 December 2026, found "… (cut)" hid its last words. */
const saidText = (said: string | undefined): string | null => said?.trim() || null;

function saidLine(said: string | undefined): string {
  const text = saidText(said);
  if (!text) return NO_SAID;
  return `${SAID_HEADING}: "${text}"`;
}

export interface Described {
  title: string;
  /** The client the link is for, so the page can open its documents. */
  clientId: string;
  lines: string[];
  /** The entries this link decides, as the month screen's card shows them (step 22). Empty for signing. */
  entries: EntryItem[];
  /** Signing only: the same facts as `lines`, in the parts the page draws. */
  signing?: Signing;
  /** Batch only: the AI preparer's words, whole, for the page to fold (also in `lines`); null when none are on record. */
  said?: string | null;
}

export function describeLink(c: LinkClaims, m: MonthRead): Described {
  const where = `${c.month}, client ${c.clientId}`;
  if (c.target.kind === "workpapers") {
    const papers = newest(m.workpapers);
    const questions = m.openQuestions ?? [];
    const held = new Set([...(m.held ?? []), ...questions.map((q) => q.account)]);
    const agrees = (w: Workpaper) => signable(w) && !w.signedBy && !held.has(w.account);
    const ready = papers.filter((w) => agrees(w) && (!m.linked || w.id in m.linked));
    const signed = papers.filter((w) => w.signedBy);
    const out = papers.filter((w) => !w.signedBy && !ready.includes(w));
    const drafted = m.proposals.filter((p) => p.clientId === c.clientId && p.month === c.month);
    const draftedLine = drafted.length ? `Entries drafted this month: ${drafted.length} (${drafted.map((p) => `${p.id} ${p.state}`).join(", ")}).` : "Entries drafted this month: none.";
    const asked = m.papers?.open ?? [];
    const questionLines = [...questions.map((q) => `Holding account ${q.account}, ${q.amount}: ${q.question}`), ...asked.map((q) => `About a paper (${q.id}): ${q.ask}${q.answered ? " Answered, and nothing is drafted from the answer yet." : ""}`)];
    const notes = [
      ...(m.notEmpty ?? []).map((a) => `Holding account ${a.account} is not empty (${a.balance}), with no line of this month to ask about: an amount left from an earlier month. Handed over as an open item.`),
      ...(m.papers?.closed ?? []),
      ...(m.holdingNotChecked ? [`${m.holdingNotChecked}. Their balances are not part of this signature.`] : []),
    ];
    return {
      clientId: c.clientId,
      title: `Sign the workpapers: ${where}`,
      lines: [
        ready.length === 1 ? "You sign 1 balance that agrees with its document:" : `You sign ${ready.length} balances that agree with their documents:`,
        ...ready.map(paperLine),
        ...(out.length ? ["Not part of this signature, handed over as they are:", ...out.map(paperLine)] : []),
        ...(questionLines.length ? ["Open questions, handed over with the month as open items:", ...questionLines] : []),
        ...notes,
        ...(signed.length ? [`Already signed: ${signed.map((w) => w.recon).join(", ")}.`] : []),
        saidLine(m.said),
        draftedLine,
      ],
      entries: [],
      signing: {
        toSign: ready.map((w) => row(w, m, null)),
        // A balance that is out but has nothing wrong in its workpaper is out because its holding account is held.
        handedOver: { balances: out.map((w) => row(w, m, agrees(w) ? LATER : (notSignable(w) ?? HELD))), questions: questionLines, notes },
        openItems: allToAnswer({
          open: handOverItems(out.map((w) => ({ recon: w.recon, account: w.account, difference: w.difference, status: w.status })), { questions, notEmpty: m.notEmpty ?? [] }),
          notPosted: drafted.filter((p) => p.state === "FAILED").map((p) => p.id),
          unanswered: drafted.filter((p) => p.state === "PENDING_APPROVAL").map((p) => p.id),
          ...(asked.length ? { papers: asked } : {}),
          ...(m.holdingNotChecked ? { holdingNotChecked: m.holdingNotChecked } : {}),
        }, m.accounts),
        alreadySigned: signed.map((w) => w.recon),
        said: saidText(m.said),
        drafted: draftedLine,
      },
    };
  }
  if (c.target.kind === "batch") {
    const all = m.proposals.filter((p) => p.lane === "batch" && p.state === "PENDING_APPROVAL" && p.clientId === c.clientId && p.month === c.month);
    // Exactly what the touch decides: the entries the link was made for, as they were then, that still wait.
    const waiting = m.linked ? all.filter((p) => m.linked![p.id] === p.payloadHash) : all;
    const later = all.length - waiting.length;
    const decided = m.linked ? m.proposals.filter((p) => p.id in m.linked! && p.state !== "PENDING_APPROVAL").length : 0;
    const apart = [
      ...(later ? [`${plural(later, "more entry", "more entries")} arrived after this link was made. ${later === 1 ? "It is" : "They are"} not part of this decision, and you are asked about ${later === 1 ? "it by itself" : "them separately"}.`] : []),
      ...(decided ? [`${plural(decided, "entry", "entries")} of this link ${decided === 1 ? "is decided already and is" : "are decided already and are"} not part of this decision.`] : []),
    ];
    return {
      clientId: c.clientId,
      title: `Approve the month's entries: ${where}`,
      lines: [`${plural(waiting.length, "entry waits", "entries wait")} in this batch:`, ...apart, ...waiting.flatMap((p) => [entryLine(p), ...reportedLine(p, m), ...lookAt(p, m)]), saidLine(m.said)],
      entries: waiting.map((p) => evidenced(p, m)),
      said: saidText(m.said),
    };
  }
  const id = c.target.proposalId;
  const p = m.proposals.find((x) => x.id === id && x.clientId === c.clientId && x.month === c.month);
  return {
    clientId: c.clientId,
    title: `One entry held back: ${where}`,
    lines: p ? [entryLine(p), ...reportedLine(p, m), ...lookAt(p, m), `Held back because: ${p.exceptionReasons.join(", ") || "not given"}.`] : [`Entry ${id} is not in this month's record. Do not approve; tell us.`],
    entries: p ? [evidenced(p, m)] : [],
  };
}

/** Approved earlier and never sent, or refused before it was sent: what a month that is carried on sends next (src/month/work.ts, postEntries). */
export const unsentEntries = (proposals: Proposal[]): EntryItem[] => proposals.filter((p) => p.state === "APPROVED").map(entryItem);

/** The same batch, seen as one entry of it (25 December 2026): what a reviewer reads before rejecting that entry alone. Null when it no longer waits. */
export function oneEntry<T extends { title: string; lines: string[]; entries?: EntryItem[] }>(d: T, id: string): (Omit<T, "said"> & { others: number }) | null {
  const e = d.entries?.find((x) => x.id === id);
  if (!e) return null;
  const { said: _said, ...rest } = d as T & { said?: unknown };
  return { ...rest, title: d.title.replace(/^[^:]*: /, "Reject one entry: "), lines: d.lines.filter((l) => l.startsWith(`${id}, `) || l.startsWith(`Entry ${id}. `)), entries: [e], others: d.entries!.length - 1 };
}

// Assumed by Claude:
// - The page lists the balances that are signable now; the link itself is bound to their hashes, so a list that
//   no longer matches the link is refused when the passkey is touched (the coordinator re-checks the hash).
// - The model's answer is shown as its own words, labelled unchecked, whole: never cut (the founder, 19 December 2026).
//   The page folds it away instead, so a long answer does not push the button down. Its length is bounded by the
//   model's own output limit, so no cap is set here.
// - A category last time is as the door found it when the entry was proposed; it is not worked out again on the page. An
//   account whose name is not in this month's trial balance is shown by its number alone.
// - Rejecting one entry shows only that entry, without the AI preparer's words about the whole batch.
// - Entries that arrived after the link are counted on the page and not listed, so nobody takes them for approved.
