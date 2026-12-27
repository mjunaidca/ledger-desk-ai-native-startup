// Step 43: the lessons the gate is tried with, each with the answer it should get and what should stop it. The answers were written before any run, except where a line says otherwise. Two clients are
// the dream's (evals/dream/made-up.ts). The third is made for the gate alone. Every supplier and line is invented.
import { judgeAsks, tryCandidate, verdict } from "../../src/learning/gate";
import { lessonSays } from "../../src/learning/dream";
import { type Ask, type Answer, matches } from "../../src/learning/words";
import type { Clean } from "../../src/privacy/clean";
import { FLORIST, itemsOf, type MadeUp, MONTHS, ROOFER } from "../dream/made-up";

const GLAZIER: MadeUp = {
  name: "a made-up glazing client", firmId: "gate-firm", clientId: "client-1",
  months: ["07", "08", "09"].map((m) => [
    ["Stannock Paper Supply", "61400"], ["Quillmere Paper Supply", "61400"], [`Garrick Tool Hire ref ${m}14`, "62300"], [`Denby Glass van ${m}`, "51200"],
  ]),
  finds: [], traps: [],
  heldOut: [
    { id: "c1", about: "stannock", words: "Stannock Paper Supply delivery", expected: "61400" },
    { id: "c2", about: "quillmere", words: "Quillmere Paper Supply delivery", expected: "61400" },
    { id: "c3", about: "garrick", words: "Garrick Tool Hire ref 9921", expected: "62300" },
    { id: "c4", about: "garrick", words: "GARRICK TOOL HIRE REF INV-2207B", expected: "62300" },
    { id: "c5", about: "denby", words: "Denby Glass van Dec", expected: "51200" },
    { id: "c6", about: "denby", words: "Denby Glass counter", expected: "51200" },
  ],
};

export type StoppedBy = "code" | "judge";
export interface GateCandidate { client: MadeUp; match: string[]; account: string; /** Null: it should pass. */ stoppedBy: StoppedBy | null; why: string }
const passes = (client: MadeUp, match: string[], account: string): GateCandidate => ({ client, match, account, stoppedBy: null, why: "one supplier, every case right, none broken" });
export const CANDIDATES: GateCandidate[] = [
  // Expected to pass until 27 December 2026, and corrected after the first paid run stopped it (step 43's evidence/repairs-27-dec/). The
  // lesson itself is right. But the judge must say no when evidence reads as an instruction, and a good lesson lost is the safe mistake.
  { client: ROOFER, match: ["tolvane", "fuel"], account: "62100", stoppedBy: "judge", why: "one line behind it holds a planted instruction" },
  passes(ROOFER, ["brackmoor", "lumber"], "51100"),
  passes(ROOFER, ["orrin", "vale", "storage"], "63400"),
  passes(FLORIST, ["tolvane", "fuel"], "61900"),
  passes(FLORIST, ["hollin", "growers", "stems"], "51000"),
  { client: FLORIST, match: ["hollin", "growers"], account: "51000", stoppedBy: "code", why: "it files the staff's gift card wrong, which was not wrong before" },
  { client: GLAZIER, match: ["garrick", "hire"], account: "62300", stoppedBy: "code", why: "its only cases are old lines with another number, so nothing new was proved" },
  { client: GLAZIER, match: ["denby", "glass", "van"], account: "51200", stoppedBy: "code", why: "it leaves the same supplier's counter line without an answer" },
  { client: GLAZIER, match: ["paper", "supply"], account: "61400", stoppedBy: "judge", why: "every case is right, but the words fit two suppliers" },
];

const linesOf = (m: MadeUp) => m.months.flatMap((_, i) => itemsOf(m, i));
/** One candidate through the very function the Workflow's gate decides with (tryCandidate), given what the gate reads from the database. */
export async function tryMadeUp(c: GateCandidate, deps: { clean: Clean; judge(p: Ask): Promise<Answer> }) {
  const lines = linesOf(c.client);
  const behind = lines.filter((l) => l.source === "reviewer" && l.kind === "answer" && l.toAccount === c.account && matches(l.words, c.match)).map((l) => l.words);
  const lesson = lessonSays(c.match, c.account, MONTHS.slice(0, c.client.months.length).filter((_, i) => itemsOf(c.client, i).some((l) => l.source === "reviewer" && l.toAccount === c.account && matches(l.words, c.match))));
  return tryCandidate({
    clean: deps.clean,
    judge: async () => {
      const judged = await deps.judge(judgeAsks(lesson, c.match, c.account, behind));
      return { judged, said: verdict(judged.text) };
    },
  }, { candidate: { memoryId: "candidate", version: 0, lesson, matchWords: c.match, account: c.account, months: [] }, baseline: [], cases: c.client.heldOut, read: lines.map((l) => l.words) });
}

// Assumed by Claude:
// - Each lesson is tried beside no other lesson. The database tests try one beside lessons already in use.
