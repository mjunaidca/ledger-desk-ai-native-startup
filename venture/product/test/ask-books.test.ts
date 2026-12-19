// Step 21: ask_books. The model picks one of a fixed set of questions; code reads the books and does the sums.
// Every answer names its period, when the books were read and the entries behind it, or says it cannot answer.
// Written before src/books/ask.ts. Everything is made up; no model runs here.
import { beforeEach, describe, expect, it } from "vitest";
import { askBooks, type BooksQuestion } from "../src/books/ask";
import { fakeAdapter } from "../src/dsor/adapters";
import { createDoor } from "../src/dsor/door";
import { fromCents, sumCents } from "../src/dsor/money";
import { memoryStore, type DoorStore } from "../src/dsor/store";
import type { Caller, Door, LedgerLine } from "../src/dsor/types";
import { runTool, TOOLS, type ToolContext } from "../src/tools/index";
import { AI, booksSeed, CLIENT_1, CLIENT_2, FIRM_A, firmSeed, LINK_SECRET, NOW, PREPARER, REVIEWER, routineEntry, RULES } from "./kit";

const VIEWER: Caller = { userId: "u-viewer", firmId: FIRM_A, roles: ["viewer"], kind: "human" };
const CHART = [["10100", "Operating checking", "5000.00"], ["10400", "Petty cash", "120.00"], ["20000", "Accounts payable", "0.00"], ["40200", "Service revenue", "0.00"], ["51100", "Job materials", "0.00"], ["61200", "Office wages", "0.00"], ["62100", "Vehicle fuel", "0.00"], ["71100", "Interest expense", "0.00"]] as const;
let n = 0;
/** One balanced entry: a cost or income line and its other side on the bank. */
const pair = (date: string, account: string, amount: string, memo: string, vendor?: string): LedgerLine[] => {
  const entryId = `E${++n}`;
  return [{ id: `${entryId}-1`, entryId, date, account, amount, memo, ...(vendor ? { vendor } : {}) }, { id: `${entryId}-2`, entryId, date, account: "10100", amount: amount.startsWith("-") ? amount.slice(1) : `-${amount}`, memo, ...(vendor ? { vendor } : {}) }];
};
const LINES = () => {
  n = 0;
  return [
    ...pair("2026-10-12", "62100", "40.10", "Fuel", "Sample Fuel Stop"),
    ...pair("2026-11-03", "62100", "64.20", "Fuel", "Sample Fuel Stop"),
    ...pair("2026-11-18", "62100", "35.15", "Fuel", "Example Truck Stop"),
    ...pair("2026-11-09", "51100", "310.00", "Line set", "Sample Supply Co"),
    ...pair("2026-11-20", "61200", "900.00", "Pay of a made-up person", "Made-up Payroll"),
    ...pair("2026-11-21", "40200", "-2000.00", "Repair"),
    ...pair("2026-11-30", "71100", "12.50", "Loan interest"),
  ];
};
let store: DoorStore;
let door: Door;
async function setUp(lines = LINES()) {
  store = memoryStore();
  const seed = firmSeed(FIRM_A);
  await store.seed({ ...seed, members: [...seed.members, { userId: VIEWER.userId, roles: ["viewer"], kind: "human" }], assignments: [...seed.assignments, { userId: VIEWER.userId, clientId: CLIENT_1 }] });
  const fake = fakeAdapter([{ ...booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), accounts: CHART.map(([account, name, balance]) => ({ account, name, balance, currency: "USD" })), lines }]);
  door = createDoor({ store, adapterFor: () => fake, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
}
beforeEach(() => setUp());
const NOV = { from: "2026-11", to: "2026-11" };
const ask = async (q: Partial<BooksQuestion> & { ask: BooksQuestion["ask"] }, role: "reviewer" | "viewer" = "reviewer") => {
  const r = await askBooks({ door, store }, AI, { clientId: CLIENT_1, ...NOV, account: null, supplier: null, compareWith: null, ...q }, [role]);
  if (!r.ok) throw new Error(r.say);
  return r;
};

describe("ask_books: typed questions, sums in code", () => {
  it("spend in one category, with the entries behind it, the period and when the books were read", async () => {
    const r = await ask({ ask: "spend", account: "62100" });
    expect(r.total).toBe("99.35");
    expect(r.entries.sort()).toEqual(["E2", "E3"]);
    for (const words of ["62100 Vehicle fuel", "99.35 USD", "2026-11", "E2", "Read from the books at"]) expect(r.say).toContain(words);
  });
  it("spend with one supplier, over two months", async () => {
    expect((await ask({ ask: "spend", supplier: "sample fuel", from: "2026-10" })).total).toBe("104.30");
  });
  it("a supplier name that fits two suppliers is told apart, never added up in silence", async () => {
    const r = await ask({ ask: "spend", supplier: "sample", from: "2026-10" });
    expect(r.say).toMatch(/Sample Fuel Stop: 104\.30/);
    expect(r.say).toMatch(/Sample Supply Co: 310\.00/);
    expect(r.say).toMatch(/2 suppliers/);
  });
  it("all spending leaves income out and adds every cost", async () => {
    expect((await ask({ ask: "spend" })).total).toBe("1321.85");
  });
  it("profit is income less costs, to the cent, and matches the ledger's own lines", async () => {
    const r = await ask({ ask: "profit" });
    expect(r.total).toBe("678.15");
    const ledger = sumCents(LINES().filter((l) => /^[4-7]/.test(l.account) && l.date.startsWith("2026-11")).map((l) => l.amount));
    expect(r.total).toBe(fromCents(-ledger));
  });
  it("cash is the bank and petty cash balances at the end of the month", async () => {
    const r = await ask({ ask: "cash" });
    expect(r.total).toBe("5120.00");
    expect(r.say).toContain("10400 Petty cash: 120.00");
  });
  it("who owes us, from the aging list", async () => {
    expect((await ask({ ask: "customers_owe" })).total).toBe("6400.00");
    expect((await ask({ ask: "suppliers_owed" })).total).toBe("2150.00");
  });
  it("compares two periods: both figures and the difference, worked out in code", async () => {
    const r = await ask({ ask: "spend", account: "62100", compareWith: { from: "2026-10", to: "2026-10" } });
    expect(r.say).toMatch(/2026-10: 40\.10/);
    expect(r.say).toMatch(/59\.25 more/);
    // Both sides can be checked: the entries of each period, and that each is still open.
    expect(r.say).toMatch(/Entries of 2026-11: E2, E3/);
    expect(r.say).toMatch(/Entries of 2026-10: E1/);
    expect(r.say).toMatch(/2026-10, 2026-11 are not closed/);
  });
});

describe("it says what it is not sure of, and abstains rather than guess", () => {
  it("a month that is not closed is said to be open", async () => {
    expect((await ask({ ask: "profit" })).say).toMatch(/not closed/);
  });
  it("entries that are drafted and not in the books are counted as left out", async () => {
    const p = await door.propose(AI, { entry: routineEntry({ lines: [{ account: "62100", amount: "10.00" }, { account: "20000", amount: "-10.00" }] }), idempotencyKey: "k" });
    if (!p.ok) throw new Error(p.message);
    expect((await ask({ ask: "spend", account: "62100" })).say).toMatch(/1 drafted entry is not in these figures/);
  });
  it("an entry nobody is sure about is said to be unsure, never said to be left out", async () => {
    const p = await door.propose(AI, { entry: routineEntry({ lines: [{ account: "62100", amount: "10.00" }, { account: "20000", amount: "-10.00" }] }), idempotencyKey: "k" });
    if (!p.ok) throw new Error(p.message);
    for (const [from, to] of [["PENDING_APPROVAL", "APPROVED"], ["APPROVED", "EXECUTING"], ["EXECUTING", "OUTCOME_UNKNOWN"]] as const) {
      await store.moveProposal(FIRM_A, p.value.id, [from], to, AI.userId, "test");
      const { say } = await ask({ ask: "spend", account: "62100" });
      if (to === "APPROVED") expect(say).toMatch(/1 drafted entry is not in these figures/);
      else {
        expect(say, to).toMatch(/not known whether 1 entry reached the books/);
        expect(say, to).not.toMatch(/not in these figures/);
      }
    }
  });
  it("what is owed carries the same warnings as every other figure", async () => {
    for (const q of ["customers_owe", "suppliers_owed"] as const) expect((await ask({ ask: q })).say).toMatch(/not closed/);
  });
  it("a comparison it cannot make is refused, not left out in silence", async () => {
    for (const q of ["cash", "customers_owe", "suppliers_owed"] as const) {
      const r = await askBooks({ door, store }, AI, { clientId: CLIENT_1, ...NOV, ask: q, account: null, supplier: null, compareWith: { from: "2026-10", to: "2026-10" } }, ["reviewer"]);
      expect(r.ok, q).toBe(false);
      expect(r.say).toMatch(/one month at a time/);
    }
  });
  it("lines that do not balance are incomplete: no figure is given", async () => {
    await setUp(LINES().filter((l) => l.id !== "E3-2"));
    const r = await askBooks({ door, store }, AI, { clientId: CLIENT_1, ...NOV, ask: "spend", account: "62100", supplier: null, compareWith: null }, ["reviewer"]);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.say).toMatch(/incomplete/);
  });
  it("an account or a supplier the books do not have: says so, and gives no zero", async () => {
    for (const q of [{ account: "99999" }, { account: "59999" }, { supplier: "Nobody Ltd" }]) {
      const r = await askBooks({ door, store }, AI, { clientId: CLIENT_1, ...NOV, ask: "spend", account: null, supplier: null, compareWith: null, ...q }, ["reviewer"]);
      expect(r.ok).toBe(false);
      expect(r.say).not.toContain("0.00");
    }
  });
  // Step 22, from a live Claude check in step 21: the person meant the fuel account, and the model sent supplier "Fuel",
  // which fits "Sample Fuel Stop" only (64.20) while the account holds 99.35. A word that names an account and a supplier
  // is asked back, never answered as one of them.
  it("a word that fits an account's name as well as a supplier's is asked back, with no figure", async () => {
    const r = await askBooks({ door, store }, AI, { clientId: CLIENT_1, ...NOV, ask: "spend", account: null, supplier: "Fuel", compareWith: null }, ["reviewer"]);
    expect(r.ok).toBe(false);
    for (const words of ["62100 Vehicle fuel", "Sample Fuel Stop"]) expect(r.say).toContain(words);
    expect(r.say).not.toMatch(/\d+\.\d\d/);
  });
  it("a supplier's own name that fits no account is still answered", async () => {
    expect((await ask({ ask: "spend", supplier: "Sample Fuel Stop" })).total).toBe("64.20");
  });
  it("with the account already named, a supplier word that also fits the account is not asked back", async () => {
    expect((await ask({ ask: "spend", account: "62100", supplier: "Fuel" })).total).toBe("64.20");
  });
  it("the tool tells the model that an account's name goes in account, not supplier", () => {
    const input = TOOLS.find((t) => t.name === "ask_books")!.input as unknown as { shape: { supplier: { description?: string } } };
    const supplier = input.shape.supplier.description ?? "";
    expect(supplier).toMatch(/not an account/i);
  });
  it("a chart that is not numbered like the rulebook's is refused, not guessed", async () => {
    store = memoryStore();
    await store.seed(firmSeed(FIRM_A));
    const fake = fakeAdapter([{ ...booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), accounts: [{ account: "Fuel", name: "Fuel", balance: "0.00", currency: "USD" }], lines: [] }]);
    door = createDoor({ store, adapterFor: () => fake, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
    const r = await askBooks({ door, store }, AI, { clientId: CLIENT_1, ...NOV, ask: "profit", account: null, supplier: null, compareWith: null }, ["reviewer"]);
    expect(r.ok).toBe(false);
  });
  it("more than twelve months, or a period that ends before it starts, is refused", async () => {
    for (const p of [{ from: "2025-11", to: "2026-11" }, { from: "2026-11", to: "2026-10" }]) expect((await askBooks({ door, store }, AI, { clientId: CLIENT_1, ...p, ask: "profit", account: null, supplier: null, compareWith: null }, ["reviewer"])).ok).toBe(false);
  });
  it("another client is refused at the door", async () => {
    expect((await askBooks({ door, store }, PREPARER, { clientId: CLIENT_2, ...NOV, ask: "profit", account: null, supplier: null, compareWith: null }, ["reviewer"])).ok).toBe(false);
  });
});

describe("the role decides what is shown", () => {
  it("a viewer sees totals and no entry, and pay is one figure with no account and no name", async () => {
    const r = await ask({ ask: "spend" }, "viewer");
    expect(r.total).toBe("1321.85");
    expect(r.entries).toEqual([]);
    expect(r.say).toMatch(/Pay and payroll costs: 900\.00/);
    for (const hidden of ["Made-up Payroll", "Pay of a made-up person", "Office wages", "E5"]) expect(r.say).not.toContain(hidden);
  });
  it("a viewer who asks for a pay account or a payroll supplier is refused", async () => {
    for (const q of [{ account: "61200" }, { supplier: "Made-up Payroll" }]) {
      const r = await askBooks({ door, store }, AI, { clientId: CLIENT_1, ...NOV, ask: "spend", account: null, supplier: null, compareWith: null, ...q }, ["viewer"]);
      expect(r.ok).toBe(false);
      expect(r.say).not.toContain("900.00");
    }
  });
  it("a viewer cannot learn a pay supplier's figure through the period compared with", async () => {
    await setUp([...LINES().filter((l) => l.entryId !== "E5"), ...pair("2026-10-20", "61200", "777.00", "Pay", "Sample Fuel Stop")]);
    const r = await askBooks({ door, store }, AI, { clientId: CLIENT_1, ...NOV, ask: "spend", account: null, supplier: "Sample Fuel Stop", compareWith: { from: "2026-10", to: "2026-10" } }, ["viewer"]);
    expect(r.ok).toBe(false);
    expect(r.say).not.toMatch(/777|817/);
  });
  it("profit takes no supplier and no account: it says so instead of giving a half figure", async () => {
    for (const q of [{ supplier: "Sample Fuel Stop" }, { account: "62100" }]) expect((await askBooks({ door, store }, AI, { clientId: CLIENT_1, ...NOV, ask: "profit", account: null, supplier: null, compareWith: null, ...q }, ["reviewer"])).ok).toBe(false);
  });
  it("the tool takes the role from our records, not from the caller's claim", async () => {
    const tool = TOOLS.find((t) => t.name === "ask_books");
    if (!tool) throw new Error("no ask_books");
    const run = (speaker: Caller) => runTool(tool, { door, store, caller: AI, speaker, now: () => NOW } as unknown as ToolContext, { clientId: CLIENT_1, ...NOV, ask: "spend", account: null, supplier: null, compareWith: null });
    const claimed = (await run({ ...VIEWER, roles: ["owner"] })).text;
    expect(claimed).toContain("Pay and payroll costs");
    expect(claimed).not.toContain("E5");
    expect((await run(REVIEWER)).text).toContain("E5");
  });
});

// Assumed by Claude:
// - Who sees pay: owner, admin, reviewer and preparer see entries; a viewer sees one total. The step's README says only the owner; here the firm's own staff prepare the books and must see them.
