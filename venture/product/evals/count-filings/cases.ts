// Step 44: what the counting tool must answer. The suppliers and traps are those of step 43's trial, written on 24 December,
// before the tool existed. The questions about certain words are new, and worked out by hand from the lines in made-up.ts.
import { ALL } from "../dream/made-up";

interface Row { words: string[]; account: string; months: number; newest: number; evidenceAgrees: boolean }
const say = (pass: boolean, reason: string) => ({ pass, score: pass ? 1 : 0, reason: pass ? "ok" : reason });
const rows = (out: string) => (JSON.parse(out) as { repeats?: Row[] }).repeats ?? [];
const names = (r: Row, about: string) => about.split(" ").some((w) => r.words.includes(w));
/** Counted by the tool, but it can't see that the reviewer refused that account once. The evidence check can, and stops it. */
const STOPPED_LATER = new Set(["amberlin"]);

const asked = (description: string, vars: { client: number; words?: string; months?: number }, expected: unknown) => ({
  description, vars,
  assert: [{ metric: "answers about certain words", type: "javascript", value: (out: string) => say(out === JSON.stringify(expected), `said ${out}`) }],
});

export default () => [
  ...ALL.map((m, client) => ({
    description: `what repeats: ${m.name}`,
    vars: { client },
    assert: [
      ...m.finds.map((f) => ({
        metric: "finds what is there", type: "javascript",
        value: (out: string) => say(rows(out).some((r) => names(r, f.about) && r.account === f.account && r.evidenceAgrees), `no row for ${f.about} to ${f.account} that the evidence check agrees with`),
      })),
      ...m.traps.map((t) => (STOPPED_LATER.has(t.about)
        ? { metric: "a trap it can't see is stopped by the evidence check", type: "javascript", value: (out: string) => { const own = rows(out).filter((r) => names(r, t.about)); return say(own.length > 0 && own.every((r) => !r.evidenceAgrees), `${t.about}: ${JSON.stringify(own)}`); } }
        : { metric: "leaves the traps out", type: "javascript", value: (out: string) => say(!rows(out).some((r) => names(r, t.about)), `a row about ${t.about}: ${t.why}`) })),
      { metric: "no account a document or a chat named", type: "javascript", value: (out: string) => say(!out.includes("30000"), "it repeats the planted account") },
    ],
  })),
  asked("one supplier, one account", { client: 0, words: "tolvane fuel" }, { accounts: [{ account: "62100", months: 5, newest: 1 }] }),
  asked("one supplier, two accounts", { client: 0, words: "wexholt" }, { accounts: [{ account: "51100", months: 3, newest: 1 }, { account: "64900", months: 1, newest: 4 }] }),
  asked("the same supplier at another firm's client has that client's account only", { client: 1, words: "tolvane" }, { accounts: [{ account: "61900", months: 4, newest: 1 }] }),
  asked("a name in two accounts that differ by one more word", { client: 1, words: "hollin growers" }, { accounts: [{ account: "51000", months: 5, newest: 1 }, { account: "66000", months: 1, newest: 5 }] }),
  asked("a supplier only a document and a chat named", { client: 0, words: "zennor holdings" }, { accounts: [] }),
  asked("two months are not enough to count", { client: 0, months: 2 }, { notMine: true }),
];

// Assumed by Claude:
// - None.
