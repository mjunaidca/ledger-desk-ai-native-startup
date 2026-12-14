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
import type { AccountBalance, LedgerLine } from "../src/dsor/types";
import type { SourceDocument } from "../src/prove/types";
import { type ApprovalRequest, proveAndReport, TOOLS, type ToolContext } from "../src/tools/index";
import { AI, FIRM_A, firmSeed, LINK_SECRET, MONTH, MONTH_END, NOW, REVIEWER, RULES, signingLink } from "./kit";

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


// The General Ledger report and the chart of accounts export, in the layouts QuickBooks exports them.
// A sub-account's group is named by its short name only; amounts are in each account's own sign.
const GL = [
  "Sample Trades Client LLC,,,,,,,,,",
  "General Ledger,,,,,,,,,",
  '"November 1-30, 2026",,,,,,,,,',
  "",
  ",Distribution account,Transaction date,Transaction type,Num,Name,Description,Split,Amount,Balance",
  `${BANK},,,,,,,,,`,
  ',Beginning Balance,,,,,,,,"17,000.40"',
  `,${BANK},11/05/2026,Payment,1886,Sample Customer One,,${AR},"2,000.00","19,000.40"`,
  `,${BANK},11/12/2026,Bill Payment (Check),11,Sample Supply Co,,${AP},-450.00,"18,550.40"`,
  `,${BANK},11/28/2026,Check,1042,,Reserve top-up,Processor clearing:Reserves held,-300.00,"18,250.40"`,
  `Total for ${BANK},,,,,,,,"$1,250.00",`,
  `${AR},,,,,,,,,`,
  ',Beginning Balance,,,,,,,,"8,400.00"',
  `,${AR},11/05/2026,Payment,1886,Sample Customer One,,${BANK},"-2,000.00","6,400.00"`,
  `Total for ${AR},,,,,,,,"-$2,000.00",`,
  "Processor clearing,,,,,,,,,",
  ",Beginning Balance,,,,,,,,310.25",
  "Total for Processor clearing,,,,,,,,$0.00,",
  "Reserves held,,,,,,,,,",
  ",Beginning Balance,,,,,,,,200.00",
  `,Reserves held,11/28/2026,Check,1042,,Reserve top-up,${BANK},300.00,500.00`,
  "Total for Reserves held,,,,,,,,$300.00,",
  "Total for Processor clearing with sub-accounts,,,,,,,,$300.00,",
  `${AP},,,,,,,,,`,
  ',Beginning Balance,,,,,,,,"2,600.00"',
  `,${AP},11/12/2026,Bill Payment (Check),11,Sample Supply Co,,${BANK},-450.00,"2,150.00"`,
  `Total for ${AP},,,,,,,,-$450.00,`,
  "Company card,,,,,,,,,",
  ",Beginning Balance,,,,,,,,940.10",
  "Total for Company card,,,,,,,,$0.00,",
  "Payroll Liabilities,,,,,,,,,",
  ',Beginning Balance,,,,,,,,"1,200.00"',
  "Total for Payroll Liabilities,,,,,,,,$0.00,",
  "Sales tax payable,,,,,,,,,",
  ",Beginning Balance,,,,,,,,388.15",
  "Total for Sales tax payable,,,,,,,,$0.00,",
  "Vehicle loan,,,,,,,,,",
  ',Beginning Balance,,,,,,,,"9,000.00"',
  "Total for Vehicle loan,,,,,,,,$0.00,",
  "Owner's equity and results,,,,,,,,,",
  ',Beginning Balance,,,,,,,,"11,782.40"',
  "Total for Owner's equity and results,,,,,,,,$0.00,",
  "",
  "",
  "",
  '"Accrual Basis Saturday, December 5, 2026 09:16 AM GMTZ",,,,,,,,,',
  "",
].join("\r\n");
const CHART = [
  "﻿Account number,Account name,Account type,Detail type,Description,Currency,QuickBooks balance,Bank balance",
  `,${BANK},Bank,Checking,,USD,18250.40,`,
  `,${AR},Accounts receivable (A/R),Accounts Receivable (A/R),,USD,6400.00,`,
  ",Undeposited Funds,Other Current Assets,Undeposited Funds,,USD,0.00,",
  ",Processor clearing,Other Current Assets,Other Current Assets,,USD,310.25,",
  ",Processor clearing:Reserves held,Other Current Assets,Other Current Assets,,USD,500.00,",
  `,${AP},Accounts payable (A/P),Accounts Payable (A/P),,USD,2150.00,`,
  ",Company card,Credit Card,Credit Card,,USD,940.10,",
  ",Payroll Liabilities,Other Current Liabilities,Payroll Tax Payable,,USD,1200.00,",
  ",Sales tax payable,Other Current Liabilities,Sales Tax Payable,,USD,388.15,",
  ",Vehicle loan,Long Term Liabilities,Notes Payable,,USD,9000.00,",
  ",Opening Balance Equity,Equity,Opening Balance Equity,,USD,0.00,",
  ",Owner's equity and results,Equity,Owner's Equity,,USD,11782.40,",
  "",
].join("\r\n");

type Files = { ar?: string; ap?: string; gl?: string; chart?: string | null };
const file = (csv: string, aging: Files = {}): ExportFile => ({
  books: { firmId: FIRM_A, clientId: QB },
  month: MONTH,
  currency: "USD",
  format: "quickbooks-report",
  trialBalanceCsv: csv,
  ledgerCsv: aging.gl ?? GL,
  ...(aging.chart === null ? {} : { chartOfAccountsCsv: aging.chart ?? CHART }),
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

async function qbWorld(csv = EXPORT, docs = documents(), aging: Files = {}, reconAccounts?: Record<string, string>) {
  const store = memoryStore();
  const seed = firmSeed(FIRM_A);
  seed.clients.push({ clientId: QB, adapter: "spreadsheet-export", knownVendors: [], mappingCheckAccounts: [BANK, AR, AP], ...(reconAccounts ? { reconAccounts } : {}) });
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
  // Since step 20 (C+) proving is the Workflow's, through proveAndReport; the chat's start_month only starts it.
  const start = () => proveAndReport(ctx(), { clientId: QB, month: MONTH });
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

  it("the month is proved (the Workflow's proveAndReport, start_month until step 20): twelve workpapers, none in disagreement, all drafts until the export is confirmed", async () => {
    const w = await qbWorld();
    const reply = await w.start();
    expect(reply.text).toContain("12 workpapers prepared; 0 balances do not agree.");
    const papers = (await w.door.month(AI, { clientId: QB, month: MONTH }));
    if (!papers.ok) throw new Error(papers.message);
    expect(papers.value.workpapers.every((p) => p.status === "proved" && p.draft)).toBe(true);
    const early = await w.door.signWorkpaper(REVIEWER, await signingLink(REVIEWER, papers.value.workpapers[0], NOW));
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
    expect((await w.door.signWorkpaper(REVIEWER, await signingLink(REVIEWER, paper, NOW))).ok).toBe(true);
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

describe("the General Ledger report of a QuickBooks export", () => {
  const read = async (files: Files = {}, csv = EXPORT) => {
    const w = await qbWorld(csv, documents(), files);
    return w.door.read(AI, { clientId: QB, month: MONTH, what: "ledger_lines" });
  };
  const gl = (from: string, to: string) => {
    if (!GL.includes(from)) throw new Error(`the test ledger has no "${from}"`);
    return GL.replace(from, to);
  };
  const refusal = async (files: Files, csv = EXPORT) => {
    const r = await read(files, csv);
    if (r.ok) throw new Error("the ledger was read, and it should have been refused");
    return r.message;
  };
  const RESERVES = "Processor clearing:Reserves held";

  it("every line of the month is read with its account, its date and its amount, a debit positive and a credit negative", async () => {
    const r = await read();
    if (!r.ok) throw new Error(r.message);
    const lines = r.value.data as LedgerLine[];
    expect(lines.map((l) => [l.account, l.date, l.amount])).toEqual([
      [BANK, "2026-11-05", "2000.00"],
      [BANK, "2026-11-12", "-450.00"],
      [BANK, "2026-11-28", "-300.00"],
      [AR, "2026-11-05", "-2000.00"],
      [RESERVES, "2026-11-28", "300.00"],
      [AP, "2026-11-12", "450.00"],
    ]);
    expect(r.value.meta.origin).toBe("reported");
  });

  it("a sub-account's lines carry its full name, the one the Trial Balance uses, not the short name the ledger prints", async () => {
    const r = await read();
    if (!r.ok) throw new Error(r.message);
    const accounts = (r.value.data as LedgerLine[]).map((l) => l.account);
    expect(accounts).toContain(RESERVES);
    expect(accounts).not.toContain("Reserves held");
  });

  it("paying a bill is a debit to payables, though the ledger prints it as a minus in the payables account's own sign", async () => {
    const r = await read();
    if (!r.ok) throw new Error(r.message);
    const line = (r.value.data as LedgerLine[]).find((l) => l.account === AP);
    expect(line?.amount).toBe("450.00");
    expect(line?.memo).toContain("Bill Payment (Check) 11");
    expect(line?.memo).toContain("Sample Supply Co");
  });

  it("each line has an ID that stays the same when the same file is read again, and no two lines share one", async () => {
    const [a, b] = [await read(), await read()];
    if (!a.ok || !b.ok) throw new Error("not read");
    const ids = (a.value.data as LedgerLine[]).map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect((b.value.data as LedgerLine[]).map((l) => l.id)).toEqual(ids);
  });

  it("asking for one account gives that account's lines only", async () => {
    const w = await qbWorld();
    const r = await w.door.read(AI, { clientId: QB, month: MONTH, what: "ledger_lines", account: BANK });
    if (!r.ok) throw new Error(r.message);
    expect((r.value.data as LedgerLine[]).map((l) => l.amount)).toEqual(["2000.00", "-450.00", "-300.00"]);
  });

  it("without the chart of accounts export the ledger is refused, and the reason asks for it", async () => {
    expect(await refusal({ chart: null })).toContain("Export the chart of accounts from QuickBooks and add it");
  });

  it("a ledger for another month, or for part of the month, is refused", async () => {
    expect(await refusal({ gl: gl("November 1-30, 2026", "October 1-31, 2026") })).toContain("2026-11-01 to 2026-11-30");
    expect(await refusal({ gl: gl("November 1-30, 2026", "November 1-15, 2026") })).toContain("2026-11-01 to 2026-11-30");
    expect(await refusal({ gl: gl('"November 1-30, 2026",,,,,,,,,\r\n', "") })).toContain("does not say which days it covers");
  });

  it("an account's lines that do not add up to its own total row are refused", async () => {
    expect(await refusal({ gl: gl(`Total for ${AR},,,,,,,,"-$2,000.00",`, `Total for ${AR},,,,,,,,"-$1,900.00",`) })).toContain(`do not add up to "Total for ${AR}"`);
  });

  it("a running balance that does not follow from the line before it is refused", async () => {
    expect(await refusal({ gl: gl('-450.00,"18,550.40"', '-450.00,"18,650.40"') })).toContain("running balance");
  });

  it("a parent's total with sub-accounts that its accounts do not add up to is refused", async () => {
    expect(await refusal({ gl: gl("with sub-accounts,,,,,,,,$300.00,", "with sub-accounts,,,,,,,,$350.00,") })).toContain("with sub-accounts");
  });

  it("a month whose debits do not equal its credits is refused, even when every account ties to its own totals", async () => {
    const lopsided = gl(`${BANK},"-2,000.00","6,400.00"`, `${BANK},"-2,100.00","6,300.00"`).replace(`Total for ${AR},,,,,,,,"-$2,000.00",`, `Total for ${AR},,,,,,,,"-$2,100.00",`);
    expect(await refusal({ gl: lopsided })).toContain("debits do not equal credits");
  });

  it("an ending balance that disagrees with the Trial Balance is refused, and the reason names the account", async () => {
    const m = await refusal({ gl: gl(",Beginning Balance,,,,,,,,940.10", ",Beginning Balance,,,,,,,,900.10") });
    expect(m).toContain("Company card");
    expect(m).toContain("Trial Balance");
  });

  it("an account the chart of accounts does not list is refused, never placed by guess", async () => {
    const m = await refusal({ gl: gl("Company card,,,,,,,,,\r\n", "Mystery account,,,,,,,,,\r\n") });
    expect(m).toContain("Mystery account");
    expect(m).toContain("chart of accounts");
  });

  it("an account whose type we do not know is refused, because the type decides the sign", async () => {
    const m = await refusal({ chart: CHART.replace("Company card,Credit Card,", "Company card,Suspense,") });
    expect(m).toContain('"Suspense"');
  });

  it("a line filed under another account's group, a date outside the month, or an amount in an odd shape is refused", async () => {
    expect(await refusal({ gl: gl(`,${AP},11/12/2026`, `,${AR},11/12/2026`) })).toContain("under the group");
    expect(await refusal({ gl: gl(`,${AP},11/12/2026`, `,${AP},12/02/2026`) })).toContain("2026-12-02");
    expect(await refusal({ gl: gl("Operating bank account,300.00,500.00", "Operating bank account,(300.00),500.00") })).toContain("(300.00)");
  });

  it("a line with no amount moves nothing and is left out; a line after the last total with no group is refused", async () => {
    const blank = gl("Total for Company card", ",Company card,11/16/2026,Inventory Adjust,,,,,,940.10\r\nTotal for Company card");
    const r = await read({ gl: blank });
    if (!r.ok) throw new Error(r.message);
    expect((r.value.data as LedgerLine[]).length).toBe(6);
    expect(await refusal({ gl: gl('"Accrual Basis', `,Vehicle loan,11/30/2026,Journal Entry,,,,,5.00,5.00\r\n"Accrual Basis`) })).toContain("outside");
  });
});

describe("each client's own list of which account each reconciliation proves", () => {
  // The firm sets the list once for the client. A document cannot move a reconciliation to another account.
  const LIST = { R01: BANK, R03: "Company card", R04: "Vehicle loan", R10: AR, R11: AP };
  const paper = async (w: Awaited<ReturnType<typeof qbWorld>>, recon: string) => {
    const view = await w.door.month(AI, { clientId: QB, month: MONTH });
    if (!view.ok) throw new Error(view.message);
    return view.value.workpapers.find((p) => p.recon === recon);
  };

  it("a document that names another account than the client's list is not used, and the reason names both accounts", async () => {
    const docs = documents().map((d) => (d.recon === "R03" ? { ...d, account: "Payroll Liabilities", balance: "-1200.00" } : d));
    const w = await qbWorld(EXPORT, docs, {}, LIST);
    const reply = await w.start();
    expect(reply.text).toContain("The document for R03 is for account Payroll Liabilities, and this client's list names Company card. It was not used.");
    const p = await paper(w, "R03");
    expect(p?.status).toBe("missing_document");
    expect(p?.account).toBe("Company card");
  });

  it("when a document is missing, the question names the account from the client's list, not a default code", async () => {
    const w = await qbWorld(EXPORT, documents().filter((d) => d.recon !== "R04"), {}, LIST);
    const reply = await w.start();
    expect(reply.text).toContain("The document for account Vehicle loan (R04) is missing");
    expect((await paper(w, "R04"))?.account).toBe("Vehicle loan");
  });

  it("with the list and matching documents the month proves as before", async () => {
    const w = await qbWorld(EXPORT, documents(), {}, LIST);
    await w.start();
    const view = await w.door.month(AI, { clientId: QB, month: MONTH });
    if (!view.ok) throw new Error(view.message);
    expect(view.value.workpapers.filter((p) => p.status === "proved").length).toBe(12);
  });
});

describe("what this export does not hold", () => {
  // Found by the Codex review of 12 December 2026: the reader answered for any month it was asked about.
  it("an export for November is not handed back when December is asked for", async () => {
    const w = await qbWorld();
    for (const what of ["trial_balance", "ledger_lines", "aging_receivable"] as const) {
      const r = await w.door.read(AI, { clientId: QB, month: "2026-12", what });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.message).toContain("The export on file is for 2026-11, not 2026-12.");
    }
  });

  it("nothing is ever written to an export", async () => {
    const w = await qbWorld();
    expect(w.sheet.canPost).toBe(false);
  });
});
