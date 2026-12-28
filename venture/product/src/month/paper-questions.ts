// The worker's questions about papers, read once for the list of what needs a person, the signing page and the month's own
// check before a signature. Until 28 December 2026 only the list had them: a month could be signed while the question about a
// torn receipt had no answer (found by step 25's five whole months). A paper that waits is a cost nobody has booked.
import { markOf, type OpenItem } from "../approval/outcomes";
import type { DoorStore, SavedQuestion } from "../dsor/store";
import { countOpen, itemsToAnswer } from "./end-state";

/** A question about a paper that is still open, as the reviewer answers for it before they sign. */
export interface PaperQuestion {
  id: string;
  ask: string;
  /** A person has answered, and nothing was drafted from the answer yet. */
  answered: boolean;
}

type LeftOpen = Parameters<typeof itemsToAnswer>[0] & { papers?: PaperQuestion[] };

/** Everything a reviewer answers for before they sign: the month's own open items, then its questions about papers. */
export const allToAnswer = (h: LeftOpen, names?: Record<string, string>): OpenItem[] => [
  ...itemsToAnswer(h, names),
  ...(h.papers ?? []).map((q) => ({ key: q.id, what: `Question ${q.id} about a paper: ${q.ask} ${q.answered ? "It was answered, and nothing is drafted from the answer yet" : "It has no answer, and nothing is booked from the paper"}`, mark: markOf(JSON.stringify(q)) })),
];
/** How many items the hand-over leaves open, its questions about papers too. */
export const countAll = (h: LeftOpen): number => countOpen(h) + (h.papers?.length ?? 0);

/** For each document, its newest question, unless an entry was drafted from it or it was closed with nothing to book. */
export function openQuestions(questions: SavedQuestion[], used: ReadonlySet<string>): SavedQuestion[] {
  const newest = new Map(questions.map((q) => [q.sha256, q]));
  return [...newest.values()].filter((q) => !used.has(q.sha256) && !q.answer?.nothingToBook);
}

/** What our worker closed by itself, because the paper is already in the books: said to the reviewer, never asked. */
export const closedByWorker = (questions: SavedQuestion[], used: ReadonlySet<string>): SavedQuestion[] =>
  [...new Map(questions.map((q) => [q.sha256, q])).values()].filter((q) => q.answer?.nothingToBook && q.answer.by === q.askedBy && !used.has(q.sha256));

/** The month's papers for its signature. A failure to read throws: no month is signed on a list that could not be read. */
export async function papersFor(store: Pick<DoorStore, "questionsFor" | "documentsFor">, on: { firmId: string; clientId: string; month: string }): Promise<{ open: PaperQuestion[]; closed: string[] }> {
  const [questions, documents] = [await store.questionsFor(on.firmId, on.clientId, on.month), await store.documentsFor(on.firmId, on.clientId)];
  const used = new Set(documents.filter((d) => d.usedBy).map((d) => d.sha256));
  return {
    open: openQuestions(questions, used).map((q) => ({ id: q.id, ask: q.ask, answered: Boolean(q.answer) })),
    closed: closedByWorker(questions, used).map((q) => q.ask),
  };
}

// Assumed by Claude:
// - A question about a paper holds the signature as every other open item does: the reviewer writes what happens to it, and
//   then they can sign. So no month is stuck, one that already waits for its signature included.
// - An answer nobody has drafted from is open too, because its cost is not in the books.
