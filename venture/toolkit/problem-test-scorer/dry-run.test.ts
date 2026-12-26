// Checks on the dry run with made-up people (10 December 2026, by Claude). They read the live interview guide and
// consent.md, so they fail if a question in the dry run is reworded in the guide, if a conversation leaves the order or
// a branch the guide gives, if a record no longer follows from its answers, or if a rule change moves one of the scores.
import { describe, expect, it } from "vitest";
import { count, dayIn2026, deriveOwner, derivePractice, dollars, monthsAgo, QUESTIONS, yes } from "./derive.ts";
import {
  type Cases,
  type OwnerCase,
  type PracticeCase,
  askingOrder,
  branchProblems,
  consentScript,
  FIRST_PART,
  liveLists,
  loadCases,
  mismatches,
  orderProblems,
  questionsIn,
  questionsNeverAsked,
  questionsNotInGuide,
  recordProblems,
  secondsAnAnswer,
} from "./dry-run.ts";
import { practicesBeside, scoreO1, scoreO2, scoreO5, scoreP1, scoreP4, scoreP5 } from "./score.ts";

const cases = loadCases();
const owners = cases.people.filter((p): p is OwnerCase => p.kind === "owner");
const practices = cases.people.filter((p): p is PracticeCase => p.kind === "practice");

const owner = (c: Cases, id: string): OwnerCase => {
  const p = c.people.find((x) => x.id === id);
  if (!p || p.kind !== "owner") throw new Error(`no owner ${id}`);
  return p;
};
const practice = (c: Cases, id: string): PracticeCase => {
  const p = c.people.find((x) => x.id === id);
  if (!p || p.kind !== "practice") throw new Error(`no practice ${id}`);
  return p;
};
/** Replaces the answer given to the nth asking of `question` in one block of a copy of the cases. */
function answer(c: Cases, id: string, q: string, question: string, to: string, nth = 0): void {
  const block = c.people.find((x) => x.id === id)?.blocks.find((b) => b.q === q);
  if (!block) throw new Error(`no block ${q} for ${id}`);
  const at = block.turns.flatMap((t, i) => (t[0] === "me" && t[1] === question ? [i] : []))[nth];
  if (at === undefined || block.turns[at + 1]?.[0] !== "them") throw new Error(`"${question}" is not asked and answered in ${id}, ${q}`);
  block.turns[at + 1] = ["them", to];
}

describe("the dry run is labelled for what it is", () => {
  it("says made-up, not an interview, and uses IDs that can't be tracker IDs", () => {
    expect(cases.label).toMatch(/made-up/);
    expect(cases.label).toMatch(/Not interviews/);
    for (const p of cases.people) expect(p.id).toMatch(/^DRY-[OP]-[A-D]$/);
    expect(new Set(cases.people.map((p) => p.id)).size).toBe(8);
  });
  it("has an ordinary, a missing and a mixed case on each side, an owner with no gap and a practice outside the group", () => {
    expect(owners.map((p) => p.case).sort()).toEqual(["missing", "mixed", "no gap", "ordinary"]);
    expect(practices.map((p) => p.case).sort()).toEqual(["missing", "mixed", "ordinary", "outside the group"]);
  });
});

describe("every question asked is in the live list", () => {
  it("finds the two lists in section 7 of the guide", () => {
    const lists = liveLists();
    expect(lists.owners).toContain('"How many people are on the payroll right now?"');
    expect(lists.practices).toContain('"How many people work at your firm?"');
    expect(lists.owners).not.toContain('"How many people work at your firm?"');
  });
  it("asks nothing that is not word for word in that person's list", () => {
    expect(questionsNotInGuide(cases)).toEqual([]);
  });
  it("catches a reworded question", () => {
    const changed = structuredClone(cases);
    const block = changed.people[0]?.blocks[1];
    if (!block || !block.turns[0]) throw new Error("no first question");
    block.turns[0] = ["me", "How many staff do you have?"];
    expect(questionsNotInGuide(changed)).toEqual([{ id: "DRY-O-A", question: "How many staff do you have?" }]);
  });
  it("lists the questions in the live list that no conversation asks, so nothing here is taken for the whole list", () => {
    const never = questionsNeverAsked(cases);
    expect(never.owners).toContain("What's the last piece of paperwork or bookkeeping that got put off?"); // an "if they give more time" question
    expect(never.owners).toContain("Was that one shortfall, or two?");
    expect(never.practices).toContain("Tell me about the last time a number in a client's books turned out to be wrong after the close went out.");
    expect(never.owners).not.toContain(QUESTIONS.owner.payroll);
    expect(never.practices).not.toContain("When did the last batch of work come back from them?"); // question 5, asked of DRY-P-D
    for (const q of [...never.owners, ...never.practices]) expect(q).toMatch(/\?$|^(Tell me|Think of)/);
  });
  it("has every question the record is read from in the live list too, word for word", () => {
    const lists = liveLists();
    for (const q of Object.values(QUESTIONS.owner)) expect(lists.owners, q).toContain(`"${q}"`);
    for (const q of Object.values(QUESTIONS.practice)) expect(lists.practices, q).toContain(`"${q}"`);
  });
});

describe("the consent script is the one said on a call now", () => {
  it("starts every conversation with it", () => {
    for (const p of cases.people) {
      expect(p.blocks[0]?.q).toBe("consent");
      expect(p.blocks[0]?.script).toBe(true);
    }
  });
  it("is read from consent.md, for an owner and for a practice", () => {
    expect(consentScript("owner")).toContain("owners like you");
    expect(consentScript("practice")).toContain("practices like yours");
    expect(consentScript("owner")).not.toContain("Changed 7 December");
    expect(consentScript("owner")).not.toContain("[owners like you");
  });
  it("ends on the question about notes and asks nothing about recording, since no call is recorded for now", () => {
    for (const kind of ["owner", "practice"] as const) {
      expect(consentScript(kind).endsWith("Is it OK if I take notes?")).toBe(true);
      expect(consentScript(kind)).not.toMatch(/record/i);
    }
  });
});

describe("the order asked is the order the live guide gives", () => {
  it("reads the order out of the guide's own sentence", () => {
    expect(askingOrder("owner")).toEqual(["consent", "1", "2", "3", "B", "4", "A", "C", "D"]);
    expect(askingOrder("practice")).toEqual(["consent", "first minute", "1", "2", "3", "G", "F", "5 or 6", "4", "7", "E"]);
  });
  it("is followed in every conversation, and each ends on the close", () => {
    expect(orderProblems(cases)).toEqual([]);
    for (const p of cases.people) expect(p.blocks.at(-1)?.q).toBe("close");
  });
  it("catches a conversation that asks two parts the other way round", () => {
    const changed = structuredClone(cases);
    const blocks = owner(changed, "DRY-O-A").blocks;
    const b = blocks.findIndex((x) => x.q === "B");
    const four = blocks.findIndex((x) => x.q === "4");
    const [x, y] = [blocks[b], blocks[four]];
    if (!x || !y) throw new Error("no B or 4");
    blocks[b] = y;
    blocks[four] = x;
    expect(orderProblems(changed).length).toBeGreaterThan(0);
  });
  it("puts everything that feeds a test before anything that doesn't: the part timed as 'asked first' is the start of that order", () => {
    expect(FIRST_PART.owner).toEqual(askingOrder("owner").slice(0, 6));
    expect(FIRST_PART.practice).toEqual(["consent", "first minute", "1", "2", "3", "G", "F", "5", "6"]);
    expect(askingOrder("practice").slice(0, 8)).toEqual(["consent", "first minute", "1", "2", "3", "G", "F", "5 or 6"]);
  });
  it("counts the script's own question, 'Is it OK if I take notes?', among the questions that need an answer", () => {
    const a = owner(cases, "DRY-O-A");
    const consent = a.blocks.find((b) => b.q === "consent");
    const one = a.blocks.find((b) => b.q === "1");
    if (!consent || !one) throw new Error("no consent or question 1");
    expect(questionsIn(consent)).toBe(1);
    expect(questionsIn(one)).toBe(2);
  });
  it("works out the seconds left for each answer from the call length, my own speech and the number of questions", () => {
    const blocks = [
      { q: "x", questions: 10, myWords: 0, theirWords: 0, both: 0, mine: 100 },
      { q: "y", questions: 30, myWords: 0, theirWords: 0, both: 0, mine: 80 },
    ];
    expect(secondsAnAnswer(blocks, 10)).toBe(10.5); // (600 - 180) / 40
    expect(secondsAnAnswer(blocks, 15)).toBe(18); // (900 - 180) / 40
  });
});

describe("each conversation takes the branches the guide gives", () => {
  it("has no branch problem in the eight", () => {
    expect(branchProblems(cases)).toEqual([]);
  });
  it("asks B's first question of an owner whose finished jobs were never paid late, and nothing more of B after 'None'", () => {
    const d = owner(cases, "DRY-O-D");
    const three = d.blocks.find((b) => b.q === "3");
    const B = d.blocks.find((b) => b.q === "B");
    expect(three?.turns.filter((t) => t[0] === "me").map((t) => t[1])).toEqual([QUESTIONS.owner.paidLate]);
    expect(B?.turns.filter((t) => t[0] === "me").map((t) => t[1])).toEqual([QUESTIONS.owner.howManyTimes]);
  });
  it("catches an owner who is not asked B's first question", () => {
    const changed = structuredClone(cases);
    const d = owner(changed, "DRY-O-D");
    d.blocks = d.blocks.filter((b) => b.q !== "B");
    expect(branchProblems(changed).some((x) => x.startsWith("DRY-O-D"))).toBe(true);
  });
  it("takes a practice that sends work outside the US to question 5, and asks it neither F nor question 6", () => {
    const asked = practice(cases, "DRY-P-D").blocks.map((b) => b.q);
    expect(asked).toContain("5");
    expect(asked).not.toContain("F");
    expect(asked).not.toContain("6");
    for (const id of ["DRY-P-A", "DRY-P-B", "DRY-P-C"]) {
      const others = practice(cases, id).blocks.map((b) => b.q);
      expect(others).toContain("F");
      expect(others).toContain("6");
      expect(others).not.toContain("5");
    }
  });
  it("catches question 6 asked, as well as question 5, of a practice that sends work outside the US", () => {
    const changed = structuredClone(cases);
    const six = practice(changed, "DRY-P-A").blocks.find((b) => b.q === "6");
    if (!six) throw new Error("no question 6");
    const d = practice(changed, "DRY-P-D");
    d.blocks.splice(d.blocks.findIndex((b) => b.q === "5") + 1, 0, six);
    expect(branchProblems(changed).some((x) => x.startsWith("DRY-P-D"))).toBe(true);
  });
  it("catches a practice in the group that is asked question 5 in place of question 6", () => {
    const changed = structuredClone(cases);
    const five = practice(changed, "DRY-P-D").blocks.find((b) => b.q === "5");
    if (!five) throw new Error("no question 5");
    const a = practice(changed, "DRY-P-A");
    a.blocks.splice(a.blocks.findIndex((b) => b.q === "6"), 1, five);
    expect(branchProblems(changed).some((x) => x.startsWith("DRY-P-A"))).toBe(true);
  });
  it("catches a question left without an answer", () => {
    const changed = structuredClone(cases);
    const one = owner(changed, "DRY-O-B").blocks.find((b) => b.q === "1");
    if (!one) throw new Error("no question 1");
    one.turns.splice(1, 1); // the answer to the first question
    expect(branchProblems(changed).some((x) => x.startsWith("DRY-O-B"))).toBe(true);
  });
  it("catches a follow-up asked after a 'no' that should have ended the part", () => {
    const changed = structuredClone(cases);
    const four = owner(changed, "DRY-O-D").blocks.find((b) => b.q === "4");
    if (!four) throw new Error("no question 4");
    four.turns.push(["me", QUESTIONS.owner.whichWeek], ["them", "The first week of March."]);
    expect(branchProblems(changed).some((x) => x.startsWith("DRY-O-D"))).toBe(true);
  });
});

describe("the readers: what a program can take from an answer", () => {
  it("reads a count, and never a dollar figure as one", () => {
    expect(count("12.")).toBe(12);
    expect(count("3 times, I think.")).toBe(3);
    expect(count("Let me look. 4.")).toBe(4);
    expect(count("0. It was that week.")).toBe(0);
    expect(count("None.")).toBe(0);
    expect(count("I don't know. I'd have to look.")).toBeNull();
    expect(count("About $4,800.")).toBeNull();
    expect(count("The 15th of the following month, all of them.")).toBeNull();
  });
  it("reads every dollar figure in an answer, in order", () => {
    expect(dollars("All of it: $8,000 on the line and $3,000 on the business card.")).toEqual([8000, 3000]);
    expect(dollars("Maybe $150 in interest on the line. The card I paid off before any interest, so $0 there.")).toEqual([150, 0]);
    expect(dollars("No idea.")).toEqual([]);
  });
  it("reads a yes or a no only from an answer that starts with one", () => {
    expect(yes("Yes, the builder's.")).toBe(true);
    expect(yes("No. All in house.")).toBe(false);
    expect(yes("I think one client's contract says something about data staying in the country.")).toBeNull();
    expect(yes("None.")).toBeNull();
    expect(yes("Nobody comes to mind.")).toBeNull();
    expect(yes("I'd say yes, but I'd have to check.")).toBeNull();
    expect(yes("Probably no. Let me look.")).toBeNull();
  });
  it("reads a day in 2026, and takes 'the end of' a month at its last day", () => {
    const d = (s: string): number => {
      const day = dayIn2026(s);
      if (day === null) throw new Error(`no day in "${s}"`);
      return day;
    };
    expect(d("The week of September 28.") - d("From June 30, the day we sent it.")).toBe(90);
    expect(d("The week of October 12.") - d("From August 31, when it was sent.")).toBe(42);
    expect(d("Since the end of June, when she sent it.")).toBe(d("June 30."));
    expect(d("30 days, so the end of July.") - d("July 30.")).toBe(1);
    expect(dayIn2026("The third week of August.")).toBeNull();
    expect(dayIn2026("June.")).toBeNull();
  });
  it("reads how long ago in months: a year is 12, and weeks go at 30 days a month", () => {
    expect(monthsAgo("About 2 years ago.")).toBe(24);
    expect(monthsAgo("The last week of October. About 6 weeks ago.")).toBe(1.4); // 6 x 7 / 30
    expect(monthsAgo("5 months ago.")).toBe(5);
    expect(monthsAgo("From day one.")).toBeNull();
    expect(monthsAgo("Years ago, before we had any contractor clients.")).toBeNull();
  });
});

describe("each record is the one read out of that person's answers", () => {
  it("reads the record the case file holds from each of the eight conversations, with no problem found on the way", () => {
    for (const p of owners) {
      const d = deriveOwner(p);
      expect(d.problems, p.id).toEqual([]);
      expect(d.record, p.id).toEqual(p.record);
    }
    for (const p of practices) {
      const d = derivePractice(p);
      expect(d.problems, p.id).toEqual([]);
      expect(d.record, p.id).toEqual(p.record);
    }
    expect(recordProblems(cases)).toEqual([]);
  });
  it("says which answer each part of a record rests on, and whether the program or a person read it", () => {
    const d = deriveOwner(owner(cases, "DRY-O-A"));
    expect(d.readings.find((r) => r.part === "payroll")).toEqual({
      part: "payroll",
      block: "1",
      question: QUESTIONS.owner.payroll,
      answer: "12.",
      value: 12,
      by: "program",
    });
    expect(d.readings.filter((r) => r.by === "hand").map((r) => r.part)).toEqual([
      "paidForBooks",
      "paidForBooks",
      "paidForBooks",
      "gap 1, cause",
      "gap 2, cause",
      "shortWeek.recorded",
    ]);
    for (const r of d.readings) expect(r.answer.length, r.part).toBeGreaterThan(0);
  });
  it("catches an answer changed without its record", () => {
    const changed = structuredClone(cases);
    answer(changed, "DRY-O-A", "B", QUESTIONS.owner.shortBy, "About $7,000.");
    expect(recordProblems(changed).some((x) => x.startsWith("DRY-O-A"))).toBe(true);
    expect(recordProblems(changed).some((x) => x.startsWith("DRY-O-B"))).toBe(false);
  });
  it("catches a record changed without its answer", () => {
    const changed = structuredClone(cases);
    owner(changed, "DRY-O-C").record.payroll = 16;
    expect(recordProblems(changed).some((x) => x.startsWith("DRY-O-C"))).toBe(true);
  });
  it("catches a date changed in an answer: the days on the record no longer follow", () => {
    const changed = structuredClone(cases);
    answer(changed, "DRY-O-B", "4", QUESTIONS.owner.whatDate, "Monday, August 10.");
    expect(deriveOwner(owner(changed, "DRY-O-B")).record.shortWeek).toMatchObject({ shownUnpaidDaysBefore: 41 });
    expect(recordProblems(changed).some((x) => x.startsWith("DRY-O-B"))).toBe(true);
  });
  it("catches a hand reading that rests on no answer in the conversation", () => {
    const changed = structuredClone(cases);
    owner(changed, "DRY-O-A").byHand.paidForBooks.restsOn = ["She keeps them for me."];
    expect(recordProblems(changed).some((x) => x.startsWith("DRY-O-A"))).toBe(true);
  });
  it("catches a hand reading with no question behind it, and a question with no hand reading", () => {
    const bar = structuredClone(cases);
    practice(bar, "DRY-P-A").byHand.bar = { saysWhat: true, forbidsTheWork: true, coversEveryClient: true }; // they named no bar
    expect(recordProblems(bar).some((x) => x.startsWith("DRY-P-A"))).toBe(true);
    const cause = structuredClone(cases);
    owner(cause, "DRY-O-C").byHand.causes.pop(); // three causes were asked for
    expect(recordProblems(cause).some((x) => x.startsWith("DRY-O-C"))).toBe(true);
  });
  it("catches a count in B that the times asked about don't add up to", () => {
    const changed = structuredClone(cases);
    answer(changed, "DRY-O-A", "B", QUESTIONS.owner.howManyTimes, "4 times.");
    expect(recordProblems(changed).some((x) => x.startsWith("DRY-O-A") && x.includes("4"))).toBe(true);
  });
  it("counts a close that is still not finished as late, and inside that month's clients", () => {
    const a = practice(cases, "DRY-P-A");
    expect(derivePractice(a).record.months?.[0]).toEqual({ clients: 8, late: 5, noDate: 0 }); // 7 closed and 4 late, and 1 still open
    const changed = structuredClone(cases);
    answer(changed, "DRY-P-A", "F", QUESTIONS.practice.stillOpen, "No.", 0);
    expect(derivePractice(practice(changed, "DRY-P-A")).record.months?.[0]).toEqual({ clients: 7, late: 4, noDate: 0 });
  });
  it("takes a vague date at the last day it can mean, so the days counted are the fewest the words allow", () => {
    expect(deriveOwner(owner(cases, "DRY-O-B")).record.shortWeek).toMatchObject({ shownUnpaidDaysBefore: 48, pastDueInvoices: true });
  });
  it("calls an invoice past due only when its due date is before the first day of the short week", () => {
    const changed = structuredClone(cases);
    answer(changed, "DRY-O-A", "4", QUESTIONS.owner.whenDue, "Net 60, so October 30.");
    expect(deriveOwner(owner(changed, "DRY-O-A")).record.shortWeek).toMatchObject({ pastDueInvoices: false });
    expect(recordProblems(changed).some((x) => x.startsWith("DRY-O-A"))).toBe(true);
  });
  it("takes one range of fees at its midpoint for each client, and the number said with the reason over the number turned away", () => {
    expect(derivePractice(practice(cases, "DRY-P-C")).record.fees).toEqual([4500, 4500, 4500, 4500, 4500]);
    expect(derivePractice(practice(cases, "DRY-P-A")).record.turnedAwayForRoom).toBe(3); // 4 turned away, 3 of them for lack of room
    expect(derivePractice(practice(cases, "DRY-P-B")).record.fees).toEqual([5000, null]); // no price for the second
  });
  it("needs a yes to 'Did you pay them for it?' before a whole close counts as handed over", () => {
    expect(derivePractice(practice(cases, "DRY-P-B")).record.handedOverAWholeClose).toBe(true);
    const changed = structuredClone(cases);
    answer(changed, "DRY-P-B", "2", QUESTIONS.practice.didYouPay, "No. She did it as a favour.");
    expect(derivePractice(practice(changed, "DRY-P-B")).record.handedOverAWholeClose).toBe(false);
  });
  it("leaves a bar 'not confirmed' unless it is named, described, in force and covers every client", () => {
    expect(derivePractice(practice(cases, "DRY-P-C")).record.p5?.bar).toBe("confirmed");
    expect(derivePractice(practice(cases, "DRY-P-B")).record.p5?.bar).toBe("not confirmed");
    const ended = structuredClone(cases);
    answer(ended, "DRY-P-C", "6", QUESTIONS.practice.stillInForce, "No, we changed insurer in July.");
    expect(derivePractice(practice(ended, "DRY-P-C")).record.p5?.bar).toBe("not confirmed");
    const some = structuredClone(cases);
    const hand = practice(some, "DRY-P-C").byHand.bar;
    if (!hand) throw new Error("no bar read by hand");
    hand.coversEveryClient = false;
    expect(derivePractice(practice(some, "DRY-P-C")).record.p5?.bar).toBe("not confirmed");
  });
});

describe("answers that can't both be true are caught while the record is read", () => {
  it("catches more put on a card or a line than the owner was short by", () => {
    const changed = structuredClone(cases);
    answer(changed, "DRY-O-A", "B", QUESTIONS.owner.onCardOrLine, "All of it: $9,000 on the line and $3,000 on the business card.");
    expect(deriveOwner(owner(changed, "DRY-O-A")).problems.some((x) => x.includes("gap 1"))).toBe(true);
    expect(deriveOwner(owner(cases, "DRY-O-A")).problems).toEqual([]);
  });
  it("catches an invoice said to show as unpaid from a day after the short week began", () => {
    const changed = structuredClone(cases);
    answer(changed, "DRY-O-C", "4", QUESTIONS.owner.fromWhatDate, "From October 5.");
    expect(deriveOwner(owner(changed, "DRY-O-C")).problems.length).toBeGreaterThan(0);
  });
  it("catches more closes finished after their date than closes that month", () => {
    const changed = structuredClone(cases);
    answer(changed, "DRY-P-C", "F", QUESTIONS.practice.finishedAfter, "15.", 0);
    expect(derivePractice(practice(changed, "DRY-P-C")).problems.some((x) => x.includes("last month"))).toBe(true);
  });
  it("catches late and undated clients that together come to more than the month's clients", () => {
    const changed = structuredClone(cases);
    answer(changed, "DRY-P-B", "F", QUESTIONS.practice.finishedAfter, "5.", 0); // 5 late and 2 with no date, of 6
    expect(derivePractice(practice(changed, "DRY-P-B")).problems.some((x) => x.includes("last month"))).toBe(true);
  });
  it("catches more clients turned away for lack of room than were turned away at all", () => {
    const changed = structuredClone(cases);
    answer(changed, "DRY-P-A", "F", QUESTIONS.practice.reason, "No room, for 6 of them.");
    expect(derivePractice(practice(changed, "DRY-P-A")).problems.some((x) => x.includes("turned away"))).toBe(true);
  });
});

describe("the eight records score as the case file says", () => {
  it("has no mismatch", () => {
    expect(mismatches(cases)).toEqual([]);
  });
  it("catches a record that no longer matches its expected score", () => {
    const changed = structuredClone(cases);
    owner(changed, "DRY-O-A").record.gaps = [];
    expect(mismatches(changed).length).toBeGreaterThan(0);
  });
  it("gives no verdict from four people on either side", () => {
    const o = { people: owners.map((p) => p.record), closed: false };
    const pr = { people: practices.map((p) => p.record), closed: false };
    expect(scoreO1(o).verdict).toBe("not finished");
    expect(scoreO2(o).verdict).toBe("not finished");
    expect(scoreO5(o).verdict).toBe("not finished");
    expect(scoreP1(pr).verdict).toBe("not finished");
    expect(scoreP4(pr).verdict).toBe("not finished");
    expect(scoreP5(pr).verdict).toBe("not finished");
  });
  it("reports the practice outside the group apart: it fills no place", () => {
    const pr = { people: practices.map((p) => p.record), closed: false };
    expect(practicesBeside(pr).map((x) => x.id)).toEqual(["DRY-P-D"]);
    // DRY-P-B is in the group and "not measured" for P1 (one month it couldn't count), so it fills no place either.
    expect(scoreP1(pr).places).toBe(2);
  });
});

// ---------- added on 26 December 2026: nine readings that no test noticed when they were changed on purpose ----------
// The numbers are the ones in evidence/broken-guards-round-2-2026-12-10.txt. derive.ts is not changed for them.
describe("the readings into a record that no test noticed on 10 December", () => {
  const read = (id: string, change: (p: PracticeCase, c: Cases) => void) => {
    const changed = structuredClone(cases);
    change(practice(changed, id), changed);
    return derivePractice(practice(changed, id)).record;
  };
  const bar = (p: PracticeCase) => {
    if (!p.byHand.bar) throw new Error("no bar read by hand");
    return p.byHand.bar;
  };

  it("146, 147. a whole close is unknown, not a yes, until they say it was paid for and was for a contractor client", () => {
    expect(read("DRY-P-B", (_, c) => answer(c, "DRY-P-B", "2", QUESTIONS.practice.didYouPay, "I'd have to check.")).handedOverAWholeClose).toBeNull();
    expect(read("DRY-P-B", (_, c) => answer(c, "DRY-P-B", "2", QUESTIONS.practice.contractorClient, "I don't remember.")).handedOverAWholeClose).toBeNull();
  });
  it("148. someone who did part of the books did not do a whole close, even when paid", () => {
    expect(read("DRY-P-B", (p) => (p.byHand.wholeBooks = false)).handedOverAWholeClose).toBe(false);
  });
  it("151, 152, 153. a bar is not confirmed when it doesn't forbid the work, when they can't say what it says, or when nobody asked which one", () => {
    expect(read("DRY-P-C", () => undefined).p5?.bar).toBe("confirmed");
    expect(read("DRY-P-C", (p) => (bar(p).forbidsTheWork = false)).p5?.bar).toBe("not confirmed");
    expect(read("DRY-P-C", (p) => (bar(p).saysWhat = false)).p5?.bar).toBe("not confirmed");
    const notAsked = read("DRY-P-C", (p) => {
      const six = p.blocks.find((b) => b.q === "6");
      const at = six?.turns.findIndex((t) => t[1] === QUESTIONS.practice.whichOne) ?? -1;
      if (!six || at < 0) throw new Error("question 6 doesn't ask which one");
      six.turns.splice(at, 2);
    });
    expect(notAsked.p5?.bar).toBe("not confirmed");
  });
  it("157, 158. only clients turned away for lack of room are counted, and turning nobody away is 0, not unknown", () => {
    expect(read("DRY-P-A", (p) => (p.byHand.reasonIsNoRoom = false)).turnedAwayForRoom).toBe(0);
    expect(read("DRY-P-A", (_, c) => answer(c, "DRY-P-A", "F", QUESTIONS.practice.turnedAway, "No.")).turnedAwayForRoom).toBe(0);
  });
  it("164. interest and fees are every figure in the answer, added up", () => {
    const changed = structuredClone(cases);
    answer(changed, "DRY-O-A", "B", QUESTIONS.owner.interestOrFees, "$150 in interest on the line, and $60 in card fees.");
    expect(deriveOwner(owner(changed, "DRY-O-A")).record.gaps?.[0]?.cost.interestAndFees).toBe(210);
  });
});
