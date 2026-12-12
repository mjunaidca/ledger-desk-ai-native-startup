// Stage 7: one made-up client's month, supplied as a Trial Balance report exported from
// QuickBooks Online as CSV, read by the export reader and proved through the tools.
// The file's shape (title rows, "As of" row, "Account Name,Debit,Credit", account names with no
// numbers, sub-accounts as "Parent:Child", thousands separators, a TOTAL row with $ signs, blank
// rows and a footer line, CRLF line ends) was copied from a real export of Intuit's own sample
// company on 12 December 2026. Every name and figure below is made up.
import { describe, expect, it } from "vitest";
import { type ExportFile, spreadsheetExportAdapter } from "../src/dsor/adapters";
import { createDoor } from "../src/dsor/door";
import { memoryStore } from "../src/dsor/store";
import type { AccountBalance } from "../src/dsor/types";
import type { SourceDocument } from "../src/prove/types";
import { type ApprovalRequest, runTool, TOOLS, type ToolContext } from "../src/tools/index";
import { AI, FIRM_A, firmSeed, LINK_SECRET, MONTH, MONTH_END, NOW, REVIEWER, RULES } from "./kit";

const QB = "client-qb";
const BANK = "Operating bank account";
const AR = "Accounts Receivable (A/R)";
const AP = "Accounts Payable (A/P)";

const EXPORT = [
  "Sample Trades Client LLC,,",
  "Trial Balance,,",
  '"As of Nov 30, 2026",,',
  "",
  "Account Name,Debit,Credit",
  `${BANK},"18,250.40",`,
  `${AR},"6,400.00",`,
  "Undeposited Funds,0.00,",
  "Processor clearing,310.25,",
  "Processor clearing:Reserves held,500.00,",
  `${AP},,"2,150.00"`,
  "Company card,,940.10",
  'Payroll Liabilities,,"1,200.00"',
  "Sales tax payable,,388.15",
  'Vehicle loan,,"9,000.00"',
  "Opening Balance Equity,,0.00",
  'Owner\'s equity and results,,"11,782.40"',
  'TOTAL,"$25,460.65","$25,460.65"',
  "",
  "",
  "",
  '"Accrual Basis Saturday, December 5, 2026 09:12 AM GMTZ",,',
  "",
].join("\r\n");

// A/R and A/P Aging Detail reports in the layout QuickBooks exports them. Made-up parties and figures.
const AR_AGING = [
  "Sample Trades Client LLC,,,,,,,",
  "A/R Aging Detail Report,,,,,,,",
  '"As of Nov 30, 2026",,,,,,,',
  "",
  ",Date,Transaction type,Num,Customer full name,Due date,Amount,Open balance",
  "31 - 60 days past due,,,,,,,",
  ',09/19/2026,Invoice,1001,Sample Customer Two,10/19/2026,"2,000.00","2,000.00"',
  'Total for 31 - 60 days past due,,,,,,"$2,000.00","$2,000.00"',
  "CURRENT,,,,,,,",
  ',11/18/2026,Invoice,1014,Sample Customer One,12/18/2026,"4,900.00","4,400.00"',
  'Total for CURRENT,,,,,,"$4,900.00","$4,400.00"',
  'TOTAL,,,,,,"$6,900.00","$6,400.00"',
  "",
  "",
  "",
  '" Saturday, December 5, 2026 09:14 AM GMTZ",,,,,,,',
  "",
].join("\r\n");
const AP_AGING = [
  "Sample Trades Client LLC,,,,,,,,",
  "A/P Aging Detail Report,,,,,,,,",
  '"As of Nov 30, 2026",,,,,,,,',
  "",
  ",Date,Transaction type,Num,Vendor display name,Due date,Past due,Amount,Open balance",
  "1 - 30 days past due,,,,,,,,",
  ',11/06/2026,Bill,,Sample Supply Co,11/21/2026,14,"2,400.00","2,400.00"',
  ',11/20/2026,Vendor Credit,,Sample Supply Co,11/20/2026,15,-250.00,-250.00',
  'Total for 1 - 30 days past due,,,,,,,"$2,150.00","$2,150.00"',
  'TOTAL,,,,,,,"$2,150.00","$2,150.00"',
  "",
  "",
  "",
  '" Saturday, December 5, 2026 09:15 AM GMTZ",,,,,,,,',
  "",
].join("\r\n");

const file = (csv: string, aging: { ar?: string; ap?: string } = {}): ExportFile => ({
  books: { firmId: FIRM_A, clientId: QB },
  month: MONTH,
  currency: "USD",
  format: "quickbooks-report",
  trialBalanceCsv: csv,
  ledgerCsv: "",
  receivablesCsv: aging.ar ?? AR_AGING,
  payablesCsv: aging.ap ?? AP_AGING,
  mapping: { account: "Account Name", name: "Account Name", debit: "Debit", credit: "Credit", totalRowLabel: "TOTAL" },
});

/** Documents that agree with the export, naming each account the way this client's QuickBooks names it. */
function documents(): SourceDocument[] {
  const doc = (recon: SourceDocument["recon"], account: string, balance: string, items?: SourceDocument["items"]): SourceDocument => ({
    id: `doc-${recon}`, recon, account, asOf: MONTH_END, pulledAt: "2026-12-02T10:00:00.000Z", balance, fingerprint: `sha256:doc-${recon}`, origin: "observed", items,
  });
  return [
    doc("R01", BANK, "18550.40", [{ date: "2026-11-28", amount: "-300.00", memo: "Cheque 1042 not yet cleared", ageDays: 2 }]),
    doc("R03", "Company card", "-940.10"),
    doc("R04", "Vehicle loan", "-9000.00"),
    doc("R05", "Processor clearing", "310.25"),
    doc("R06", "Processor clearing:Reserves held", "500.00"),
    doc("R07", "Undeposited Funds", "0.00"),
    doc("R08", "Payroll Liabilities", "-1200.00"),
    doc("R09", "Sales tax payable", "-388.15"),
    doc("R10", AR, "6400.00"),
    doc("R11", AP, "-2150.00"),
    doc("R18", "Opening Balance Equity", "0.00"),
    doc("R27", "journal-register", "0.00"),
  ];
}

async function qbWorld(csv = EXPORT, docs = documents(), aging: { ar?: string; ap?: string } = {}) {
  const store = memoryStore();
  const seed = firmSeed(FIRM_A);
  seed.clients.push({ clientId: QB, adapter: "spreadsheet-export", knownVendors: [], mappingCheckAccounts: [BANK, AR, AP] });
  seed.assignments.push({ userId: AI.userId, clientId: QB }, { userId: REVIEWER.userId, clientId: QB });
  await store.seed(seed);
  const sheet = spreadsheetExportAdapter([file(csv, aging)]);
  const door = createDoor({ store, adapterFor: () => sheet, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
  const requests: ApprovalRequest[] = [];
  const ctx = (caller = AI): ToolContext => ({
    door, store, caller, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: () => NOW,
    documents: async () => docs,
    approvals: { open: async (r) => void requests.push({ ...r, status: "open" }), latest: async () => null, forProposal: async () => null },
    attempt: { id: `call-${Math.random()}`, resumed: false },
  });
  const tool = (name: string) => TOOLS.find((t) => t.name === name) ?? (() => { throw new Error(`no tool ${name}`); })();
  const start = () => runTool(tool("start_month"), ctx(), { clientId: QB, month: MONTH });
  return { door, store, sheet, ctx, tool, start };
}
const swap = (from: string, to: string) => {
  if (!EXPORT.includes(from)) throw new Error(`the test export has no "${from}"`);
  return EXPORT.replace(from, to);
};

describe("a QuickBooks Trial Balance export is read as it is", () => {
  it("reads every account with its exact balance, past the title rows, the TOTAL row and the footer", async () => {
    const w = await qbWorld();
    const r = await w.door.read(AI, { clientId: QB, month: MONTH, what: "trial_balance" });
    if (!r.ok) throw new Error(r.message);
    const accounts = r.value.data as AccountBalance[];
    expect(accounts).toHaveLength(12);
    expect(accounts.find((a) => a.account === BANK)?.balance).toBe("18250.40");
    expect(accounts.find((a) => a.account === AP)?.balance).toBe("-2150.00");
    expect(accounts.find((a) => a.account === "Processor clearing:Reserves held")?.balance).toBe("500.00");
    expect(accounts.map((a) => a.account)).not.toContain("TOTAL");
    expect(r.value.meta.origin).toBe("reported");
  });

  it("the month is proved through start_month: twelve workpapers, none in disagreement, all drafts until the export is confirmed", async () => {
    const w = await qbWorld();
    const reply = await w.start();
    expect(reply.text).toContain("12 workpapers prepared; 0 balances do not agree.");
    const papers = (await w.door.month(AI, { clientId: QB, month: MONTH }));
    if (!papers.ok) throw new Error(papers.message);
    expect(papers.value.workpapers.every((p) => p.status === "proved" && p.draft)).toBe(true);
    const early = await w.door.signWorkpaper(REVIEWER, { workpaperId: papers.value.workpapers[0]?.id ?? "" });
    expect(early.ok).toBe(false);
  });

  it("after the reviewer ticks three known balances and confirms the export, a workpaper can be signed", async () => {
    const w = await qbWorld();
    const shown = await w.door.mappingCheck(REVIEWER, { clientId: QB, month: MONTH });
    if (!shown.ok) throw new Error(shown.message);
    expect(shown.value.balances.map((b) => `${b.account} ${b.balance}`)).toEqual([`${BANK} 18250.40`, `${AR} 6400.00`, `${AP} -2150.00`]);
    const ticked = Object.fromEntries(shown.value.balances.map((b) => [b.account, b.balance]));
    expect((await w.door.confirmMapping(REVIEWER, { clientId: QB, month: MONTH, mappingFingerprint: shown.value.mappingFingerprint, ticked })).ok).toBe(true);
    const tb = await w.door.read(AI, { clientId: QB, month: MONTH, what: "trial_balance" });
    if (!tb.ok) throw new Error(tb.message);
    expect((await w.door.confirmSource(REVIEWER, { clientId: QB, month: MONTH, fingerprint: tb.value.meta.fingerprint })).ok).toBe(true);
    await w.start();
    const view = await w.door.month(AI, { clientId: QB, month: MONTH });
    if (!view.ok) throw new Error(view.message);
    const paper = view.value.workpapers.filter((p) => p.recon === "R01").at(-1);
    expect(paper?.draft).toBe(false);
    expect((await w.door.signWorkpaper(REVIEWER, { workpaperId: paper?.id ?? "" })).ok).toBe(true);
  });

  it("a balance that disagrees with its document becomes a break, and nothing is proposed to close it", async () => {
    const docs = documents().map((d) => (d.recon === "R03" ? { ...d, balance: "-900.00" } : d));
    const w = await qbWorld(EXPORT, docs);
    const reply = await w.start();
    expect(reply.text).toContain("1 balance does not agree.");
    expect(reply.text).toContain("Break R03, account Company card: -40.10");
    expect(await w.store.proposals()).toEqual([]);
  });
});

describe("a client whose QuickBooks has account numbers turned on", () => {
  // Seen in the real export: a numbered account prints as "10100 Checking"; one with no number keeps its name alone.
  it("the account is known by the whole label QuickBooks prints, number and name together, and is never split by guess", async () => {
    const numbered = swap(`${BANK},"18,250.40",`, `10100 ${BANK},"18,250.40",`).replace("Company card,,940.10", "401k Company card,,940.10");
    const w = await qbWorld(numbered);
    const r = await w.door.read(AI, { clientId: QB, month: MONTH, what: "trial_balance" });
    if (!r.ok) throw new Error(r.message);
    const accounts = (r.value.data as AccountBalance[]).map((a) => a.account);
    expect(accounts).toContain(`10100 ${BANK}`);
    expect(accounts).toContain("401k Company card");
    expect(accounts).not.toContain("10100");
    expect(accounts).not.toContain(BANK);
    expect(accounts).toContain(AR);
  });

  it("a document that still names the account without its number does not match, and the worker asks instead of guessing", async () => {
    const w = await qbWorld(swap(`${BANK},"18,250.40",`, `10100 ${BANK},"18,250.40",`));
    const reply = await w.start();
    expect(reply.text).toContain(`Account ${BANK} (R01) is not on the trial balance.`);
    const view = await w.door.month(AI, { clientId: QB, month: MONTH });
    if (!view.ok) throw new Error(view.message);
    expect(view.value.workpapers.find((p) => p.recon === "R01")?.status).toBe("missing_document");
  });
});

describe("an export that cannot be trusted stops the month", () => {
  const stopped = async (csv: string) => {
    const w = await qbWorld(csv);
    const reply = await w.start();
    const view = await w.door.month(AI, { clientId: QB, month: MONTH });
    return { reply, workpapers: view.ok ? view.value.workpapers.length : -1 };
  };

  it("an export as of another day is refused, and the reason names both dates", async () => {
    const r = await stopped(swap("As of Nov 30, 2026", "As of Dec 12, 2026"));
    expect(r.reply.facts.map((f) => f.kind)).toEqual(["stopped"]);
    expect(r.reply.text).toContain("2026-12-12");
    expect(r.reply.text).toContain("2026-11-30");
    expect(r.reply.text).not.toContain("column mapping");
    expect(r.workpapers).toBe(0);
  });

  it("an export with no date row is refused", async () => {
    const r = await stopped(swap('"As of Nov 30, 2026",,\r\n', ""));
    expect(r.reply.facts.map((f) => f.kind)).toEqual(["stopped"]);
    expect(r.reply.text).toContain("does not say which day it is as of");
    expect(r.workpapers).toBe(0);
  });

  it("rows that do not add up to the TOTAL row are refused, even when debits still equal credits", async () => {
    const r = await stopped(swap('TOTAL,"$25,460.65","$25,460.65"', 'TOTAL,"$25,360.65","$25,360.65"'));
    expect(r.reply.text).toContain("MAPPING_MISMATCH");
    expect(r.reply.text).toContain("do not add up to the total row");
    expect(r.workpapers).toBe(0);
  });

  it("an account row after the TOTAL row is refused, not dropped", async () => {
    const r = await stopped(swap('"Accrual Basis', 'Suspense,125.00,\r\n"Accrual Basis'));
    expect(r.reply.facts.map((f) => f.kind)).toEqual(["stopped"]);
    expect(r.workpapers).toBe(0);
  });

  it("an amount in a shape we do not know is refused, never guessed", async () => {
    for (const odd of ['"18,25,0.40"', "(18250.40)", "18250.4O", '"18.250,40"']) {
      const r = await stopped(swap('"18,250.40"', odd));
      expect(r.reply.facts.map((f) => f.kind), odd).toEqual(["stopped"]);
      expect(r.workpapers, odd).toBe(0);
    }
  });

  it("two rows with the same account name are refused, because a name is all that tells them apart", async () => {
    const r = await stopped(swap("Processor clearing:Reserves held,500.00,", "Processor clearing,500.00,"));
    expect(r.reply.facts.map((f) => f.kind)).toEqual(["stopped"]);
    expect(r.workpapers).toBe(0);
  });
});

describe("the aging reports of a QuickBooks export", () => {
  const read = async (what: "aging_receivable" | "aging_payable", aging: { ar?: string; ap?: string } = {}) => {
    const w = await qbWorld(EXPORT, documents(), aging);
    return w.door.read(AI, { clientId: QB, month: MONTH, what });
  };
  const change = (text: string, from: string, to: string) => {
    if (!text.includes(from)) throw new Error(`the test report has no "${from}"`);
    return text.replace(from, to);
  };

  it("each open item is read with its party, its open balance and its days past due on the month's last day", async () => {
    const ar = await read("aging_receivable");
    if (!ar.ok) throw new Error(ar.message);
    expect(ar.value.data).toEqual([
      { party: "Sample Customer Two", amount: "2000.00", ageDays: 42 },
      { party: "Sample Customer One", amount: "4400.00", ageDays: 0 },
    ]);
    expect(ar.value.meta.origin).toBe("reported");
  });

  it("a vendor credit is read as a negative open item, and the list adds up to the report's own TOTAL", async () => {
    const ap = await read("aging_payable");
    if (!ap.ok) throw new Error(ap.message);
    expect(ap.value.data).toEqual([
      { party: "Sample Supply Co", amount: "2400.00", ageDays: 9 },
      { party: "Sample Supply Co", amount: "-250.00", ageDays: 10 },
    ]);
  });

  it("the days past due are counted to the month's last day, not copied from the report's own Past due column", async () => {
    // QuickBooks counted this column to the day the report was exported (seen in the real export).
    const ap = await read("aging_payable", { ap: change(AP_AGING, "11/21/2026,14,", "11/21/2026,99,") });
    if (!ap.ok) throw new Error(ap.message);
    expect((ap.value.data as Array<{ ageDays: number }>)[0]?.ageDays).toBe(9);
  });

  it("an aging report as of another day is refused", async () => {
    const r = await read("aging_receivable", { ar: change(AR_AGING, "As of Nov 30, 2026", "As of Dec 5, 2026") });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toContain("2026-12-05");
  });

  it("open items that do not add up to the report's TOTAL are refused", async () => {
    const r = await read("aging_receivable", { ar: change(AR_AGING, '"4,900.00","4,400.00"', '"4,900.00","4,300.00"') });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toContain("do not add up");
  });

  it("an open item after the TOTAL row, a due date we cannot read, or a missing column is refused", async () => {
    const late = await read("aging_receivable", { ar: change(AR_AGING, '" Saturday', ',11/29/2026,Invoice,1020,Sample Customer One,12/29/2026,75.00,75.00\r\n" Saturday') });
    const date = await read("aging_receivable", { ar: change(AR_AGING, "10/19/2026", "19/10/2026") });
    const column = await read("aging_receivable", { ar: change(AR_AGING, "Open balance", "Balance") });
    expect([late.ok, date.ok, column.ok]).toEqual([false, false, false]);
  });
});

describe("what this export does not hold", () => {
  it("ledger lines are refused for a QuickBooks report export, and nothing is ever written", async () => {
    const w = await qbWorld();
    const r = await w.door.read(AI, { clientId: QB, month: MONTH, what: "ledger_lines" });
    expect(r.ok).toBe(false);
    expect(w.sheet.canPost).toBe(false);
  });
});
