// The sample month (step 22): made-up books and statements for one HVAC client, for the month before
// today. Built so the month has something in each part of the journey: twelve balances to prove, one
// parts payment in the books twice (the bank does not agree), and a card statement 50.00 apart from the
// books (a break no entry may fix). Everything here is made up: no real firm, client or person.
import type { BooksSeed } from "../dsor/adapters";
import type { SourceDocument } from "../prove/types";
import { costTwice, ledgerRows, oneCardBreak, type LedgerRows } from "../db/dev-client";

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
      { account: "10100", name: "Operating bank account", balance: "18250.40", currency: "USD" },
      { account: "11000", name: "Accounts receivable", balance: "6400.00", currency: "USD" },
      { account: "14000", name: "Undeposited funds", balance: "0.00", currency: "USD" },
      { account: "14100", name: "Processor clearing", balance: "310.25", currency: "USD" },
      { account: "14200", name: "Processor reserves held", balance: "500.00", currency: "USD" },
      { account: "20000", name: "Accounts payable", balance: "-2150.00", currency: "USD" },
      { account: "21100", name: "Company card", balance: "-940.10", currency: "USD" },
      { account: "23100", name: "Payroll liabilities", balance: "-1200.00", currency: "USD" },
      { account: "24100", name: "Sales tax payable", balance: "-388.15", currency: "USD" },
      { account: "26100", name: "Vehicle loan", balance: "-9000.00", currency: "USD" },
      { account: "39000", name: "Opening balance equity", balance: "0.00", currency: "USD" },
      { account: "30000", name: "Owner's equity and results", balance: "-11782.40", currency: "USD" },
      { account: "51000", name: "Parts and materials", balance: "0.00", currency: "USD" },
      { account: "51100", name: "Fuel", balance: "0.00", currency: "USD" },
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
    doc("R04", "26100", "-9000.00"),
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
export const SAMPLE_HOLDING_ACCOUNT = "69999";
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
    // The charge is a cost of the month, so the owner's equity and results carry it: the books still balance.
    accounts: [...b.accounts.map((x) => (x.account === "30000" ? { ...x, balance: "-11869.90" } : x)), { account: SAMPLE_HOLDING_ACCOUNT, name: "Ask my accountant (holding)", balance: "87.50", currency: "USD" }],
    lines: [
      ...b.lines,
      // A card charge nobody categorized: in the holding account, which must be empty at the close (B3).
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
    rows: { ...ledgerRows(costTwice(workBooks(month))), documents: [{ name: SAMPLE_RECEIPT.name, sha256: SAMPLE_RECEIPT.sha256 }] },
    settings: { adapter: "native-postgres", knownVendors: SAMPLE_VENDORS, holdingAccounts: [SAMPLE_HOLDING_ACCOUNT], madeUpStatements: oneCardBreak(statements(month)), sample: true },
  };
}

/** What the sample client is made of, for the month before `now`. */
export function sampleClient(now: Date): { month: string; rows: LedgerRows; settings: Record<string, unknown> } {
  const month = lastMonth(now);
  return {
    month,
    rows: ledgerRows(costTwice(books(month))),
    settings: { adapter: "native-postgres", knownVendors: SAMPLE_VENDORS, madeUpStatements: oneCardBreak(statements(month)), sample: true },
  };
}

// Assumed by Claude:
// - The same made-up books as the tests' kit (test/kit.ts), moved to last month, plus the two troubles the
//   dev script can add (--cost-twice, --card-break), so the sample shows an exception and a break.
// - "Last month" is counted in UTC; a firm far from UTC may see the month change a few hours early or late.
