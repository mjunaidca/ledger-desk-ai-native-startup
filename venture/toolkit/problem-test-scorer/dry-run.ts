// Dry run of the two question lists, with made-up people. Written by Claude on 10 December 2026; widened the same day,
// after Codex's eighth review of step 9 and fourth review of step 11, again tests first (dry-run.test.ts).
//
// It reads the made-up conversations in step-11-plan-customer-discovery/evidence/dry-run-2026-12-10/cases.json and
//   1. checks that every question asked is word for word in the live list (interview-guide.md, section 7),
//   2. checks that each conversation asks in the order that section gives and takes the branches it gives,
//   3. reads a record out of each conversation (derive.ts) and checks it is the record the case file holds,
//   4. scores each record with score.ts, and compares the result with what the case file expects,
//   5. with --time, on a Mac, measures how long each part takes to say (the `say` and `afinfo` tools),
//   6. prints a report with the conversations, the records, where each part of a record comes from, and the scores.
//
// Nothing here is an interview or evidence about a customer. Run: npm run dry-run            (prints the report)
//                                                                npm run dry-run -- --time  (measures first; macOS only)

import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  type Block,
  type OwnerByHand,
  type PracticeByHand,
  type Reading,
  count,
  deriveOwner,
  derivePractice,
  pairs,
  QUESTIONS,
  yes,
} from "./derive.ts";
import {
  type Owner,
  type Practice,
  gapStatus,
  handOverSign,
  monthStatus,
  ownerInWho,
  ownerO1,
  ownerO2,
  ownersBeside,
  practiceInGroup,
  practiceP1,
  practiceP4,
  practiceP5,
  practicesBeside,
  scoreO1,
  scoreP1,
} from "./score.ts";

export type { Block, Turn } from "./derive.ts";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..", "..");
export const DRY_RUN_DIR = join(repo, "step-11-plan-customer-discovery", "evidence", "dry-run-2026-12-10");
const GUIDE = join(repo, "venture", "docs", "discovery", "interview-guide.md");
const CONSENT = join(repo, "venture", "docs", "discovery", "consent.md");

interface CaseBase {
  id: string;
  case: "ordinary" | "missing" | "mixed" | "no gap" | "outside the group";
  sketch: string;
  fromList: string;
  blocks: Block[];
}
export interface OwnerCase extends CaseBase {
  kind: "owner";
  /** What the tracker row holds for the firm; not asked on the call. */
  tracker: { trade: Owner["trade"]; state: string };
  /** The parts of the record a program can't read from the answers. */
  byHand: OwnerByHand;
  record: Owner;
  expect: { inWho: boolean; O1: string; gaps: string[]; O2: string; O5: boolean };
}
export interface PracticeCase extends CaseBase {
  kind: "practice";
  tracker: { inUS: boolean };
  byHand: PracticeByHand;
  record: Practice;
  expect: { inGroup: boolean; P1: string; months: string[]; P4: string; P5: string };
}
export type Person = OwnerCase | PracticeCase;
export interface Cases {
  label: string;
  people: Person[];
  order: string;
}

export function loadCases(): Cases {
  return JSON.parse(readFileSync(join(DRY_RUN_DIR, "cases.json"), "utf8")) as Cases;
}

/** The two live lists: section 7 of the guide, from its heading to the table of which question feeds which test. */
export function liveLists(): { owners: string; practices: string } {
  const guide = readFileSync(GUIDE, "utf8");
  const start = guide.indexOf("## 7. The two lists I ask from since 10 December 2026");
  const owners = guide.indexOf("### Owners (must-ask", start);
  const practices = guide.indexOf("### Practices (must-ask", owners);
  const end = guide.indexOf("### Which question feeds which test", practices);
  if (start < 0 || owners < 0 || practices < 0 || end < 0) throw new Error("section 7 of the interview guide was not found");
  return { owners: guide.slice(owners, practices), practices: guide.slice(practices, end) };
}

/**
 * The consent script in consent.md, as it is said to an owner or to a practice: the quoted lines under "On a call: the
 * script", and nothing else. "[my first name]" stays a placeholder. While no call is recorded, that script ends on the
 * question about notes; consent.md says so under the script, and a test checks it.
 */
export function consentScript(kind: Person["kind"]): string {
  const text = readFileSync(CONSENT, "utf8");
  const from = text.indexOf("## On a call: the script");
  const to = text.indexOf("## In writing", from);
  if (from < 0 || to < 0) throw new Error("the call script in consent.md was not found");
  return text
    .slice(from, to)
    .split("\n")
    .filter((l) => l.startsWith(">"))
    .map((l) => l.replace(/^>\s?/, ""))
    .join(" ")
    .replace(/\s\*\(Changed[^)]*\)\*/g, "")
    .replace(/\*\*/g, "")
    .replace("[owners like you / practices like yours]", kind === "owner" ? "owners like you" : "practices like yours")
    .replace(/\s+/g, " ")
    .trim();
}

export const questionsOf = (p: Person): string[] => p.blocks.flatMap((b) => b.turns.filter((t) => t[0] === "me").map((t) => t[1]));

/** How many questions in one part need an answer: the ones asked, and the script's own "Is it OK if I take notes?". */
export const questionsIn = (b: Block): number => b.turns.filter((t) => t[0] === "me").length + (b.script ? 1 : 0);

/** Every question in a live list: the quoted lines that end in a question mark, and the "Tell me about" and "Think of" prompts. */
const questionsInList = (list: string): string[] => [
  ...new Set([...list.matchAll(/"([^"]+)"/g)].map((m) => m[1] ?? "").filter((q) => /\?$/.test(q) || /^(Tell me|Think of)/.test(q))),
];

/** Questions in each live list that none of the made-up conversations asks. The dry run says nothing about these. */
export function questionsNeverAsked(cases: Cases): { owners: string[]; practices: string[]; inOwners: number; inPractices: number } {
  const lists = liveLists();
  const asked = (kind: Person["kind"]) => new Set(cases.people.filter((p) => p.kind === kind).flatMap(questionsOf));
  const o = questionsInList(lists.owners);
  const p = questionsInList(lists.practices);
  return {
    owners: o.filter((q) => !asked("owner").has(q)),
    practices: p.filter((q) => !asked("practice").has(q)),
    inOwners: o.length,
    inPractices: p.length,
  };
}

/** Questions asked in the dry run that are not, word for word and inside double quotes, in that person's live list. */
export function questionsNotInGuide(cases: Cases): { id: string; question: string }[] {
  const lists = liveLists();
  const missing: { id: string; question: string }[] = [];
  for (const p of cases.people) {
    const list = p.kind === "owner" ? lists.owners : lists.practices;
    for (const question of questionsOf(p)) if (!list.includes(`"${question}"`)) missing.push({ id: p.id, question });
  }
  return missing;
}

// ---------------------------------------------------------------- order and branches

/**
 * The order the live guide gives for every call, read out of its own sentence ("The order on every call ...: the
 * consent lines, then questions 1, 2, 3, B and 4, then A, C and D."). The practices' branch comes back as "5 or 6".
 */
export function askingOrder(kind: Person["kind"]): string[] {
  const list = kind === "owner" ? liveLists().owners : liveLists().practices;
  const at = list.indexOf("**The order on every call");
  const colon = list.indexOf(":** ", at);
  const stop = list.indexOf(". ", colon);
  if (at < 0 || colon < 0 || stop < 0) throw new Error("the order line was not found in the guide");
  const sentence = list.slice(colon + 4, stop);
  return [...sentence.matchAll(/consent lines|first minute|question 5 or 6|\b[1-9]\b|\b[A-G]\b/g)].map((m) =>
    m[0] === "consent lines" ? "consent" : m[0] === "question 5 or 6" ? "5 or 6" : m[0],
  );
}

/** Whether the answers say someone outside the US did the work, which decides the practices' branch. */
const sentOutside = (p: PracticeCase): boolean => derivePractice(p).record.workSentOutsideUS === true;

/** The parts one person should be asked, in order: the guide's order, with the practices' branch taken. */
function partsFor(p: Person): string[] {
  const order = askingOrder(p.kind);
  if (p.kind === "owner") return [...order, "close"];
  const outside = sentOutside(p);
  // F is asked only where no one outside the US did the work; then the branch is question 6, otherwise question 5.
  return [...order.filter((q) => !(outside && q === "F")).map((q) => (q === "5 or 6" ? (outside ? "5" : "6") : q)), "close"];
}

/** Conversations that leave the order the guide gives. */
export function orderProblems(cases: Cases): string[] {
  const out: string[] = [];
  for (const p of cases.people) {
    const asked = p.blocks.map((b) => b.q);
    const wanted = partsFor(p);
    if (asked.join(", ") !== wanted.join(", ")) out.push(`${p.id}: asked ${asked.join(", ")}; the guide gives ${wanted.join(", ")}`);
  }
  return out;
}

/** The part asked first on every call: the consent script, the screen and every question that feeds a test, up to the end of the practices' branch. */
export const FIRST_PART: Record<Person["kind"], string[]> = {
  owner: ["consent", "1", "2", "3", "B", "4"],
  practice: ["consent", "first minute", "1", "2", "3", "G", "F", "5", "6"],
};

/** Places where a conversation asks a follow-up the guide doesn't give for that answer, or leaves one out that it does. */
export function branchProblems(cases: Cases): string[] {
  const out: string[] = [];
  for (const p of cases.people) {
    const bad = (text: string) => out.push(`${p.id}: ${text}`);
    const part = (q: string) => {
      const b = p.blocks.find((x) => x.q === q);
      return b ? pairs(b) : null;
    };
    const asks = (qa: ReturnType<typeof pairs> | null, question: string) => (qa ?? []).some((x) => x.question === question);

    for (const b of p.blocks) {
      b.turns.forEach((t, i) => {
        const before = b.turns[i - 1];
        if (t[0] === "me" && b.turns[i + 1]?.[0] !== "them") bad(`"${t[1]}" in ${b.q} has no answer straight after it`);
        if (t[0] === "them" && before?.[0] !== "me" && !(b.script && i === 0)) bad(`an answer in ${b.q} follows no question`);
      });
    }

    if (p.kind === "owner") {
      const Q = QUESTIONS.owner;
      const three = part("3");
      const B = part("B");
      const four = part("4");
      if (!three || three[0]?.question !== Q.paidLate) bad("question 3 does not open with its question");
      else if (yes(three[0].answer) === false && three.length > 1) bad("question 3 goes on after a no");
      if (!B || B[0]?.question !== Q.howManyTimes) bad("B's first question is not asked, and it is asked whatever the answer to question 3");
      else {
        if (count(B[0].answer) === 0 && B.length > 1) bad("B goes on after 'none'");
        const starts = B.flatMap((x, i) => (x.question === Q.whichMonth ? [i] : []));
        starts.forEach((s, g) => {
          const mine = B.slice(s, starts[g + 1] ?? B.length);
          const finished = p.byHand.causes[g] === "finished job not yet paid";
          const both = asks(mine, Q.interestOrFees) && asks(mine, Q.lostDiscount);
          if (finished && !both) bad(`gap ${g + 1} is from an unpaid finished job, and the two cost questions are not both asked`);
          if (!finished && mine.length > 2) bad(`gap ${g + 1} has another cause, and its size or cost is asked for`);
        });
      }
      if (!four || four[0]?.question !== Q.shortWeek) bad("question 4 does not open with its question");
      else {
        if (yes(four[0].answer) === false && four.length > 1) bad("question 4 goes on after a no");
        const unpaid = four.find((x) => x.question === Q.anyUnpaid);
        if (unpaid && yes(unpaid.answer) === false && (asks(four, Q.whenDue) || asks(four, Q.whereRecorded) || asks(four, Q.fromWhatDate))) {
          bad("question 4 asks about unpaid invoices after hearing there were none");
        }
        if (unpaid && yes(unpaid.answer) === true && !(asks(four, Q.whenDue) && asks(four, Q.whereRecorded) && asks(four, Q.fromWhatDate))) {
          bad("question 4 hears of unpaid invoices and does not ask when they were due, where they were recorded and since when");
        }
      }
    } else {
      const Q = QUESTIONS.practice;
      const two = part("2");
      const G = part("G");
      const F = part("F");
      const six = part("6");
      const five = part("5");
      const outside = sentOutside(p);
      if (outside && (!five || F || six)) bad("someone outside the US did the work, so the branch is question 5, and neither F nor question 6 is asked");
      if (!outside && (five || !F || !six)) bad("no one outside the US did the work, so F and question 6 are asked, and question 5 is not");
      if (!two || two[0]?.question !== Q.anyoneOutside) bad("question 2 does not open with its question");
      else {
        if (yes(two[0].answer) === false && two.length > 1) bad("question 2 goes on after a no");
        const whole = p.byHand.wholeBooks === true;
        if (whole && !(asks(two, Q.contractorClient) && asks(two, Q.didYouPay))) bad("a whole close was done for them, and the two follow-ups are not both asked");
        if (!whole && (asks(two, Q.contractorClient) || asks(two, Q.didYouPay))) bad("no whole close was done for them, and its follow-ups are asked");
      }
      const starts = (G ?? []).flatMap((x, i) => (x.question === Q.whenStarted ? [i] : []));
      starts.forEach((s, t) => {
        const mine = (G ?? []).slice(s, starts[t + 1] ?? (G ?? []).length);
        const before = asks(mine, Q.lateBefore);
        if (before !== asks(mine, Q.turnedAwayBefore)) bad(`tool ${t + 1}: only one of the two before-and-since pairs is asked`);
        if (before && mine.filter((x) => x.question === Q.andSince).length !== 2) bad(`tool ${t + 1}: "And since?" is not asked after each "before"`);
        if (!before && mine.length > 1) bad(`tool ${t + 1}: always used, and more is asked about it`);
      });
      if (F) {
        const away = F.find((x) => x.question === Q.turnedAway);
        if (!away) bad("F does not ask whether a new client was turned away");
        else if (yes(away.answer) === false && (asks(F, Q.reason) || asks(F, Q.fee))) bad("F asks for a reason or a fee after hearing nobody was turned away");
        if (F.filter((x) => x.question === Q.finishedAfter).length !== 3 || F.filter((x) => x.question === Q.stillOpen).length !== 3) {
          bad("F does not ask, for each of the 3 months, how many were finished after their date and whether any is still not finished");
        }
      }
      if (six) {
        const looked = six.find((x) => x.question === Q.everLooked);
        if (looked && yes(looked.answer) === false && asks(six, Q.whatDecided)) bad("question 6 asks what decided it of a practice that never looked");
        if (looked && yes(looked.answer) === true && !asks(six, Q.whatDecided)) bad("question 6 does not ask a practice that looked what decided it");
        if (!asks(six, Q.everStopped)) bad("question 6 does not ask about a bar, and it is asked whatever they answered");
        const stopped = six.find((x) => x.question === Q.everStopped);
        const named = stopped !== undefined && yes(stopped.answer) !== false;
        const followUps = [Q.whichOne, Q.whatItSaid, Q.stillInForce, Q.whichClients];
        if (named && !followUps.every((q) => asks(six, q))) bad("question 6 hears of a bar and does not ask all four follow-ups");
        if (!named && followUps.some((q) => asks(six, q))) bad("question 6 asks about a bar after hearing there is none");
      }
      const turnAwayIn4 = "In the last 3 months, did you turn away a client or put one off?";
      if (asks(part("4"), turnAwayIn4) === (F !== null)) bad("question 4's turn-away follow-up is asked only where F was not");
    }
  }
  return out;
}

// ---------------------------------------------------------------- records

/** JSON with every object's keys in order, so two records can be compared part by part whatever order they were written in. */
function canon(x: unknown): string {
  if (Array.isArray(x)) return `[${x.map(canon).join(",")}]`;
  if (x !== null && typeof x === "object") {
    const o = x as Record<string, unknown>;
    return `{${Object.keys(o)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canon(o[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(x) ?? "null";
}

export function readRecord(p: Person): { record: Owner | Practice; readings: Reading[]; problems: string[] } {
  return p.kind === "owner" ? deriveOwner(p) : derivePractice(p);
}

/** Where the record the case file holds is not the record read out of that person's answers, and anything the reading tripped on. */
export function recordProblems(cases: Cases): string[] {
  const out: string[] = [];
  for (const p of cases.people) {
    const d = readRecord(p);
    out.push(...d.problems);
    const read = d.record as unknown as Record<string, unknown>;
    const held = p.record as unknown as Record<string, unknown>;
    for (const key of new Set([...Object.keys(read), ...Object.keys(held)])) {
      if (canon(read[key]) !== canon(held[key])) out.push(`${p.id}: ${key} is ${canon(read[key])} by the answers, and ${canon(held[key])} in the case file`);
    }
  }
  return out;
}

export function scoreOwner(o: Owner) {
  return { inWho: ownerInWho(o), gaps: (o.gaps ?? []).map(gapStatus), O1: ownerO1(o), O2: ownerO2(o), O5: o.paidForBooks };
}
export function scorePractice(p: Practice) {
  const months = p.months ? p.months.map(monthStatus) : [];
  return { inGroup: practiceInGroup(p), months, P1: practiceP1(p), P4: practiceP4(p), P5: practiceP5(p) };
}

/** What each case scores to, beside what the case file says it should. */
export function mismatches(cases: Cases): string[] {
  const out: string[] = [];
  const cmp = (id: string, what: string, got: unknown, want: unknown) => {
    if (JSON.stringify(got) !== JSON.stringify(want)) out.push(`${id} ${what}: scored ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`);
  };
  for (const p of cases.people) {
    if (p.kind === "owner") {
      const s = scoreOwner(p.record);
      cmp(p.id, "in the who", s.inWho, p.expect.inWho);
      cmp(p.id, "gaps", s.gaps, p.expect.gaps);
      cmp(p.id, "O1", s.O1, p.expect.O1);
      cmp(p.id, "O2", s.O2, p.expect.O2);
      cmp(p.id, "O5", s.O5, p.expect.O5);
    } else {
      const s = scorePractice(p.record);
      cmp(p.id, "in the group", s.inGroup, p.expect.inGroup);
      cmp(p.id, "months", s.months, p.expect.months);
      cmp(p.id, "P1", s.P1, p.expect.P1);
      cmp(p.id, "P4", s.P4, p.expect.P4);
      cmp(p.id, "P5", s.P5, p.expect.P5);
    }
  }
  return out;
}

// ---------------------------------------------------------------- time

const words = (s: string): number => s.split(/\s+/).filter(Boolean).length;
const spoken = (s: string): string => s.replace(/[[\]]/g, "");

/** Call lengths, in minutes, that the report works the time for each answer out for. */
export const CALL_LENGTHS = [10, 15, 20];

export interface BlockTime {
  q: string;
  questions: number;
  myWords: number;
  theirWords: number;
  /** Seconds of speech with `say -r 150`: my words and theirs together, and my words alone. */
  both: number;
  mine: number;
}
export interface Timing {
  measured: string;
  how: string;
  /** The consent script that was timed, word for word, so a later change to consent.md shows. */
  script: string;
  people: Record<string, BlockTime[]>;
}

function blockText(p: Person, b: Block): { me: string; them: string } {
  const me = [b.script ? consentScript(p.kind) : "", ...b.turns.filter((t) => t[0] === "me").map((t) => t[1])].filter(Boolean).join("\n");
  const them = b.turns
    .filter((t) => t[0] === "them")
    .map((t) => t[1])
    .join("\n");
  return { me: spoken(me), them: spoken(them) };
}

function seconds(text: string, rate: number | null): number {
  const dir = mkdtempSync(join(tmpdir(), "dry-run-say-"));
  try {
    const txt = join(dir, "t.txt");
    const aiff = join(dir, "t.aiff");
    writeFileSync(txt, text);
    execFileSync("say", [...(rate === null ? [] : ["-r", String(rate)]), "-o", aiff, "-f", txt]);
    const info = execFileSync("afinfo", [aiff], { encoding: "utf8" });
    const m = /estimated duration: ([0-9.]+) sec/.exec(info);
    if (!m || m[1] === undefined) throw new Error("afinfo gave no duration");
    return Number(m[1]);
  } finally {
    rmSync(dir, { recursive: true, force: true }); // the sound file is measured and thrown away, never kept
  }
}

export function measure(cases: Cases): Timing {
  if (process.platform !== "darwin") throw new Error("--time needs the macOS `say` and `afinfo` tools");
  const people: Timing["people"] = {};
  for (const p of cases.people) {
    people[p.id] = p.blocks.map((b) => {
      const t = blockText(p, b);
      const all = `${t.me}\n${t.them}`;
      return {
        q: b.q,
        questions: questionsIn(b),
        myWords: words(t.me),
        theirWords: words(t.them),
        both: Math.round(seconds(all, 150) * 10) / 10,
        mine: t.me ? Math.round(seconds(t.me, 150) * 10) / 10 : 0,
      };
    });
  }
  return {
    measured: new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC",
    how: "Each part was turned into speech by the macOS `say` tool with its rate set to 150 (`say -r 150`), and the length of the sound file was read with `afinfo`: once for my words and theirs together, once for my words alone. Speech only: no pauses, no thinking, no looking things up, no note-taking, and the made-up answers are short.",
    script: consentScript("owner"),
    people,
  };
}

const mmss = (s: number): string => {
  const r = Math.round(s);
  return `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")}`;
};

/**
 * Seconds left for each answer in a call of `minutes`, once my own words are said: (call length - my speech) / questions.
 * A rough budget: an average over the questions asked, not a limit on any one answer and not a time anyone was seen to take.
 */
export function secondsAnAnswer(blocks: BlockTime[], minutes: number): number {
  const mine = blocks.reduce((n, b) => n + b.mine, 0);
  const questions = blocks.reduce((n, b) => n + b.questions, 0);
  return Math.round(((minutes * 60 - mine) / questions) * 10) / 10;
}

// ---------------------------------------------------------------- report

const NUMBER_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const inWords = (n: number): string => NUMBER_WORDS[n] ?? String(n);
const yesNo = (problems: unknown[]): string => `**${problems.length === 0 ? "yes" : "NO"}**`;
const cell = (s: string): string => s.replace(/\|/g, "/");

export function report(cases: Cases, timing: Timing | null): string {
  const L: string[] = [];
  const missing = questionsNotInGuide(cases);
  const order = orderProblems(cases);
  const branches = branchProblems(cases);
  const records = recordProblems(cases);
  const wrong = mismatches(cases);
  const asked = cases.people.reduce((n, p) => n + questionsOf(p).length, 0);
  const owners = cases.people.filter((p): p is OwnerCase => p.kind === "owner");
  const practices = cases.people.filter((p): p is PracticeCase => p.kind === "practice");
  const readings = cases.people.flatMap((p) => readRecord(p).readings);
  const byHand = readings.filter((r) => r.by === "hand").length;

  L.push("# Dry run of the two question lists: conversations, records and scores", "");
  L.push(`> **${cases.label}**`, "");
  L.push(
    "Printed by `npm run dry-run` in `venture/toolkit/problem-test-scorer/` from `cases.json` in this folder, the live lists in " +
      "`venture/docs/discovery/interview-guide.md` (section 7), the script in `venture/docs/discovery/consent.md` and the rules in `score.ts`. " +
      "Not edited by hand: change `cases.json` and print it again.",
    "",
  );
  L.push(cases.order, "");

  L.push("## Checks", "");
  L.push(
    `- Questions asked across the ${inWords(cases.people.length)} conversations: ${asked}. Each one word for word in that person's live list: ${yesNo(missing)}.`,
  );
  for (const m of missing) L.push(`  - ${m.id}: "${m.question}" is not in the list.`);
  const never = questionsNeverAsked(cases);
  L.push(
    `- What these conversations do not cover: ${never.owners.length} of the ${never.inOwners} questions in the owners' list and ${never.practices.length} of the ${never.inPractices} in the practices' list are asked of nobody here ` +
      "(the \"if they give more time\" questions, and follow-ups for answers no made-up person gave). They are listed at the end. Nothing below is about them.",
  );
  L.push(`- Each conversation asks its parts in the order the guide's own order line gives, and ends on the close: ${yesNo(order)}.`);
  for (const o of order) L.push(`  - ${o}`);
  L.push(`- Each conversation takes the branches the guide gives for the answers heard, and every question has an answer: ${yesNo(branches)}.`);
  for (const b of branches) L.push(`  - ${b}`);
  L.push(
    `- Each record in \`cases.json\` is the record the program reads out of that person's answers (\`derive.ts\`): ${yesNo(records)}. ` +
      `Of the ${readings.length} readings, the program made ${readings.length - byHand} (a count, a dollar figure, a yes or a no, a day, how long ago) ` +
      `and ${byHand} were made by hand, each tied to the answer it rests on. They are listed under each conversation below.`,
  );
  for (const r of records) L.push(`  - ${r}`);
  L.push(`- Each record scores as the case file expects: ${yesNo(wrong)}.`);
  for (const w of wrong) L.push(`  - ${w}`);
  const ownerRound = { people: owners.map((p) => p.record), closed: false };
  const practiceRound = { people: practices.map((p) => p.record), closed: false };
  const o1 = scoreO1(ownerRound);
  const p1 = scoreP1(practiceRound);
  L.push(
    `- No verdict comes out of ${inWords(owners.length)} owners and ${inWords(practices.length)} practices: O1 reads "${o1.verdict}" with ${o1.places} of 10 places filled, and P1 reads "${p1.verdict}" with ${p1.places} of 5.`,
  );
  const besideO = ownersBeside(ownerRound);
  const besideP = practicesBeside(practiceRound);
  L.push(
    `- Reported apart, filling no place: ${
      [...besideO.map((x) => `${x.id} (O1 ${x.O1}; O2 ${x.O2}; O5 ${x.O5 === null ? "not asked" : x.O5 ? "yes" : "no"})`), ...besideP.map((x) => `${x.id} (P1 ${x.P1}; P4 ${x.P4}; P5 ${x.P5})`)].join(
        "; ",
      ) || "nobody"
    }.`,
    "",
  );

  L.push("## How each made-up person scored", "");
  L.push("| Person | Case | Inside my \"who\" | Gaps, in the order told | O1 | O2 | O5: paid for books |", "| --- | --- | --- | --- | --- | --- | --- |");
  for (const p of owners) {
    const s = scoreOwner(p.record);
    L.push(`| ${p.id} | ${p.case} | ${s.inWho ? "yes" : "no"} | ${s.gaps.join("; ") || "none"} | ${s.O1} | ${s.O2} | ${s.O5 ? "yes" : "no"} |`);
  }
  L.push("");
  L.push("| Person | Case | In the group | Last 3 months, newest first | P1 | P4 | P5 |", "| --- | --- | --- | --- | --- | --- | --- |");
  for (const p of practices) {
    const s = scorePractice(p.record);
    L.push(`| ${p.id} | ${p.case} | ${s.inGroup ? "yes" : "no"} | ${s.months.join("; ") || "not asked"} | ${s.P1} | ${s.P4} | ${s.P5} |`);
  }
  const sign = handOverSign(practiceRound);
  L.push(
    "",
    `Paid someone outside the firm to do a contractor client's whole close, among the practices that count for P1: ${sign.handedOver} of ${sign.countForP1}.`,
    "",
  );

  if (timing) {
    L.push("## Time to say it (speech only)", "");
    L.push(`Measured ${timing.measured}. ${timing.how}`, "");
    L.push(
      timing.script === consentScript("owner")
        ? "The consent script that was timed is the one in `consent.md` now: it ends on the question about notes, and asks nothing about recording."
        : "**The consent script in `consent.md` has changed since this was measured.** Run `npm run dry-run -- --time` again.",
      "",
    );
    L.push(
      "\"The part asked first\" is the consent script, the screen and every question that feeds a test: " +
        `for an owner ${FIRST_PART.owner.join(", ")}; for a practice ${FIRST_PART.practice.filter((q) => q !== "5" && q !== "6").join(", ")}, then 6, or 5 for a practice that sends work outside the US (which is not asked F).`,
      "",
    );
    L.push(
      "| Person | Questions asked, whole conversation | My words | Their words | Whole conversation, said aloud | Words a minute the tool came out at | Questions, part asked first | Part asked first, said aloud |",
      "| --- | --- | --- | --- | --- | --- | --- | --- |",
    );
    for (const p of cases.people) {
      const t = timing.people[p.id] ?? [];
      const first = t.filter((b) => FIRST_PART[p.kind].includes(b.q));
      const sum = (bs: BlockTime[], f: (b: BlockTime) => number) => bs.reduce((n, b) => n + f(b), 0);
      const wpm = Math.round(((sum(t, (b) => b.myWords) + sum(t, (b) => b.theirWords)) / sum(t, (b) => b.both)) * 60);
      L.push(
        `| ${p.id} | ${sum(t, (b) => b.questions)} | ${sum(t, (b) => b.myWords)} | ${sum(t, (b) => b.theirWords)} | ${mmss(sum(t, (b) => b.both))} | ${wpm} | ${sum(first, (b) => b.questions)} | ${mmss(sum(first, (b) => b.both))} |`,
      );
    }
    L.push("");
    L.push(
      "**Seconds left for each answer, on average: a rough budget.** A call's length, less the time it takes the tool to say my own words (the script and the questions), " +
        "divided by the number of questions that need an answer (the script's \"Is it OK if I take notes?\" is one of them). It is an average over the questions, not a limit on any one answer " +
        "and not a time anyone was seen to take, and it is what is left if nothing else takes time, so the real room is smaller. " +
        "\"Whole conversation\" is the must-ask list as that made-up person was taken through it, with the close: no \"if they give more time\" question is in it.",
      "",
    );
    L.push(
      `| Person | ${CALL_LENGTHS.map((m) => `Part asked first, ${m} minutes`).join(" | ")} | ${CALL_LENGTHS.map((m) => `Whole conversation, ${m} minutes`).join(" | ")} |`,
      `| --- | ${CALL_LENGTHS.map(() => "---").join(" | ")} | ${CALL_LENGTHS.map(() => "---").join(" | ")} |`,
    );
    for (const p of cases.people) {
      const t = timing.people[p.id] ?? [];
      const first = t.filter((b) => FIRST_PART[p.kind].includes(b.q));
      L.push(
        `| ${p.id} | ${CALL_LENGTHS.map((m) => secondsAnAnswer(first, m).toFixed(1)).join(" | ")} | ${CALL_LENGTHS.map((m) => secondsAnAnswer(t, m).toFixed(1)).join(" | ")} |`,
      );
    }
    L.push("");
    for (const p of cases.people) {
      const t = timing.people[p.id] ?? [];
      L.push(`**${p.id}, part by part, in the order asked:**`, "");
      L.push(
        "| Part | Questions | My words | Their words | Seconds, both of us | Seconds, my words alone | Running total |",
        "| --- | --- | --- | --- | --- | --- | --- |",
      );
      let run = 0;
      for (const b of t) {
        run += b.both;
        L.push(`| ${b.q} | ${b.questions} | ${b.myWords} | ${b.theirWords} | ${b.both.toFixed(1)} | ${b.mine.toFixed(1)} | ${mmss(run)} |`);
      }
      L.push("");
    }
  }

  L.push("## The conversations", "");
  for (const p of cases.people) {
    L.push(`### ${p.id}: ${p.kind}, the "${p.case}" case`, "");
    L.push(`*${p.sketch} ${p.fromList}*`, "");
    for (const b of p.blocks) {
      L.push(`**${b.q === "consent" ? "Before the first question" : b.q === "close" ? "Close" : b.q === "first minute" ? "First minute" : `Question ${b.q}`}**`, "");
      if (b.script) L.push(`- **Me:** the script in \`consent.md\`, read in full (${words(consentScript(p.kind))} words).`);
      for (const [who, text] of b.turns) {
        if (who === "me") L.push(`- **Me:** "${text}"`);
        else if (who === "them") L.push(`- **Them (made up):** ${text}`);
        else L.push(`- *${text}*`);
      }
      L.push(`- *Written down:* ${b.wrote}`, "");
    }
    const d = readRecord(p);
    L.push("**Where each part of the record comes from:**", "");
    L.push("| Part of the record | Asked in | Question | Answer (made up) | Read as | Read by |", "| --- | --- | --- | --- | --- | --- |");
    L.push(`| ${p.kind === "owner" ? "trade, state" : "inUS"} | not asked | (the tracker row) | | ${cell(JSON.stringify(p.tracker))} | the list |`);
    for (const r of d.readings) {
      L.push(`| ${r.part} | ${r.block} | "${cell(r.question)}" | ${cell(r.answer)} | ${cell(JSON.stringify(r.value) ?? "")} | ${r.by === "hand" ? "**by hand**" : "the program"} |`);
    }
    L.push("");
    L.push("**The record the scorer read:**", "", "```json", JSON.stringify(p.record, null, 2), "```", "");
  }

  L.push("## Questions in the live lists that nobody here is asked", "");
  L.push("The dry run shows nothing about how these go, how long they take, or whether their answers can be written down.", "");
  L.push(`**Owners' list (${never.owners.length} of ${never.inOwners}):**`, "", ...never.owners.map((q) => `- "${q}"`), "");
  L.push(`**Practices' list (${never.practices.length} of ${never.inPractices}):**`, "", ...never.practices.map((q) => `- "${q}"`), "");
  return L.join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const cases = loadCases();
  const timingPath = join(DRY_RUN_DIR, "timing.json");
  if (process.argv.includes("--time")) writeFileSync(timingPath, JSON.stringify(measure(cases), null, 2) + "\n");
  const timing = existsSync(timingPath) ? (JSON.parse(readFileSync(timingPath, "utf8")) as Timing) : null;
  process.stdout.write(report(cases, timing) + "\n");
  const problems = [questionsNotInGuide(cases), orderProblems(cases), branchProblems(cases), recordProblems(cases), mismatches(cases)];
  if (problems.some((p) => p.length > 0)) process.exitCode = 1;
}
