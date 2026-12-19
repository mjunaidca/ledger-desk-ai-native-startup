// The made-up firm of step 19's one real run. No real firm, client or person.
import type { MonthWorld } from "../../../src/month/contract";
import { prepareFor } from "../../../src/month/prepare";
import { agreeingDocuments, AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, MONTH, REVIEWER, routineEntry } from "../../kit";

export const FIRM = "sample-firm";
export const CLIENT = CLIENT_1;

/** Two routine entries, and one from a vendor this client has never paid, so it needs its own decision. */
export function theWorld(): Omit<MonthWorld, "linkSecret" | "webhookSecret" | "nowMs"> {
  const firm = firmSeed(FIRM_A);
  const world = {
    // The client's month is due from the first of the month, so the schedule itself starts it.
    firm: { ...firm, clients: firm.clients.map((c) => (c.clientId === CLIENT ? { ...c, closeDay: 1 } : c)) },
    // The kit's books, plus the approved chart's fuel account (62100 Vehicle fuel, rulebook B2.6) for the fuel entry.
    books: [{ ...booksSeed({ firmId: FIRM_A, clientId: CLIENT }), accounts: [...booksSeed({ firmId: FIRM_A, clientId: CLIENT }).accounts, { account: "62100", name: "Vehicle fuel", balance: "0.00", currency: "USD" }] }],
    documents: { [CLIENT]: agreeingDocuments() },
    prepared: {
      [CLIENT]: [
        routineEntry(),
        routineEntry({ memo: "Fuel", vendor: "Sample Fuel Stop", lines: [{ account: "62100", amount: "40.00" }, { account: "20000", amount: "-40.00" }] }),
        routineEntry({ memo: "Parts from a new vendor", vendor: "Sample New Vendor", date: "2026-11-24", lines: [{ account: "51000", amount: "75.00" }, { account: "20000", amount: "-75.00" }] }),
      ],
    },
    ai: AI,
    reviewer: REVIEWER,
    script: { [prepareFor({ clientId: CLIENT, month: MONTH })]: [{ text: "Three entries are prepared for the reviewer." }] },
    budgetUsd: "5.00",
  };
  return JSON.parse(JSON.stringify(world).replaceAll(`"${FIRM_A}"`, `"${FIRM}"`)) as typeof world;
}
