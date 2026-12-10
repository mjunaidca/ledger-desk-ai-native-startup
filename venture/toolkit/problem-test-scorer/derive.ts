// Reads a record out of one made-up conversation: the dry run's stand-in for turning the notes of a call into a record.
// Written by Claude on 10 December 2026, after its tests (dry-run.test.ts), for the dry run only.
//
// What a program can take from an answer, it takes: a count, a dollar figure, a yes or a no, a day, how long ago.
// What it can't (whether a cause is an unpaid finished job, whether someone was paid to keep the books, whether a rule
// forbids the work) is written by hand in cases.json, under `byHand`, and is tied here to the answer it rests on.
// The made-up answers are written so that this works: a figure the record uses is in digits, a yes-or-no answer starts
// with Yes or No, and every day named is in 2026. A real answer won't be so tidy, and nothing here reads a real one:
// in step 12 every part of a record is read by a person.

import type { Gap, Month, Owner, P5Answer, Practice, Reason, ShortWeek, Tool } from "./score.ts";

export type Turn = ["me" | "them" | "note", string];
export interface Block {
  q: string;
  /** True when the consent script in consent.md is read here, before the first question. */
  script?: boolean;
  turns: Turn[];
  wrote: string;
}

/** The questions a record is read from, word for word as in section 7 of the interview guide (a test checks that). */
export const QUESTIONS = {
  owner: {
    payroll: "How many people are on the payroll right now?",
    paidLate: "In the last 12 months, did a finished job pay you late?",
    howManyTimes: "In the last 12 months, how many times were you short for payroll or bills and covered it with a card or a credit line?",
    whichMonth: "Which month was that?",
    cause: "What caused it?",
    shortBy: "How much were you short by?",
    onCardOrLine: "How much of that went on the card or the line?",
    interestOrFees: "What did it cost you in interest or fees?",
    lostDiscount: "Did you lose a supplier discount because of it?",
    aboutHowMuch: "About how much?",
    shortWeek: "In the last 12 months, was there a week when cash was short?",
    whichWeek: "Which week was that?",
    whatDate: "What date did that week start?",
    daysBefore: "How many days before that week was that?",
    anyUnpaid: "Were any customers' invoices unpaid that week?",
    whenDue: "When were they due?",
    whereRecorded: "Where were those unpaid invoices recorded at the time?",
    fromWhatDate: "From what date did they show there as unpaid?",
  },
  practice: {
    howManyPeople: "How many people work at your firm?",
    anyoneOutside: "In the last 12 months, did anyone outside your firm work on a client's books for you?",
    whereBased: "Where were they based?",
    whatTheyDid: "What did they do for you?",
    contractorClient: "Was that for a contractor client?",
    didYouPay: "Did you pay them for it?",
    whenStarted: "When did you start using it?",
    lateBefore: "Before that, were contractor clients' books finished after their date?",
    andSince: "And since?",
    turnedAwayBefore: "Before that, had you turned away new clients?",
    newClientsSince: "Since then, how many new clients have asked you to take on their books?",
    putDownTo: "What do you put that change down to?",
    everyMonth: "How many contractor clients do you close the books for every month?",
    howManyNoDate: "How many of them have no date?",
    lastMonth: "How many contractor clients did you close the books for last month?",
    monthBefore: "How many did you close the books for in the month before?",
    monthBeforeThat: "And in the month before that?",
    finishedAfter: "For how many of them were the books finished after that client's date?",
    stillOpen: "Is any contractor client's close that was due that month still not finished?",
    howMany: "How many?",
    turnedAway: "In the last 12 months, did you turn away a new bookkeeping client?",
    reason: "What was the reason?",
    fee: "What does a client like that pay you a year?",
    everLooked: "Have you ever looked at sending bookkeeping work outside the US?",
    whatDecided: "What decided it?",
    everStopped: "Has a client's contract, an insurer or a rule ever stopped you sending work outside the US?",
    whichOne: "Which one?",
    whatItSaid: "What did it say?",
    stillInForce: "Is it still in force?",
    whichClients: "Which of your clients does it cover?",
  },
} as const;

// ---------------------------------------------------------------- what a program can take from an answer

/** The first whole number said, and 0 for "None" or "No one". A dollar figure is never a count. */
export function count(s: string): number | null {
  if (/^(none|no one)\b/i.test(s)) return 0;
  const m = /(?<![$\d,.])\b\d+\b(?![,.]\d)/.exec(s);
  return m ? Number(m[0]) : null;
}

/** Every dollar figure in the answer, in the order said. */
export function dollars(s: string): number[] {
  return [...s.matchAll(/\$(\d[\d,]*)/g)].map((m) => Number((m[1] ?? "").replace(/,/g, "")));
}

/** A yes or a no, only from an answer that starts with one. Anything else is null: I would have to ask again. */
export function yes(s: string): boolean | null {
  if (/^yes\b/i.test(s)) return true;
  if (/^no\b/i.test(s)) return false;
  return null;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY = 24 * 60 * 60 * 1000;

/**
 * The day in 2026 an answer names, as a number of days, so that two can be subtracted. "The end of June" is taken at
 * the month's last day: the last day those words can mean, which gives the fewest days counted from it
 * (problem-record.md, section 3, settled point 7). An answer that names no day gives null.
 */
export function dayIn2026(s: string): number | null {
  const end = new RegExp(`the end of (${MONTHS.join("|")})`).exec(s);
  if (end) return Date.UTC(2026, MONTHS.indexOf(end[1] ?? "") + 1, 0) / DAY;
  const day = new RegExp(`(${MONTHS.join("|")}) (\\d{1,2})\\b`).exec(s);
  if (day) return Date.UTC(2026, MONTHS.indexOf(day[1] ?? ""), Number(day[2])) / DAY;
  return null;
}

/** How long ago, in months, to one decimal place: a year is 12 months, and weeks go at 30 days a month. */
export function monthsAgo(s: string): number | null {
  const m = /(\d+(?:\.\d+)?) (year|month|week)s? ago/.exec(s);
  if (!m) return null;
  const n = Number(m[1]);
  const months = m[2] === "year" ? n * 12 : m[2] === "month" ? n : (n * 7) / 30;
  return Math.round(months * 10) / 10;
}

// ---------------------------------------------------------------- the parts read by hand

/** An owner's answers that only a person can read. Each is tied to the answer it rests on when the record is read. */
export interface OwnerByHand {
  /** Owners' 2, by the O5 rule. `restsOn` holds the answers in question 2 it was read from, word for word. */
  paidForBooks: { is: boolean; restsOn: string[] };
  /** One for each "What caused it?" asked in B, in the order asked. */
  causes: Gap["cause"][];
  /** The answer to "Where were those unpaid invoices recorded at the time?". null when it wasn't asked. */
  recorded: ShortWeek["recorded"];
}

/** A practice's answers that only a person can read. */
export interface PracticeByHand {
  /** "Where were they based?": true when that is outside the US. null when it wasn't asked. */
  basedOutsideUS: boolean | null;
  /** "What did they do for you?": true when they did a client's monthly books from start to finish. null when it wasn't asked. */
  wholeBooks: boolean | null;
  /** A label for each tool asked about in G, in the order asked. It describes the tool and names no product. */
  toolKinds: string[];
  /** For each tool in G, the answer to "What do you put that change down to?": true when it is the tool. null when it wasn't asked. */
  putDownToTool: (boolean | null)[];
  /** "What was the reason?" after a turn-away: true when the reason given is that there was no room. null when it wasn't asked. */
  reasonIsNoRoom: boolean | null;
  /** "What decided it?", placed in the closed list of reasons. null when it wasn't asked. */
  reason: Reason | null;
  /**
   * A bar they named in question 6. `saysWhat` and `forbidsTheWork` are read from the answer to "What did it say?",
   * `coversEveryClient` from "Which of your clients does it cover?". null when they named none.
   */
  bar: { saysWhat: boolean; forbidsTheWork: boolean; coversEveryClient: boolean } | null;
}

export interface OwnerConversation {
  id: string;
  /** What the tracker row already holds for the firm; not asked on the call. */
  tracker: { trade: Owner["trade"]; state: string };
  blocks: Block[];
  byHand: OwnerByHand;
}
export interface PracticeConversation {
  id: string;
  tracker: { inUS: boolean };
  blocks: Block[];
  byHand: PracticeByHand;
}

// ---------------------------------------------------------------- reading a record

/** One part of a record, with the answer it was read from and who read it. */
export interface Reading {
  part: string;
  block: string;
  question: string;
  answer: string;
  value: unknown;
  by: "program" | "hand";
}
export interface Derived<T> {
  record: T;
  readings: Reading[];
  /** Places where the conversation and the hand readings don't fit together. Empty when all is well. */
  problems: string[];
}

interface QA {
  question: string;
  answer: string;
}

/** The questions of one part with the answer given to each, in the order asked. */
export function pairs(b: Block): QA[] {
  const out: QA[] = [];
  b.turns.forEach((t, i) => {
    if (t[0] !== "me") return;
    const next = b.turns[i + 1];
    out.push({ question: t[1], answer: next && next[0] === "them" ? next[1] : "" });
  });
  return out;
}

class Reader {
  readings: Reading[] = [];
  problems: string[] = [];
  private blocks: Block[];
  private id: string;
  constructor(id: string, blocks: Block[]) {
    this.id = id;
    this.blocks = blocks;
  }
  block(q: string): QA[] | null {
    const b = this.blocks.find((x) => x.q === q);
    return b ? pairs(b) : null;
  }
  /** Writes down that `value` was read from `qa`, and gives it back. */
  note<T>(part: string, block: string, qa: QA, value: T, by: Reading["by"] = "program"): T {
    this.readings.push({ part, block, question: qa.question, answer: qa.answer, value, by });
    return value;
  }
  problem(text: string): void {
    this.problems.push(`${this.id}: ${text}`);
  }
}

const find = (qa: QA[], question: string, nth = 0): QA | null => qa.filter((x) => x.question === question)[nth] ?? null;
/** The question asked straight after `after`, if it is `question`. */
const next = (qa: QA[], after: QA | null, question: string): QA | null => {
  if (!after) return null;
  const following = qa[qa.indexOf(after) + 1];
  return following && following.question === question ? following : null;
};
/** Cuts a part into one stretch for each asking of `question`: the times in B, the tools in G. */
function stretches(qa: QA[], question: string): QA[][] {
  const starts = qa.flatMap((x, i) => (x.question === question ? [i] : []));
  return starts.map((s, n) => qa.slice(s, starts[n + 1] ?? qa.length));
}
const sum = (xs: number[]): number => xs.reduce((a, x) => a + x, 0);

export function deriveOwner(c: OwnerConversation): Derived<Owner> {
  const Q = QUESTIONS.owner;
  const r = new Reader(c.id, c.blocks);

  // Question 1.
  const one = r.block("1");
  const payrollQ = one && find(one, Q.payroll);
  const payroll = payrollQ ? r.note("payroll", "1", payrollQ, count(payrollQ.answer)) : null;

  // Question 2, read by hand under the O5 rule.
  const two = r.block("2");
  let paidForBooks: boolean | null = null;
  if (two) {
    paidForBooks = c.byHand.paidForBooks.is;
    if (c.byHand.paidForBooks.restsOn.length === 0) r.problem("paidForBooks is read by hand and rests on no answer");
    for (const said of c.byHand.paidForBooks.restsOn) {
      const qa = two.find((x) => x.answer === said);
      if (qa) r.note("paidForBooks", "2", qa, paidForBooks, "hand");
      else r.problem(`paidForBooks is said to rest on "${said}", which is not an answer in question 2`);
    }
  }

  // B: one gap for each time they were short and covered it with a card or a credit line.
  const B = r.block("B");
  let gaps: Gap[] | null = null;
  if (B) {
    const times = find(B, Q.howManyTimes);
    const said = times ? r.note("gaps, how many", "B", times, count(times.answer)) : null;
    const each = stretches(B, Q.whichMonth);
    const causesAsked = B.filter((x) => x.question === Q.cause).length;
    if (c.byHand.causes.length !== causesAsked) {
      r.problem(`"${Q.cause}" was asked ${causesAsked} times in B, and ${c.byHand.causes.length} causes are read by hand`);
    }
    gaps = each.map((mine, i) => {
      const part = `gap ${i + 1}`;
      const month = find(mine, Q.whichMonth);
      const cause = find(mine, Q.cause);
      const shortBy = find(mine, Q.shortBy);
      const borrowed = find(mine, Q.onCardOrLine);
      const interest = find(mine, Q.interestOrFees);
      const discount = find(mine, Q.lostDiscount);
      const lost = discount && yes(discount.answer) === true ? next(mine, discount, Q.aboutHowMuch) : null;
      const shortByN = shortBy ? (dollars(shortBy.answer)[0] ?? null) : null;
      const borrowedN = borrowed ? dollars(borrowed.answer) : [];
      if (shortByN !== null && sum(borrowedN) > shortByN) {
        r.problem(`${part}: $${sum(borrowedN)} went on the card or the line, which is more than the $${shortByN} they were short by`);
      }
      return {
        month: month ? r.note(`${part}, month`, "B", month, month.answer.replace(/\.$/, "")) : "",
        cause: cause ? r.note(`${part}, cause`, "B", cause, c.byHand.causes[i] ?? null, "hand") : null,
        shortBy: shortBy ? r.note(`${part}, short by`, "B", shortBy, shortByN) : null,
        borrowed: borrowed ? r.note(`${part}, borrowed`, "B", borrowed, borrowedN) : [],
        cost: {
          interestAndFees: interest
            ? r.note(`${part}, interest and fees`, "B", interest, dollars(interest.answer).length > 0 ? sum(dollars(interest.answer)) : null)
            : null,
          lostDiscounts: !discount
            ? null
            : yes(discount.answer) === false
              ? r.note(`${part}, lost discounts`, "B", discount, 0)
              : lost
                ? r.note(`${part}, lost discounts`, "B", lost, dollars(lost.answer)[0] ?? null)
                : r.note(`${part}, lost discounts`, "B", discount, null),
        },
      };
    });
    if (said !== gaps.length) r.problem(`the answer to B's first question gives ${said} times, and ${gaps.length} were asked about`);
  }

  // Question 4 and B2: the most recent week when cash was short.
  const four = r.block("4");
  let shortWeek: Owner["shortWeek"] = null;
  if (four) {
    const was = find(four, Q.shortWeek);
    if (was && yes(was.answer) === false) shortWeek = r.note("shortWeek", "4", was, "none" as const);
    else if (was) {
      const week = find(four, Q.whatDate) ?? find(four, Q.whichWeek);
      const start = week ? r.note("shortWeek, first day (day of 2026)", "4", week, dayIn2026(week.answer)) : null;
      const found = find(four, Q.daysBefore);
      const unpaid = find(four, Q.anyUnpaid);
      const due = find(four, Q.whenDue);
      const where = find(four, Q.whereRecorded);
      const since = find(four, Q.fromWhatDate);
      const dueDay = due ? dayIn2026(due.answer) : null;
      const sinceDay = since ? dayIn2026(since.answer) : null;
      let pastDue: boolean | null = null;
      if (unpaid && yes(unpaid.answer) === false) pastDue = r.note("shortWeek.pastDueInvoices", "4", unpaid, false);
      else if (unpaid && due) pastDue = r.note("shortWeek.pastDueInvoices", "4", due, dueDay !== null && start !== null ? dueDay < start : null);
      if (c.byHand.recorded !== null && !where) r.problem(`"${Q.whereRecorded}" was not asked, and a place is read by hand`);
      if (sinceDay !== null && start !== null && sinceDay > start) r.problem("the invoice is said to show as unpaid from a day after the short week began");
      shortWeek = {
        foundOutDaysBefore: found ? r.note("shortWeek.foundOutDaysBefore", "4", found, count(found.answer)) : null,
        pastDueInvoices: pastDue,
        recorded: where ? r.note("shortWeek.recorded", "4", where, c.byHand.recorded, "hand") : null,
        shownUnpaidDaysBefore: since
          ? r.note("shortWeek.shownUnpaidDaysBefore", "4", since, sinceDay !== null && start !== null ? start - sinceDay : null)
          : null,
      };
    }
  }

  return {
    record: { id: c.id, trade: c.tracker.trade, state: c.tracker.state, payroll, paidForBooks, gaps, shortWeek },
    readings: r.readings,
    problems: r.problems,
  };
}

export function derivePractice(c: PracticeConversation): Derived<Practice> {
  const Q = QUESTIONS.practice;
  const r = new Reader(c.id, c.blocks);
  const hand = c.byHand;

  // First minute.
  const first = r.block("first minute");
  const staffQ = first && find(first, Q.howManyPeople);
  const staff = staffQ ? r.note("staff", "first minute", staffQ, count(staffQ.answer)) : null;

  // Question 2: where the work went, and whether a whole close was handed over and paid for.
  const two = r.block("2");
  let workSentOutsideUS: boolean | null = null;
  let handedOverAWholeClose: boolean | null = null;
  const outside = two && find(two, Q.anyoneOutside);
  if (two && outside) {
    const based = find(two, Q.whereBased);
    const did = find(two, Q.whatTheyDid);
    if (yes(outside.answer) === false) {
      workSentOutsideUS = r.note("workSentOutsideUS", "2", outside, false);
      handedOverAWholeClose = r.note("handedOverAWholeClose", "2", outside, false);
    } else {
      if (based) workSentOutsideUS = r.note("workSentOutsideUS", "2", based, hand.basedOutsideUS, "hand");
      if (did) {
        r.note("handedOverAWholeClose, did the whole books", "2", did, hand.wholeBooks, "hand");
        const contractor = find(two, Q.contractorClient);
        const paid = find(two, Q.didYouPay);
        const forContractor = contractor ? r.note("handedOverAWholeClose, for a contractor client", "2", contractor, yes(contractor.answer)) : null;
        const wasPaid = paid ? r.note("handedOverAWholeClose, paid for", "2", paid, yes(paid.answer)) : null;
        if (hand.wholeBooks === false || forContractor === false || wasPaid === false) handedOverAWholeClose = false;
        else if (hand.wholeBooks === true && forContractor === true && wasPaid === true) handedOverAWholeClose = true;
      }
    }
    if (hand.basedOutsideUS !== null && !based) r.problem(`"${Q.whereBased}" was not asked, and a place is read by hand`);
    if (hand.wholeBooks !== null && !did) r.problem(`"${Q.whatTheyDid}" was not asked, and the work is read by hand`);
    if (based && hand.basedOutsideUS === null) r.problem(`"${Q.whereBased}" was asked, and no place is read by hand`);
    if (did && hand.wholeBooks === null) r.problem(`"${Q.whatTheyDid}" was asked, and the work is not read by hand`);
  }

  // Question 3 and G: one tool for each "When did you start using it?".
  const G = r.block("G");
  let tools: Tool[] | null = null;
  if (r.block("3")) {
    const each = G ? stretches(G, Q.whenStarted) : [];
    if (hand.toolKinds.length !== each.length || hand.putDownToTool.length !== each.length) {
      r.problem(`${each.length} tools were asked about in G, and ${hand.toolKinds.length} labels and ${hand.putDownToTool.length} "put down to" readings are given by hand`);
    }
    tools = each.map((mine, i) => {
      const part = `tool ${i + 1}`;
      const started = find(mine, Q.whenStarted);
      const lateBefore = find(mine, Q.lateBefore);
      const lateSince = next(mine, lateBefore, Q.andSince);
      const awayBefore = find(mine, Q.turnedAwayBefore);
      const awaySince = next(mine, awayBefore, Q.andSince);
      const asked = find(mine, Q.newClientsSince);
      const put = find(mine, Q.putDownTo);
      if (!put && (hand.putDownToTool[i] ?? null) !== null) r.problem(`${part}: "${Q.putDownTo}" was not asked, and an answer is read by hand`);
      if (put && (hand.putDownToTool[i] ?? null) === null) r.problem(`${part}: "${Q.putDownTo}" was asked, and no answer is read by hand`);
      return {
        kind: hand.toolKinds[i] ?? "",
        monthsInUse: started ? r.note(`${part}, months in use`, "G", started, monthsAgo(started.answer)) : null,
        lateBefore: lateBefore ? r.note(`${part}, late before`, "G", lateBefore, yes(lateBefore.answer)) : null,
        lateSince: lateSince ? r.note(`${part}, late since`, "G", lateSince, yes(lateSince.answer)) : null,
        turnedAwayBefore: awayBefore ? r.note(`${part}, turned away before`, "G", awayBefore, yes(awayBefore.answer)) : null,
        turnedAwaySince: awaySince ? r.note(`${part}, turned away since`, "G", awaySince, yes(awaySince.answer)) : null,
        newClientsAskedSince: asked ? r.note(`${part}, new clients asked since`, "G", asked, count(asked.answer)) : null,
        putDownToTool: put ? r.note(`${part}, put down to the tool`, "G", put, hand.putDownToTool[i] ?? null, "hand") : null,
      };
    });
  }

  // F: the group, the last 3 months, and the clients turned away for lack of room.
  const F = r.block("F");
  let monthlyContractorClients: number | null = null;
  let months: [Month, Month, Month] | null = null;
  let turnedAwayForRoom: number | null = null;
  let fees: (number | null)[] = [];
  if (F) {
    const every = find(F, Q.everyMonth);
    monthlyContractorClients = every ? r.note("monthlyContractorClients", "F", every, count(every.answer)) : null;
    const undated = find(F, Q.howManyNoDate);
    const noDate = undated ? r.note("clients with no date, each month", "F", undated, count(undated.answer)) : 0;
    const month = (n: number, closedQ: string, label: string): Month => {
      const closed = find(F, closedQ);
      const late = find(F, Q.finishedAfter, n);
      const open = find(F, Q.stillOpen, n);
      const howMany = open && yes(open.answer) === true ? next(F, open, Q.howMany) : null;
      const closedN = closed ? r.note(`${label}, closed`, "F", closed, count(closed.answer)) : null;
      const lateN = late ? r.note(`${label}, finished after the date`, "F", late, count(late.answer)) : null;
      // A close still not finished after its date is late, and that client is in the month's count.
      const openN = !open
        ? 0
        : yes(open.answer) === false
          ? r.note(`${label}, still not finished`, "F", open, 0)
          : howMany
            ? r.note(`${label}, still not finished`, "F", howMany, count(howMany.answer))
            : r.note(`${label}, still not finished`, "F", open, null);
      const m: Month = {
        clients: closedN === null || openN === null ? null : closedN + openN,
        late: lateN === null || openN === null ? null : lateN + openN,
        noDate,
      };
      if (m.clients !== null && m.late !== null && m.late > m.clients) r.problem(`${label}: ${m.late} closes late or still open, of ${m.clients} clients`);
      else if (m.clients !== null && m.late !== null && noDate !== null && m.late + noDate > m.clients) {
        r.problem(`${label}: ${m.late} late and ${noDate} with no date come to more than the ${m.clients} clients`);
      }
      return m;
    };
    months = [month(0, Q.lastMonth, "last month"), month(1, Q.monthBefore, "the month before"), month(2, Q.monthBeforeThat, "the month before that")];

    const away = find(F, Q.turnedAway);
    const reason = find(F, Q.reason);
    if (reason && hand.reasonIsNoRoom === null) r.problem(`"${Q.reason}" was asked in F, and the reason is not read by hand`);
    if (!reason && hand.reasonIsNoRoom !== null) r.problem(`"${Q.reason}" was not asked in F, and a reason is read by hand`);
    if (away && yes(away.answer) === false) turnedAwayForRoom = r.note("turnedAwayForRoom", "F", away, 0);
    else if (away) {
      const howMany = next(F, away, Q.howMany);
      const all = howMany ? r.note("turned away, all reasons", "F", howMany, count(howMany.answer)) : null;
      if (reason) {
        r.note("turned away, the reason is no room", "F", reason, hand.reasonIsNoRoom, "hand");
        // The number said with the reason; when one reason is given for all of them at once, all of them.
        turnedAwayForRoom = r.note("turnedAwayForRoom", "F", reason, hand.reasonIsNoRoom === true ? (count(reason.answer) ?? all) : 0);
        if (turnedAwayForRoom !== null && all !== null && turnedAwayForRoom > all) {
          r.problem(`${turnedAwayForRoom} are said to be turned away for lack of room, of ${all} turned away`);
        }
      }
    }
    const fee = find(F, Q.fee);
    if (fee) {
      const range = /\$(\d[\d,]*) to \$(\d[\d,]*)/.exec(fee.answer);
      const said = dollars(fee.answer);
      const n = turnedAwayForRoom ?? said.length;
      if (range && said[0] !== undefined && said[1] !== undefined) {
        // One range given for all of them: each is taken at its midpoint (settled point 5).
        fees = r.note("fees", "F", fee, Array.from({ length: n }, () => ((said[0] ?? 0) + (said[1] ?? 0)) / 2));
      } else {
        // One figure each, in the order said; a client they gave no figure for is null.
        fees = r.note("fees", "F", fee, Array.from({ length: Math.max(n, said.length) }, (_, i) => said[i] ?? null));
      }
    }
  }

  // Question 6.
  const six = r.block("6");
  let p5: P5Answer | null = null;
  if (six) {
    const looked = find(six, Q.everLooked);
    const decided = find(six, Q.whatDecided);
    const stopped = find(six, Q.everStopped);
    if (!looked || yes(looked.answer) === null) r.problem(`"${Q.everLooked}" has no yes or no`);
    if (!stopped) r.problem(`"${Q.everStopped}" was not asked`);
    if (!decided && hand.reason !== null) r.problem(`"${Q.whatDecided}" was not asked, and a reason is read by hand`);
    if (decided && hand.reason === null) r.problem(`"${Q.whatDecided}" was asked, and no reason is read by hand`);
    let bar: P5Answer["bar"] = "none";
    const named = stopped !== null && yes(stopped.answer) !== false;
    if (stopped && !named) {
      r.note("p5.bar", "6", stopped, bar);
      if (hand.bar !== null) r.problem("a bar is read by hand, and they named none");
    } else if (stopped) {
      const which = find(six, Q.whichOne);
      const said = find(six, Q.whatItSaid);
      const inForce = find(six, Q.stillInForce);
      const covers = find(six, Q.whichClients);
      if (hand.bar === null) r.problem("they named a bar, and it is not read by hand");
      if (which) r.note("p5.bar, which one", "6", which, which.answer);
      if (said) r.note("p5.bar, says what it says and forbids the work", "6", said, hand.bar ? hand.bar.saysWhat && hand.bar.forbidsTheWork : null, "hand");
      const still = inForce ? r.note("p5.bar, still in force", "6", inForce, yes(inForce.answer)) : null;
      if (covers) r.note("p5.bar, covers every client", "6", covers, hand.bar ? hand.bar.coversEveryClient : null, "hand");
      const confirmed =
        which !== null && said !== null && covers !== null && hand.bar !== null && hand.bar.saysWhat && hand.bar.forbidsTheWork && hand.bar.coversEveryClient && still === true;
      bar = confirmed ? "confirmed" : "not confirmed";
    }
    p5 = {
      looked: looked ? r.note("p5.looked", "6", looked, yes(looked.answer) === true) : false,
      reason: decided ? r.note("p5.reason", "6", decided, hand.reason, "hand") : null,
      bar,
    };
  } else if (hand.reason !== null || hand.bar !== null) r.problem("question 6 was not asked, and a reason or a bar is read by hand");

  return {
    record: {
      id: c.id,
      inUS: c.tracker.inUS,
      staff,
      monthlyContractorClients,
      workSentOutsideUS,
      handedOverAWholeClose,
      months,
      turnedAwayForRoom,
      fees,
      tools,
      p5,
    },
    readings: r.readings,
    problems: r.problems,
  };
}
