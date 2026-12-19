// How the end of a month is said. The founder's decision of 18 December 2026 (the co-founder's suggestion they
// accepted; their expert to confirm): a month is never only "finished". It is "signed with N open items", where an
// open item is anything handed over undone: a balance not signed (it does not agree, has no document, or a question
// about its holding account is open), a question about a holding-account line with no balance of its own, an
// approved entry the books do not have, and an entry that arrived as the month was signed.

type Fact = { kind?: string; body: Record<string, unknown> };

/** The open items of the month's hand-over, from the case file's facts. Null when the month was not handed over. */
export function openItemsOf(facts: readonly Fact[]): number | null {
  // The last hand-over counts (the web page is built for an older JavaScript, so no findLast).
  const handOver = [...facts].reverse().find((f) => f.body.step === "hand-over")?.body;
  if (!handOver) return null;
  if (typeof handOver.openItems === "number") return handOver.openItems;
  // A hand-over written before the count was kept: counted from its own lists.
  return countOpen({ open: list(handOver.open), notPosted: list(handOver.notPosted), unanswered: list(handOver.unanswered) });
}
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/** True when the month's hand-over says a self-confirmed reviewer signed it (Step 24 (founder's decision, 18 December 2026): an owner who reviews too). */
export function selfSignedOf(facts: readonly Fact[]): boolean {
  return [...facts].reverse().find((f) => f.body.step === "hand-over")?.body.signedBySelfConfirmed === true;
}

/** The words for the month's end. A signature by a self-confirmed reviewer always says so. */
export const signedWith = (n: number | null, selfConfirmed = false): string => {
  const signed = selfConfirmed ? "signed by a self-confirmed reviewer" : "signed";
  return n === null ? `${signed} and handed over; its open items are in the handover` : `${signed} with ${n} open item${n === 1 ? "" : "s"}`;
};

/** A holding-account line a person has not yet said where it belongs, and the question about it. */
export interface OpenQuestion {
  lineId: string;
  date: string;
  account: string;
  amount: string;
  question: string;
}

/** The month's open questions, from findMisfiled's lines and questions, which come in the same order. */
export const openQuestionsOf = (found: { lines: Array<{ lineId: string; date: string; account: string; amount: string }>; questions: string[] }): OpenQuestion[] =>
  found.lines.map((l, i) => ({ lineId: l.lineId, date: l.date, account: l.account, amount: l.amount, question: found.questions[i] ?? "" }));

/** A balance handed over unsigned, as the hand-over records it. */
export interface UnsignedPaper {
  recon: string;
  account: string;
  difference: string;
  status: string;
}

/**
 * The hand-over's open list: each unsigned balance, with the questions and any amount left in it when it is a holding
 * account; then each holding account with no balance of its own that has an open question; then each one with an
 * amount left from an earlier month (Codex's second review, 18 December 2026).
 */
export function handOverItems(papers: UnsignedPaper[], check: { questions: OpenQuestion[]; notEmpty: Array<{ account: string; balance: string }> }): Array<Record<string, unknown>> {
  const asked = new Map<string, Array<Omit<OpenQuestion, "account">>>();
  for (const { account, ...q } of check.questions) asked.set(account, [...(asked.get(account) ?? []), q]);
  const left = new Map(check.notEmpty.map((a) => [a.account, a.balance]));
  const out: Array<Record<string, unknown>> = papers.map((w) => ({
    ...w,
    ...(asked.has(w.account) ? { questions: asked.get(w.account) } : {}),
    ...(left.has(w.account) ? { notEmpty: left.get(w.account) } : {}),
  }));
  const own = new Set(papers.map((w) => w.account));
  for (const [account, questions] of asked) if (!own.has(account)) out.push({ account, status: "question_open", questions });
  for (const [account, balance] of left) if (!own.has(account)) out.push({ account, status: "not_empty", balance });
  return out;
}

/** How many items a hand-over leaves open. Holding accounts that could not be checked count as one. */
export const countOpen = (h: { open: unknown[]; notPosted: unknown[]; unanswered: unknown[]; holdingNotChecked?: string }): number =>
  h.open.length + h.notPosted.length + h.unanswered.length + (h.holdingNotChecked ? 1 : 0);

// Assumed by Claude:
// - The count takes in every kind of item the hand-over already listed as undone, not only the new question items, so
//   that "0 open items" is never said of a month that left an entry or a balance behind.
// - A month handed over before 18 December 2026 has no count of its own; its lists are counted instead.
