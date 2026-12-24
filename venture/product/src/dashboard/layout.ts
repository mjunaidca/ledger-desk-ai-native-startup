// Step 38: what the AI may ask show_dashboard for. It picks approved parts and, for each, data from a fixed list.
// It can send no figure, no title and no words of its own: every object is strict, so an extra field refuses the call.
// The six parts the founder accepted on 24 December 2026 (docs/parts.md).
import { z } from "zod";

export const MAX_PARTS = 4;
/** The most clients one part shows. The part says so when there are more. */
export const MAX_CLIENTS = 20;
/** The most months of one period when several clients are compared: a quarter. */
export const MAX_MONTHS_ACROSS = 3;

/** The most rows of a ranking. The rest are added up in one note. */
export const MAX_RANKED = 10;

/** The money questions a part may show: the ones ask_books answers, no others. */
export const FIGURES = ["spend", "profit", "cash", "customers_owe", "suppliers_owed"] as const;
/** What a trend may show: what happened in a month, not a balance at its end. */
export const TRENDS = ["spend", "profit"] as const;
/** The costs that can be asked for by name, with their account in the approved chart (rulebook B2.5 and B2.6). */
export const COSTS = {
  all: null, materials: "51100", subcontractors: "52100", advertising: "60100", card_fees: "60300", software: "60400",
  insurance: "60600", fuel: "62100", vehicle_repairs: "62200", rent: "63100", utilities: "63200", phone: "63400",
  small_tools: "64100", travel: "66100", meals: "66200",
} as const satisfies Record<string, string | null>;
export type Cost = keyof typeof COSTS;

const YearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
const ClientId = z.string().min(1).max(100);
const Clients = z.array(ClientId).min(1).max(MAX_CLIENTS).nullable().describe("Client IDs, or null for every client of this person");
const Period = z.strictObject({ from: YearMonth, to: YearMonth }).describe("First and last month, YYYY-MM. The same for one month. Cash and what is owed are as of the last month's end");
const Show = z.enum(FIGURES);
const CostName = z.enum(Object.keys(COSTS) as [Cost, ...Cost[]]).describe("For spend: which cost. Use all for every cost, and for any figure that is not spend");

export const Part: z.ZodType<PartAsked> = z.union([
  z.strictObject({
    part: z.literal("status_board"), show: z.literal("month_progress"), month: YearMonth, clients: Clients,
  }).describe("One row per client: how far the month's close is and what is left, furthest behind first. For \"how are my closes going\""),
  z.strictObject({
    part: z.literal("action_list"), show: z.literal("open_items"), month: YearMonth, clients: Clients,
  }).describe("The open items themselves, across clients: questions, entries to approve, balances apart, new documents. For \"what is waiting for me across my clients\" or \"why is this one behind\""),
  z.strictObject({
    part: z.literal("comparison"), show: Show, cost: CostName, by: z.literal("clients"), clients: Clients, period: Period,
  }).describe("The same figure side by side for several clients, largest first. Never added together"),
  z.strictObject({
    part: z.literal("comparison"), show: z.enum(["spend", "profit"]), cost: CostName, by: z.literal("periods"), clientId: ClientId, period: Period, earlier: Period,
  }).describe("One client's spending or profit in two periods, with the change"),
  z.strictObject({
    part: z.literal("figure"), show: Show, cost: CostName, clientId: ClientId, period: Period,
  }).describe("One figure of one client, with where it comes from"),
  z.strictObject({
    part: z.literal("trend"), show: z.enum(TRENDS), cost: CostName, clientId: ClientId, period: Period,
  }).describe("One client's spending or profit month by month, 2 to 12 months. For \"over the last months\". For two periods side by side use comparison"),
  z.strictObject({
    part: z.literal("ranking"), show: z.literal("spend"), cost: CostName, by: z.enum(["suppliers", "costs"]), clientId: ClientId, period: Period,
  }).describe("One client's biggest suppliers, or biggest kinds of cost, largest first"),
]);

export const Layout = z.strictObject({
  parts: z.array(Part).min(1).max(MAX_PARTS).describe("The parts to show, the one that answers the question first. Most questions need one"),
});

interface P { from: string; to: string }
export type Figure = (typeof FIGURES)[number];
export type PartAsked =
  | { part: "status_board"; show: "month_progress"; month: string; clients: string[] | null }
  | { part: "action_list"; show: "open_items"; month: string; clients: string[] | null }
  | { part: "comparison"; show: Figure; cost: Cost; by: "clients"; clients: string[] | null; period: P }
  | { part: "comparison"; show: "spend" | "profit"; cost: Cost; by: "periods"; clientId: string; period: P; earlier: P }
  | { part: "figure"; show: Figure; cost: Cost; clientId: string; period: P }
  | { part: "trend"; show: (typeof TRENDS)[number]; cost: Cost; clientId: string; period: P }
  | { part: "ranking"; show: "spend"; cost: Cost; by: "suppliers" | "costs"; clientId: string; period: P };

/** A period's months, or 0 when it ends before it starts. */
export function monthsIn(p: P): number {
  const n = (m: string) => Number(m.slice(0, 4)) * 12 + Number(m.slice(5, 7));
  return Math.max(0, n(p.to) - n(p.from) + 1);
}

// Assumed by Claude:
// - Four parts, 20 clients and a quarter across clients are Claude's limits, to keep one call to a few seconds. Not measured on staging yet.
// - Pay is not in the list of costs: it sits in several accounts and is shown only inside the total. A person can still ask ask_books.
