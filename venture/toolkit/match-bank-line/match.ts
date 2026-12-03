// Match one bank line to the transaction(s) already recorded for it, or say there is no match.
// Written by Claude to pass match.test.ts and follow SPEC.md. It reads only; it changes nothing.

export type BankLine = {
  id: string;
  date: string; // YYYY-MM-DD
  amountCents: number; // signed whole cents: money out is negative
  currency: string;
  reference?: string;
};

export type RecordedTransaction = BankLine & { alreadyMatched: boolean };

export type MatchNote = "closest_date" | "split" | "reference_differs" | "ambiguous" | "invalid_date";

export type MatchResult =
  | { status: "matched"; transactionIds: string[]; note?: MatchNote }
  | { status: "no_match"; note?: MatchNote; candidateIds?: string[] };

const MAX_DAYS_APART = 3;
const MS_PER_DAY = 86_400_000;

// Rule 8: a real calendar day in YYYY-MM-DD form. Date.parse alone accepts 2026-02-30 and rolls it to 2 March.
function isRealDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

function daysApart(a: string, b: string): number {
  return Math.abs(Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) / MS_PER_DAY;
}

export function matchBankLine(line: BankLine, recorded: RecordedTransaction[], businessCurrency: string): MatchResult {
  // Rule 1: a bank line in another currency is no match.
  if (line.currency !== businessCurrency) return { status: "no_match" };
  // Rule 8: an impossible bank date never matches.
  if (!isRealDate(line.date)) return { status: "no_match", note: "invalid_date" };

  // Rules 1, 3 and 4: same currency, within 3 days, not already matched.
  const eligible = recorded.filter(
    (t) =>
      !t.alreadyMatched && t.currency === line.currency && isRealDate(t.date) && daysApart(t.date, line.date) <= MAX_DAYS_APART,
  );
  // Rule 5: both references present and different means a different payment.
  const referenceDiffers = (t: RecordedTransaction) =>
    line.reference !== undefined && t.reference !== undefined && t.reference !== line.reference;

  // Rule 2: exact amount, sign included.
  const sameAmount = eligible.filter((t) => t.amountCents === line.amountCents);
  const singles = sameAmount.filter((t) => !referenceDiffers(t));

  if (singles.length === 1) return { status: "matched", transactionIds: [singles[0]!.id] };

  // Rule 6: closest date wins; a tie is ambiguous.
  if (singles.length > 1) {
    const distance = (t: RecordedTransaction) => daysApart(t.date, line.date);
    const best = Math.min(...singles.map(distance));
    const closest = singles.filter((t) => distance(t) === best);
    if (closest.length === 1) return { status: "matched", transactionIds: [closest[0]!.id], note: "closest_date" };
    return { status: "no_match", note: "ambiguous", candidateIds: closest.map((t) => t.id) };
  }

  // Rule 7: no single transaction fits (a different reference doesn't fit), so try a split:
  // two or more parts adding up exactly.
  const parts = eligible.filter(
    (t) => !referenceDiffers(t) && t.amountCents !== 0 && Math.sign(t.amountCents) === Math.sign(line.amountCents),
  );
  const splits: RecordedTransaction[][] = [];
  const search = (start: number, chosen: RecordedTransaction[], sum: number) => {
    if (chosen.length >= 2 && sum === line.amountCents) splits.push([...chosen]);
    for (let i = start; i < parts.length; i++) {
      const t = parts[i]!;
      chosen.push(t);
      search(i + 1, chosen, sum + t.amountCents);
      chosen.pop();
    }
  };
  search(0, [], 0);

  if (splits.length === 1) return { status: "matched", transactionIds: splits[0]!.map((t) => t.id), note: "split" };
  if (splits.length > 1) {
    const ids = [...new Set(splits.flat().map((t) => t.id))];
    return { status: "no_match", note: "ambiguous", candidateIds: ids };
  }

  // Rule 5: no split either, and the only exact matches had a different reference.
  if (sameAmount.length > 0) {
    return { status: "no_match", note: "reference_differs", candidateIds: sameAmount.map((t) => t.id) };
  }

  return { status: "no_match" };
}
