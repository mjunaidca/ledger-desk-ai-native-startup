// The one tool this worker has. All data is made up: no real business, no real customer.
import type Anthropic from "@anthropic-ai/sdk";

// A made-up bakery's chart of accounts. The model can't know a business's own
// categories, so it has to ask for them; that is why a tool exists at all.
export const SUNRISE_BAKERY_ACCOUNTS = [
  { code: "4000", name: "Sales - Bread and Pastries", type: "income" },
  { code: "4100", name: "Sales - Catering Orders", type: "income" },
  { code: "5010", name: "Flour and Dry Ingredients", type: "cost of goods sold" },
  { code: "5020", name: "Dairy and Eggs", type: "cost of goods sold" },
  { code: "5030", name: "Packaging and Boxes", type: "cost of goods sold" },
  { code: "6010", name: "Rent", type: "expense" },
  { code: "6020", name: "Utilities - Gas and Electric", type: "expense" },
  { code: "6030", name: "Equipment Repairs", type: "expense" },
  { code: "6040", name: "Wages", type: "expense" },
  { code: "6050", name: "Bank and Card Fees", type: "expense" },
  { code: "6060", name: "Marketing", type: "expense" },
  { code: "6090", name: "Uncategorized - Ask the Owner", type: "suspense" },
] as const;

// What the model sees: a name, what it does, and the shape of its input.
export const lookupCategoriesTool: Anthropic.Tool = {
  name: "lookupCategories",
  description:
    "Returns this business's chart of accounts (code, name, type). Call it before suggesting a category; only categories from this list may be used.",
  input_schema: {
    type: "object",
    properties: {
      business: { type: "string", description: "Which business's chart to return. Only 'sunrise-bakery' exists." },
    },
    required: ["business"],
    additionalProperties: false,
  },
  strict: true,
};

// What our code runs when the model asks. The model never runs it; it only asks.
export function lookupCategories(input: unknown): string {
  const business = (input as { business?: string }).business;
  if (business !== "sunrise-bakery") return JSON.stringify({ error: `Unknown business: ${business}` });
  return JSON.stringify(SUNRISE_BAKERY_ACCOUNTS);
}
