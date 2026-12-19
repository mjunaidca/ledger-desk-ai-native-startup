// The sample month (step 22): made-up books and statements for one HVAC client, for the month before
// today. Built so the month has something in each part of the journey: twelve balances to prove, one
// parts payment in the books twice (the bank does not agree), and a card statement 50.00 apart from the
// books (a break no entry may fix). Everything here is made up: no real firm, client or person.
import type { BooksSeed } from "../dsor/adapters";
import type { SourceDocument } from "../prove/types";
import { costTwice, ledgerRows, oneCardBreak, type LedgerRows } from "../db/dev-client";

/**
 * The sample's equity account: 33000 Retained Earnings in the approved chart (rulebook B2.3). The made-up books keep
 * all their results there, as the books' only equity line; nothing in the sample is posted to it by the AI.
 */
const SAMPLE_EQUITY = "33000";

export const SAMPLE_CLIENT_ID = "mock_sample";
export const SAMPLE_VENDORS = ["Sample Supply Co", "Sample Fuel Stop"];

/** The month before the one `now` falls in (UTC): in December 2026 it is 2026-11. */
export function lastMonth(now: Date): string {
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth(); // 0 to 11: this month's index is last month's number
  return m === 0 ? `${y - 1}-12` : `${y}-${String(m).padStart(2, "0")}`;
}

const lastDay = (month: string) => {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
};

function books(month: string): BooksSeed {
  const d = (day: number) => `${month}-${String(day).padStart(2, "0")}`;
  return {
    books: { firmId: "", clientId: SAMPLE_CLIENT_ID },
    month,
    currency: "USD",
    accounts: [
      // Numbers and names from the approved chart (rulebook Part B, B2.1 to B2.7); a "[bank, last four]" kind of
      // placeholder is left out. test/sample-chart.test.ts holds every account here to that chart.
      { account: "10100", name: "Operating checking", balance: "18250.40", currency: "USD" },
      { account: "11000", name: "Accounts receivable", balance: "6400.00", currency: "USD" },
      { account: "14000", name: "Undeposited Funds", balance: "0.00", currency: "USD" },
      { account: "14100", name: "Processor clearing", balance: "310.25", currency: "USD" },
      { account: "14200", name: "Processor reserves held", balance: "500.00", currency: "USD" },
      { account: "20000", name: "Accounts payable", balance: "-2150.00", currency: "USD" },
      { account: "21100", name: "Business credit card", balance: "-940.10", currency: "USD" },
      { account: "23100", name: "Payroll liabilities: employee withholdings", balance: "-1200.00", currency: "USD" },
      { account: "24100", name: "Sales tax payable", balance: "-388.15", currency: "USD" },
      { account: "27100", name: "Vehicle loan", balance: "-9000.00", currency: "USD" },
      { account: "39000", name: "Opening Balance Equity", balance: "0.00", currency: "USD" },
      { account: SAMPLE_EQUITY, name: "Retained Earnings", balance: "-11782.40", currency: "USD" },
      { account: "51100", name: "Job materials and equipment installed", balance: "0.00", currency: "USD" },
      { account: "62100", name: "Vehicle fuel", balance: "0.00", currency: "USD" },
    ],
    lines: [
      { id: "L1", date: d(3), account: "10100", amount: "-420.00", memo: "Parts", vendor: "Sample Supply Co", cleared: true },
      { id: "L2", date: d(14), account: "10100", amount: "-88.15", memo: "Fuel", vendor: "Sample Fuel Stop", cleared: true },
      { id: "L3", date: d(28), account: "10100", amount: "-300.00", memo: "Cheque 1042", vendor: "Sample Supply Co", cleared: false },
    ],
    receivables: [
      { party: "Sample Customer One", amount: "4400.00", ageDays: 12 },
      { party: "Sample Customer Two", amount: "2000.00", ageDays: 41 },
    ],
    payables: [{ party: "Sample Supply Co", amount: "2150.00", ageDays: 9 }],
  };
}

function statements(month: string): SourceDocument[] {
  const end = lastDay(month);
  const pulled = `${end}T10:00:00.000Z`;
  const doc = (recon: SourceDocument["recon"], account: string, balance: string, items?: SourceDocument["items"]): SourceDocument => ({
    id: `sample-${recon}`, recon, account, asOf: end, pulledAt: pulled, balance, fingerprint: `sha256:sample-${month}-${recon}`, origin: "observed", items,
  });
  return [
    doc("R01", "10100", "18550.40", [{ date: `${month}-28`, amount: "-300.00", memo: "Cheque 1042 not yet cleared", ageDays: 2 }]),
    doc("R03", "21100", "-940.10"),
    doc("R04", "27100", "-9000.00"),
    doc("R05", "14100", "310.25"),
    doc("R06", "14200", "500.00"),
    doc("R07", "14000", "0.00"),
    doc("R08", "23100", "-1200.00"),
    doc("R09", "24100", "-388.15"),
    doc("R10", "11000", "6400.00"),
    doc("R11", "20000", "-2150.00"),
    doc("R18", "39000", "0.00"),
    doc("R27", "journal-register", "0.00"),
  ];
}

// Step 24, 18 December 2026 (the founder: "Add another sample client ... and add entries for approval"): a second
// made-up client whose month has work in it, so a firm (and our own end-to-end run) sees a question, a drafted
// entry, an approval and a post, not only a signature.
export const SAMPLE_WORK_CLIENT_ID = "mock_sample_2";
/** 14900 Pending: ask owner, the only holding account for unknown items (rulebook A2.5.2); never "Ask My Accountant". */
export const SAMPLE_HOLDING_ACCOUNT = "14900";
/** The made-up receipt for the line in the holding account. Its fingerprint is checked against its words in a test. */
export const SAMPLE_RECEIPT = {
  name: "sample-fuel-receipt.txt",
  mediaType: "text/plain; charset=utf-8",
  text: "MADE-UP RECEIPT: no real business, person or payment\nSample Fuel Stop\nFuel for the service van: 87.50 USD\nPaid with the company card\n",
  sha256: "b6904be6f4798c51a04d6cd6423d2609319099ff4fae071a14ab7949cef98094",
} as const;

function workBooks(month: string): BooksSeed {
  const b = books(month);
  return {
    ...b,
    books: { firmId: "", clientId: SAMPLE_WORK_CLIENT_ID },
    // The card's -940.10 already holds the charge (its line L5), so the card and every statement stay as in the first
    // sample. The charge waits in 14900, an asset, not yet a cost: 87.50 more debit there is held against 87.50 more
    // credit in equity (-11782.40 - 87.50 = -11869.90), so the books still balance. Moving it to 62100 Vehicle fuel
    // (rule D3.16) makes it a cost of the month.
    accounts: [...b.accounts.map((x) => (x.account === SAMPLE_EQUITY ? { ...x, balance: "-11869.90" } : x)), { account: SAMPLE_HOLDING_ACCOUNT, name: "Pending: ask owner", balance: "87.50", currency: "USD" }],
    lines: [
      ...b.lines,
      // A card charge nobody categorized: in 14900, which is listed item by item at every close (B2.1, A2.5.2).
      { id: "L4", date: `${month}-14`, account: SAMPLE_HOLDING_ACCOUNT, amount: "87.50", memo: "Card charge, no category", vendor: "Sample Fuel Stop", cleared: true },
      { id: "L5", date: `${month}-14`, account: "21100", amount: "-87.50", memo: "Card charge, no category", vendor: "Sample Fuel Stop", cleared: true },
    ],
  };
}

/** The second sample: the first one's books and statements, plus one line in a holding account and its receipt. */
export function sampleWorkClient(now: Date): { month: string; rows: LedgerRows & { documents: Array<{ name: string; sha256: string }> }; settings: Record<string, unknown> } {
  const month = lastMonth(now);
  return {
    month,
    rows: { ...ledgerRows(costTwice(workBooks(month), SAMPLE_EQUITY), SAMPLE_EQUITY), documents: [{ name: SAMPLE_RECEIPT.name, sha256: SAMPLE_RECEIPT.sha256 }] },
    settings: { adapter: "native-postgres", knownVendors: SAMPLE_VENDORS, holdingAccounts: [SAMPLE_HOLDING_ACCOUNT], madeUpStatements: oneCardBreak(statements(month)), sample: true },
  };
}

/** What the sample client is made of, for the month before `now`. */
export function sampleClient(now: Date): { month: string; rows: LedgerRows; settings: Record<string, unknown> } {
  const month = lastMonth(now);
  return {
    month,
    rows: ledgerRows(costTwice(books(month), SAMPLE_EQUITY), SAMPLE_EQUITY),
    settings: { adapter: "native-postgres", knownVendors: SAMPLE_VENDORS, madeUpStatements: oneCardBreak(statements(month)), sample: true },
  };
}

// Assumed by Claude:
// - The same made-up books as the tests' kit (test/kit.ts), moved to last month, plus the two troubles the
//   dev script can add (--cost-twice, --card-break), so the sample shows an exception and a break.
// - 19 December 2026 (the founder: "fix all five now"): the sample's chart moved to the approved chart's numbers
//   and names. The kit's own chart (test/kit.ts) still has the old ones; only the sample changed.
// - "Last month" is counted in UTC; a firm far from UTC may see the month change a few hours early or late.
