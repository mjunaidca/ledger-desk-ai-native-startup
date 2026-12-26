// Step 38: one made-up firm asked over /mcp the way an AI app asks, for the dashboard's tests. Three clients:
// client-1 (everyone), client-2 (the reviewer only) and client-sheet; and firm B with its own client.
import { answerMcp, type Connection } from "../../src/mcp/server";
import { type BooksSeed, fakeAdapter } from "../../src/dsor/adapters";
import { createDoor } from "../../src/dsor/door";
import { memoryStore } from "../../src/dsor/store";
import type { Caller, LedgerLine } from "../../src/dsor/types";
import { AI, booksSeed, CLIENT_1, CLIENT_2, CLIENT_B, FIRM_A, FIRM_B, firmSeed, LINK_SECRET, NOW, RULES } from "../kit";
import { testClean } from "../privacy/kit";
import { BASE } from "../tenant/auth-kit";

export const VIEWER: Caller = { userId: "u-viewer", firmId: FIRM_A, roles: ["viewer"], kind: "human" };
export const CLIENT_OWNER: Caller = { userId: "u-client-owner", firmId: FIRM_A, roles: ["client"], kind: "human" };
export const NOBODYS: Caller = { userId: "u-new", firmId: FIRM_A, roles: ["preparer"], kind: "human" };
export const AI_2 = "svc-ai-client-2";
export const AI_B = "svc-ai-client-b";
const CHART = [["10100", "Operating checking", "5000.00"], ["20000", "Accounts payable", "0.00"], ["40200", "Service revenue", "0.00"], ["51100", "Job materials", "0.00"], ["61200", "Office wages", "0.00"], ["62100", "Vehicle fuel", "0.00"]] as const;

/** One balanced entry: a cost or income and its other side on the bank. */
export const pair = (id: string, date: string, account: string, amount: string, memo: string, vendor?: string): LedgerLine[] => [
  { id: `${id}-1`, entryId: id, date, account, amount, memo, ...(vendor ? { vendor } : {}) },
  { id: `${id}-2`, entryId: id, date, account: "10100", amount: amount.startsWith("-") ? amount.slice(1) : `-${amount}`, memo, ...(vendor ? { vendor } : {}) },
];
const books = (firmId: string, clientId: string, cash: string, lines: LedgerLine[], currency = "USD"): BooksSeed => ({
  ...booksSeed({ firmId, clientId }), currency, lines, accounts: CHART.map(([account, name, balance]) => ({ account, name, balance: account === "10100" ? cash : balance, currency })),
});
export const HOSTILE = '<img src=x onerror="alert(1)"><script>steal()</script>';

export async function firm(over: Partial<Connection> = {}, opts: { currency2?: string; noAi2?: boolean; more?: LedgerLine[]; bank?: string; secondBank?: string } = {}) {
  const store = memoryStore();
  const a = firmSeed(FIRM_A);
  const b = firmSeed(FIRM_B);
  await store.seed({
    ...a,
    members: [...a.members, { userId: AI_2, roles: ["preparer"], kind: "ai" }, { userId: VIEWER.userId, roles: ["viewer"], kind: "human" }, { userId: CLIENT_OWNER.userId, roles: ["client"], kind: "human" }, { userId: NOBODYS.userId, roles: ["preparer"], kind: "human" }],
    assignments: [...a.assignments.filter((x) => x.clientId !== "client-sheet"), ...(opts.noAi2 ? [] : [{ userId: AI_2, clientId: CLIENT_2 }]), { userId: VIEWER.userId, clientId: CLIENT_1 }, { userId: CLIENT_OWNER.userId, clientId: CLIENT_1 }],
  });
  await store.seed({ ...b, members: [...b.members, { userId: AI_B, roles: ["preparer"], kind: "ai" }], assignments: [...b.assignments, { userId: AI_B, clientId: CLIENT_B }] });
  const seeds = [
    books(FIRM_A, CLIENT_1, "5000.00", [...pair("E1", "2026-10-12", "62100", "40.10", "Fuel", "Sample Fuel Stop"), ...pair("E2", "2026-11-03", "62100", "64.20", "Fuel", "Sample Fuel Stop"), ...pair("E3", "2026-11-20", "61200", "900.00", "Pay of a made-up person", "Made-up Payroll"), ...(opts.more ?? [])]),
    books(FIRM_A, CLIENT_2, "777.77", pair("F1", "2026-11-05", "62100", "222.22", "Fuel", "Sample Fuel Stop"), opts.currency2),
    books(FIRM_B, CLIENT_B, "9999.99", pair("G1", "2026-11-05", "62100", "333.33", "Fuel", "Sample Fuel Stop")),
  ];
  // Books that keep an account in another currency than the rest.
  const fake = fakeAdapter(seeds.map((s, i) => (i > 0 ? s : {
    ...s, accounts: [...s.accounts.map((a) => (a.account === "10100" && opts.bank ? { ...a, currency: opts.bank } : a)), ...(opts.secondBank ? [{ account: "10200", name: "Savings", balance: "100.00", currency: opts.secondBank }] : [])],
  })));
  const door = createDoor({ store, adapterFor: () => fake, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
  const lines: Array<Record<string, string | number>> = [];
  const connection = (person: Caller): Connection => ({
    clean: testClean, person, store, door, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, origin: BASE, now: () => NOW,
    desk: (clientId, month) => ({ about: { firmId: person.firmId, clientId, month }, desk: { openLink: async () => null, openPages: async () => [], brief: async () => null, takesEntries: async () => ({ ok: true }), entryArrived: async () => "told" } }),
    file: async () => null, startMonth: async () => ({ started: false, reason: "not_allowed" }), log: (l) => void lines.push(l), ...over,
  });
  const ask = async (person: Caller, method: string, params: object = {}) => {
    const res = await answerMcp(new Request(`${BASE}/mcp`, { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-11-25" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) }), connection(person));
    const text = await res!.text();
    return JSON.parse(text.startsWith("{") ? text : (text.split("\n").find((l) => l.startsWith("data: {")) ?? "").slice(6)) as { result?: any; error?: { message: string } };
  };
  const show = async (person: Caller, ...parts: object[]) => (await ask(person, "tools/call", { name: "show_dashboard", arguments: { parts } }));
  return { store, door, lines, ask, show, connection };
}
export { AI };
