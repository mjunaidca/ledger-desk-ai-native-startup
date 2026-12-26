// The rulebook's match test (A2.3, step 1): is there already an entry for this event? Same amount and same party
// within the client's window (setting S22, 5 calendar days unless the firm sets another). The test on a check,
// invoice or bill number comes first in the rulebook and is not built: no entry carries such a number yet.
import { fromCents, sumCents, toCents } from "./money";
import { AdapterError, type EntryInput, type LedgerLine, type PossibleDuplicate, type Proposal, type ProposalState, type UnlessRecorded } from "./types";

/** The rulebook's test, as the door's decisions cite it. */
export const MATCH_TEST = "A2.3";
/** Setting S22 of the client settings register, where the firm has set nothing. */
export const DEFAULT_MATCH_WINDOW_DAYS = 5;
const DAY_MS = 24 * 60 * 60 * 1000;
const size = (cents: bigint) => (cents < 0n ? -cents : cents);

export const party = (name: string | undefined) => (name ?? "").trim().replace(/\s+/g, " ").toLowerCase();
const day = (date: string) => Date.parse(`${date}T00:00:00Z`);
/** What the entry is for in all: its debits. One bill split over several accounts still has one total. */
const total = (entry: EntryInput) => sumCents(entry.lines.map((l) => l.amount).filter((a) => toCents(a) > 0n));

/** Every month the window touches, the entry's own first. A long window has months between its two ends. */
export function monthsToRead(entry: EntryInput, windowDays: number): string[] {
  const at = (days: number) => new Date(day(entry.date) + days * DAY_MS).toISOString().slice(0, 7);
  const months = [entry.month];
  for (let month = at(-windowDays); month <= at(windowDays); month = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 1)).toISOString().slice(0, 7)) months.push(month);
  return [...new Set(months)];
}

/** An entry in one of these states is in the books, or may still get there. */
export const LIVE: ReadonlySet<ProposalState> = new Set(["PENDING_APPROVAL", "APPROVED", "EXECUTING", "OUTCOME_UNKNOWN", "COMMITTED", "HANDED_OVER"]);

function sameEvent(entry: EntryInput, windowDays: number) {
  const [who, sum, on] = [party(entry.vendor), total(entry), day(entry.date)];
  return (other: { vendor?: string | undefined; date: string }, amount: bigint) => who !== "" && party(other.vendor) === who && size(amount) === sum && Math.abs(day(other.date) - on) <= windowDays * DAY_MS;
}

/** Lines of the books that look like the same event, one for each entry they belong to. */
export function matchesInBooks(entry: EntryInput, lines: LedgerLine[], windowDays: number): PossibleDuplicate[] {
  const same = sameEvent(entry, windowDays);
  const found = new Map<string, PossibleDuplicate>();
  for (const l of lines) {
    const ref = l.entryId ?? l.id;
    if (!found.has(ref) && same(l, toCents(l.amount))) found.set(ref, { where: "books", ref, date: l.date, amount: l.amount.replace(/^-/, ""), memo: l.memo });
  }
  return [...found.values()];
}

/** The same test, for an adapter to run in the step that writes: it refuses when the lines show the cost already. */
export function refuseIfRecorded(entry: EntryInput, lines: LedgerLine[], unless: UnlessRecorded): void {
  const found = matchesInBooks(entry, lines, unless.windowDays).filter((d) => !unless.known.includes(d.ref));
  if (found.length) throw new AdapterError("SAME_COST", `The books already show what looks like the same cost (${found.map((d) => d.ref).join(", ")}).`);
}

/** Our own entries that look like the same event and are in the books or may still get there. */
export function matchesWaiting(entry: EntryInput, proposals: Proposal[], windowDays: number): PossibleDuplicate[] {
  const same = sameEvent(entry, windowDays);
  return proposals
    .filter((p) => LIVE.has(p.state) && same(p.entry, total(p.entry)))
    .map((p) => ({ where: "waiting", ref: p.id, date: p.entry.date, amount: fromCents(total(p.entry)), memo: p.entry.memo }));
}

/** One plain sentence for the reviewer. */
export const describeDuplicates = (found: PossibleDuplicate[]): string =>
  `This may already be recorded: ${found.map((d) => `${d.date}, "${d.memo}" (${d.where === "books" ? "in the books" : `our own entry ${d.ref}`})`).join("; ")}. Approve it only if it is another cost.`;
