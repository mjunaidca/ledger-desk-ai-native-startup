// "How would you book it?": the data behind the booking page.
// Written by Claude on 10 December 2026, as the founder's developer. Rule, event, entry and check of each
// example are copied unchanged from venture/docs/rulebook/worked-examples-v1.md (sources.test.ts checks it).
// The other two choices for each example, and every note on them, are Claude's: plausible mistakes, not rules.
// Money is held in cents.

export interface Line { acct: string; dr?: number; cr?: number; job?: string; outside?: boolean }
export interface Option { text: string; lines: Line[]; note?: string; memo?: string }
export interface Example { n: number; rule: string; event: string; entry: string; check: string; lines: Line[]; options: Option[]; right: number }

const cents = (d: number) => Math.round(d * 100);
const D = (acct: string, d: number, job?: string): Line => ({ acct, dr: cents(d), ...(job ? { job } : {}) });
const C = (acct: string, d: number, job?: string): Line => ({ acct, cr: cents(d), ...(job ? { job } : {}) });
const WAGES = (d: number): Line => ({ acct: "PAYROLL", cr: cents(d), outside: true });

export const ACCOUNTS: Record<string, string> = {
  "10100": "Operating checking", "11000": "Accounts receivable", "11100": "Retainage receivable", "12100": "Materials stock",
  "14000": "Undeposited Funds", "14100": "Processor clearing", "14900": "Pending: ask owner", "15200": "Tools, machinery and equipment",
  "20000": "Accounts payable", "20100": "Retainage payable", "21100": "Business credit card", "22100": "Customer deposits",
  "22300": "Maintenance plans: visits owed", "24100": "Sales tax payable", "25300": "Due to owner", "27100": "Vehicle loan",
  "30200": "Owner's draw", "30300": "Owner's contributions",
  "40100": "Installation and replacement revenue", "40200": "Service and repair revenue", "40300": "Maintenance plan revenue",
  "40400": "New construction and commercial contract revenue", "49100": "Returns and allowances",
  "51100": "Job materials and equipment installed", "51800": "Supplier rebates not tied to a job", "52100": "Subcontractors",
  "53100": "Direct labor wages", "55100": "Permits and inspection fees", "56100": "Warranty callback materials and parts",
  "60100": "Advertising and marketing", "60300": "Card processing fees", "60400": "Software and subscriptions",
  "61100": "Unassigned labor", "61300": "Owner wages", "62500": "Vehicle lease payments", "64100": "Small tools expense",
  "64200": "Shop supplies", "71100": "Interest expense",
  PAYROLL: "Gross wages from the payroll run's own entry (C3.7), shown so the split balances",
};

type Raw = Omit<Example, "options" | "right"> & { right: Option; wrong: [Option, Option] };

const RAW: Raw[] = [
  { n: 1, rule: "C1.1 Customer invoice", event: "3 Nov 2026: service call on Project J-2055, repair invoiced $385, no tax line on the invoice as issued",
    entry: "Dr 11000 Accounts receivable 385.00 / Cr 40200 Service and repair revenue 385.00 (Project J-2055)", check: "Revenue on the invoice date, never on payment",
    lines: [D("11000", 385), C("40200", 385, "J-2055")], right: { text: "", lines: [] },
    wrong: [
      { text: "No entry on 3 Nov. When the customer pays: Dr 10100 Operating checking 385.00 / Cr 40200 Service and repair revenue 385.00 (Project J-2055)", lines: [], memo: "No entry on 3 Nov; revenue booked when the customer pays.", note: "That is cash basis. The rulebook books revenue on the invoice date, never on payment, so November shows the work done in November." },
      { text: "Dr 11000 Accounts receivable 385.00 / Cr 40100 Installation and replacement revenue 385.00 (Project J-2055)", lines: [D("11000", 385), C("40100", 385, "J-2055")], note: "A repair belongs in 40200 Service and repair revenue. 40100 is for installations and replacements, so revenue by line of work would be wrong." },
    ] },
  { n: 2, rule: "C1.3 Customer deposit received", event: "20 Oct: customer pays a $3,000 check deposit on an accepted estimate for replacement job J-2041",
    entry: "Dr 14000 Undeposited Funds 3,000.00 / Cr 22100 Customer deposits 3,000.00 (J-2041)", check: "Not revenue on receipt",
    lines: [D("14000", 3000), C("22100", 3000, "J-2041")], right: { text: "", lines: [] },
    wrong: [
      { text: "Dr 14000 Undeposited Funds 3,000.00 / Cr 40100 Installation and replacement revenue 3,000.00 (J-2041)", lines: [D("14000", 3000), C("40100", 3000, "J-2041")], note: "A deposit pays for work not yet done. The rulebook holds it in 22100 Customer deposits and never books it as revenue on receipt." },
      { text: "Dr 10100 Operating checking 3,000.00 / Cr 22100 Customer deposits 3,000.00 (J-2041)", lines: [D("10100", 3000), C("22100", 3000, "J-2041")], note: "A check received waits in 14000 Undeposited Funds until it is deposited, so the bank reconciliation matches the deposit slip." },
    ] },
  { n: 3, rule: "C1.4 Deposit applied", event: "4 Nov: J-2041 system replacement invoiced $9,800",
    entry: "Dr 22100 Customer deposits 3,000.00; Dr 11000 Accounts receivable 6,800.00 / Cr 40100 Installation and replacement revenue 9,800.00 (J-2041)", check: "Full value of the work is revenue; deposit applied only on the same Project",
    lines: [D("22100", 3000), D("11000", 6800), C("40100", 9800, "J-2041")], right: { text: "", lines: [] },
    wrong: [
      { text: "Dr 11000 Accounts receivable 6,800.00 / Cr 40100 Installation and replacement revenue 6,800.00 (J-2041)", lines: [D("11000", 6800), C("40100", 6800, "J-2041")], note: "Revenue would be $3,000 short, and the deposit would sit in 22100 as if the work were still to come." },
      { text: "Dr 11000 Accounts receivable 9,800.00 / Cr 40100 Installation and replacement revenue 9,800.00 (J-2041)", lines: [D("11000", 9800), C("40100", 9800, "J-2041")], note: "The customer would appear to owe $9,800 though they paid $3,000 in October. The deposit is applied on the same Project." },
    ] },
  { n: 4, rule: "C1.2 Customer payment received", event: "9 Nov: customer pays the $6,800 balance by card through the processor",
    entry: "Dr 14100 Processor clearing 6,800.00 / Cr 11000 Accounts receivable 6,800.00", check: "Recorded gross, never net of fees",
    lines: [D("14100", 6800), C("11000", 6800)], right: { text: "", lines: [] },
    wrong: [
      { text: "Dr 10100 Operating checking 6,602.50; Dr 60300 Card processing fees 197.50 / Cr 11000 Accounts receivable 6,800.00", lines: [D("10100", 6602.5), D("60300", 197.5), C("11000", 6800)], note: "A card payment stays with the processor until the payout lands (10 Nov, example 5), and the fee comes from the processor's report. The rulebook records the payment gross in 14100 and clears it at the payout (C4.5)." },
      { text: "Dr 14100 Processor clearing 6,602.50 / Cr 11000 Accounts receivable 6,602.50", lines: [D("14100", 6602.5), C("11000", 6602.5)], note: "Recorded net, $197.50 would stay in receivables as if the customer still owed it." },
    ] },
  { n: 5, rule: "C4.5 Processor payout and deductions", event: "10 Nov: bank receives $6,602.50; processor report shows fee $197.50 (2.9% + $0.30)",
    entry: "Dr 10100 Operating checking 6,602.50 / Cr 14100 6,602.50; from the report: Dr 60300 Card processing fees 197.50 / Cr 14100 197.50", check: "14100 back to zero for this payment",
    lines: [D("10100", 6602.5), C("14100", 6602.5), D("60300", 197.5), C("14100", 197.5)], right: { text: "", lines: [], memo: "The second pair comes from the processor's report." },
    wrong: [
      { text: "Dr 10100 Operating checking 6,602.50 / Cr 14100 Processor clearing 6,602.50", lines: [D("10100", 6602.5), C("14100", 6602.5)], note: "$197.50 would be left in 14100. The fee on the processor's report clears it and puts the cost in 60300." },
      { text: "Dr 10100 Operating checking 6,602.50 / Cr 40200 Service and repair revenue 6,602.50", lines: [D("10100", 6602.5), C("40200", 6602.5)], note: "The revenue was booked on the invoice. A payout only moves money, so booking it as revenue counts the sale twice and leaves $6,800 sitting in 14100." },
    ] },
  { n: 6, rule: "C1.7 Invoice with retainage", event: "6 Nov: commercial job J-2060, stage invoice $20,000, contract holds back 10%",
    entry: "Cr 40400 New construction and commercial contract revenue 20,000.00; Dr 11100 Retainage receivable 2,000.00; Dr 11000 Accounts receivable 18,000.00 (J-2060)", check: "Full stage value is revenue; retainage listed by job with its release condition and date",
    lines: [D("11100", 2000), D("11000", 18000), C("40400", 20000, "J-2060")], right: { text: "", lines: [] },
    wrong: [
      { text: "Dr 11000 Accounts receivable 18,000.00 / Cr 40400 New construction and commercial contract revenue 18,000.00 (J-2060)", lines: [D("11000", 18000), C("40400", 18000, "J-2060")], note: "Revenue would be $2,000 short. The rulebook counts the full stage value as revenue when the stage is invoiced (C1.7); only payment of the retained amount waits." },
      { text: "Dr 11000 Accounts receivable 20,000.00 / Cr 40400 New construction and commercial contract revenue 20,000.00 (J-2060)", lines: [D("11000", 20000), C("40400", 20000, "J-2060")], note: "Receivables would include $2,000 the customer won't pay until the release condition is met. The rulebook keeps it in 11100, listed by job with that condition and date." },
    ] },
  { n: 7, rule: "C1.9 Maintenance plan sold", event: "2 Nov: customer buys a $240 plan for 2 visits, paid by card",
    entry: "Dr 14100 Processor clearing 240.00 / Cr 22300 Maintenance plans: visits owed 240.00 (plan Project)", check: "Not revenue until visits are done",
    lines: [D("14100", 240), C("22300", 240, "plan")], right: { text: "", lines: [] },
    wrong: [
      { text: "Dr 14100 Processor clearing 240.00 / Cr 40300 Maintenance plan revenue 240.00 (plan Project)", lines: [D("14100", 240), C("40300", 240, "plan")], note: "Both visits are still owed. Revenue comes as each visit is done (C1.10)." },
      { text: "Dr 10100 Operating checking 240.00 / Cr 22300 Maintenance plans: visits owed 240.00 (plan Project)", lines: [D("10100", 240), C("22300", 240, "plan")], note: "A card sale goes through 14100 until the processor pays out, so the bank and 14100 both reconcile." },
    ] },
  { n: 8, rule: "C1.10 Maintenance visit done", event: "16 Nov: first plan visit completed",
    entry: "Dr 22300 120.00 / Cr 40300 Maintenance plan revenue 120.00 (plan Project)", check: "Plan price divided by visits; last visit takes any rounding",
    lines: [D("22300", 120), C("40300", 120, "plan")], right: { text: "", lines: [] },
    wrong: [
      { text: "Dr 22300 Maintenance plans: visits owed 240.00 / Cr 40300 Maintenance plan revenue 240.00 (plan Project)", lines: [D("22300", 240), C("40300", 240, "plan")], note: "One visit of two is done: $240 divided by 2 visits is $120 now, and the last visit takes any rounding." },
      { text: "No entry until the plan year ends", lines: [], memo: "No entry until the plan year ends.", note: "Revenue would trail the work. The first visit was done in November, so $120 of the plan is earned." },
    ] },
  { n: 9, rule: "C1.13 Allowance to a customer", event: "18 Nov: owner agrees a $150 allowance on J-2055 after a complaint; original line not taxable",
    entry: "Credit memo linked to the J-2055 invoice: Dr 49100 Returns and allowances 150.00 / Cr 11000 Accounts receivable 150.00", check: "Never an ordinary expense; no tax share because the original line had none",
    lines: [D("49100", 150), C("11000", 150)], right: { text: "", lines: [], memo: "A credit memo linked to the J-2055 invoice." },
    wrong: [
      { text: "Dr 60100 Advertising and marketing 150.00 / Cr 11000 Accounts receivable 150.00", lines: [D("60100", 150), C("11000", 150)], note: "An allowance lowers the sale. The rulebook never books it as an ordinary expense, so revenue isn't overstated." },
      { text: "Credit memo: Dr 49100 Returns and allowances 150.00 / Cr 10100 Operating checking 150.00", lines: [D("49100", 150), C("10100", 150)], note: "Crediting the bank records a refund paid out. The rulebook's credit memo lowers what the customer owes on the J-2055 invoice instead." },
    ] },
  { n: 10, rule: "C1.16 Warranty callback, free", event: "23 Nov: return to J-2041 to replace a failed capacitor from stock ($42), 2 hours of a technician's time",
    entry: "Dr 56100 Warranty callback materials and parts 42.00 / Cr 12100 Materials stock 42.00 (J-2041); the 2 hours go to 56200 Warranty callback labor on J-2041 through C2.17", check: "Cost stays on the original job, in the open month",
    lines: [D("56100", 42, "J-2041"), C("12100", 42)], right: { text: "", lines: [], memo: "The 2 hours go to 56200 Warranty callback labor on J-2041 through C2.17." },
    wrong: [
      { text: "Dr 56100 Warranty callback materials and parts 42.00 (new Project W-2041) / Cr 12100 Materials stock 42.00", lines: [D("56100", 42, "W-2041"), C("12100", 42)], memo: "The 2 hours are booked with payroll (C2.17).", note: "A new Project hides the callback from J-2041's margin. The cost stays on the original job, in the open month." },
      { text: "Dr 64200 Shop supplies 42.00 / Cr 12100 Materials stock 42.00", lines: [D("64200", 42), C("12100", 42)], memo: "The 2 hours are booked with payroll (C2.17).", note: "A part used on a callback is job cost on the original job, not a shop supply." },
    ] },
  { n: 11, rule: "C2.1 Job costs for a named job", event: "1 Nov: supply house counter receipt on the business card, $1,260 including tax, marked \"J-2041\"",
    entry: "Dr 51100 Job materials and equipment installed 1,260.00 / Cr 21100 Business credit card 1,260.00 (J-2041)", check: "Supplier tax included in cost unless S32 says otherwise",
    lines: [D("51100", 1260, "J-2041"), C("21100", 1260)], right: { text: "", lines: [] },
    wrong: [
      { text: "Dr 12100 Materials stock 1,260.00 / Cr 21100 Business credit card 1,260.00", lines: [D("12100", 1260), C("21100", 1260)], note: "The receipt names the job, so it is job cost on J-2041, not stock." },
      { text: "Dr 51100 Job materials and equipment installed 1,177.57 (J-2041); Dr 24100 Sales tax payable 82.43 / Cr 21100 Business credit card 1,260.00", lines: [D("51100", 1177.57, "J-2041"), D("24100", 82.43), C("21100", 1260)], note: "Tax the business pays a supplier is part of the cost unless the client's S32 says otherwise. 24100 holds tax the business collects from its customers." },
    ] },
  { n: 12, rule: "C2.4 Small item the business keeps", event: "12 Nov: vacuum pump bought on the card, $480 (under S16 $2,500)",
    entry: "Dr 64100 Small tools expense 480.00 / Cr 21100 Business credit card 480.00", check: "Above S16 it would be a fixed asset (15200); the AI records no depreciation",
    lines: [D("64100", 480), C("21100", 480)], right: { text: "", lines: [] },
    wrong: [
      { text: "Dr 15200 Tools, machinery and equipment 480.00 / Cr 21100 Business credit card 480.00", lines: [D("15200", 480), C("21100", 480)], note: "At or under the client's S16 limit of $2,500, a tool is expensed. Only above it would the pump be a fixed asset in 15200." },
      { text: "Dr 51100 Job materials and equipment installed 480.00 (J-2041) / Cr 21100 Business credit card 480.00", lines: [D("51100", 480, "J-2041"), C("21100", 480)], note: "The business keeps the pump; it isn't installed on a job." },
    ] },
  { n: 13, rule: "C2.6 Subcontractor bill", event: "13 Nov: electrician's bill $1,800 for J-2060, 10% held back; Form W-9 and insurance certificate on file",
    entry: "Dr 52100 Subcontractors 1,800.00 (J-2060) / Cr 20100 Retainage payable 180.00; Cr 20000 Accounts payable 1,620.00", check: "Full amount is job cost; subcontractor tracked for the year-end 1099 list (C5.7)",
    lines: [D("52100", 1800, "J-2060"), C("20100", 180), C("20000", 1620)], right: { text: "", lines: [] },
    wrong: [
      { text: "Dr 52100 Subcontractors 1,620.00 (J-2060) / Cr 20000 Accounts payable 1,620.00", lines: [D("52100", 1620, "J-2060"), C("20000", 1620)], note: "Job cost would be $180 short. The amount held back is still owed and still part of the job." },
      { text: "Dr 52100 Subcontractors 1,800.00 (J-2060) / Cr 20000 Accounts payable 1,800.00", lines: [D("52100", 1800, "J-2060"), C("20000", 1800)], note: "The $180 held back isn't due until release. The rulebook keeps it in 20100 Retainage payable, listed by job." },
    ] },
  { n: 14, rule: "C2.8 Supplier bill entered", event: "12 Nov: supplier's bill dated 12 Nov, $2,340 of ductwork for J-2060",
    entry: "Dr 51100 Job materials and equipment installed 2,340.00 / Cr 20000 Accounts payable 2,340.00 (J-2060)", check: "Entered once, at its bill date; payment later clears 20000, never a second expense",
    lines: [D("51100", 2340, "J-2060"), C("20000", 2340)], right: { text: "", lines: [] },
    wrong: [
      { text: "No entry until it is paid. Then: Dr 51100 Job materials and equipment installed 2,340.00 / Cr 10100 Operating checking 2,340.00 (J-2060)", lines: [], memo: "No entry until the bill is paid.", note: "The cost belongs to November, the bill's date. Entered once at its bill date, the later payment just clears 20000." },
      { text: "Dr 12100 Materials stock 2,340.00 / Cr 20000 Accounts payable 2,340.00", lines: [D("12100", 2340), C("20000", 2340)], note: "The bill names the job, so it is job cost on J-2060, not stock." },
    ] },
  { n: 15, rule: "C2.13 Supplier return credit", event: "20 Nov: unused fittings from J-2041 returned; supplier credits $189 ($210 less $21 restocking fee)",
    entry: "Supplier credit: Dr 20000 Accounts payable 189.00 / Cr 51100 Job materials and equipment installed 189.00 (J-2041)", check: "Only the amount credited is posted, so the $21 fee stays in job cost; never revenue",
    lines: [D("20000", 189), C("51100", 189, "J-2041")], right: { text: "", lines: [], memo: "Entered as a supplier credit." },
    wrong: [
      { text: "Dr 20000 Accounts payable 210.00 / Cr 51100 Job materials and equipment installed 210.00 (J-2041)", lines: [D("20000", 210), C("51100", 210, "J-2041")], note: "The supplier credited $189, not $210. Only the amount credited is posted, so the $21 fee stays in job cost." },
      { text: "Dr 20000 Accounts payable 189.00 / Cr 51800 Supplier rebates not tied to a job 189.00", lines: [D("20000", 189), C("51800", 189)], note: "It is a return from J-2041, so it lowers that job's cost. It isn't a rebate, and never revenue." },
    ] },
  { n: 16, rule: "C2.17 Labor charged to jobs", event: "Payroll week to 20 Nov: technician paid 40 hours at $28 ($1,120): 32 hours J-2041, 6 hours J-2055, 2 hours shop",
    entry: "Dr 53100 Direct labor wages 896.00 (J-2041); Dr 53100 168.00 (J-2055); Dr 61100 Unassigned labor 56.00", check: "Jobs plus unassigned equal field gross wages to the cent; never guess a job",
    lines: [D("53100", 896, "J-2041"), D("53100", 168, "J-2055"), D("61100", 56), WAGES(1120)], right: { text: "", lines: [] },
    wrong: [
      { text: "Dr 53100 Direct labor wages 1,120.00 (J-2041)", lines: [D("53100", 1120, "J-2041"), WAGES(1120)], note: "Only 32 of the 40 hours were on J-2041. The rulebook splits wages by timesheet and never guesses a job." },
      { text: "Dr 53100 Direct labor wages 896.00 (J-2041); Dr 53100 224.00 (J-2055)", lines: [D("53100", 896, "J-2041"), D("53100", 224, "J-2055"), WAGES(1120)], note: "The 2 shop hours weren't on J-2055. Hours with no job go to 61100 Unassigned labor." },
    ] },
  { n: 17, rule: "C3.2 Owner takes money out", event: "24 Nov: owner transfers $2,000 to the personal account listed in S02",
    entry: "Dr 30200 Owner's draw 2,000.00 / Cr 10100 Operating checking 2,000.00", check: "Sole proprietor (S01); not an expense",
    lines: [D("30200", 2000), C("10100", 2000)], right: { text: "", lines: [] },
    wrong: [
      { text: "Dr 61300 Owner wages 2,000.00 / Cr 10100 Operating checking 2,000.00", lines: [D("61300", 2000), C("10100", 2000)], note: "A sole proprietor isn't paid wages. Money the owner takes out is a draw, not an expense; 61300 is for an owner of a corporation." },
      { text: "Dr 25300 Due to owner 2,000.00 / Cr 10100 Operating checking 2,000.00", lines: [D("25300", 2000), C("10100", 2000)], note: "25300 holds what the business owes the owner, such as the $96 permit of 17 Nov. This $2,000 is a separate withdrawal, not a repayment, so it is a draw." },
    ] },
  { n: 18, rule: "C3.3 Personal bill on a business account", event: "5 Nov: $15.99 streaming subscription on the business card; supplier is on S11",
    entry: "Dr 30200 Owner's draw 15.99 / Cr 21100 Business credit card 15.99", check: "No expense; included in the month's total of personal charges",
    lines: [D("30200", 15.99), C("21100", 15.99)], right: { text: "", lines: [] },
    wrong: [
      { text: "Dr 60400 Software and subscriptions 15.99 / Cr 21100 Business credit card 15.99", lines: [D("60400", 15.99), C("21100", 15.99)], note: "The supplier is on the owner's personal list, S11, so the charge is the owner's draw. No expense." },
      { text: "Dr 14900 Pending: ask owner 15.99 / Cr 21100 Business credit card 15.99", lines: [D("14900", 15.99), C("21100", 15.99)], note: "Asking is right when a charge might be personal and its supplier is not on S11. Here S11 already answers it." },
    ] },
  { n: 19, rule: "C3.4 Business bill paid personally by the owner", event: "17 Nov: owner pays a $96 permit fee for J-2060 with a personal card and gives the receipt",
    entry: "Dr 55100 Permits and inspection fees 96.00 (J-2060) / Cr 25300 Due to owner 96.00", check: "Repayment later clears 25300; it is not a second expense and not a draw",
    lines: [D("55100", 96, "J-2060"), C("25300", 96)], right: { text: "", lines: [] },
    wrong: [
      { text: "Dr 55100 Permits and inspection fees 96.00 (J-2060) / Cr 30300 Owner's contributions 96.00", lines: [D("55100", 96, "J-2060"), C("30300", 96)], note: "The rulebook records what the business owes the owner in 25300, so paying the owner back later clears a liability." },
      { text: "No entry: the business didn't pay it", lines: [], memo: "No entry: the business didn't pay it.", note: "The permit is the business's cost, whoever paid. Leaving it out understates J-2060's cost." },
    ] },
  { n: 20, rule: "C4.8 Loan payment", event: "28 Nov: van loan payment $612.40; lender's statement shows principal $548.15, interest $64.25",
    entry: "Dr 27100 Vehicle loan 548.15; Dr 71100 Interest expense 64.25 / Cr 10100 Operating checking 612.40", check: "Never one expense; balance agrees to the lender's statement at the close",
    lines: [D("27100", 548.15), D("71100", 64.25), C("10100", 612.4)], right: { text: "", lines: [] },
    wrong: [
      { text: "Dr 62500 Vehicle lease payments 612.40 / Cr 10100 Operating checking 612.40", lines: [D("62500", 612.4), C("10100", 612.4)], note: "A loan payment repays principal and pays interest. Only the interest is an expense, and a loan isn't a lease." },
      { text: "Dr 27100 Vehicle loan 612.40 / Cr 10100 Operating checking 612.40", lines: [D("27100", 612.4), C("10100", 612.4)], note: "The loan balance would fall below the lender's statement, and $64.25 of interest would be missing." },
    ] },
];

/** Where the rulebook's entry sits among the three choices, so it isn't always first. */
const PLACE = [1, 2, 0, 2, 0, 1, 0, 1, 2, 2, 1, 0, 1, 0, 2, 0, 2, 1, 2, 0];

export const EXAMPLES: Example[] = RAW.map(({ right, wrong, ...e }) => {
  const place = PLACE[e.n - 1] ?? 0;
  const rulebook: Option = { text: e.entry, lines: e.lines, ...(right.memo ? { memo: right.memo } : {}) };
  const options = [...wrong];
  options.splice(place, 0, rulebook);
  return { ...e, options, right: place };
});

/** 1,260.00 style, as the rulebook writes amounts. */
export const money = (n: number): string => (n / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function balance(lines: Line[]): { dr: number; cr: number } {
  return lines.reduce((s, l) => ({ dr: s.dr + (l.dr ?? 0), cr: s.cr + (l.cr ?? 0) }), { dr: 0, cr: 0 });
}

/** Balances by account (debit positive) for the chosen option of each example in `picks`. */
export function ledger(picks: Record<number, number>): Map<string, number> {
  const out = new Map<string, number>();
  for (const e of EXAMPLES) {
    const pick = picks[e.n];
    if (pick === undefined) continue;
    for (const l of e.options[pick]?.lines ?? []) out.set(l.acct, (out.get(l.acct) ?? 0) + (l.dr ?? 0) - (l.cr ?? 0));
  }
  return out;
}

export const rulebookPicks = (only?: number[]): Record<number, number> =>
  Object.fromEntries(EXAMPLES.filter((e) => !only || only.includes(e.n)).map((e) => [e.n, e.right]));

/** Examples where your choice isn't the rulebook's but every account ends the same: a Project or memo difference. */
export function projectOnly(picks: Record<number, number>): number[] {
  return EXAMPLES.filter((e) => {
    const pick = picks[e.n];
    if (pick === undefined || pick === e.right) return false;
    const mine = ledger({ [e.n]: pick });
    const theirs = ledger({ [e.n]: e.right });
    return [...new Set([...mine.keys(), ...theirs.keys()])].every((a) => (mine.get(a) ?? 0) === (theirs.get(a) ?? 0));
  }).map((e) => e.n);
}

/** Accounts where your books and the rulebook's differ, over the examples you have booked. */
export function differences(picks: Record<number, number>): { acct: string; mine: number; rulebook: number }[] {
  const mine = ledger(picks);
  const theirs = ledger(rulebookPicks(Object.keys(picks).map(Number)));
  const accts = [...new Set([...mine.keys(), ...theirs.keys()])].sort();
  return accts
    .map((acct) => ({ acct, mine: mine.get(acct) ?? 0, rulebook: theirs.get(acct) ?? 0 }))
    .filter((d) => d.mine !== d.rulebook);
}
