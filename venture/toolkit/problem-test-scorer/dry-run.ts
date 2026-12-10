// Dry run of the two question lists, with made-up people. Written by Claude on 10 December 2026.
//
// It reads the made-up conversations in step-11-plan-customer-discovery/evidence/dry-run-2026-12-10/cases.json and
//   1. checks that every question asked is word for word in the live list (interview-guide.md, section 7),
//   2. scores each record with score.ts, and compares the result with what the case file expects,
//   3. with --time, on a Mac, measures how long each part takes to say (the `say` and `afinfo` tools),
//   4. prints a report with the conversations, the records and the scores.
//
// Nothing here is an interview or evidence about a customer. Run: npm run dry-run            (prints the report)
//                                                                npm run dry-run -- --time  (measures first; macOS only)

import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  type Owner,
  type Practice,
  gapStatus,
  handOverSign,
  monthStatus,
  ownerInWho,
  ownerO1,
  ownerO2,
  practiceInGroup,
  practiceP1,
  practiceP4,
  practiceP5,
  scoreO1,
  scoreP1,
} from "./score.ts";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..", "..");
export const DRY_RUN_DIR = join(repo, "step-11-plan-customer-discovery", "evidence", "dry-run-2026-12-10");
const GUIDE = join(repo, "venture", "docs", "discovery", "interview-guide.md");
const CONSENT = join(repo, "venture", "docs", "discovery", "consent.md");

export type Turn = ["me" | "them" | "note", string];
export interface Block {
  q: string;
  /** True when the consent script in consent.md is read here, before the first question. */
  script?: boolean;
  turns: Turn[];
  wrote: string;
}
interface CaseBase {
  id: string;
  case: "ordinary" | "missing" | "mixed";
  sketch: string;
  fromList: string;
  blocks: Block[];
}
export interface OwnerCase extends CaseBase {
  kind: "owner";
  record: Owner;
  expect: { inWho: boolean; O1: string; gaps: string[]; O2: string; O5: boolean };
}
export interface PracticeCase extends CaseBase {
  kind: "practice";
  record: Practice;
  expect: { inGroup: boolean; P1: string; months: string[]; P4: string; P5: string };
}
export type Person = OwnerCase | PracticeCase;
export interface Cases {
  label: string;
  people: Person[];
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

/** The consent script in consent.md, as it is said to an owner or to a practice. "[my first name]" stays a placeholder. */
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

/** The part asked first on every call: the consent script, the screen and every question that feeds a scored test. */
export const FIRST_PART: Record<Person["kind"], string[]> = {
  owner: ["consent", "1", "2", "3", "B", "4"],
  practice: ["consent", "first minute", "1", "2", "3", "G", "F", "6"],
};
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
        questions: b.turns.filter((x) => x[0] === "me").length,
        myWords: words(t.me),
        theirWords: words(t.them),
        both: Math.round(seconds(all, 150) * 10) / 10,
        mine: t.me ? Math.round(seconds(t.me, 150) * 10) / 10 : 0,
      };
    });
  }
  return {
    measured: new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC",
    how: "Each part was turned into speech by the macOS `say` tool with its rate set to 150 (`say -r 150`), and the length of the sound file was read with `afinfo`: once for my words and theirs together, once for my words alone. Speech only: no pauses, no thinking, no looking things up, no note-taking, and the made-up answers are one line each.",
    people,
  };
}

const mmss = (s: number): string => {
  const r = Math.round(s);
  return `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")}`;
};

/** Seconds left for each answer in a call of `minutes`, once my own words are said: (call length - my speech) / questions. */
export function secondsAnAnswer(blocks: BlockTime[], minutes: number): number {
  const mine = blocks.reduce((n, b) => n + b.mine, 0);
  const questions = blocks.reduce((n, b) => n + b.questions, 0);
  return Math.round(((minutes * 60 - mine) / questions) * 10) / 10;
}

// ---------------------------------------------------------------- report

export function report(cases: Cases, timing: Timing | null): string {
  const L: string[] = [];
  const missing = questionsNotInGuide(cases);
  const wrong = mismatches(cases);
  const asked = cases.people.reduce((n, p) => n + questionsOf(p).length, 0);
  const owners = cases.people.filter((p): p is OwnerCase => p.kind === "owner");
  const practices = cases.people.filter((p): p is PracticeCase => p.kind === "practice");

  L.push("# Dry run of the two question lists: conversations, records and scores", "");
  L.push(`> **${cases.label}**`, "");
  L.push(
    "Printed by `npm run dry-run` in `venture/toolkit/problem-test-scorer/` from `cases.json` in this folder, the live lists in " +
      "`venture/docs/discovery/interview-guide.md` (section 7), the script in `venture/docs/discovery/consent.md` and the rules in `score.ts`. " +
      "Not edited by hand: change `cases.json` and print it again.",
    "",
  );

  L.push("## Checks", "");
  L.push(`- Questions asked across the six conversations: ${asked}. Each one word for word in that person's live list: **${missing.length === 0 ? "yes" : "NO"}**.`);
  for (const m of missing) L.push(`  - ${m.id}: "${m.question}" is not in the list.`);
  L.push(`- Each record scores as the case file expects: **${wrong.length === 0 ? "yes" : "NO"}**.`);
  for (const w of wrong) L.push(`  - ${w}`);
  const o1 = scoreO1({ people: owners.map((p) => p.record), closed: false });
  const p1 = scoreP1({ people: practices.map((p) => p.record), closed: false });
  L.push(
    `- No verdict comes out of three people: O1 reads "${o1.verdict}" with ${o1.places} of 10 places, and P1 reads "${p1.verdict}" with ${p1.places} of 5.`,
    "",
  );

  L.push("## How each made-up person scored", "");
  L.push("| Person | Case | Inside my \"who\" | Gaps, in the order told | O1 | O2 | O5: paid for books |", "| --- | --- | --- | --- | --- | --- | --- |");
  for (const p of owners) {
    const s = scoreOwner(p.record);
    L.push(`| ${p.id} | ${p.case} | ${s.inWho ? "yes" : "no"} | ${s.gaps.join("; ")} | ${s.O1} | ${s.O2} | ${s.O5 ? "yes" : "no"} |`);
  }
  L.push("");
  L.push("| Person | Case | In the group | Last 3 months, newest first | P1 | P4 | P5 |", "| --- | --- | --- | --- | --- | --- | --- |");
  for (const p of practices) {
    const s = scorePractice(p.record);
    L.push(`| ${p.id} | ${p.case} | ${s.inGroup ? "yes" : "no"} | ${s.months.join("; ")} | ${s.P1} | ${s.P4} | ${s.P5} |`);
  }
  const sign = handOverSign(practices.map((p) => p.record));
  L.push("", `Handed a whole close to someone outside the firm before, among the practices that count for P1: ${sign.handedOver} of ${sign.countForP1}.`, "");

  if (timing) {
    L.push("## Time to say it (speech only)", "");
    L.push(`Measured ${timing.measured}. ${timing.how}`, "");
    L.push(
      "\"The part asked first\" is the consent script, the screen and every question that feeds a scored test: " +
        `for an owner ${FIRST_PART.owner.join(", ")}; for a practice ${FIRST_PART.practice.join(", ")}.`,
      "",
    );
    L.push(
      "| Person | Questions, whole list | My words | Their words | Whole list, said aloud | Words a minute that came out at | Questions, part asked first | Part asked first, said aloud |",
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
      "**Seconds left for each answer.** A call's length, less the time it takes me to say my own words (the script and the questions), " +
        "divided by the number of questions. It is the room each answer has if nothing else takes time, so the real room is smaller.",
      "",
    );
    L.push(
      `| Person | ${CALL_LENGTHS.map((m) => `Part asked first, ${m} minutes`).join(" | ")} | ${CALL_LENGTHS.map((m) => `Whole list, ${m} minutes`).join(" | ")} |`,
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
    L.push(`### ${p.id}: ${p.kind}, the ${p.case} case`, "");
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
    L.push("**The record the scorer read:**", "", "```json", JSON.stringify(p.record, null, 2), "```", "");
  }
  return L.join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const cases = loadCases();
  const timingPath = join(DRY_RUN_DIR, "timing.json");
  if (process.argv.includes("--time")) writeFileSync(timingPath, JSON.stringify(measure(cases), null, 2) + "\n");
  const timing = existsSync(timingPath) ? (JSON.parse(readFileSync(timingPath, "utf8")) as Timing) : null;
  process.stdout.write(report(cases, timing) + "\n");
  if (questionsNotInGuide(cases).length > 0 || mismatches(cases).length > 0) process.exitCode = 1;
}
