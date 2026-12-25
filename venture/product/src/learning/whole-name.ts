// Step 44: the AI is asked for a supplier's whole name when its words are ordinary, and sometimes gives one word all the same.
// One ordinary word fits other suppliers too. So when it gives one word, the rest of the name is read off the supplier's own lines:
// the words right beside it that stand in the same place on every line. That fits fewer other suppliers, and one kind of line more:
// "Lumb Supply" fits "lumber supply", because "supply" stands there in full, and does not fit "lumber" alone. So the whole name is
// weighed against the client's past lines again, and tried on the test cases, like any other lesson (dream.ts, gate.ts).
import { cutShort } from "../typed-tools/cut-short";
import { wordsOf } from "./words";

/** More than this is a line's description and not a name. */
const NAME_MOST = 3;
/** What a bank or a card adds around a name. A name ends where one of these begins. */
const AROUND = new Set(["ach", "auth", "card", "charge", "checkcard", "credit", "debit", "deposit", "inst", "invoice", "online", "order", "payment", "paypal", "pos", "purchase", "recurring", "ref", "transfer", "tst", "visa", "mastercard", "withdrawal", "xfer"]);
const partOfAName = (w: string) => /^[a-z]{3,}$/.test(w) && !AROUND.has(w);

/** The words of the name in the order the lines have them, or the one word when the lines share no more. */
export function wholeName(lines: readonly string[], word: string): string[] {
  const split = lines.map(wordsOf);
  const at = split.map((l) => { const full = l.indexOf(word); return full >= 0 ? full : l.findIndex((w) => cutShort(w, word)); });
  const name = [word];
  if (!split.length || at.some((i) => i < 0) || !partOfAName(word)) return name;
  /** The word this many places from the given one, when every line has it there: its longest form. */
  const shared = (away: number): string | undefined => {
    const there = split.map((l, i) => l[at[i]! + away]);
    const longest = there.reduce((a, b) => ((b ?? "").length > (a ?? "").length ? b : a), there[0]);
    return longest && partOfAName(longest) && there.every((w) => w && (w === longest || cutShort(w, longest))) ? longest : undefined;
  };
  for (let k = 1; name.length < NAME_MOST; k += 1) { const w = shared(k); if (!w) break; name.push(w); }
  for (let k = -1; name.length < NAME_MOST; k -= 1) { const w = shared(k); if (!w) break; name.unshift(w); }
  return name;
}

// Assumed by Claude:
// - Three words, and the list of payment words, are Claude's picks from made-up lines. A payment word that isn't on the list, or a town that is on every line, can join a name. The lesson then says nothing on a later line without that word.
