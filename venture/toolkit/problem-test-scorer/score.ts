// Scores step 12's six problem tests by the rules in venture/docs/problem-record.md, section 3:
// "Second revision of the tests", read with "The open points, settled" (10 December 2026).
// Written by Claude on 10 December 2026, after score.test.ts. Changed the same day after Codex's eighth review of step 9,
// again tests first: the guard's population, places and rounds, P4's missing answers, the reports tied to P1's places.
// Changed again that day at about 14:20 UTC, tests first, for the founder's pick on O1: the share of the owners measured,
// with at least 3 measured. It replaces Claude's pick of that morning (7 of the 10 measured, 11 of the 15).
//
// A record holds what the question lists in venture/docs/discovery/interview-guide.md, section 7,
// collect, by tracker ID. No name, firm or contact detail ever goes in a record. `null` always means
// "the person couldn't say, or wasn't asked".

export const SIZE_FLOOR = 7500; // dollars the owner was short by, each gap
export const COST_FLOOR = 375; // interest, fees and lost discounts together, each gap
export const OWNER_PLACES = 10;
export const PRACTICE_PLACES = 5;
export const EXTRA_PLACES = 5;
/** The fewest owners measured that give O1 a verdict (the founder's pick, 10 December 2026). Fewer is "too few to judge". */
export const O1_MIN_MEASURED = 3;

/** A share worked by dividing, never by rounding: `counts` of `of` is at least `num` in every `den`. */
const inEvery = (counts: number, of: number, num: number, den: number): boolean => counts * den >= of * num;

export type Verdict = "pass" | "fail" | "extra round" | "too few to judge" | "not tested" | "not finished";

/** The people talked to in one round, in the order they were talked to. `closed`: the round's closing day has passed. */
export interface Round<T> {
  people: T[];
  closed: boolean;
}

// ---------------------------------------------------------------- owners

/**
 * What one shortfall cost, in two parts, one for each question in owners' B. null is a part the owner couldn't put a
 * figure on, or wasn't asked about; 0 is a stated "nothing". A gap's cost is ruled out only when both parts are stated.
 */
export interface GapCost {
  /** "What did it cost you in interest or fees?", across every card and line used for this shortfall. */
  interestAndFees: number | null;
  /** "Did you lose a supplier discount because of it?" and "About how much?" A stated "no" is 0. */
  lostDiscounts: number | null;
}

/** One shortfall the owner covered, in whole or in part, with a card or a credit line (owners' B). */
export interface Gap {
  month: string;
  /** "What caused it?" */
  cause: "finished job not yet paid" | "other" | null;
  /** "How much were you short by?" */
  shortBy: number | null;
  /** "How much of that went on the card or the line?", one figure for each card or line used for this shortfall. */
  borrowed: (number | null)[];
  /** Interest and fees, and lost discounts. For a shortfall from another cause neither is asked, so both are null. */
  cost: GapCost;
}

/** The most recent week in the last 12 months when cash was short (owners' 4 and B2). */
export interface ShortWeek {
  /** "How many days before that week was that?" 0 means they found out in that week. */
  foundOutDaysBefore: number | null;
  /** Whether any customer's invoice was already past due in that week. */
  pastDueInvoices: boolean | null;
  /** "Where were those unpaid invoices recorded at the time?" */
  recorded: "own records" | "nowhere" | null;
  /** For how many days before that week they had shown there as unpaid. */
  shownUnpaidDaysBefore: number | null;
}

export interface Owner {
  id: string;
  trade: "hvac" | "plumbing" | "electrical" | "other";
  state: string;
  /** Owners' question 1. */
  payroll: number | null;
  /** Owners' question 2, by the O5 rule: paid an outside person or firm, or an employee hired mainly for the books, in the last 12 months. */
  paidForBooks: boolean | null;
  /** Owners' B. An empty list means none; null means B wasn't asked. */
  gaps: Gap[] | null;
  /** Owners' 4 and B2. "none" means no short week in the last 12 months; null means not asked. */
  shortWeek: ShortWeek | "none" | null;
}

/** Only someone inside the statement's "who" fills a place: an HVAC owner in Florida or Arizona with 5 to 20 on the payroll. */
export function ownerInWho(o: Owner): boolean {
  return o.trade === "hvac" && (o.state === "FL" || o.state === "AZ") && o.payroll !== null && o.payroll >= 5 && o.payroll <= 20;
}

type Part = "meets" | "ruled out" | "unknown";
const sumKnown = (xs: (number | null)[]): number => xs.reduce<number>((a, x) => a + (x ?? 0), 0);

function sizeOf(g: Gap): Part {
  if (g.shortBy !== null) return g.shortBy >= SIZE_FLOOR ? "meets" : "ruled out";
  // Only the amount borrowed is known: it is the least the gap can have been.
  return sumKnown(g.borrowed) >= SIZE_FLOOR ? "meets" : "unknown";
}

function costOf(g: Gap): Part {
  // The parts they can state already reach the floor: the missing part can only add.
  const parts = [g.cost.interestAndFees, g.cost.lostDiscounts];
  if (sumKnown(parts) >= COST_FLOOR) return "meets";
  // Ruled out only when both parts are stated: a figure for interest alone says nothing about a lost discount.
  return parts.every((c) => c !== null) ? "ruled out" : "unknown";
}

export type GapStatus = "meets" | "ruled out" | "unknown" | "not an O1 gap";

export function gapStatus(g: Gap): GapStatus {
  if (g.cause === "other") return "not an O1 gap";
  const size = sizeOf(g);
  const cost = costOf(g);
  if (size === "ruled out" || cost === "ruled out") return "ruled out";
  if (g.cause === null) return "unknown";
  return size === "meets" && cost === "meets" ? "meets" : "unknown";
}

export type Standing = "counts" | "does not count" | "not measured";

export function ownerO1(o: Owner): Standing {
  if (o.gaps === null) return "not measured";
  const statuses = o.gaps.map(gapStatus);
  const meets = statuses.filter((s) => s === "meets").length;
  const unknown = statuses.filter((s) => s === "unknown").length;
  if (meets >= 2) return "counts";
  if (meets + unknown < 2) return "does not count";
  return "not measured";
}

/**
 * The guard's population: owners who had 2 gaps of $7,500 or more from unpaid finished jobs. A shortfall whose cause the
 * owner can't give is not yet such a gap, so it puts nobody on either side of the guard.
 */
function hadTwoBigGaps(o: Owner): boolean {
  return (o.gaps ?? []).filter((g) => g.cause === "finished job not yet paid" && sizeOf(g) === "meets").length >= 2;
}

export interface O1Result {
  test: "O1";
  verdict: Verdict;
  stage: "first round" | "after the extra round";
  /** Places filled by owners inside the statement's "who". */
  places: number;
  measured: number;
  counts: number;
  notMeasured: number;
  /** True when more than half of the owners with 2 big gaps can't be scored on cost. */
  guard: boolean;
  /** Owners outside the "who": scored by the same rules, reported beside, never in a place. `ownersBeside` gives their scores. */
  reportedBeside: number;
  /** Owners inside the "who" talked to after the places of their round were full: they fill no place in either round. */
  beyondPlaces: number;
}

function tallyO1(owners: Owner[]) {
  const standings = owners.map(ownerO1);
  const counts = standings.filter((s) => s === "counts").length;
  const doesNot = standings.filter((s) => s === "does not count").length;
  const notMeasured = standings.filter((s) => s === "not measured").length;
  const big = owners.filter(hadTwoBigGaps);
  const bigNotMeasured = big.filter((o) => ownerO1(o) === "not measured").length;
  return { counts, measured: counts + doesNot, notMeasured, guard: bigNotMeasured * 2 > big.length };
}

/**
 * Who fills the places, in the order they were talked to. The first round fills its own places and the extra round fills
 * the extra ones. Someone talked to in the first round after its places were full fills no extra-round place: an extra
 * round is started, and given its closing day, only after the first round has been read (problem-record.md, settled point 6).
 */
function takePlaces<T>(first: Round<T>, extra: Round<T> | undefined, fills: (p: T) => boolean, n: number) {
  const inFirst = first.people.filter(fills);
  const inExtra = extra ? extra.people.filter(fills) : [];
  const base = inFirst.slice(0, n);
  const more = inExtra.slice(0, EXTRA_PLACES);
  return { base, more, beyond: inFirst.length - base.length + (inExtra.length - more.length) };
}

function outside<T>(first: Round<T>, extra: Round<T> | undefined, inside: (p: T) => boolean): T[] {
  return [...first.people, ...(extra ? extra.people : [])].filter((p) => !inside(p));
}

export function scoreO1(first: Round<Owner>, extra?: Round<Owner>): O1Result {
  const { base, more, beyond } = takePlaces(first, extra, ownerInWho, OWNER_PLACES);
  const beside = outside(first, extra, ownerInWho).length;
  const t1 = tallyO1(base);
  const out = (verdict: Verdict, stage: O1Result["stage"], t: ReturnType<typeof tallyO1>, places: number): O1Result => ({
    test: "O1",
    verdict,
    stage,
    places,
    measured: t.measured,
    counts: t.counts,
    notMeasured: t.notMeasured,
    guard: t.guard,
    reportedBeside: beside,
    beyondPlaces: beyond,
  });
  if (base.length < OWNER_PLACES) return out(first.closed ? "not tested" : "not finished", "first round", t1, base.length);
  if (t1.guard) return out("not tested", "first round", t1, base.length);
  // Settled point 1 as the founder changed it on 10 December 2026: the share of the owners measured, at least 3 in every
  // 10, with at least 3 owners measured. One short of that mark is the extra round, and two or more short fails.
  let afterFirst: Verdict = "too few to judge";
  if (t1.measured >= O1_MIN_MEASURED) {
    if (inEvery(t1.counts, t1.measured, 3, 10)) return out("pass", "first round", t1, base.length);
    if (!inEvery(t1.counts + 1, t1.measured, 3, 10)) return out("fail", "first round", t1, base.length);
    afterFirst = "extra round";
  }
  // One short, or fewer than 3 owners measured: 5 more owners, once.
  if (more.length < EXTRA_PLACES) return out(extra?.closed ? "not tested" : afterFirst, "first round", t1, base.length);
  const all = [...base, ...more];
  const t2 = tallyO1(all);
  if (t2.guard || t2.measured < O1_MIN_MEASURED) return out("not tested", "after the extra round", t2, all.length);
  // After the extra round: 4 in every 15 of the owners measured in the two rounds together. There is no third round.
  return out(inEvery(t2.counts, t2.measured, 4, 15) ? "pass" : "fail", "after the extra round", t2, all.length);
}

export type O2Standing = Standing | "no short week";

export function ownerO2(o: Owner): O2Standing {
  const w = o.shortWeek;
  if (w === "none") return "no short week";
  if (w === null) return "not measured";
  const ruledOut =
    (w.foundOutDaysBefore !== null && w.foundOutDaysBefore > 7) ||
    w.pastDueInvoices === false ||
    w.recorded === "nowhere" ||
    (w.shownUnpaidDaysBefore !== null && w.shownUnpaidDaysBefore < 14);
  if (ruledOut) return "does not count";
  const missing = w.foundOutDaysBefore === null || w.pastDueInvoices === null || w.recorded === null || w.shownUnpaidDaysBefore === null;
  return missing ? "not measured" : "counts";
}

export interface ShareResult {
  verdict: Verdict;
  stage: "first round" | "after the extra round";
  places: number;
  measured: number;
  counts: number;
}

export function scoreO2(first: Round<Owner>, extra?: Round<Owner>): ShareResult & { test: "O2" } {
  const { base, more } = takePlaces(first, extra, ownerInWho, OWNER_PLACES);
  const tally = (owners: Owner[]) => {
    const s = owners.map(ownerO2);
    const counts = s.filter((x) => x === "counts").length;
    return { counts, measured: counts + s.filter((x) => x === "does not count").length };
  };
  const t1 = tally(base);
  const out = (verdict: Verdict, stage: ShareResult["stage"], t: ReturnType<typeof tally>, places: number) => ({
    test: "O2" as const,
    verdict,
    stage,
    places,
    measured: t.measured,
    counts: t.counts,
  });
  if (base.length < OWNER_PLACES) return out(first.closed ? "not tested" : "not finished", "first round", t1, base.length);
  // At least half of the owners who had a short week and could be measured.
  if (t1.measured >= 3) return out(t1.counts * 2 >= t1.measured ? "pass" : "fail", "first round", t1, base.length);
  if (more.length < EXTRA_PLACES) return out(extra?.closed ? "not tested" : "too few to judge", "first round", t1, base.length);
  const all = [...base, ...more];
  const t2 = tally(all);
  if (t2.measured < 3) return out("not tested", "after the extra round", t2, all.length);
  return out(t2.counts * 2 >= t2.measured ? "pass" : "fail", "after the extra round", t2, all.length);
}

export interface O5Result {
  test: "O5";
  verdict: Verdict;
  stage: "first round" | "after the extra round";
  places: number;
  counts: number;
  /** The same count among the owners who count for O1: reported beside, with no pass mark. */
  amongO1: { owners: number; paid: number };
}

export function scoreO5(first: Round<Owner>, extra?: Round<Owner>): O5Result {
  // An owner who wasn't asked question 2 doesn't fill a place.
  const fills = (o: Owner) => ownerInWho(o) && o.paidForBooks !== null;
  const { base, more } = takePlaces(first, extra, fills, OWNER_PLACES);
  const paid = (owners: Owner[]) => owners.filter((o) => o.paidForBooks === true).length;
  const among = (owners: Owner[]) => {
    const o1 = owners.filter((o) => ownerO1(o) === "counts");
    return { owners: o1.length, paid: paid(o1) };
  };
  const out = (verdict: Verdict, stage: O5Result["stage"], owners: Owner[]): O5Result => ({
    test: "O5",
    verdict,
    stage,
    places: owners.length,
    counts: paid(owners),
    amongO1: among(owners),
  });
  if (base.length < OWNER_PLACES) return out(first.closed ? "not tested" : "not finished", "first round", base);
  const c1 = paid(base);
  if (c1 >= 3) return out("pass", "first round", base);
  if (c1 <= 1) return out("fail", "first round", base);
  if (more.length < EXTRA_PLACES) return out(extra?.closed ? "not tested" : "extra round", "first round", base);
  const all = [...base, ...more];
  return out(paid(all) >= 4 ? "pass" : "fail", "after the extra round", all);
}

/** Owners outside the statement's "who": scored by the same rules and reported beside the tests, one line each. They never fill a place. */
export function ownersBeside(first: Round<Owner>, extra?: Round<Owner>): { id: string; O1: Standing; O2: O2Standing; O5: boolean | null }[] {
  return outside(first, extra, ownerInWho).map((o) => ({ id: o.id, O1: ownerO1(o), O2: ownerO2(o), O5: o.paidForBooks }));
}

// ---------------------------------------------------------------- practices

/** One of the last 3 months (practices' F). Clients with no date are inside `clients` and are never in `late`. */
export interface Month {
  clients: number | null;
  late: number | null;
  noDate: number | null;
}

/** One software or AI tool the practice named (practices' 3 and G). `kind` describes the tool, never a person. */
export interface Tool {
  kind: string;
  monthsInUse: number | null;
  lateBefore: boolean | null;
  lateSince: boolean | null;
  turnedAwayBefore: boolean | null;
  turnedAwaySince: boolean | null;
  /** "Since then, how many new clients have asked you to take on their books?" */
  newClientsAskedSince: number | null;
  /** "What do you put that change down to?": true only when they put both changes down to the tool. */
  putDownToTool: boolean | null;
}

/** The closed list of reasons (problem-record.md, section 3, settled point 4). Only "the work" is one the founder could address. */
export type Reason = "the work" | "no need" | "price" | "clients would not like it" | "security worry" | "unclear";

/** Practices' question 6. */
export interface P5Answer {
  /** "Have you ever looked at sending bookkeeping work outside the US?" */
  looked: boolean;
  reason: Reason | null;
  /** Confirmed: they can say which contract, insurer's rule or law, what it says, and that it is still in force. */
  bar: "confirmed" | "not confirmed" | "none";
}

export interface Practice {
  id: string;
  inUS: boolean;
  /** First-minute screen. */
  staff: number | null;
  /** F's first answer, not question 1's. */
  monthlyContractorClients: number | null;
  /** Question 2 and "Where were they based?": whether any of that work went outside the US in the last 12 months. */
  workSentOutsideUS: boolean | null;
  /** Question 2's follow-ups: in the last 12 months the practice paid someone outside the firm to do a contractor client's monthly books start to finish. */
  handedOverAWholeClose: boolean | null;
  /** F: last month, the month before, and the month before that. */
  months: [Month, Month, Month] | null;
  /** F: new clients turned away in the last 12 months because there was no room. */
  turnedAwayForRoom: number | null;
  /** F: what a client like each of those pays a year, one figure for each. */
  fees: (number | null)[];
  /** Question 3 and G. An empty list means no tool; null means not asked. */
  tools: Tool[] | null;
  /** Question 6. null means not asked. */
  p5: P5Answer | null;
}

/** The group: a US practice of 1 to 10 staff that closes the books every month for at least 5 contractor clients and sends none of that work outside the US. */
export function practiceInGroup(p: Practice): boolean {
  return (
    p.inUS &&
    p.staff !== null &&
    p.staff >= 1 &&
    p.staff <= 10 &&
    p.monthlyContractorClients !== null &&
    p.monthlyContractorClients >= 5 &&
    p.workSentOutsideUS === false
  );
}

export type MonthStatus = "late" | "not late" | "unknown";

/** A late month: the clients whose books were finished after their date, divided by all the contractor clients closed that month, come to 0.5 or more. */
export function monthStatus(m: Month): MonthStatus {
  if (m.clients === null || m.late === null) return "unknown";
  if (m.clients === 0) return "not late";
  return m.late * 2 >= m.clients ? "late" : "not late";
}

export type PartMet = "met" | "not met" | "unknown";

export function latenessOf(p: Practice): PartMet {
  const statuses: MonthStatus[] = p.months ? p.months.map(monthStatus) : ["unknown", "unknown", "unknown"];
  const late = statuses.filter((s) => s === "late").length;
  const unknown = statuses.filter((s) => s === "unknown").length;
  if (late >= 2) return "met";
  if (late + unknown < 2) return "not met";
  return "unknown";
}

function turnAwaysOf(p: Practice): PartMet {
  if (p.turnedAwayForRoom === null) return "unknown";
  return p.turnedAwayForRoom >= 2 ? "met" : "not met";
}

export function practiceP1(p: Practice): Standing {
  const late = latenessOf(p);
  const turned = turnAwaysOf(p);
  if (late === "met" && turned === "met") return "counts";
  if (late === "not met" || turned === "not met") return "does not count";
  return "not measured";
}

/**
 * Settled point 3: a practice where more than half of the contractor clients it closed had no date, over the months it
 * gave counts for. Lateness could hardly show there, so the report marks it; the mark changes no score.
 */
export function mostlyNoDates(p: Practice): boolean {
  const known = (p.months ?? []).filter((m) => m.clients !== null && m.noDate !== null);
  const clients = known.reduce((n, m) => n + (m.clients as number), 0);
  const noDate = known.reduce((n, m) => n + (m.noDate as number), 0);
  return clients > 0 && noDate * 2 > clients;
}

export interface P1Result {
  test: "P1";
  verdict: Verdict;
  stage: "first round" | "after the extra round";
  places: number;
  counts: number;
  /** Practices in the group that couldn't be measured: they fill no place. */
  notMeasured: number;
  /** Practices outside the group: reported apart. `practicesBeside` gives their scores. */
  reportedBeside: number;
  /** Practices in the group that could be measured, talked to after the places of their round were full: in no place. */
  beyondPlaces: number;
  /** IDs of the practices in the places that are marked "mostly no dates". */
  mostlyNoDates: string[];
}

const fillsP1 = (p: Practice): boolean => practiceInGroup(p) && practiceP1(p) !== "not measured";
const countP1 = (ps: Practice[]): number => ps.filter((p) => practiceP1(p) === "counts").length;

/** The practices P1 is read on: the 5 places, and 5 more only when the first round gave exactly 1 and the extra round is full. */
function p1Places(first: Round<Practice>, extra?: Round<Practice>) {
  const { base, more, beyond } = takePlaces(first, extra, fillsP1, PRACTICE_PLACES);
  const extended = base.length === PRACTICE_PLACES && countP1(base) === 1 && more.length === EXTRA_PLACES;
  return { base, more, beyond, read: extended ? [...base, ...more] : base };
}

export function scoreP1(first: Round<Practice>, extra?: Round<Practice>): P1Result {
  const { base, more, beyond, read } = p1Places(first, extra);
  const everyone = [...first.people, ...(extra ? extra.people : [])];
  const notMeasured = everyone.filter((p) => practiceInGroup(p) && practiceP1(p) === "not measured").length;
  const reportedBeside = outside(first, extra, practiceInGroup).length;
  const out = (verdict: Verdict, stage: P1Result["stage"], ps: Practice[]): P1Result => ({
    test: "P1",
    verdict,
    stage,
    places: ps.length,
    counts: countP1(ps),
    notMeasured,
    reportedBeside,
    beyondPlaces: beyond,
    mostlyNoDates: ps.filter(mostlyNoDates).map((p) => p.id),
  });
  if (base.length < PRACTICE_PLACES) return out(first.closed ? "not tested" : "not finished", "first round", base);
  const c1 = countP1(base);
  if (c1 >= 2) return out("pass", "first round", base);
  if (c1 === 0) return out("fail", "first round", base);
  if (more.length < EXTRA_PLACES) return out(extra?.closed ? "not tested" : "extra round", "first round", base);
  return out(countP1(read) >= 4 ? "pass" : "fail", "after the extra round", read);
}

const middle = (xs: number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? (s[mid] as number) : ((s[mid - 1] as number) + (s[mid] as number)) / 2;
};

export interface Figure {
  /** holds: inside the statement's figure. rewritten: outside it, so the statement takes the middle heard. */
  status: "holds" | "rewritten" | "not tested";
  middle: number | null;
}

export interface P1Figures {
  /** Practices that count for P1, among those P1 was read on (its places). */
  practices: number;
  /** Clients turned away for lack of room, against the statement's "about 3". */
  count: Figure;
  /** What one such client pays a year, against "$4,000 to $6,000". */
  fee: Figure;
  /** Fees a practice did not earn that year, against "$12,000 to $18,000". */
  total: Figure;
  /** Every figure heard, reported whatever the status. */
  heard: { id: string; count: number; fees: (number | null)[] }[];
}

/**
 * Settled point 5: each practice that counts has one voice in each middle; a figure needs 3 practices or it is "not tested".
 * Read on the practices P1 itself was read on, so someone beyond the places, or in a round P1 never used, can't move a figure.
 */
export function p1Figures(first: Round<Practice>, extra?: Round<Practice>): P1Figures {
  const counting = p1Places(first, extra).read.filter((p) => practiceP1(p) === "counts");
  const heard = counting.map((p) => ({ id: p.id, count: p.turnedAwayForRoom as number, fees: p.fees }));
  const figure = (values: number[], lo: number, hi: number): Figure => {
    if (values.length < 3) return { status: "not tested", middle: null };
    const m = middle(values);
    return { status: m >= lo && m <= hi ? "holds" : "rewritten", middle: m };
  };
  // A practice that can't give a fee for every client it turned away is left out of the two fee figures.
  const withFees = heard.filter((h) => h.fees.length === h.count && h.fees.every((f) => f !== null));
  const feesOf = (h: (typeof heard)[number]) => h.fees as number[];
  return {
    practices: counting.length,
    count: figure(heard.map((h) => h.count), 3, 3),
    fee: figure(withFees.map((h) => middle(feesOf(h))), 4000, 6000),
    total: figure(withFees.map((h) => feesOf(h).reduce((a, b) => a + b, 0)), 12000, 18000),
    heard,
  };
}

/** In P4's share: "counts" and "does not count". Left out of it, each under its own label: the other three. */
export type P4Standing = "counts" | "does not count" | "too new to say" | "not measured" | "not asked";

/**
 * P4, "what ended needs": a tool in use 3 months or more ended both problems, the practice's own counts in F agree, and
 * new clients have asked since. The practice's own counts are read first. A practice that says both ended is then
 * "too new to say" when the tool is under 3 months old or no new client has asked since, and "not measured" when it
 * can't say how long it has used the tool, how many have asked, or what one of the last 3 months' counts were.
 */
export function practiceP4(p: Practice): P4Standing {
  if (p.tools === null) return "not asked";
  const months: MonthStatus[] = p.months ? p.months.map(monthStatus) : ["unknown", "unknown", "unknown"];
  let tooNew = false;
  let notMeasured = false;
  for (const t of p.tools) {
    const saysBothEnded =
      t.lateBefore === true && t.turnedAwayBefore === true && t.lateSince === false && t.turnedAwaySince === false && t.putDownToTool === true;
    if (!saysBothEnded) continue;
    if (months.includes("late")) continue; // its own counts say the late closes haven't ended, however new the tool
    if ((t.monthsInUse !== null && t.monthsInUse < 3) || t.newClientsAskedSince === 0) tooNew = true;
    else if (t.monthsInUse === null || t.newClientsAskedSince === null || months.includes("unknown")) notMeasured = true;
    else return "counts";
  }
  return tooNew ? "too new to say" : notMeasured ? "not measured" : "does not count";
}

/** In P5's share: "counts" and "does not count". Left out of it: "never considered" and "not asked". */
export type P5Standing = "counts" | "does not count" | "never considered" | "not asked";

/** P5, settled points 2 and 4: a confirmed bar wins; "never considered" and "not asked" are left out; only a reason about the work counts. */
export function practiceP5(p: Practice): P5Standing {
  const a = p.p5;
  if (a === null) return "not asked";
  if (a.bar === "confirmed") return "does not count";
  if (!a.looked) return "never considered";
  return a.reason === "the work" ? "counts" : "does not count";
}

export interface GroupShareResult {
  verdict: Verdict;
  stage: "first round" | "after the extra round";
  /** Practices in the group whose answer is in the share. */
  share: number;
  counts: number;
  /** Answers the extra round added to the share. 0 after an extra round: it brought no answer that could be scored. */
  addedByExtra: number;
}

type Read = "pass" | "fail" | "tie" | "too few";

/**
 * P4 and P5 are shares with a floor of their own (3 answers in the share), not marks written for 5 places. They are read
 * on every practice in the group talked to in the first round, however many, on the day that round is closed: so a round
 * that closes with 3 or 4 practices in the group can still be read where P1 can't, and a sixth practice is in the share.
 * Until the round is closed the share can still move, so there is no verdict. (problem-record.md, section 3, "Who is read for P4 and P5".)
 */
function scoreGroupShare(
  first: Round<Practice>,
  extra: Round<Practice> | undefined,
  standing: (p: Practice) => string,
  read: (counts: number, share: number) => Read,
): GroupShareResult {
  const tally = (ps: Practice[]) => {
    const s = ps.map(standing);
    const counts = s.filter((x) => x === "counts").length;
    return { counts, share: counts + s.filter((x) => x === "does not count").length };
  };
  const g1 = first.people.filter(practiceInGroup);
  const t1 = tally(g1);
  if (!first.closed) return { verdict: "not finished", stage: "first round", ...t1, addedByExtra: 0 };
  const r1 = t1.share < 3 ? "too few" : read(t1.counts, t1.share);
  if (r1 === "pass" || r1 === "fail") return { verdict: r1, stage: "first round", ...t1, addedByExtra: 0 };
  const waiting: Verdict = r1 === "tie" ? "extra round" : "too few to judge";
  // One extra round of up to 5 more practices in the group, once, and only practices talked to in that round.
  const gx = extra ? extra.people.filter(practiceInGroup).slice(0, EXTRA_PLACES) : [];
  const done = extra !== undefined && (extra.closed || gx.length >= EXTRA_PLACES);
  if (!done) return { verdict: waiting, stage: "first round", ...t1, addedByExtra: 0 };
  const added = tally(gx).share;
  const t2 = tally([...g1, ...gx]);
  // An extra round that brings no answer that can be scored needs no rule of its own: the share is then what it was, so
  // the tie or the too-few it was called for is still there, and that is "not tested". `addedByExtra` is 0 and says why.
  const r2 = t2.share < 3 ? "too few" : read(t2.counts, t2.share);
  const verdict: Verdict = r2 === "pass" || r2 === "fail" ? r2 : "not tested";
  return { verdict, stage: "after the extra round", ...t2, addedByExtra: added };
}

/** P4 passes when fewer than half of the share count; more than half fails (and narrows the buyer); exactly half gets one extra round. */
export function scoreP4(first: Round<Practice>, extra?: Round<Practice>): GroupShareResult & { test: "P4" } {
  const read = (c: number, n: number): Read => (c * 2 < n ? "pass" : c * 2 > n ? "fail" : "tie");
  return { test: "P4", ...scoreGroupShare(first, extra, practiceP4, read) };
}

/** P5 passes at 6 in every 10 of the share, by dividing, with at least 3 practices in the share. */
export function scoreP5(first: Round<Practice>, extra?: Round<Practice>): GroupShareResult & { test: "P5" } {
  const read = (c: number, n: number): Read => (c * 10 >= 6 * n ? "pass" : "fail");
  return { test: "P5", ...scoreGroupShare(first, extra, practiceP5, read) };
}

export type P4Bearing =
  | "for most of the group no tool has ended both problems"
  | "the buyer narrows to the practices that still count for P1"
  | "not read: the practice side ends on P1"
  | "not read: P1 has not passed"
  | "P4 gave no verdict";

/** P4's row: "P4 only matters if P1 passes". What P4's verdict means for the decision, given P1's. It decides nothing itself. */
export function p4Bearing(p1: Verdict, p4: Verdict): P4Bearing {
  if (p1 === "fail") return "not read: the practice side ends on P1";
  if (p1 !== "pass") return "not read: P1 has not passed";
  if (p4 === "pass") return "for most of the group no tool has ended both problems";
  if (p4 === "fail") return "the buyer narrows to the practices that still count for P1";
  return "P4 gave no verdict";
}

/**
 * Reported beside P4, among the practices that count for P1, with no pass mark: how many paid someone outside the firm, in
 * the last 12 months, to do a contractor client's monthly books from start to finish. Read on the practices P1 was read on.
 */
export function handOverSign(first: Round<Practice>, extra?: Round<Practice>): { countForP1: number; handedOver: number } {
  const counting = p1Places(first, extra).read.filter((p) => practiceP1(p) === "counts");
  return { countForP1: counting.length, handedOver: counting.filter((p) => p.handedOverAWholeClose === true).length };
}

/** Practices outside the group: scored by the same rules and reported apart, one line each. They are in no place and in no share. */
export function practicesBeside(first: Round<Practice>, extra?: Round<Practice>): { id: string; P1: Standing; P4: P4Standing; P5: P5Standing }[] {
  return outside(first, extra, practiceInGroup).map((p) => ({ id: p.id, P1: practiceP1(p), P4: practiceP4(p), P5: practiceP5(p) }));
}
