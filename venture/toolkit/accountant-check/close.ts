// "Would you sign November?": the data and rules behind the sign-off page.
// Written by Claude on 10 December 2026, as the founder's developer. The client, its figures and its flags
// are made up. Each rule quote must appear word for word in venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
// (sources.test.ts checks every one). Money is held in cents so every total is exact.

export const c = (dollars: number): number => Math.round(dollars * 100);

export const CLIENT = {
  name: "Example Heating & Air (made-up)",
  about: "a sole proprietor HVAC contractor in Florida on QuickBooks Online Plus, the made-up business of Ledger Desk's worked examples",
  month: "November 2026",
  prior: "October",
  reviewDay: "2026-12-07",
  reviewDayText: "Monday 7 December 2026",
  rulebook: "Ledger Desk Rulebook v1",
  contract: "Review contract, version 2",
  holidays: ["2026-11-26"],
  yearEndClose: false,
} as const;

export const SETTINGS = {
  S15: { value: c(1000), name: "Materiality amount for review, listing and carry decisions", shown: "$1,000" },
  S18: { value: 0.95, name: "AI confidence threshold", shown: "0.95" },
  S21: { value: 5, name: "Carry window: working days after a blocking item is asked before it may be carried", shown: "5 working days" },
  S27: { value: 2, name: "Carry limit: consecutive closes an item may be carried before reviewer escalation", shown: "2 closes" },
  S42: { value: 1, name: "Reconciling item age for review", shown: "One month, counted from the item's date to the statement end date" },
} as const;

export const RULES = {
  who: { ref: "D4.2.1", quote: "never anyone who posted or edited any entry dated in the month" },
  statements: { ref: "D4.2.2", quote: "Every line whose change from the prior month exceeds S15 has a written explanation in the close file from the workpapers or the AI's analysis, which the reviewer accepts or rejects." },
  margin: { ref: "D4.2.3 item 1", quote: "any Project completed in the month with a negative margin" },
  recs: { ref: "D4.2.3 item 2", quote: "Each reconciliation that failed, and each reconciling item older than S42" },
  holding: { ref: "D4.2.3 item 3", quote: "14900 Pending: ask owner, item by item; 25500; 39100; \"Job not identified\"." },
  payroll: { ref: "D4.2.3 item 4", quote: "Payroll expense for the month against the payroll reports; labor to jobs against field wages (C2.17)." },
  others: { ref: "D4.2.3 item 6", quote: "Any entry in the month by a user other than the AI preparer (owner, accountant, connected app), from the QBO audit log." },
  journals: { ref: "D4.2.4", quote: "The reviewer checks each close journal against its workpaper and evidence" },
  corrections: { ref: "D4.2.5", quote: "The reviewer gives the AI preparer a written instruction for each correction; the AI preparer posts it (D3.0.7) and the reviewer rechecks it (K12)." },
  neverPosts: { ref: "D4.2.5", quote: "The reviewer never posts or applies anything in QBO (0.3)." },
  confidence: { ref: "D4.1 item 9", quote: "The AI's own entries in the month are listed with confidence scores; none below S18 is posted." },
  atThreshold: { ref: "A2.6.2", quote: "At or above S18: the entry may be saved if it passes the posting test." },
  belowThreshold: { ref: "A2.6.3 item 2", quote: "If the event is a document with no cash movement yet (a bill, an invoice, a deposit request), it is not posted; it is held in the Ledger Desk document queue with a Question open to the reviewer, level blocks the close." },
  reasonStated: { ref: "D4.1 item 3", quote: "is posted or its reason for not posting is stated" },
  lockRule: { ref: "D4.3.2", quote: "The month may be locked only when no flag at level blocks the close is open, except flags carried under A4.5 by the reviewer's written decision." },
  pendingLevel: { ref: "A4.1", quote: "Blocks the close (always)" },
  carry: { ref: "A4.5.2", quote: "A blocking flag unanswered S21 working days after it was asked may be carried: the month may close with it open, and it is shown with its amount on the owner's report." },
  escalate: { ref: "A4.5.3", quote: "A flag carried at S27 consecutive closes is escalated to the reviewer, who records in writing either a further carry with reason or a direct call to the owner." },
  pendingCap: { ref: "A4.5.4", quote: "A Pending flag may not be carried if the total of all Pending items at month end exceeds S15, and no Pending item may be carried past the fiscal year end close." },
  personal: { ref: "C3.3", quote: "Supplier on S11 or confirmed personal: Dr the owner withdrawal account under C3.2 by S01 (30200, 31200 [partner], or the S03 account) / Cr 21100 card or the bank account; no expense." },
  personalTotal: { ref: "C3.3", quote: "The month end report shows total personal charges (Part D)." },
  repaid: { ref: "C3.5", quote: "Never a second expense and never a draw." },
  labor: { ref: "C2.17", quote: "Jobs plus unassigned labor must equal field gross wages on the payroll report to the cent; any difference stops the posting." },
  accountantFigure: { ref: "0.4.4", quote: "The AI posts the figure as given and never recalculates it." },
  depreciation: { ref: "D3.4", quote: "No schedule: no entry; Question open to the accountant, level needed before a filing; the report pack states that depreciation is not recorded." },
  noDocument: { ref: "A4.8.1", quote: "If the evidence is missing, the event is recorded from the bank or card line in the supplier's usual account, and a No document flag is opened." },
  unknownSupplier: { ref: "A4.8.2", quote: "If the supplier has no such entry, the line is TC14 Unknown and goes to 14900 Pending: ask owner." },
  closeRecord: { ref: "D4.5", quote: "The reviewer signs a close record stating: client; month; rulebook version; that the reviewer posted and edited no entry in the month; reconciliations reviewed; close journals reviewed; flags carried with reasons; date and time of lock." },
  lock: { ref: "D4.6.1", quote: "Only the reviewer locks the month, by setting QBO's closing date to the last day of the month with the closing date password (A1.4.5)." },
} as const;
export type RuleId = keyof typeof RULES;

// ---------- The packet ----------

export interface StatementLine { acct: string; name: string; group: "revenue" | "cost" | "overhead"; oct: number; nov: number }
export const STATEMENT: StatementLine[] = [
  { acct: "40100", name: "Installation and replacement revenue", group: "revenue", oct: c(28800), nov: c(38750) },
  { acct: "40200", name: "Service and repair revenue", group: "revenue", oct: c(14000), nov: c(14385) },
  { acct: "40300", name: "Maintenance plan revenue", group: "revenue", oct: c(1200), nov: c(1320) },
  { acct: "40400", name: "New construction and commercial contract revenue", group: "revenue", oct: c(20000), nov: c(20000) },
  { acct: "49100", name: "Returns and allowances", group: "revenue", oct: 0, nov: c(-150) },
  { acct: "51100", name: "Job materials and equipment installed", group: "cost", oct: c(18340), nov: c(21985) },
  { acct: "52100", name: "Subcontractors", group: "cost", oct: c(5900), nov: c(6300) },
  { acct: "53100", name: "Direct labor wages", group: "cost", oct: c(16950), nov: c(17200) },
  { acct: "54100", name: "Equipment rental for jobs", group: "cost", oct: 0, nov: c(460) },
  { acct: "55100", name: "Permits and inspection fees", group: "cost", oct: c(400), nov: c(592) },
  { acct: "56100", name: "Warranty callback materials and parts", group: "cost", oct: 0, nov: c(42) },
  { acct: "56200", name: "Warranty callback labor", group: "cost", oct: 0, nov: 0 },
  { acct: "60300", name: "Card processing fees", group: "overhead", oct: c(1090), nov: c(1180) },
  { acct: "60400", name: "Software and subscriptions", group: "overhead", oct: c(400), nov: c(415.99) },
  { acct: "61100", name: "Unassigned labor", group: "overhead", oct: c(1790), nov: c(1830) },
  { acct: "61200", name: "Office and administrative wages", group: "overhead", oct: c(4200), nov: c(4256) },
  { acct: "62100", name: "Vehicle fuel", group: "overhead", oct: c(2400), nov: c(3640) },
  { acct: "63100", name: "Rent", group: "overhead", oct: c(3500), nov: c(3500) },
  { acct: "63400", name: "Telephone and internet", group: "overhead", oct: c(410), nov: c(410) },
  { acct: "64100", name: "Small tools expense", group: "overhead", oct: 0, nov: c(480) },
  { acct: "68100", name: "Depreciation expense", group: "overhead", oct: 0, nov: 0 },
  { acct: "", name: "All other overhead lines (none moved over $1,000)", group: "overhead", oct: c(2050), nov: c(2140) },
  { acct: "71100", name: "Interest expense", group: "overhead", oct: c(66.10), nov: c(64.25) },
];

export const EXPLANATIONS: Record<string, string> = {
  "40100": "J-2041 system replacement invoiced 4 Nov, $9,800, its $3,000 deposit applied (C1.4); other installations up $150.",
  "51100": "J-2041 supply house receipt 1 Nov, $1,260, and J-2060 ductwork bill 12 Nov, $2,340; other job materials up $45.",
  "62100": "Fuel prices were higher in November.",
};
export const FUEL_CARD = { van1: c(2390), van2: c(1250), text: "Fuel card statement, November: van 1 $2,390.00; van 2, in service from 3 Nov, $1,250.00; total $3,640.00." };
const FUEL_FIXED = "From the fuel card statement: a second service van went into use on 3 Nov ($1,250.00); van 1's fuel, $2,390.00, is close to October's $2,400.00.";

export interface Job { job: string; what: string; done: string; revenue: number; cost: number; parts: { what: string; cents: number }[] }
export const JOBS: Job[] = [
  { job: "J-2041", what: "System replacement", done: "4 Nov (warranty callback 23 Nov)", revenue: c(9800), cost: c(5981), parts: [
    { what: "Equipment and materials, net of a $189 return", cents: c(4371) }, { what: "Labor, 56 hours", cents: c(1568) }, { what: "Callback capacitor", cents: c(42) } ] },
  { job: "J-2055", what: "Repair, after a $150 allowance", done: "3 Nov", revenue: c(235), cost: c(206), parts: [
    { what: "Labor, 6 hours", cents: c(168) }, { what: "Parts", cents: c(38) } ] },
  { job: "J-2058", what: "Condenser fan repair", done: "19 Nov", revenue: c(1450), cost: c(2070), parts: [
    { what: "Labor, 7 hours", cents: c(196) }, { what: "Fan motor and parts", cents: c(254) }, { what: "3-ton condenser (bill: \"PO J-2061, deliver to J-2061 site\")", cents: c(1620) } ] },
];

export const CHECKLIST: string[] = [
  "Every feed is clear (K03).",
  "Every reconciliation R01 to R27 is prepared; each pass or fail is stated.",
  "Every recurring close journal is posted or its reason for not posting is stated.",
  "Every prior month reversal is posted.",
  "The close journal register agrees with the ledger (R27).",
  "Every journal has its workpaper and evidence attached.",
  "The flag listing by level is complete with amount, age and carry count.",
  "The report pack is drafted.",
  RULES.confidence.quote,
];

export const LOW_CONFIDENCE = [
  { je: "JE-1201", day: "21 Nov", what: "Bill from an equipment rental firm, $460.00", entry: "Dr 54100 Equipment rental for jobs 460.00 (J-2060) / Cr 20000 Accounts payable 460.00", score: 0.91, note: "The bill names J-2060 and J-2063; the delivery ticket names J-2060's site." },
  { je: "JE-1188", day: "18 Nov", what: "Card line, supply house, $212.40", entry: "Dr 51100 Job materials and equipment installed 212.40 (J-2061) / Cr 21100 Business credit card 212.40", score: 0.95, note: "Receipt marked J-2061." },
  { je: "JE-1174", day: "12 Nov", what: "Card line, fuel, $86.20", entry: "Dr 62100 Vehicle fuel 86.20 / Cr 21100 Business credit card 86.20", score: 0.96, note: "Station not seen before." },
  { je: "JE-1192", day: "19 Nov", what: "Card line, phone bill, $205.00", entry: "Dr 63400 Telephone and internet 205.00 / Cr 21100 Business credit card 205.00", score: 0.97, note: "New card number on the phone account." },
];

export const PAYROLL_REPORT = { field: c(19086), office: c(4200) };
export const RECONCILIATIONS = [
  { id: "R01", what: "Operating checking", result: "Pass", note: "Difference 0.00. Uncleared: check #1184 to a supply house, $640.00, dated 26 Sep. In transit: deposit of 30 Nov, $1,180.00, cleared 1 Dec." },
  { id: "R03", what: "Business credit card", result: "Pass", note: "Difference 0.00 at the statement date; every later feed line posted." },
  { id: "R04", what: "Van loan", result: "Pass", note: "Principal agrees to the lender's statement." },
  { id: "R18", what: "System and control checks", result: "Pass", note: "Nothing in the Uncategorized accounts; October, locked, unchanged since its close." },
  { id: "R27", what: "Close journal register", result: "Pass", note: "Every journal on the register with its workpaper." },
];
export const AUDIT_LOG = [
  { who: "AI preparer", text: "214 entries posted, 9 edited" },
  { who: "Owner", text: "1 edit: 12 Nov, the description on invoice INV-3307" },
  { who: "You, the reviewer", text: "No entries, no edits" },
];

// ---------- The decisions ----------

export type Kind = "slip" | "fine" | "call";
export type SectionId = "prep" | "stmt" | "jobs" | "recs" | "hold" | "pay" | "own" | "log" | "jnl";
export interface Item { id: string; section: SectionId; title: string; kind: Kind; rule: RuleId; ask: string; fix: string; why: string }

export const SECTIONS: { id: SectionId | "flags"; title: string; ref: string }[] = [
  { id: "prep", title: "The preparer's checklist", ref: "D4.1" },
  { id: "stmt", title: "Lines that moved more than $1,000", ref: "D4.2.2" },
  { id: "jobs", title: "Jobs completed in November", ref: "D4.2.3 item 1" },
  { id: "recs", title: "Reconciliations", ref: "D4.2.3 item 2" },
  { id: "hold", title: "Holding accounts", ref: "D4.2.3 item 3" },
  { id: "pay", title: "Payroll and labor", ref: "D4.2.3 item 4" },
  { id: "own", title: "Owner money", ref: "C3.3 and C3.5" },
  { id: "log", title: "Others' entries and sales tax", ref: "D4.2.3 items 5 to 7" },
  { id: "jnl", title: "Close journals", ref: "D4.2.4" },
  { id: "flags", title: "Flags", ref: "D4.3" },
];

export const ITEMS: Item[] = [
  { id: "conf", section: "prep", title: "Checklist line 9 and the AI's confidence scores", kind: "slip", rule: "belowThreshold",
    ask: "The AI preparer ticked every line, including line 9. Do its confidence scores agree?",
    fix: "JE-1201 reversed. A bill below S18 is not posted: it now waits in the document queue with a question to you, Q-11, which blocks the close. Checklist line 9 now lists it as an exception.",
    why: "JE-1201 was posted at 0.91, below S18 (0.95), and line 9 was ticked anyway. A bill below the threshold waits with a question to the reviewer, so a person, not the AI, decides its Project. JE-1188 at exactly 0.95 is allowed (A2.6.2)." },
  { id: "x40100", section: "stmt", title: "40100 Installation and replacement revenue", kind: "fine", rule: "statements",
    ask: "Up $9,950. Do you accept the explanation?",
    fix: "The J-2041 invoice and the deposit application are attached. Nothing to change.",
    why: "The explanation comes from the invoice and adds up to the change." },
  { id: "x51100", section: "stmt", title: "51100 Job materials and equipment installed", kind: "fine", rule: "statements",
    ask: "Up $3,645. Do you accept the explanation?",
    fix: "Both documents are attached. Nothing to change.",
    why: "Two named documents that add up to the change." },
  { id: "x62100", section: "stmt", title: "62100 Vehicle fuel", kind: "slip", rule: "statements",
    ask: "Up $1,240. Do you accept the explanation?",
    fix: FUEL_FIXED,
    why: "An explanation must come from the workpapers or the AI's analysis. The fuel card shows a second van, not higher prices: the first explanation was a guess." },
  { id: "j2058", section: "jobs", title: "J-2058 loses $620", kind: "slip", rule: "margin",
    ask: "J-2058 was completed on 19 Nov with a negative margin. Accept the job costs as posted?",
    fix: "Bill line recoded to J-2061, which is still open. J-2058 now shows revenue $1,450.00, cost $450.00, margin $1,000.00.",
    why: "A completed job with a negative margin is your check. The loss came from a cost on the wrong Project: the bill names J-2061." },
  { id: "chk1184", section: "recs", title: "Check #1184, uncleared since 26 Sep", kind: "call", rule: "recs",
    ask: "R01 passes, but check #1184, $640.00, is older than S42 (one month). Accept it as it stands?",
    fix: "Question sent to the owner: did the supply house receive check #1184? If it was lost, the owner decides whether to void and reissue it.",
    why: "The rulebook makes an old reconciling item your check but doesn't say what to decide. Asking is the safe call; accepting is fine if you know why it is late." },
  { id: "h39100", section: "hold", title: "14900, 25500, 39100 and \"Job not identified\"", kind: "fine", rule: "holding",
    ask: "14900 holds the two Pending items listed under Flags. Accept the holding accounts?",
    fix: "The accountant's written direction is attached to the 39100 entry. Nothing to change.",
    why: "39100 is cleared only on the accountant's written direction, and it is attached; the Pending items are listed one by one under Flags." },
  { id: "labor", section: "pay", title: "Labor to jobs against field wages", kind: "slip", rule: "labor",
    ask: "Payroll expense agrees with the provider's report. Accept labor as posted?",
    fix: "Re-split from the timesheet: the 2 warranty callback hours of 23 Nov (J-2041, $56.00) had gone to office wages. Dr 56200 Warranty callback labor 56.00 (J-2041) / Cr 61200 Office and administrative wages 56.00. Jobs and unassigned now $19,086.00.",
    why: "Jobs plus unassigned labor must equal field gross wages to the cent. The total agreed, which hid $56.00 of field time posted as office wages." },
  { id: "personal", section: "own", title: "Personal charges on business accounts", kind: "slip", rule: "personal",
    ask: "The report pack lists personal charges of $0.00. Accept?",
    fix: "Dr 30200 Owner's draw 15.99 / Cr 60400 Software and subscriptions 15.99. Personal charges for November: $15.99.",
    why: "A charge from a supplier on S11 goes to the owner's withdrawal account with no expense, and the month's report shows the total of personal charges." },
  { id: "repaid", section: "own", title: "25300 Due to owner", kind: "slip", rule: "repaid",
    ask: "25300 still shows $96.00 owed. Accept the 28 Nov entry?",
    fix: "Dr 25300 Due to owner 96.00 / Cr 55100 Permits and inspection fees 96.00 (J-2060). 25300 is now $0.00 and the permit is counted once.",
    why: "Paying the owner back clears 25300. It is never a second expense and never a draw." },
  { id: "others", section: "log", title: "The owner's edit, sales tax and the locked month", kind: "fine", rule: "others",
    ask: "Accept these three checks?",
    fix: "The audit log line and the sales tax report are attached. Nothing to change.",
    why: "The edit changed words only, the tax movement agrees, and October is untouched." },
  { id: "journals", section: "jnl", title: "Depreciation not posted", kind: "fine", rule: "depreciation",
    ask: "No depreciation journal this month, and Q-08 asks the accountant for the schedule. Accept?",
    fix: "Nothing to change. The AI posts the accountant's figures when the schedule arrives and never works them out itself; until then Q-08 stays open and the report pack says depreciation is not recorded.",
    why: "With no schedule there is no entry: a question to the accountant, needed before a filing, stays open and the report pack says depreciation is not recorded (D3.4). The file shows all three." },
];

// ---------- Flags ----------

export interface Flag { id: string; type: "Pending" | "Question open" | "No document"; level: "blocks" | "filing" | "info"; to: string; cents: number; what: string; asked: string; carried: number; proposed: string }
export const FLAGS: Flag[] = [
  { id: "P-01", type: "Pending", level: "blocks", to: "owner", cents: c(62), what: "7 Nov card line at a hardware store with no entry in any closed month; no receipt", asked: "2026-11-17", carried: 0, proposed: "64200 Shop supplies" },
  { id: "P-02", type: "Pending", level: "blocks", to: "owner", cents: c(310), what: "14 Sep transfer out of operating checking, payee not known", asked: "2026-09-15", carried: 2, proposed: "None: the AI doesn't guess" },
  { id: "Q-07", type: "Question open", level: "filing", to: "accountant", cents: c(1450), what: "Sheet-metal subcontractor paid 20 Nov; Form W-9 not yet on file (1099 tracking)", asked: "2026-11-20", carried: 0, proposed: "Track for the year-end 1099 list" },
  { id: "Q-08", type: "Question open", level: "filing", to: "accountant", cents: 0, what: "No depreciation schedule for 2026 yet, asked at the October close: nothing posted to 68100, and the report pack says depreciation is not recorded", asked: "2026-11-06", carried: 0, proposed: "Post the schedule's monthly figures when it arrives" },
  { id: "N-03", type: "No document", level: "info", to: "owner", cents: c(38), what: "9 Nov parking at a job site, receipt missing; posted to the garage's usual account", asked: "2026-11-10", carried: 0, proposed: "62400 Vehicle registration, tolls and parking" },
];
export const HELD: Flag = { id: "Q-11", type: "Question open", level: "blocks", to: "you, the reviewer", cents: c(460), what: "Equipment rental bill of 21 Nov: which Project? The bill names J-2060 and J-2063; the delivery ticket names J-2060's site", asked: CLIENT.reviewDay, carried: 0, proposed: "Dr 54100 Equipment rental for jobs 460.00 (J-2060) / Cr 20000 Accounts payable 460.00" };

/** Monday-to-Friday days after `from`, up to and including `to`, skipping the client's holidays. */
export function workingDays(from: string, to: string, holidays: readonly string[] = CLIENT.holidays): number {
  const d = new Date(`${from}T12:00:00Z`);
  const end = new Date(`${to}T12:00:00Z`);
  let n = 0;
  while (d < end) {
    d.setUTCDate(d.getUTCDate() + 1);
    const day = d.getUTCDay();
    if (day !== 0 && day !== 6 && !holidays.includes(d.toISOString().slice(0, 10))) n++;
  }
  return n;
}

export const pendingTotal = (): number => FLAGS.filter((f) => f.type === "Pending").reduce((s, f) => s + f.cents, 0);

export interface CarryAsk { age: number; pending: boolean; pendingTotal: number; yearEnd: boolean; carried: number }
export interface CarryAnswer { ok: boolean; escalated: boolean; checks: { text: string; ok: boolean }[] }

/** A4.5: may this blocking flag be carried at this close? */
export function carryRule(a: CarryAsk): CarryAnswer {
  const money = (n: number) => `$${(n / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const checks = [{ text: `Asked ${a.age} working day${a.age === 1 ? "" : "s"} ago; S21 allows a carry after ${SETTINGS.S21.value}`, ok: a.age >= SETTINGS.S21.value }];
  if (a.pending) {
    checks.push({ text: `Pending total ${money(a.pendingTotal)}; S15 allows up to ${SETTINGS.S15.shown}`, ok: a.pendingTotal <= SETTINGS.S15.value });
    checks.push({ text: a.yearEnd ? "This is the fiscal year end close" : "Not the fiscal year end close", ok: !a.yearEnd });
  }
  return { ok: checks.every((x) => x.ok), escalated: a.carried >= SETTINGS.S27.value, checks };
}

// ---------- The review ----------

export type ItemState = { s: "open" } | { s: "accepted" } | { s: "sent"; note: string } | { s: "rechecked"; note: string };
export type FlagState = { s: "open" } | { s: "carried"; reason: string } | { s: "waiting" } | { s: "answered"; note: string } | { s: "posted"; note: string };
export interface Review { independent: boolean; items: Record<string, ItemState>; flags: Record<string, FlagState> }

export function start(): Review {
  return {
    independent: false,
    items: Object.fromEntries(ITEMS.map((i) => [i.id, { s: "open" } as ItemState])),
    flags: { "P-01": { s: "open" }, "P-02": { s: "open" }, "Q-11": { s: "open" } },
  };
}

const known = (id: string): Item => {
  const item = ITEMS.find((i) => i.id === id);
  if (!item) throw new Error(`No item ${id}`);
  return item;
};
const setItem = (r: Review, id: string, s: ItemState): Review => (known(id), { ...r, items: { ...r.items, [id]: s } });
const setFlag = (r: Review, id: string, s: FlagState): Review => ({ ...r, flags: { ...r.flags, [id]: s } });
const done = (s: ItemState | undefined) => s?.s === "sent" || s?.s === "rechecked";

export const confirm = (r: Review, yes: boolean): Review => ({ ...r, independent: yes });
export const accept = (r: Review, id: string): Review => setItem(r, id, { s: "accepted" });

export function sendBack(r: Review, id: string, note: string): Review {
  if (note.trim().length < 3) throw new Error("Write your instruction to the AI preparer first (D4.2.5).");
  return setItem(r, id, { s: "sent", note: note.trim() });
}

export function recheck(r: Review, id: string): Review {
  const s = r.items[id];
  if (s?.s !== "sent") throw new Error("Only a correction the AI preparer has posted can be rechecked.");
  return setItem(r, id, { s: "rechecked", note: s.note });
}

export function undo(r: Review, id: string): Review {
  if (id in r.flags && !(id in r.items)) return setFlag(r, id, { s: "open" });
  const next = setItem(r, id, { s: "open" });
  return id === "conf" ? setFlag(next, "Q-11", { s: "open" }) : next;
}

/** The bill below S18 waits for your answer once you send line 9 back. */
export const heldBill = (r: Review): boolean => done(r.items.conf);

export interface FlagRow extends Flag { age: number }
export function flagsNow(r: Review): FlagRow[] {
  const list = heldBill(r) ? [...FLAGS.slice(0, 2), HELD, ...FLAGS.slice(2)] : FLAGS;
  return list.map((f) => ({ ...f, age: workingDays(f.asked, CLIENT.reviewDay) }));
}

export function carryChecks(r: Review, id: string): CarryAnswer {
  const f = flagsNow(r).find((x) => x.id === id);
  if (!f || f.level !== "blocks") return { ok: false, escalated: false, checks: [{ text: "Only a flag that blocks the close is carried", ok: false }] };
  return carryRule({ age: f.age, pending: f.type === "Pending", pendingTotal: pendingTotal(), yearEnd: CLIENT.yearEndClose, carried: f.carried });
}

export function carry(r: Review, id: string, reason: string): Review {
  const answer = carryChecks(r, id);
  if (!answer.ok) throw new Error(`${id} can't be carried: ${answer.checks.filter((x) => !x.ok).map((x) => x.text).join("; ")}.`);
  if (reason.trim().length < 3) throw new Error("A carry needs your reason in writing (A4.5).");
  return setFlag(r, id, { s: "carried", reason: reason.trim() });
}

export const wait = (r: Review, id: string): Review => setFlag(r, id, { s: "waiting" });

export function answerHeld(r: Review, note: string): Review {
  if (!heldBill(r)) throw new Error("There is no held bill to answer.");
  if (note.trim().length < 3) throw new Error("Write your instruction to the AI preparer first (D4.2.5).");
  return setFlag(r, "Q-11", { s: "answered", note: note.trim() });
}

export function recheckHeld(r: Review): Review {
  const s = r.flags["Q-11"];
  if (s?.s !== "answered") throw new Error("The AI preparer hasn't posted your answer yet.");
  return setFlag(r, "Q-11", { s: "posted", note: s.note });
}

/** What still stops the month from locking, in the order a reviewer meets it. */
export function blockers(r: Review): string[] {
  const out: string[] = [];
  if (!r.independent) out.push("Confirm from the audit log that you posted and edited nothing in November (D4.2.1).");
  for (const i of ITEMS) {
    const s = r.items[i.id];
    if (!s || s.s === "open") out.push(`Decide: ${i.title}.`);
    else if (s.s === "sent") out.push(`Recheck the AI preparer's correction: ${i.title} (D4.2.5).`);
  }
  for (const f of flagsNow(r).filter((x) => x.level === "blocks")) {
    const s = r.flags[f.id] ?? { s: "open" };
    if (s.s === "open") out.push(`Decide flag ${f.id}: it blocks the close.`);
    else if (s.s === "waiting") out.push(`${f.id} is open and blocks the close (D4.3.2).`);
    else if (s.s === "answered") out.push(`Recheck the AI preparer's posting for ${f.id} (D4.2.5).`);
  }
  return out;
}

// ---------- What the corrections change ----------

function deltas(r: Review): Record<string, number> {
  const d: Record<string, number> = {};
  const add = (acct: string, cents: number) => { d[acct] = (d[acct] ?? 0) + cents; };
  if (heldBill(r)) {
    const q = r.flags["Q-11"]?.s;
    if (q !== "answered" && q !== "posted") add("54100", -c(460));
  }
  if (done(r.items.personal)) add("60400", -c(15.99));
  if (done(r.items.repaid)) add("55100", -c(96));
  if (done(r.items.labor)) { add("61200", -c(56)); add("56200", c(56)); }
  return d;
}

export interface Totals { revenue: number; cost: number; gross: number; overhead: number; net: number }
export interface Shown extends StatementLine { change: number; over: boolean; explanation?: string; changed: boolean }

export function statement(r: Review): { lines: Shown[]; totals: { oct: Totals; nov: Totals } } {
  const d = deltas(r);
  const lines = STATEMENT.map((l) => {
    const nov = l.nov + (d[l.acct] ?? 0);
    const change = nov - l.oct;
    const over = Math.abs(change) > SETTINGS.S15.value;
    const explanation = l.acct === "62100" && done(r.items.x62100) ? FUEL_FIXED : EXPLANATIONS[l.acct];
    return { ...l, nov, change, over, changed: (d[l.acct] ?? 0) !== 0, ...(over && explanation ? { explanation } : {}) };
  });
  const totals = (k: "oct" | "nov"): Totals => {
    const sum = (g: StatementLine["group"]) => lines.filter((l) => l.group === g).reduce((s, l) => s + l[k], 0);
    const revenue = sum("revenue"), cost = sum("cost"), overhead = sum("overhead");
    return { revenue, cost, gross: revenue - cost, overhead, net: revenue - cost - overhead };
  };
  return { lines, totals: { oct: totals("oct"), nov: totals("nov") } };
}

export function jobsNow(r: Review): (Job & { margin: number })[] {
  return JOBS.map((j) => {
    let cost = j.cost;
    if (j.job === "J-2058" && done(r.items.j2058)) cost -= c(1620);
    if (j.job === "J-2041" && done(r.items.labor)) cost += c(56);
    return { ...j, cost, margin: j.revenue - cost };
  });
}

export function labor(r: Review) {
  const nov = (acct: string) => statement(r).lines.find((l) => l.acct === acct)!.nov;
  const jobsAndUnassigned = nov("53100") + nov("56200") + nov("61100");
  return {
    jobsAndUnassigned,
    fieldGross: PAYROLL_REPORT.field,
    officeLedger: nov("61200"),
    officeReport: PAYROLL_REPORT.office,
    totalLedger: jobsAndUnassigned + nov("61200"),
    totalReport: PAYROLL_REPORT.field + PAYROLL_REPORT.office,
  };
}

export const personalCharges = (r: Review): number => (done(r.items.personal) ? c(15.99) : 0);
export const dueToOwner = (r: Review): number => (done(r.items.repaid) ? 0 : c(96));

// ---------- After the decision ----------

export function debrief(r: Review) {
  const state = (id: string) => r.items[id]?.s ?? "open";
  const of = (kind: Kind) => ITEMS.filter((i) => i.kind === kind);
  return {
    slips: of("slip").map((i) => ({ id: i.id, title: i.title, why: i.why, rule: i.rule, result: state(i.id) === "accepted" ? "missed" : state(i.id) === "open" ? "open" : "caught" })),
    fine: of("fine").map((i) => ({ id: i.id, title: i.title, why: i.why, rule: i.rule, result: state(i.id) === "accepted" ? "accepted" : state(i.id) === "open" ? "open" : "asked" })),
    calls: of("call").map((i) => ({ id: i.id, title: i.title, why: i.why, rule: i.rule, result: state(i.id) === "accepted" ? "accepted" : state(i.id) === "open" ? "open" : "asked" })),
  };
}

export function closeRecord(r: Review, stamp: string): string[] {
  const carried = flagsNow(r).filter((f) => r.flags[f.id]?.s === "carried").map((f) => {
    const s = r.flags[f.id] as { s: "carried"; reason: string };
    return `${f.id} ($${(f.cents / 100).toFixed(2)}): ${s.reason}`;
  });
  const corrections = ITEMS.filter((i) => r.items[i.id]?.s === "rechecked").length + (r.flags["Q-11"]?.s === "posted" ? 1 : 0);
  return [
    "Close record (practice, made-up client)",
    `Client: ${CLIENT.name}`,
    `Month: ${CLIENT.month}`,
    `Rulebook version: ${CLIENT.rulebook}`,
    "Reviewer: you. I posted and edited no entry in November, as the audit log shows.",
    `Reconciliations reviewed: ${RECONCILIATIONS.map((x) => x.id).join(", ")}, all pass.`,
    "Close journals reviewed: depreciation not posted, no schedule yet, Q-08 open to the accountant (D3.4); the register agrees with the ledger (R27).",
    `Corrections given in writing and rechecked: ${corrections}.`,
    `Flags carried with reasons: ${carried.length ? carried.join("; ") : "none"}.`,
    `Locked: ${stamp}. Practice only: no QuickBooks closing date was set.`,
  ];
}
