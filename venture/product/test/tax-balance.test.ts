// Found on staging, 27 December 2026: asked how much sales tax a client owes, an AI app read the balance of the sales tax
// account and gave it as the tax owed. What a client owes in tax is the client's own accountant's question. So wherever a
// tool gives a tax account's balance, its answer says what the figure is. Made-up books; no model runs here.
import { describe, expect, it } from "vitest";
import { taxLine } from "../src/books/tax-account";
import { fakeAdapter } from "../src/dsor/adapters";
import { createDoor } from "../src/dsor/door";
import { memoryStore } from "../src/dsor/store";
import { proveMonth } from "../src/prove/prove";
import { runTool, TOOLS, type ToolContext } from "../src/tools/index";
import { agreeingDocuments, AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, REVIEWER, RULES } from "./kit";
import { longWorkFirm, OLD } from "./long-work/kit";

const M = { clientId: CLIENT_1, month: MONTH };
/** What the books say is in the sales tax account (test/kit.ts). */
const TAX = "388.15";
const LINE = "Account 24100: this is the balance in the books, not the tax the client owes. That question goes to the client's own accountant.";

/** A proved month. `report`: what the sales tax report says, when it is not what the books say. */
async function month(report?: string) {
  const store = memoryStore();
  await store.seed(firmSeed(FIRM_A));
  const books = fakeAdapter([booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 })]);
  const door = createDoor({ store, adapterFor: () => books, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
  await proveMonth({ door, store, rulebookVersion: RULES.version, now: () => NOW }, AI, { ...M, documents: agreeingDocuments().map((d) => (report && d.recon === "R09" ? { ...d, balance: report } : d)) });
  const ctx = { door, store, caller: AI, speaker: REVIEWER, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: () => NOW, documents: async () => [], approvals: { open: async () => {}, latest: async () => null, forProposal: async () => null } } as unknown as ToolContext;
  return (name: string, args: object) => runTool(TOOLS.find((t) => t.name === name)!, ctx, args);
}
const spend = { clientId: CLIENT_1, from: MONTH, to: MONTH, account: null, supplier: null, compareWith: null };

describe("a tax account's balance is never given as the tax owed", () => {
  it("explain_balance on the sales tax account says what the figure is, to the AI and as a line for the person", async () => {
    for (const report of [undefined, "-400.00"]) {
      const r = await (await month(report))("explain_balance", { ...M, recon: "R09" });
      expect(r.text).toContain(TAX);
      expect(r.text).toContain(LINE);
      expect(r.facts.map((f) => f.say).join("\n")).toContain(LINE);
    }
  });
  it("asked for every balance that is apart, it is said when the tax account is one of them, and not otherwise", async () => {
    expect((await (await month("-400.00"))("explain_balance", { ...M, recon: null })).text).toContain(LINE);
    expect((await (await month())("explain_balance", { ...M, recon: null })).text).not.toContain("tax");
    expect((await (await month())("explain_balance", { ...M, recon: "R01" })).text).not.toContain("tax");
  });
  it("every tool whose answer holds that balance carries the line too", async () => {
    const ask = await month("-400.00");
    const asked: Array<[string, object]> = [
      ["explain_balance", { ...M, recon: "R09" }], ["list_accounts", M], ["list_breaks", M], ["get_workpaper", { ...M, recon: "R09" }], ["ask_month", { ...M, question: "How much sales tax is owed?" }], ["month_status", M], ["what_needs_me", M],
      ...["spend", "profit", "cash", "customers_owe", "suppliers_owed"].map((q): [string, object] => ["ask_books", { ...spend, ask: q }]),
      ["ask_books", { ...spend, ask: "spend", account: "24100" }], ["ask_books", { ...spend, ask: "spend", account: "sales tax" }],
    ];
    const gave = new Set<string>();
    for (const [name, args] of asked) {
      const { text } = await ask(name, args);
      if (!text.includes(TAX)) continue;
      gave.add(name);
      expect(text, name).toContain(LINE);
    }
    // ask_books, month_status and what_needs_me never give it. ask_month is given to no AI, and carries the line all the same.
    expect([...gave].sort()).toEqual(["ask_month", "explain_balance", "get_workpaper", "list_accounts", "list_breaks"]);
  });
  it("through the connector: the line reaches the person, and the accounts page has it", async () => {
    const f = await longWorkFirm();
    await proveMonth({ door: f.connection(REVIEWER).door, store: f.store, rulebookVersion: RULES.version, now: () => NOW }, AI, { ...M, documents: agreeingDocuments() });
    const a = (await f.ask(REVIEWER, "tools/call", { name: "explain_balance", arguments: { ...M, recon: "R09" } })).result;
    expect(a.structuredContent.returned).toContain(LINE);
    const accounts = (await f.ask(REVIEWER, "resources/read", { uri: `ledger://clients/${CLIENT_1}/${MONTH}/accounts` }, OLD)).result.contents[0].text;
    expect(accounts).toContain(TAX);
    expect(accounts).toContain(LINE);
  });
});

describe("which accounts are tax accounts", () => {
  it("by the chart's number, or by name where the client has numbers of its own; a tax that is a cost is not one", () => {
    expect(taxLine([{ account: "24100" }])).toBe(LINE);
    expect(taxLine([{ account: "24200", name: "Use" }, { account: "2205", name: "State Sales Tax Payable" }])).toMatch(/^Accounts 24200, 2205: /);
    expect(taxLine([{ account: "61400", name: "Employer taxes" }, { account: "10100", name: "Operating bank account" }, { account: "15000", name: "Taxi" }])).toBeNull();
  });
});

// Assumed by Claude:
// - An answer "gives the balance" when it holds the made-up figure 388.15.
