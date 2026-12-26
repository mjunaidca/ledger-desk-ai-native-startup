// show_dashboard (step 38): the AI picks approved parts and data from fixed lists; this checks the choice, refuses the
// whole screen when it names a client the person is not assigned to, and has every value fetched as that person.
// A firm tool like my_clients: it may name several clients, so each read is checked again for its own client.
import { clientsWhere } from "../auth/clients-where";
import { may } from "../auth/roles";
import { buildDashboard, type Reads } from "../dashboard/build";
import { Layout, MAX_CLIENTS, MAX_MONTHS_ACROSS, monthsIn, type PartAsked } from "../dashboard/layout";
import { dashboardText } from "../dashboard/say";
import type { DashboardView } from "../dashboard/view";
import type { DoorStore } from "../dsor/store";
import type { Caller } from "../dsor/types";
import type { ToolResult } from "./index";

export interface DashboardContext { person: Caller; store: DoorStore; reads: Reads }
const no = (say: string): ToolResult => ({ text: `Refused: ${say}`, facts: [{ kind: "refused", say }] });
/** The most a screen's answer may weigh, a little under the 128 KB budget to leave room for its frame. */
const MOST_BYTES = 120 * 1024;
const NOT_YOURS = "At least one client named is not one of yours, so nothing is shown.";

/** What is wrong with a part that its schema cannot say. */
function unfit(p: PartAsked): string | null {
  if (p.part === "status_board" || p.part === "action_list") return null;
  if (p.cost !== "all" && p.show !== "spend") return "Only spending can be shown for one cost. Use cost all for any other figure.";
  const periods = p.part === "comparison" && p.by === "periods" ? [p.period, p.earlier] : [p.period];
  if (periods.some((x) => monthsIn(x) < 1 || monthsIn(x) > 12)) return "A period runs from its first month to its last, for at most 12 months.";
  if (p.part === "comparison" && p.by === "clients" && monthsIn(p.period) > MAX_MONTHS_ACROSS) return `Several clients are compared over at most ${MAX_MONTHS_ACROSS} months.`;
  if (p.part === "trend" && monthsIn(p.period) < 2) return "A trend needs at least two months. For one month use a figure.";
  if (p.part === "ranking" && p.by === "costs" && p.cost !== "all") return "Costs are ranked against each other, so use cost all.";
  return null;
}

export const showDashboardTool = {
  name: "show_dashboard" as const,
  title: "Show a dashboard",
  description: "Shows a screen built from approved parts, for a question that spans several clients or is easier seen than read: how every client's close stands, what is open across clients, one figure compared between clients or between two periods, one client's costs or profit month by month, or its biggest suppliers and costs. Pick the part that answers the question; most need one. You choose parts and data only: Ledger Desk fetches every value. When a question is about several of the person's clients, or about \"we\", \"I\" or \"each client\" with no client named, make one call here instead of calling another tool once for each client. For the month of one client the person named use what_needs_me; for a plain money question about one named client use ask_books. Reads only.",
  input: Layout,
  readOnly: true,
  async run(ctx: DashboardContext, args: { parts: PartAsked[] }): Promise<ToolResult & { dashboard?: DashboardView }> {
    const { person, store } = ctx;
    // The role and the clients come from our own records on this call, never from the sign-in's memory or the model.
    const member = await store.member(person.firmId, person.userId);
    if (!member || member.kind !== "human" || !may(member.roles, "show_dashboard")) return no("This tool is not open to your role.");
    const mine = (await clientsWhere(store, person, "show_dashboard")).sort();
    if (!mine.length) return no("You have no client assigned yet. Ask the firm's owner or an admin to assign you.");
    const asked: Array<PartAsked & { on: string[]; more: number }> = [];
    for (const p of args.parts) {
      const wrong = unfit(p);
      if (wrong) return no(wrong);
      const named = "clientId" in p ? [p.clientId] : p.clients;
      if (named?.some((c) => !mine.includes(c))) return no(`${NOT_YOURS} Your clients are: ${mine.join(", ")}.`);
      const all = [...new Set(named ?? mine)];
      asked.push({ ...p, on: all.slice(0, MAX_CLIENTS), more: Math.max(0, all.length - MAX_CLIENTS) });
    }
    const dashboard = await buildDashboard(asked, ctx.reads);
    const text = dashboardText(dashboard);
    // The answer carries the words twice and the fields once (server.ts).
    const size = (s: string) => new TextEncoder().encode(s).length;
    if (size(JSON.stringify(dashboard)) + 2 * size(JSON.stringify(text)) > MOST_BYTES) return no("That is too much for one screen, so nothing is shown. Ask for fewer parts or fewer clients.");
    return { text, facts: [{ kind: "note", say: text }], dashboard };
  },
};

// Assumed by Claude:
// - Its description gives no example taken from the twenty test questions, so a better score is not a copied answer (24 December 2026).
